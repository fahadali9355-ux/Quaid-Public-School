import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import prisma from '../lib/prisma';
import fs from 'fs';
import path from 'path';
// TypeScript mein pdfkit ka professional aur safe import
import PDFDocument = require('pdfkit');

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await prisma.student.findUnique({
      where: { userId: req.user!.id },
      include: { user: { select: { email: true, status: true } } }
    });

    if (!student) {
      res.status(404).json({ message: 'Student profile not found' });
      return;
    }

    res.json(student);
  } catch (error) {
    console.error("Error in getProfile:", error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getResults = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user!.id } });
    if (!student) {
      res.status(404).json({ message: 'Student profile not found' });
      return;
    }

    const results = await prisma.result.findMany({
      where: { studentId: student.id, status: 'PUBLISHED' },
      include: { teacher: { select: { name: true } } },
      orderBy: { createdAt: 'desc' }
    });

    res.json(results);
  } catch (error) {
    console.error("Error in getResults:", error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getFeeStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user!.id } });
    if (!student) {
      res.status(404).json({ message: 'Student profile not found' });
      return;
    }

    const fees = await prisma.fee.findMany({
      where: { studentId: student.id },
      orderBy: [{ year: 'desc' }, { month: 'desc' }]
    });

    res.json(fees);
  } catch (error) {
    console.error("Error in getFeeStatus:", error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const downloadResultPDF = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await prisma.student.findUnique({ where: { userId: req.user!.id } });
    if (!student) {
      res.status(404).json({ message: 'Student profile not found' });
      return;
    }

    const { id } = req.params;

    const result = await prisma.result.findUnique({
      where: { id: id as string },
      include: { teacher: true }
    });

    if (!result || result.studentId !== student.id || result.status !== 'PUBLISHED') {
      res.status(404).json({ message: 'Result not found or not published' });
      return;
    }

    const doc = new PDFDocument();
    
    // Set headers so the browser knows it's downloading a PDF file
    res.setHeader('Content-disposition', `attachment; filename=result_${result.id}.pdf`);
    res.setHeader('Content-type', 'application/pdf');

    doc.pipe(res);

    // PDF Content & Styling
    doc.fontSize(20).text('Quaid Public School - Result Card', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).text(`Student Name: ${student.name}`);
    doc.text(`Roll Number: ${student.rollNo || 'Not Assigned'}`);
    doc.text(`Class: ${student.className}`);
    
    doc.moveDown();
    doc.text(`Subject: ${result.subject}`);
    doc.text(`Exam Type: ${result.examType}`);
    doc.text(`Marks: ${result.marks} / ${result.totalMarks}`);
    doc.text(`Grade: ${result.grade || 'N/A'}`);
    
    doc.moveDown();
    doc.text(`Teacher: ${result.teacher?.name || 'N/A'}`);
    
    doc.end();
  } catch (error) {
    console.error("Error in downloadResultPDF:", error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, className, rollNo, phone } = req.body;

    // Check if rollNo is already taken by another student
    if (rollNo && rollNo.trim()) {
      const existing = await prisma.student.findFirst({
        where: {
          rollNo: rollNo.trim(),
          userId: { not: req.user!.id }
        }
      });
      if (existing) {
        res.status(400).json({ message: `Roll Number "${rollNo}" is already assigned to another student.` });
        return;
      }
    }

    // Upsert or update student
    const student = await prisma.student.upsert({
      where: { userId: req.user!.id },
      update: {
        name: name ? name.trim() : undefined,
        className: className !== undefined ? className.trim() : undefined,
        rollNo: rollNo ? rollNo.trim() : undefined,
        phone: phone !== undefined ? phone.trim() : undefined,
      },
      create: {
        userId: req.user!.id,
        name: name ? name.trim() : req.user!.name || 'Student',
        className: className ? className.trim() : '',
        rollNo: rollNo ? rollNo.trim() : null,
        phone: phone ? phone.trim() : null,
      }
    });

    if (name) {
      await prisma.user.update({
        where: { id: req.user!.id },
        data: { name: name.trim() }
      });
    }

    res.json({ message: 'Profile updated successfully', student });
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ message: 'This Roll Number is already registered.' });
      return;
    }
    console.error('Error in updateProfile:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};