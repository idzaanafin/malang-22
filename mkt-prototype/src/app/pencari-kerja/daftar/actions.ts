"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { createSession } from "@/lib/session";
import { Role } from "@/generated/prisma/client";

export async function registerJobSeekerAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const kecamatan = String(formData.get("kecamatan") ?? "");
  const pendidikan = String(formData.get("pendidikan") ?? "");
  const jurusan = String(formData.get("jurusan") ?? "").trim() || null;

  if (!email || !password || !fullName || !kecamatan || !pendidikan) {
    redirect(
      `/pencari-kerja/daftar?error=${encodeURIComponent("Lengkapi semua kolom wajib.")}`
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    redirect(
      `/pencari-kerja/daftar?error=${encodeURIComponent("Email sudah terdaftar.")}`
    );
  }

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(password),
      role: Role.JOBSEEKER,
      jobSeeker: {
        create: { fullName, kecamatan, pendidikan, jurusan },
      },
    },
  });

  await createSession({ userId: user.id, role: Role.JOBSEEKER });
  redirect("/pencari-kerja/profil?onboarding=1");
}
