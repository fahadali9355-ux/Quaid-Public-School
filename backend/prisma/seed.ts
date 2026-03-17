import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Admin user
  const adminPassword = await bcrypt.hash('admin@098', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@quaid.com' },
    update: {},
    create: {
      email: 'admin@quaid.com',
      name: 'Admin',
      password: adminPassword,
      role: 'ADMIN',
      status: 'APPROVED',
    }
  });
  console.log('✅ Admin user created:', admin.email);

  // Create sample banners
  const banners = [
    { studentName: 'Ali Raza', rollNumber: 'B-20456', marks: '1050', totalMarks: '1100', imageUrl: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=800&auto=format&fit=crop', sortOrder: 1 },
    { studentName: 'Ayesha Khan', rollNumber: 'B-20488', marks: '1045', totalMarks: '1100', imageUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=800&auto=format&fit=crop', sortOrder: 2 },
    { studentName: 'Bilal Ahmed', rollNumber: 'B-20512', marks: '1030', totalMarks: '1100', imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop', sortOrder: 3 },
  ];

  for (const b of banners) {
    await prisma.banner.upsert({
      where: { rollNumber: b.rollNumber },
      update: b,
      create: b,
    });
  }
  console.log('✅ Sample banners created');

  // Create sample feedback
  const feedbacks = [
    { name: 'Ahmed Hassan', message: 'Quaid Public School has been an incredible journey for my child. The teachers are dedicated and supportive.', rating: 5, approved: true },
    { name: 'Maria Khan', message: 'Excellent teaching standards and the environment is very conducive to learning. Highly recommended!', rating: 5, approved: true },
    { name: 'Usman Ali', message: 'My son has shown tremendous improvement since joining QPS. The faculty truly cares about every student.', rating: 4, approved: true },
  ];

  const existingFeedback = await prisma.feedback.count();
  if (existingFeedback === 0) {
    for (const f of feedbacks) {
      await prisma.feedback.create({ data: f });
    }
    console.log('✅ Sample feedback created');
  }

  // Create sample announcements
  const existingAnnouncements = await prisma.announcement.count();
  if (existingAnnouncements === 0) {
    await prisma.announcement.createMany({
      data: [
        { title: 'Final Exam Schedule Announced', content: 'The date sheet for the upcoming final exams has been uploaded. Please check your portals.', category: 'Academics' },
        { title: 'Annual Sports Week', content: 'Sports week will commence from 15th March. Interested students can submit their names to the sports teacher.', category: 'Events' },
      ]
    });
    console.log('✅ Sample announcements created');
  }

  console.log('🎉 Seeding complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
