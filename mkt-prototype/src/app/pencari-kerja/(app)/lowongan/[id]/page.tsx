import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { computeMatch } from "@/lib/matching";
import { applyAction } from "./actions";
import {
  Card,
  Badge,
  Button,
  Stagger,
  SectionTitle,
  displayFont,
} from "@/components/ui";
import { IconArrowRight, IconCheck, IconMapPin } from "@/components/icons";

export default async function LowonganDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole("JOBSEEKER");
  const { id } = await params;

  const listing = await prisma.jobListing.findUnique({
    where: { id },
    include: { company: true, requiredSkills: { include: { skill: true } } },
  });
  if (!listing) notFound();

  const profile = await prisma.jobSeekerProfile.findUnique({
    where: { userId: session.userId },
    include: { skills: { include: { skill: true } } },
  });
  const skillIds = profile?.skills.map((s) => s.skillId) ?? [];

  const match = computeMatch(
    skillIds,
    listing.requiredSkills.map((rs) => ({ skillId: rs.skillId, wajib: rs.wajib }))
  );

  const existingApplication = profile
    ? await prisma.application.findUnique({
        where: { profileId_listingId: { profileId: profile.id, listingId: listing.id } },
      })
    : null;

  const missingSkillIds = [...match.missingWajib, ...match.missingTambahan];
  const trainings =
    missingSkillIds.length > 0
      ? await prisma.trainingProgram.findMany({
          where: { skills: { some: { skillId: { in: missingSkillIds } } } },
          include: { skills: { include: { skill: true } } },
        })
      : [];

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/pencari-kerja/lowongan"
        className="text-xs font-semibold text-[#54675F] hover:text-[#0F2A24] dark:text-[#9FB3AC] dark:hover:text-[#C5F04A]"
      >
        ← Daftar lowongan
      </Link>

      {/* Header ringkas + skor besar */}
      <Stagger>
        <div className="overflow-hidden rounded-2xl bg-[#0F2A24] p-5 text-white sm:p-6 dark:bg-[#17332C]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h1 className={`${displayFont} text-xl font-extrabold text-balance sm:text-2xl`}>
                {listing.title}
              </h1>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-white/60">
                <IconMapPin className="h-4 w-4 shrink-0" />
                {listing.company.companyName} · {listing.kecamatan}
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge color="lime">{listing.jobType.replaceAll("_", " ")}</Badge>
                {listing.gajiMin ? (
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold">
                    Rp{listing.gajiMin.toLocaleString("id-ID")}
                    {listing.gajiMax ? `–${listing.gajiMax.toLocaleString("id-ID")}` : ""}
                  </span>
                ) : null}
                <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] font-bold">
                  s/d {listing.batasLamaran.toLocaleDateString("id-ID")}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className={`${displayFont} text-4xl font-extrabold text-[#C5F04A] tabular-nums`}>
                {match.score.toFixed(0)}
                <span className="text-xl">%</span>
              </div>
              <div className="text-[11px] tracking-wide text-white/50 uppercase">cocok</div>
            </div>
          </div>
          <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-relaxed text-white/70">
            {listing.deskripsi}
          </p>
        </div>
      </Stagger>

      {/* Skill */}
      <Stagger delay={0.08}>
        <Card>
          <SectionTitle>Keterampilan</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-2">
            {listing.requiredSkills.map((rs) => {
              const owned = skillIds.includes(rs.skillId);
              return (
                <div
                  key={rs.id}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm ${
                    owned
                      ? "bg-[#DDF5D3] text-[#245F22] dark:bg-emerald-500/10 dark:text-emerald-200"
                      : "bg-[#F6F5F0] text-[#54675F] dark:bg-[#0F1D19] dark:text-[#9FB3AC]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {owned ? <IconCheck className="h-4 w-4 shrink-0" /> : null}
                    <span className="truncate font-semibold">{rs.skill.name}</span>
                  </span>
                  {rs.wajib ? null : <Badge color="neutral">plus</Badge>}
                </div>
              );
            })}
          </div>
        </Card>
      </Stagger>

      {/* Pelatihan */}
      {trainings.length > 0 ? (
        <Stagger delay={0.14}>
          <div className="rounded-2xl border-2 border-dashed border-[#C5F04A] bg-[#F8FDE9] p-5 dark:bg-[#1A2A14]">
            <SectionTitle>Tutup gap lewat pelatihan</SectionTitle>
            <div className="grid gap-2 sm:grid-cols-2">
              {trainings.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl bg-white/80 p-3 text-sm dark:bg-black/25"
                >
                  <div className="font-bold">{t.title}</div>
                  <div className="mt-0.5 text-xs text-[#54675F] dark:text-[#9FB3AC]">
                    {t.penyelenggara} · {t.durasi} · {t.moda}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Stagger>
      ) : null}

      {/* CTA */}
      <Stagger delay={0.2}>
        {existingApplication ? (
          <Card className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">Lamaran terkirim</span>
            <Badge color="blue">{existingApplication.status}</Badge>
          </Card>
        ) : (
          <form action={applyAction}>
            <input type="hidden" name="listingId" value={listing.id} />
            <Button type="submit" variant="accent" className="w-full sm:w-auto">
              Lamar sekarang <IconArrowRight className="h-4 w-4" />
            </Button>
          </form>
        )}
      </Stagger>
    </div>
  );
}
