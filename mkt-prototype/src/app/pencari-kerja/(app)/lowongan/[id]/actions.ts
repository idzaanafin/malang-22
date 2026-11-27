"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeMatch } from "@/lib/matching";

export async function applyAction(formData: FormData) {
  const session = await requireRole("JOBSEEKER");
  const listingId = String(formData.get("listingId") ?? "");

  const profile = await prisma.jobSeekerProfile.findUnique({
    where: { userId: session.userId },
    include: { skills: true },
  });
  const listing = await prisma.jobListing.findUnique({
    where: { id: listingId },
    include: { requiredSkills: true },
  });

  if (!profile || !listing || listing.status !== "AKTIF") {
    redirect(`/pencari-kerja/lowongan/${listingId}?error=tidak-bisa-melamar`);
  }

  const match = computeMatch(
    profile.skills.map((s) => s.skillId),
    listing.requiredSkills.map((rs) => ({ skillId: rs.skillId, wajib: rs.wajib }))
  );

  try {
    await prisma.application.create({
      data: {
        profileId: profile.id,
        listingId: listing.id,
        matchScore: match.score,
      },
    });
  } catch {
    // sudah pernah melamar (unique constraint) -- abaikan, lanjut ke halaman lamaran
  }

  redirect("/pencari-kerja/lamaran");
}
