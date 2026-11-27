"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth";
import { createSession } from "@/lib/session";

const roleHome: Record<string, string> = {
  JOBSEEKER: "/pencari-kerja",
  COMPANY: "/perusahaan",
  ADMIN: "/admin",
};

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect(`/masuk?error=${encodeURIComponent("Email dan kata sandi wajib diisi.")}`);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    redirect(`/masuk?error=${encodeURIComponent("Email atau kata sandi salah.")}`);
  }

  await createSession({ userId: user.id, role: user.role });
  redirect(roleHome[user.role] ?? "/");
}
