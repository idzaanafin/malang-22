import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getProfileForUser } from "@/lib/jobseeker";
import { computeMatch } from "@/lib/matching";
import {
  Card,
  Badge,
  ScoreBar,
  inputClass,
  Button,
  PageHeader,
  EmptyState,
  Stagger,
  surfaceCard,
} from "@/components/ui";
import { IconInbox, IconMapPin } from "@/components/icons";

const KECAMATAN = ["Klojen", "Blimbing", "Sukun", "Lowokwaru", "Kedungkandang"];
const JOB_TYPES = ["FULL_TIME", "PART_TIME", "MAGANG", "KONTRAK", "HARIAN"];

export default async function LowonganListPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kecamatan?: string; jobType?: string }>;
}) {
  const session = await requireRole("JOBSEEKER");
  const profile = await getProfileForUser(session.userId);
  const skillIds = profile?.skills.map((s) => s.skillId) ?? [];

  const { q, kecamatan, jobType } = await searchParams;

  const listings = await prisma.jobListing.findMany({
    where: {
      status: "AKTIF",
      ...(kecamatan ? { kecamatan } : {}),
      ...(jobType ? { jobType: jobType as never } : {}),
      ...(q ? { title: { contains: q } } : {}),
    },
    include: { company: true, requiredSkills: { include: { skill: true } } },
    orderBy: { createdAt: "desc" },
  });

  const withMatch = listings
    .map((listing) => ({
      listing,
      match: computeMatch(
        skillIds,
        listing.requiredSkills.map((rs) => ({ skillId: rs.skillId, wajib: rs.wajib }))
      ),
    }))
    .sort((a, b) => b.match.score - a.match.score);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Cari Lowongan" subtitle={`${withMatch.length} lowongan aktif`} />

      <Stagger delay={0.06}>
        <Card className="!p-3">
          <form className="flex flex-col gap-2 sm:flex-row sm:items-center" method="get">
            <input
              name="q"
              defaultValue={q ?? ""}
              placeholder="Cari posisi…"
              className={`${inputClass} sm:flex-[2]`}
            />
            <select name="kecamatan" defaultValue={kecamatan ?? ""} className={`${inputClass} sm:flex-1`}>
              <option value="">Semua kecamatan</option>
              {KECAMATAN.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <select name="jobType" defaultValue={jobType ?? ""} className={`${inputClass} sm:flex-1`}>
              <option value="">Semua jenis</option>
              {JOB_TYPES.map((j) => (
                <option key={j} value={j}>
                  {j.replaceAll("_", " ")}
                </option>
              ))}
            </select>
            <Button type="submit" className="sm:shrink-0">
              Filter
            </Button>
          </form>
        </Card>
      </Stagger>

      {withMatch.length === 0 ? (
        <EmptyState icon={<IconInbox className="h-5 w-5" />} title="Tidak ada lowongan cocok" />
      ) : (
        <div className="flex flex-col gap-3">
          {withMatch.map(({ listing, match }, i) => (
            <Stagger key={listing.id} delay={0.1 + Math.min(i, 8) * 0.04}>
              <Link href={`/pencari-kerja/lowongan/${listing.id}`} className="group block">
                <div
                  className={`${surfaceCard} p-4 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-[#0F2A24] group-hover:shadow-[0_10px_26px_-12px_rgba(15,42,36,0.3)] dark:group-hover:border-[#C5F04A]`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-bold">{listing.title}</h3>
                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[#54675F] dark:text-[#9FB3AC]">
                        <IconMapPin className="h-3.5 w-3.5 shrink-0" />
                        {listing.company.companyName} · {listing.kecamatan}
                      </p>
                    </div>
                    <ScoreBar score={match.score} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <Badge color="neutral">{listing.jobType.replaceAll("_", " ")}</Badge>
                    {listing.gajiMin ? (
                      <Badge color="blue">
                        Rp{(listing.gajiMin / 1000).toLocaleString("id-ID")}rb
                        {listing.gajiMax ? `–${(listing.gajiMax / 1000).toLocaleString("id-ID")}rb` : ""}
                      </Badge>
                    ) : null}
                  </div>
                </div>
              </Link>
            </Stagger>
          ))}
        </div>
      )}
    </div>
  );
}
