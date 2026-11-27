import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getProfileForUser, getActiveListingsWithMatch } from "@/lib/jobseeker";
import {
  Card,
  ScoreBar,
  EmptyState,
  PageHeader,
  StatTile,
  SectionTitle,
  Stagger,
  Button,
  displayFont,
} from "@/components/ui";
import { IconInbox, IconArrowRight } from "@/components/icons";

export default async function PencariKerjaBerandaPage() {
  const session = await requireRole("JOBSEEKER");
  const profile = await getProfileForUser(session.userId);
  if (!profile) return <p>Profil tidak ditemukan.</p>;

  const skillIds = profile.skills.map((s) => s.skillId);
  const [matches, lamaranCount] = await Promise.all([
    getActiveListingsWithMatch(skillIds),
    prisma.application.count({ where: { profileId: profile.id } }),
  ]);
  const sorted = matches.sort((a, b) => b.match.score - a.match.score);
  const top = sorted.slice(0, 5);
  const best = sorted[0]?.match.score ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Halo, ${profile.fullName.split(" ")[0]}`}
        subtitle={`${profile.pendidikan}${profile.jurusan ? ` · ${profile.jurusan}` : ""} · ${profile.kecamatan}`}
      />

      <Stagger delay={0.06} className="grid grid-cols-3 gap-3">
        <StatTile tone="ink" label="Skor tertinggi" value={`${best.toFixed(0)}%`} />
        <StatTile label="Keterampilan" value={skillIds.length} />
        <StatTile label="Lamaran" value={lamaranCount} />
      </Stagger>

      {skillIds.length === 0 ? (
        <Stagger delay={0.1}>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#C5F04A] p-4 text-[#0F2A24]">
            <p className="text-sm font-semibold">
              Tambahkan keterampilan untuk menghitung skor kecocokan.
            </p>
            <Link href="/pencari-kerja/profil">
              <Button size="sm" variant="primary">
                Isi profil <IconArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </Stagger>
      ) : null}

      <Stagger delay={0.14}>
        <Card>
          <SectionTitle
            action={
              <Link
                href="/pencari-kerja/lowongan"
                className="text-sm font-semibold text-[#0F2A24] underline-offset-4 hover:underline dark:text-[#C5F04A]"
              >
                Semua →
              </Link>
            }
          >
            Paling cocok
          </SectionTitle>

          {top.length === 0 ? (
            <EmptyState icon={<IconInbox className="h-5 w-5" />} title="Belum ada lowongan aktif" />
          ) : (
            <div className="flex flex-col divide-y divide-[#EDEBE2] dark:divide-[#1F3A33]">
              {top.map(({ listing, match }, i) => (
                <Link
                  key={listing.id}
                  href={`/pencari-kerja/lowongan/${listing.id}`}
                  className="group flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`${displayFont} w-5 shrink-0 text-xs font-extrabold text-[#C8C5B8]`}
                    >
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-semibold group-hover:underline">
                        {listing.title}
                      </div>
                      <div className="truncate text-xs text-[#54675F] dark:text-[#9FB3AC]">
                        {listing.company.companyName} · {listing.kecamatan}
                      </div>
                    </div>
                  </div>
                  <ScoreBar score={match.score} />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </Stagger>
    </div>
  );
}
