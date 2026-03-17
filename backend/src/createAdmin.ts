import prisma from './lib/prisma';
import bcrypt from 'bcrypt';

async function setupAdmin() {
  // --- YAHAN APNI NAYI EMAIL AUR PASSWORD LIKHO ---
  const newEmail = "admin@quaid.edu.pk"; 
  const newPassword = "Quaid@098"; 
  // ------------------------------------------------

  try {
    // Password ko secure (hash) kar rahe hain
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Database mein admin account create ya update kar rahe hain
    const admin = await prisma.user.upsert({
      where: { email: newEmail },
      update: { 
        password: hashedPassword,
        role: 'ADMIN',
        status: 'APPROVED'
      },
      create: {
        email: newEmail,
        password: hashedPassword,
        name: "Main Admin",
        role: 'ADMIN',
        status: 'APPROVED'
      }
    });

    console.log("✅ Zabardast! Admin account successfully update ho gaya hai.");
    console.log(`📧 Email: ${admin.email}`);
    
  } catch (error) {
    console.error("❌ Error aagaya:", error);
  } finally {
    await prisma.$disconnect();
  }
}

setupAdmin();