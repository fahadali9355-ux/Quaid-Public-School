import { Request, Response } from 'express';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/authMiddleware';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// --- SIGNUP ---
export const signup = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, password, role, className, subject, qualification, phone } = req.body;

    if (!name || !email || !password || !role) {
      res.status(400).json({ message: 'Name, email, password, and role are required.' });
      return;
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ message: 'This email is already registered.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const status = role === 'TEACHER' ? 'PENDING' : 'APPROVED';

    const user = await prisma.user.create({
      data: {
        email,
        name: name || 'User',
        password: hashedPassword,
        role,
        status,
        ...(role === 'STUDENT' && {
          student: {
            create: { name, className: className || '', phone }
          }
        }),
        ...(role === 'TEACHER' && {
          teacher: {
            create: { name, subject: subject || '', qualification, phone }
          }
        }),
      },
      include: { student: true, teacher: true }
    });

    res.status(201).json({
      message: role === 'TEACHER'
        ? 'Account created! Awaiting admin approval.'
        : 'Account created successfully!',
      role: user.role,
      status: user.status
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
};

// --- LOGIN ---
export const login = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ message: 'Email and password are required.' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { student: true, teacher: true }
    });

    if (!user) {
      res.status(404).json({ message: 'No account found with this email.' });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({ message: 'Incorrect password.' });
      return;
    }

    if (user.role === 'TEACHER' && user.status === 'PENDING') {
      res.status(403).json({ message: 'Your account is pending admin approval.' });
      return;
    }

    if (user.status === 'REJECTED') {
      res.status(403).json({ message: 'Your account has been rejected.' });
      return;
    }

    const profileName = user.student?.name || user.teacher?.name || 'Admin';

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Login successful!',
      token,
      role: user.role,
      name: profileName,
      userId: user.id
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
};

// --- GET CURRENT USER ---
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { student: true, teacher: true }
    });
    if (!user) { res.status(404).json({ message: 'User not found' }); return; }

    const { password, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error.' });
  }
};

// --- FORGOT PASSWORD ---
export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      res.status(404).json({ message: 'No account found with this email.' });
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiry }
    });

    res.json({
      message: 'Password reset link has been sent to your email.',
      resetToken 
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
};

// --- RESET PASSWORD ---
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, password } = req.body;

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() }
      }
    });

    if (!user) {
      res.status(400).json({ message: 'Invalid or expired reset token.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null
      }
    });

    res.json({ message: 'Password has been reset successfully!' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
};

// --- GOOGLE LOGIN ---
export const googleLogin = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { idToken, role: reqRole } = req.body;
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      res.status(400).json({ message: 'Invalid Google token.' });
      return;
    }

    const { email, name, sub: googleId } = payload;

    let user = await prisma.user.findUnique({
      where: { email },
      include: { student: true, teacher: true }
    });

    let isNewUser = false;
    if (!user) {
      isNewUser = true;
      const assignedRole = reqRole === 'TEACHER' ? 'TEACHER' : 'STUDENT';
      const status = assignedRole === 'TEACHER' ? 'PENDING' : 'APPROVED';
      const hashedPassword = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
      user = await prisma.user.create({
        data: {
          email,
          name: name || 'User',
          password: hashedPassword,
          role: assignedRole,
          status,
          ...(assignedRole === 'STUDENT' && {
            student: {
              create: { name: name || 'User', className: '', phone: '' }
            }
          }),
          ...(assignedRole === 'TEACHER' && {
            teacher: {
              create: { name: name || 'User', subject: '', qualification: '', phone: '' }
            }
          }),
        },
        include: { student: true, teacher: true }
      });
    }

    if (user.role === 'TEACHER' && user.status === 'PENDING') {
      res.status(403).json({ message: 'Your teacher account is pending admin approval.' });
      return;
    }

    if (user.status === 'REJECTED') {
      res.status(403).json({ message: 'Your account has been rejected.' });
      return;
    }

    const profileName = user.student?.name || user.teacher?.name || user.name || 'Admin';

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    const needsProfileCompletion = user.role === 'STUDENT' && (!user.student?.className || !user.student?.rollNo);

    res.status(200).json({
      message: 'Google Login successful!',
      token,
      role: user.role,
      name: profileName,
      userId: user.id,
      isNewUser,
      needsProfileCompletion,
      student: user.student ? {
        name: user.student.name || name || '',
        className: user.student.className || '',
        rollNo: user.student.rollNo || '',
        phone: user.student.phone || ''
      } : {
        name: name || '',
        className: '',
        rollNo: '',
        phone: ''
      }
    });
  } catch (error) {
    console.error('Google Login error:', error);
    res.status(500).json({ message: 'Internal server error.' });
  }
};