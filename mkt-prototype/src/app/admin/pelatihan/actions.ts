"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function addTrainingAction(formData: FormData) {
  await requireRole("ADMIN");
  const title = String(formData.get("title") ?? "").trim();
  const penyelenggara = String(formData.get("penyelenggara") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  const durasi = String(formData.get("durasi") ?? "").trim();
  const moda = String(formData.get("moda") ?? "").trim();
  const tautan = String(formData.get("tautan") ?? "").trim() || null;
  const skillIds = formData.getAll("skillIds").map(String).filter(Boolean);

  if (!title || !penyelenggara || !deskripsi || !durasi || !moda || skillIds.length === 0) {
    revalidatePath("/admin/pelatihan");
    return;
  }

  const training = await prisma.trainingProgram.create({
    data: { title, penyelenggara, deskripsi, durasi, moda, tautan },
  });

  await prisma.trainingSkill.createMany({
    data: skillIds.map((skillId) => ({ trainingId: training.id, skillId })),
  });

  revalidatePath("/admin/pelatihan");
}

export async function deleteTrainingAction(formData: FormData) {
  await requireRole("ADMIN");
  const trainingId = String(formData.get("trainingId") ?? "");
  if (!trainingId) return;

  await prisma.trainingProgram.delete({ where: { id: trainingId } });
  revalidatePath("/admin/pelatihan");
}
