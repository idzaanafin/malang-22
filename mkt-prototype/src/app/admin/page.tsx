import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StatTile, PageHeader, Stagger, Card, SectionTitle } from "@/components/ui";
import { IconArrowRight, IconBuilding, IconBriefcase } from "@/components/icons";

export default async function AdminBerandaPage() {
  const [
    companiesUnverified,
    listingsPending,
    totalJobseekers,
    totalCompanies,
    totalApplications,
    totalListings,
  ] = await Promise.all([
    prisma.company.count({ where: { verified: false } }),
    prisma.jobListing.count({ where: { status: "MENUNGGU_VERIFIKASI" } }),
    prisma.jobSeekerProfile.count(),
    prisma.company.count(),
    prisma.application.count(),
    prisma.jobListing.count(),
  ]);

  const antrian = [
    {
      href: "/admin/lowongan",
      label: "Lowongan menunggu verifikasi",
      count: listingsPending,
      icon: IconBriefcase,
    },
    {
      href: "/admin/perusahaan",
      label: "Perusahaan belum diverifikasi",
      count: companiesUnverified,
      icon: IconBuilding,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Ringkasan" subtitle="Disnaker PMPTSP Kota Malang" />

      {/* Antrian kerja — yang butuh tindakan didahulukan */}
      <Stagger delay={0.06} className="grid gap-3 sm:grid-cols-2">
        {antrian.map((a) => (
          <Link key={a.href} href={a.href} className="group">
            <div
              className={`flex items-center gap-4 rounded-2xl p-4 transition-all duration-200 group-hover:-translate-y-0.5 ${
                a.count > 0
                  ? "bg-[#C5F04A] text-[#0F2A24]"
                  : "border border-[#E3E1D8] bg-white dark:border-[#1F3A33] dark:bg-[#132420]"
              }`}
            >
              <a.icon className="h-6 w-6 shrink-0 opacity-70" />
              <div className="min-w-0 flex-1">
                <div className="font-[family-name:var(--font-display)] text-3xl font-extrabold tabular-nums">
                  {a.count}
                </div>
                <div className="truncate text-xs font-medium opacity-70">{a.label}</div>
              </div>
              <IconArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </Stagger>

      <Stagger delay={0.14}>
        <Card>
          <SectionTitle>Statistik platform</SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile label="Pencari kerja" value={totalJobseekers} />
            <StatTile label="Perusahaan" value={totalCompanies} />
            <StatTile label="Lowongan" value={totalListings} />
            <StatTile label="Lamaran" value={totalApplications} />
          </div>
        </Card>
      </Stagger>
    </div>
  );
}
