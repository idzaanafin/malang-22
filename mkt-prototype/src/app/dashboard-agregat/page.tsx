import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, Badge, StatTile, Stagger, displayFont, surfaceCard } from "@/components/ui";

export const dynamic = "force-dynamic";

const KECAMATAN = ["Klojen", "Blimbing", "Sukun", "Lowokwaru", "Kedungkandang"];

const statusMeta: { key: string; label: string; color: "neutral" | "green" | "yellow" | "red" | "blue" }[] = [
  { key: "DIAJUKAN", label: "Diajukan", color: "neutral" },
  { key: "DILIHAT", label: "Dilihat", color: "blue" },
  { key: "WAWANCARA", label: "Wawancara", color: "yellow" },
  { key: "DITERIMA", label: "Diterima", color: "green" },
  { key: "DITOLAK", label: "Ditolak", color: "red" },
];

// Warna grafik tervalidasi (CVD + kontras) terhadap surface terang #F6F5F0 dan gelap #0A1512.
const DEMAND = "bg-[#009E82] dark:bg-[#17A98C]";
const SUPPLY = "bg-[#C96E00] dark:bg-[#C9821A]";

function Bar({ value, max, tone }: { value: number; max: number; tone: string }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E3E1D8] dark:bg-[#1F3A33]">
        <div
          className={`h-full rounded-full ${tone}`}
          style={{ width: `${pct}%`, animation: "growWidth 0.8s ease-out" }}
        />
      </div>
      <span className="w-5 shrink-0 text-right font-mono text-xs tabular-nums text-[#54675F] dark:text-[#9FB3AC]">
        {value}
      </span>
    </div>
  );
}

export default async function DashboardAgregatPage() {
  const [
    totalListingsAktif,
    totalJobseekers,
    totalCompanies,
    totalApplications,
    avgScore,
    listingsByKecamatan,
    applicationsByStatus,
    demandRaw,
    supplyRaw,
    skillNames,
  ] = await Promise.all([
    prisma.jobListing.count({ where: { status: "AKTIF" } }),
    prisma.jobSeekerProfile.count(),
    prisma.company.count({ where: { verified: true } }),
    prisma.application.count(),
    prisma.application.aggregate({ _avg: { matchScore: true } }),
    prisma.jobListing.groupBy({
      by: ["kecamatan"],
      where: { status: "AKTIF" },
      _count: { _all: true },
    }),
    prisma.application.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.listingSkill.groupBy({
      by: ["skillId"],
      where: { listing: { status: "AKTIF" } },
      _count: { _all: true },
    }),
    prisma.jobSeekerSkill.groupBy({ by: ["skillId"], _count: { _all: true } }),
    prisma.skill.findMany(),
  ]);

  const nameById = new Map(skillNames.map((s) => [s.id, s.name]));
  const demandMap = new Map(demandRaw.map((d) => [d.skillId, d._count._all]));
  const supplyMap = new Map(supplyRaw.map((d) => [d.skillId, d._count._all]));

  const skillComparison = Array.from(new Set([...demandMap.keys(), ...supplyMap.keys()]))
    .map((skillId) => ({
      name: nameById.get(skillId) ?? "?",
      demand: demandMap.get(skillId) ?? 0,
      supply: supplyMap.get(skillId) ?? 0,
    }))
    .sort((a, b) => b.demand - a.demand)
    .slice(0, 8);

  const maxSkill = Math.max(1, ...skillComparison.flatMap((s) => [s.demand, s.supply]));

  const kecamatanCounts = KECAMATAN.map((k) => ({
    kecamatan: k,
    count: listingsByKecamatan.find((l) => l.kecamatan === k)?._count._all ?? 0,
  }));
  const maxKecamatan = Math.max(1, ...kecamatanCounts.map((k) => k.count));

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      <Stagger>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <Link
              href="/"
              className="text-xs font-semibold text-[#54675F] hover:text-[#0F2A24] dark:text-[#9FB3AC] dark:hover:text-[#C5F04A]"
            >
              ← Beranda
            </Link>
            <div className="mt-2 mb-2 h-1 w-10 rounded-full bg-[#C5F04A]" />
            <h1 className={`${displayFont} text-2xl font-extrabold tracking-tight sm:text-3xl`}>
              Dashboard Agregat
            </h1>
          </div>
          <Badge color="lime">Publik · tanpa identitas individu</Badge>
        </div>
      </Stagger>

      <Stagger delay={0.06} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile tone="ink" label="Lowongan aktif" value={totalListingsAktif} />
        <StatTile label="Pencari kerja" value={totalJobseekers} />
        <StatTile label="Perusahaan" value={totalCompanies} />
        <StatTile
          tone="lime"
          label={`Skor rata-rata · ${totalApplications} lamaran`}
          value={`${(avgScore._avg.matchScore ?? 0).toFixed(0)}%`}
        />
      </Stagger>

      <Stagger delay={0.12} className="mt-4">
        <Card>
          <h2 className={`${displayFont} mb-4 text-base font-extrabold`}>
            Lowongan aktif per kecamatan
          </h2>
          <div className="flex flex-col gap-2.5">
            {kecamatanCounts.map((k) => (
              <div key={k.kecamatan} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0 truncate font-medium">{k.kecamatan}</span>
                <Bar value={k.count} max={maxKecamatan} tone={DEMAND} />
              </div>
            ))}
          </div>
        </Card>
      </Stagger>

      <Stagger delay={0.18} className="mt-4">
        <Card>
          <h2 className={`${displayFont} text-base font-extrabold`}>Skill: dibutuhkan vs dimiliki</h2>
          <div className="mt-2 mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm ${DEMAND}`} />
              Dibutuhkan lowongan
            </span>
            <span className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm ${SUPPLY}`} />
              Dimiliki pencari kerja
            </span>
          </div>

          {skillComparison.length === 0 ? (
            <p className="text-sm text-[#54675F] dark:text-[#9FB3AC]">Belum ada data.</p>
          ) : (
            <div className="flex flex-col gap-3.5">
              {skillComparison.map((s) => (
                <div key={s.name} className="flex flex-col gap-1.5">
                  <div className="text-sm font-semibold">{s.name}</div>
                  <Bar value={s.demand} max={maxSkill} tone={DEMAND} />
                  <Bar value={s.supply} max={maxSkill} tone={SUPPLY} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </Stagger>

      <Stagger delay={0.24} className="mt-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {statusMeta.map((s) => {
            const count = applicationsByStatus.find((a) => a.status === s.key)?._count._all ?? 0;
            return (
              <div key={s.key} className={`${surfaceCard} p-3.5`}>
                <Badge color={s.color}>{s.label}</Badge>
                <div className={`${displayFont} mt-2 text-2xl font-extrabold tabular-nums`}>
                  {count}
                </div>
              </div>
            );
          })}
        </div>
      </Stagger>
    </div>
  );
}
