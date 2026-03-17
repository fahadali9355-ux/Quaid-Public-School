import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('User count:', await prisma.user.count());
  console.log('Student count:', await prisma.student.count());
  console.log('Teacher count:', await prisma.teacher.count());
  console.log('Banner count:', await prisma.banner.count());
}

main().catch(console.error).finally(() => prisma.$disconnect());
