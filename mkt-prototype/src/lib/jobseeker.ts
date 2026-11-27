import { prisma } from "@/lib/prisma";
import { computeMatch } from "@/lib/matching";

export async function getProfileForUser(userId: string) {
  const profile = await prisma.jobSeekerProfile.findUnique({
    where: { userId },
    include: { skills: { include: { skill: true } } },
  });
  return profile;
}

export async function getActiveListingsWithMatch(profileSkillIds: string[]) {
  const listings = await prisma.jobListing.findMany({
    where: { status: "AKTIF" },
    include: {
      company: true,
      requiredSkills: { include: { skill: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return listings.map((listing) => {
    const match = computeMatch(
      profileSkillIds,
      listing.requiredSkills.map((rs) => ({ skillId: rs.skillId, wajib: rs.wajib }))
    );
    return { listing, match };
  });
}
