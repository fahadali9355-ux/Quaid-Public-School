import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import bcrypt from 'bcrypt';
import cache from '../lib/cache';
import PDFDocument = require('pdfkit');

// --- Dashboard Stats ---
export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
  try {
    const [students, teachers, pendingApprovals, defaulters] = await Promise.all([
      prisma.student.count(),
      prisma.teacher.count(),
      prisma.user.count({ where: { role: 'TEACHER', status: 'PENDING' } }),
      prisma.fee.count({ where: { status: 'UNPAID' } })
    ]);

    res.json({ students, teachers, pendingApprovals, defaulters });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
};

// --- Teachers CRUD ---
export const getTeachers = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = (req.query.search as string) || '';
    const skip = (page - 1) * limit;

    const where: any = {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } }
      ]
    };

    const [teachers, total] = await prisma.$transaction([
      prisma.teacher.findMany({
        where,
        include: { user: { select: { email: true, status: true, id: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.teacher.count({ where })
    ]);

    res.json({
      teachers,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching teachers' });
  }
};

export const getPendingTeachers = async (req: Request, res: Response): Promise<void> => {
  try {
    const teachers = await prisma.teacher.findMany({
      where: { user: { status: 'PENDING' } },
      include: { user: { select: { email: true, id: true } } }
    });
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pending teachers' });
  }
};

export const approveTeacher = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.user.update({ where: { id }, data: { status: 'APPROVED' } });
    res.json({ message: 'Teacher approved' });
  } catch (error) {
    res.status(500).json({ message: 'Error approving teacher' });
  }
};

export const rejectTeacher = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.user.update({ where: { id }, data: { status: 'REJECTED' } });
    res.json({ message: 'Teacher rejected' });
  } catch (error) {
    res.status(500).json({ message: 'Error rejecting teacher' });
  }
};

export const updateTeacher = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { name, subject, qualification, phone, assignedClass, salary } = req.body;
    await prisma.teacher.update({
      where: { id },
      data: { name, subject, qualification, phone, assignedClass, salary: Number(salary) }
    });
    res.json({ message: 'Teacher updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating teacher' });
  }
};

export const deleteTeacher = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const teacher = await prisma.teacher.findUnique({ where: { id } });
    if (teacher) {
      await prisma.user.delete({ where: { id: teacher.userId } });
    }
    res.json({ message: 'Teacher deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting teacher' });
  }
};

// --- Students CRUD ---
export const getStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const search = (req.query.search as string) || '';
    const skip = (page - 1) * limit;

    const where: any = {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { rollNo: { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } }
      ]
    };

    const [students, total] = await prisma.$transaction([
      prisma.student.findMany({
        where,
        include: { user: { select: { email: true, status: true, id: true } } },
        orderBy: { rollNo: 'asc' },
        skip,
        take: limit
      }),
      prisma.student.count({ where })
    ]);

    res.json({
      students,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students' });
  }
};

export const createStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, className, rollNo, phone, address } = req.body;
    const hashedPassword = await bcrypt.hash('student123', 10);
    
    await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: 'STUDENT',
        status: 'APPROVED',
        student: {
          create: { name, className, rollNo, phone, address }
        }
      }
    });
    res.status(201).json({ message: 'Student created' });
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ message: 'Email or Roll Number already exists' });
      return;
    }
    res.status(500).json({ message: 'Error creating student' });
  }
};

export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { name, className, rollNo, phone, address } = req.body;
    await prisma.student.update({
      where: { id },
      data: { name, className, rollNo, phone, address }
    });
    res.json({ message: 'Student updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating student' });
  }
};

export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const student = await prisma.student.findUnique({ where: { id } });
    if (student) {
      await prisma.user.delete({ where: { id: student.userId } });
    }
    res.json({ message: 'Student deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting student' });
  }
};

// --- Results ---
export const getPendingResults = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const [results, total] = await prisma.$transaction([
      prisma.result.findMany({
        where: { status: 'PENDING' },
        include: { student: true, teacher: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.result.count({ where: { status: 'PENDING' } })
    ]);

    res.json({ results, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pending results' });
  }
};

export const approveResult = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.result.update({ where: { id }, data: { status: 'PUBLISHED' } });
    res.json({ message: 'Result published' });
  } catch (error) {
    res.status(500).json({ message: 'Error publishing result' });
  }
};

export const approveAllResults = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.result.updateMany({
      where: { status: 'PENDING' },
      data: { status: 'PUBLISHED' }
    });
    res.json({ message: 'All pending results have been published' });
  } catch (error) {
    res.status(500).json({ message: 'Error approving all results' });
  }
};

export const rejectResult = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.result.update({ where: { id }, data: { status: 'REJECTED' } });
    res.json({ message: 'Result rejected' });
  } catch (error) {
    res.status(500).json({ message: 'Error rejecting result' });
  }
};

// --- Fees ---
export const getFees = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const month = Number(req.query.month) || new Date().getMonth() + 1;
    const year = Number(req.query.year) || new Date().getFullYear();
    const status = req.query.status as string;
    const skip = (page - 1) * limit;

    const where: any = { month, year };
    if (status) where.status = status;

    const [fees, total] = await prisma.$transaction([
      prisma.fee.findMany({
        where,
        include: { student: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.fee.count({ where })
    ]);

    res.json({ fees, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching fees' });
  }
};

export const generateFees = async (req: Request, res: Response): Promise<void> => {
  try {
    const { month, year, totalFee } = req.body;
    const students = await prisma.student.findMany({ select: { id: true } });

    if (students.length === 0) {
      res.json({ message: 'No students found.' });
      return;
    }

    const feeData = students.map(s => ({
      studentId: s.id,
      month: Number(month),
      year: Number(year),
      totalFee: Number(totalFee),
      paidAmount: 0,
      status: 'UNPAID' as const
    }));

    const result = await prisma.fee.createMany({
      data: feeData,
      skipDuplicates: true
    });

    res.json({ message: `Fee records generated for ${result.count} students.` });
  } catch (error) {
    console.error('Error generating fees:', error);
    res.status(500).json({ message: 'Error generating fees' });
  }
};

export const updateFee = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status, paidAmount, totalFee } = req.body;
    const data: any = {};
    if (status) data.status = status;
    if (paidAmount !== undefined) data.paidAmount = Number(paidAmount);
    if (totalFee !== undefined) data.totalFee = Number(totalFee);
    if (status === 'PAID') data.paidDate = new Date();
    await prisma.fee.update({ where: { id }, data });
    res.json({ message: 'Fee updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating fee' });
  }
};

// --- Attendance ---
export const getAttendance = async (req: Request, res: Response): Promise<void> => {
  try {
    const attendance = await prisma.attendance.findMany({ include: { teacher: true }, orderBy: { date: 'desc' } });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching attendance' });
  }
};

export const markAttendance = async (req: Request, res: Response): Promise<void> => {
  try {
    const { teacherId, date, status, note } = req.body;
    const attendanceDate = new Date(date);
    await prisma.attendance.upsert({
      where: { teacherId_date: { teacherId, date: attendanceDate } },
      update: { status, note },
      create: { teacherId, date: attendanceDate, status, note }
    });
    res.json({ message: 'Attendance marked' });
  } catch (error) {
    res.status(500).json({ message: 'Error marking attendance' });
  }
};

// --- CMS: Banners ---
export const manageBanners = async (req: Request, res: Response): Promise<void> => {
  try {
    const banners = await prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json(banners);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching banners' });
  }
};

export const createBanner = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentName, rollNumber, marks, totalMarks, imageUrl, isActive, sortOrder } = req.body;
    await prisma.banner.create({ data: { studentName, rollNumber, marks, totalMarks, imageUrl, isActive, sortOrder: Number(sortOrder) } });
    cache.del('public:banners');
    res.status(201).json({ message: 'Banner created' });
  } catch (error) {
    res.status(500).json({ message: 'Error creating banner' });
  }
};

export const updateBanner = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const data = req.body;
    if (data.sortOrder) data.sortOrder = Number(data.sortOrder);
    await prisma.banner.update({ where: { id }, data });
    cache.del('public:banners');
    res.json({ message: 'Banner updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating banner' });
  }
};

export const deleteBanner = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.banner.delete({ where: { id } });
    cache.del('public:banners');
    res.json({ message: 'Banner deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting banner' });
  }
};

// --- CMS: Feedback ---
export const manageFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const feedback = await prisma.feedback.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching feedback' });
  }
};

export const approveFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.feedback.update({ where: { id }, data: { approved: true } });
    cache.del('public:feedback');
    res.json({ message: 'Feedback approved' });
  } catch (error) {
    res.status(500).json({ message: 'Error approving feedback' });
  }
};

export const deleteFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.feedback.delete({ where: { id } });
    cache.del('public:feedback');
    res.json({ message: 'Feedback deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting feedback' });
  }
};

// --- CMS: Gallery ---
export const manageGallery = async (req: Request, res: Response): Promise<void> => {
  try {
    const gallery = await prisma.galleryImage.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json(gallery);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching gallery' });
  }
};

export const createGalleryImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, imageUrl, sortOrder } = req.body;
    await prisma.galleryImage.create({ data: { title, imageUrl, sortOrder: Number(sortOrder || 0) } });
    cache.del('public:gallery');
    res.status(201).json({ message: 'Gallery image created' });
  } catch (error) {
    res.status(500).json({ message: 'Error creating gallery image' });
  }
};

export const deleteGalleryImage = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    await prisma.galleryImage.delete({ where: { id } });
    cache.del('public:gallery');
    res.json({ message: 'Gallery image deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting gallery image' });
  }
};

// --- Voucher Generation (PDF) ---
export const generateVoucher = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId, amount, month, year } = req.body;
    const student = await prisma.student.findUnique({ where: { id: studentId as string } });
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }

    const doc = new PDFDocument();
    res.setHeader('Content-disposition', `attachment; filename=voucher_${student.rollNo}_${month}_${year}.pdf`);
    res.setHeader('Content-type', 'application/pdf');
    doc.pipe(res);

    doc.fontSize(20).text('Quaid Public School - Fee Voucher', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`Student Name: ${student.name}`);
    doc.text(`Roll Number: ${student.rollNo || 'N/A'}`);
    doc.text(`Class: ${student.className}`);
    doc.moveDown();
    doc.text(`Month/Year: ${month}/${year}`);
    doc.text(`Payable Amount: Rs. ${amount}`);
    doc.moveDown(2);
    doc.text('Bank Deposit Only.', { align: 'center', underline: true });
    doc.end();
  } catch (error) {
    res.status(500).json({ message: 'Error generating voucher' });
  }
};
