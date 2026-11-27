"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { JobType } from "@/generated/prisma/client";

export async function createListingAction(formData: FormData) {
  const session = await requireRole("COMPANY");
  const company = await prisma.company.findUnique({ where: { userId: session.userId } });
  if (!company) redirect("/perusahaan");

  const title = String(formData.get("title") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  const kecamatan = String(formData.get("kecamatan") ?? "");
  const jobType = String(formData.get("jobType") ?? "FULL_TIME") as JobType;
  const gajiMinRaw = String(formData.get("gajiMin") ?? "").trim();
  const gajiMaxRaw = String(formData.get("gajiMax") ?? "").trim();
  const batasLamaranRaw = String(formData.get("batasLamaran") ?? "");
  const wajibSkillIds = formData.getAll("wajibSkillIds").map(String).filter(Boolean);
  const tambahanSkillIds = formData
    .getAll("tambahanSkillIds")
    .map(String)
    .filter((id) => Boolean(id) && !wajibSkillIds.includes(id));

  if (!title || !deskripsi || !kecamatan || !batasLamaranRaw || wajibSkillIds.length === 0) {
    redirect(
      `/perusahaan/lowongan/baru?error=${encodeURIComponent(
        "Lengkapi semua kolom wajib dan pilih minimal satu skill wajib."
      )}`
    );
  }

  const listing = await prisma.jobListing.create({
    data: {
      companyId: company!.id,
      title,
      deskripsi,
      kecamatan,
      jobType,
      gajiMin: gajiMinRaw ? Number(gajiMinRaw) : null,
      gajiMax: gajiMaxRaw ? Number(gajiMaxRaw) : null,
      batasLamaran: new Date(batasLamaranRaw),
      status: "MENUNGGU_VERIFIKASI",
    },
  });

  await prisma.listingSkill.createMany({
    data: [
      ...wajibSkillIds.map((skillId) => ({ listingId: listing.id, skillId, wajib: true })),
      ...tambahanSkillIds.map((skillId) => ({ listingId: listing.id, skillId, wajib: false })),
    ],
  });

  redirect(`/perusahaan/lowongan/${listing.id}`);
}
