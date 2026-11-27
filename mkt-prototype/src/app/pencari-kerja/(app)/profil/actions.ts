"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function updateProfileAction(formData: FormData) {
  const session = await requireRole("JOBSEEKER");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const kecamatan = String(formData.get("kecamatan") ?? "");
  const pendidikan = String(formData.get("pendidikan") ?? "");
  const jurusan = String(formData.get("jurusan") ?? "").trim() || null;
  const pengalaman = String(formData.get("pengalaman") ?? "").trim() || null;
  const sertifikasi = String(formData.get("sertifikasi") ?? "").trim() || null;

  await prisma.jobSeekerProfile.update({
    where: { userId: session.userId },
    data: { fullName, kecamatan, pendidikan, jurusan, pengalaman, sertifikasi },
  });

  revalidatePath("/pencari-kerja/profil");
}

export async function addSkillAction(formData: FormData) {
  const session = await requireRole("JOBSEEKER");
  const skillId = String(formData.get("skillId") ?? "");
  const level = String(formData.get("level") ?? "DASAR") as
    | "DASAR"
    | "MENENGAH"
    | "MAHIR";
  if (!skillId) return;

  const profile = await prisma.jobSeekerProfile.findUnique({
    where: { userId: session.userId },
  });
  if (!profile) return;

  await prisma.jobSeekerSkill.upsert({
    where: { profileId_skillId: { profileId: profile.id, skillId } },
    update: { level },
    create: { profileId: profile.id, skillId, level },
  });

  revalidatePath("/pencari-kerja/profil");
}

export async function removeSkillAction(formData: FormData) {
  const session = await requireRole("JOBSEEKER");
  const jobSeekerSkillId = String(formData.get("jobSeekerSkillId") ?? "");
  if (!jobSeekerSkillId) return;

  const profile = await prisma.jobSeekerProfile.findUnique({
    where: { userId: session.userId },
  });
  if (!profile) return;

  await prisma.jobSeekerSkill.deleteMany({
    where: { id: jobSeekerSkillId, profileId: profile.id },
  });

  revalidatePath("/pencari-kerja/profil");
}
