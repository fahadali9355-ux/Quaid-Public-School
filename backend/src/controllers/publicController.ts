import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import cache from '../lib/cache';

export const getBanners = async (req: Request, res: Response): Promise<void> => {
  try {
    const cached = cache.get('public:banners');
    if (cached) {
      res.json(cached);
      return;
    }

    const banners = await prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' }
    });
    cache.set('public:banners', banners, 300); // 5 mins
    res.json(banners);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getApprovedFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const cached = cache.get('public:feedback');
    if (cached) {
      res.json(cached);
      return;
    }

    const feedback = await prisma.feedback.findMany({
      where: { approved: true },
      orderBy: { createdAt: 'desc' }
    });
    cache.set('public:feedback', feedback, 300); // 5 mins
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getGallery = async (req: Request, res: Response): Promise<void> => {
  try {
    const cached = cache.get('public:gallery');
    if (cached) {
      res.json(cached);
      return;
    }

    const images = await prisma.galleryImage.findMany({
      orderBy: { sortOrder: 'asc' }
    });
    cache.set('public:gallery', images, 300); // 5 mins
    res.json(images);
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const submitContact = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      res.status(400).json({ message: 'All fields are required.' });
      return;
    }
    await prisma.contactMessage.create({
      data: { name, email, subject, message }
    });
    res.status(201).json({ message: 'Message submitted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const submitFeedback = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, message, rating } = req.body;
    if (!name || !message || !rating) {
      res.status(400).json({ message: 'Name, message and rating are required.' });
      return;
    }
    await prisma.feedback.create({
      data: { name, message, rating: Number(rating) }
    });
    res.status(201).json({ message: 'Feedback submitted for admin review' });
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
};
