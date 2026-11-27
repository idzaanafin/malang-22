"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { createSession } from "@/lib/session";
import { Role } from "@/generated/prisma/client";

export async function registerCompanyAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const companyName = String(formData.get("companyName") ?? "").trim();
  const industri = String(formData.get("industri") ?? "").trim();
  const kecamatan = String(formData.get("kecamatan") ?? "");
  const deskripsi = String(formData.get("deskripsi") ?? "").trim() || null;

  if (!email || !password || !companyName || !industri || !kecamatan) {
    redirect(
      `/perusahaan/daftar?error=${encodeURIComponent("Lengkapi semua kolom wajib.")}`
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    redirect(`/perusahaan/daftar?error=${encodeURIComponent("Email sudah terdaftar.")}`);
  }

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(password),
      role: Role.COMPANY,
      company: {
        create: { companyName, industri, kecamatan, deskripsi, verified: false },
      },
    },
  });

  await createSession({ userId: user.id, role: Role.COMPANY });
  redirect("/perusahaan");
}
