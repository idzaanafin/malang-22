"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApplicationStatus } from "@/generated/prisma/client";

export async function updateApplicationStatusAction(formData: FormData) {
  const session = await requireRole("COMPANY");
  const applicationId = String(formData.get("applicationId") ?? "");
  const status = String(formData.get("status") ?? "") as ApplicationStatus;
  const listingId = String(formData.get("listingId") ?? "");

  const company = await prisma.company.findUnique({ where: { userId: session.userId } });
  if (!company) return;

  const listing = await prisma.jobListing.findFirst({
    where: { id: listingId, companyId: company.id },
  });
  if (!listing) return;

  await prisma.application.update({
    where: { id: applicationId },
    data: { status },
  });

  revalidatePath(`/perusahaan/lowongan/${listingId}`);
}
