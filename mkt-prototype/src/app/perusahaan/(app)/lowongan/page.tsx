import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Badge,
  Button,
  PageHeader,
  EmptyState,
  Stagger,
  surfaceCard,
} from "@/components/ui";
import { IconPlus, IconInbox } from "@/components/icons";

const statusColor: Record<string, "neutral" | "green" | "yellow" | "red"> = {
  MENUNGGU_VERIFIKASI: "yellow",
  AKTIF: "green",
  DITOLAK: "red",
  NONAKTIF: "neutral",
};
const statusLabel: Record<string, string> = {
  MENUNGGU_VERIFIKASI: "Ditinjau",
  AKTIF: "Aktif",
  DITOLAK: "Ditolak",
  NONAKTIF: "Nonaktif",
};

export default async function LowonganSayaPage() {
  const session = await requireRole("COMPANY");
  const company = await prisma.company.findUnique({ where: { userId: session.userId } });
  if (!company) return <p>Perusahaan tidak ditemukan.</p>;

  const listings = await prisma.jobListing.findMany({
    where: { companyId: company.id },
    include: { applications: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Lowongan Saya"
        subtitle={`${listings.length} lowongan`}
        action={
          <Link href="/perusahaan/lowongan/baru">
            <Button variant="accent" size="sm">
              <IconPlus className="h-3.5 w-3.5" /> Pasang
            </Button>
          </Link>
        }
      />

      {listings.length === 0 ? (
        <EmptyState icon={<IconInbox className="h-5 w-5" />} title="Belum ada lowongan" />
      ) : (
        <div className="flex flex-col gap-3">
          {listings.map((l, i) => (
            <Stagger key={l.id} delay={0.06 + Math.min(i, 8) * 0.04}>
              <Link href={`/perusahaan/lowongan/${l.id}`} className="group block">
                <div
                  className={`${surfaceCard} p-4 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate font-bold group-hover:underline">{l.title}</h3>
                      <p className="truncate text-xs text-[#54675F] dark:text-[#9FB3AC]">
                        {l.kecamatan} · {l.jobType.replaceAll("_", " ")}
                      </p>
                    </div>
                    <Badge color={statusColor[l.status]}>{statusLabel[l.status]}</Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#EDEBE2] pt-3 dark:border-[#1F3A33]">
                    <span className="text-xs font-semibold text-[#54675F] dark:text-[#9FB3AC]">
                      {l.applications.length} pelamar
                    </span>
                    {l.catatanAdmin ? (
                      <span className="truncate text-xs text-[#B3303A]">{l.catatanAdmin}</span>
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
