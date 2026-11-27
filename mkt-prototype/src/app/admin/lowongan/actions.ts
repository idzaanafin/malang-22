"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ListingStatus } from "@/generated/prisma/client";

export async function setListingStatusAction(formData: FormData) {
  await requireRole("ADMIN");
  const listingId = String(formData.get("listingId") ?? "");
  const status = String(formData.get("status") ?? "") as ListingStatus;
  const catatanAdmin = String(formData.get("catatanAdmin") ?? "").trim() || null;

  await prisma.jobListing.update({
    where: { id: listingId },
    data: { status, catatanAdmin },
  });

  revalidatePath("/admin/lowongan");
}
