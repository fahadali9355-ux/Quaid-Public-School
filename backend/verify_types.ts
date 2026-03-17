import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function t() {
    const s = await prisma.student.count();
    const t = await prisma.teacher.count();
    const u = await prisma.user.count();
    console.log({s, t, u});
}
