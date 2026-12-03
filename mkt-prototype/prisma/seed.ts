import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, Role } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || "Admin Disnaker";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("ADMIN_EMAIL must be set to a valid email address.");
  }
  if (!password || password.length < 12) {
    throw new Error("ADMIN_PASSWORD must be set to at least 12 characters.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && existing.role !== Role.ADMIN) {
    throw new Error(`The configured admin email is already used by a non-admin account: ${email}`);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: { passwordHash, adminName },
    });
    console.log(`Kredensial akun admin ${email} diperbarui dari environment.`);
  } else {
    await prisma.user.create({
      data: { email, passwordHash, role: Role.ADMIN, adminName },
    });
    console.log(`Akun admin ${email} berhasil dibuat.`);
  }
}

main()
  .catch((error: unknown) => {
    console.error("Gagal menyiapkan akun admin:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
