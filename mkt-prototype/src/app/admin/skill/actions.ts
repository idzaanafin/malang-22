"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function addSkillAction(formData: FormData) {
  await requireRole("ADMIN");
  const name = String(formData.get("name") ?? "").trim();
  const kategori = String(formData.get("kategori") ?? "").trim();
  if (!name || !kategori) return;

  await prisma.skill.upsert({
    where: { name },
    update: { kategori },
    create: { name, kategori },
  });

  revalidatePath("/admin/skill");
}

export async function deleteSkillAction(formData: FormData) {
  await requireRole("ADMIN");
  const skillId = String(formData.get("skillId") ?? "");
  if (!skillId) return;

  await prisma.skill.delete({ where: { id: skillId } });
  revalidatePath("/admin/skill");
}
