import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import prisma from '../lib/prisma';

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacher = await prisma.teacher.findUnique({
      where: { userId: req.user!.id },
      include: { user: { select: { email: true, status: true } } }
    });
    if (!teacher) {
      res.status(404).json({ message: 'Teacher profile not found' });
      return;
    }
    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const uploadResult = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacher = await prisma.teacher.findUnique({ where: { userId: req.user!.id } });
    if (!teacher) {
      res.status(404).json({ message: 'Teacher profile not found' });
      return;
    }

    const { studentId, subject, examType, marks, totalMarks, grade } = req.body;
    if (!studentId || !subject || marks === undefined) {
      res.status(400).json({ message: 'Student ID, Subject and Marks are required' });
      return;
    }

    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    const result = await prisma.result.create({
      data: {
        studentId,
        teacherId: teacher.id,
        subject,
        examType: examType || 'Mid-Term',
        marks: Number(marks),
        totalMarks: Number(totalMarks || 100),
        grade,
        status: 'PENDING'
      }
    });

    res.status(201).json({ message: 'Result uploaded successfully and awaiting admin approval', result });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getResults = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacher = await prisma.teacher.findUnique({ where: { userId: req.user!.id } });
    if (!teacher) {
      res.status(404).json({ message: 'Teacher profile not found' });
      return;
    }

    const results = await prisma.result.findMany({
      where: { teacherId: teacher.id },
      include: { student: { select: { name: true, rollNo: true, className: true } } },
      orderBy: { createdAt: 'desc' }
    });

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getStudents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const teacher = await prisma.teacher.findUnique({ where: { userId: req.user!.id } });
    if (!teacher) {
      res.status(404).json({ message: 'Teacher profile not found' });
      return;
    }
    
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter: any = teacher.assignedClass ? { className: teacher.assignedClass } : {};
    
    const [students, total] = await prisma.$transaction([
      prisma.student.findMany({
        where: filter,
        orderBy: { rollNo: 'asc' },
        skip,
        take: limit
      }),
      prisma.student.count({ where: filter })
    ]);

    res.json({
      students,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateStudentInfo = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { rollNo, className, phone, address } = req.body;
    
    const updatedStudent = await prisma.student.update({
      where: { id: id as string },
      data: { rollNo, className, phone, address }
    });
    
    res.json({ message: 'Student info updated successfully', student: updatedStudent });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error or conflicting Roll Number' });
  }
};

export const createStudent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, className, phone } = req.body;
    if (!name || !email) {
      res.status(400).json({ message: 'Name and email are required' });
      return;
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(400).json({ message: 'Email already registered' });
      return;
    }

    const bcrypt = require('bcrypt');
    const defaultPassword = await bcrypt.hash('student123', 12);

    const user = await prisma.user.create({
      data: {
        email,
        name: name || 'Student',
        password: defaultPassword,
        role: 'STUDENT',
        status: 'APPROVED',
        student: {
          create: { name, className: className || '', phone }
        }
      },
      include: { student: true }
    });

    res.status(201).json({ message: 'Student created successfully with default password: student123', student: user.student });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

