import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Card,
  Badge,
  PageHeader,
  StatTile,
  EmptyState,
  Button,
  SectionTitle,
  Stagger,
} from "@/components/ui";
import { IconInbox, IconPlus } from "@/components/icons";

export default async function PerusahaanBerandaPage() {
  const session = await requireRole("COMPANY");
  const company = await prisma.company.findUnique({
    where: { userId: session.userId },
    include: { listings: { include: { applications: true } } },
  });
  if (!company) return <p>Perusahaan tidak ditemukan.</p>;

  const aktif = company.listings.filter((l) => l.status === "AKTIF").length;
  const menunggu = company.listings.filter((l) => l.status === "MENUNGGU_VERIFIKASI").length;
  const totalPelamar = company.listings.reduce((s, l) => s + l.applications.length, 0);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={company.companyName}
        subtitle={`${company.industri} · ${company.kecamatan}`}
        action={
          <Badge color={company.verified ? "green" : "yellow"}>
            {company.verified ? "Terverifikasi" : "Menunggu verifikasi"}
          </Badge>
        }
      />

      <Stagger delay={0.06} className="grid grid-cols-3 gap-3">
        <StatTile tone="ink" label="Lowongan aktif" value={aktif} />
        <StatTile label="Menunggu" value={menunggu} />
        <StatTile tone="lime" label="Total pelamar" value={totalPelamar} />
      </Stagger>

      <Stagger delay={0.12}>
        <Card>
          <SectionTitle
            action={
              <Link
                href="/perusahaan/lowongan"
                className="text-sm font-semibold text-[#0F2A24] underline-offset-4 hover:underline dark:text-[#C5F04A]"
              >
                Semua →
              </Link>
            }
          >
            Lowongan terbaru
          </SectionTitle>

          {company.listings.length === 0 ? (
            <EmptyState
              icon={<IconInbox className="h-5 w-5" />}
              title="Belum ada lowongan"
              action={
                <Link href="/perusahaan/lowongan/baru">
                  <Button size="sm" variant="accent">
                    <IconPlus className="h-3.5 w-3.5" /> Pasang lowongan
                  </Button>
                </Link>
              }
            />
          ) : (
            <ul className="flex flex-col divide-y divide-[#EDEBE2] dark:divide-[#1F3A33]">
              {company.listings.slice(0, 5).map((l) => (
                <li key={l.id}>
                  <Link
                    href={`/perusahaan/lowongan/${l.id}`}
                    className="flex items-center justify-between gap-3 py-3 text-sm first:pt-0 last:pb-0 hover:underline"
                  >
                    <span className="truncate font-semibold">{l.title}</span>
                    <span className="shrink-0 text-xs text-[#8A9A94]">
                      {l.applications.length} pelamar
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </Stagger>
    </div>
  );
}
