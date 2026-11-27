"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function toggleCompanyVerifiedAction(formData: FormData) {
  await requireRole("ADMIN");
  const companyId = String(formData.get("companyId") ?? "");
  const verified = String(formData.get("verified") ?? "") === "true";

  await prisma.company.update({
    where: { id: companyId },
    data: { verified: !verified },
  });

  revalidatePath("/admin/perusahaan");
}
