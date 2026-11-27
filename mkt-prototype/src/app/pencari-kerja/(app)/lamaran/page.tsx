import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Badge,
  ScoreBar,
  PageHeader,
  EmptyState,
  Button,
  Stagger,
  surfaceCard,
} from "@/components/ui";
import { IconInbox } from "@/components/icons";

const statusColor: Record<string, "neutral" | "green" | "yellow" | "red" | "blue"> = {
  DIAJUKAN: "neutral",
  DILIHAT: "blue",
  WAWANCARA: "yellow",
  DITERIMA: "green",
  DITOLAK: "red",
};

export default async function LamaranSayaPage() {
  const session = await requireRole("JOBSEEKER");
  const profile = await prisma.jobSeekerProfile.findUnique({
    where: { userId: session.userId },
  });
  if (!profile) return <p>Profil tidak ditemukan.</p>;

  const applications = await prisma.application.findMany({
    where: { profileId: profile.id },
    include: { listing: { include: { company: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Lamaran Saya" subtitle={`${applications.length} lamaran terkirim`} />

      {applications.length === 0 ? (
        <EmptyState
          icon={<IconInbox className="h-5 w-5" />}
          title="Belum ada lamaran"
          action={
            <Link href="/pencari-kerja/lowongan">
              <Button size="sm">Cari lowongan</Button>
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {applications.map((app, i) => (
            <Stagger key={app.id} delay={0.06 + Math.min(i, 8) * 0.04}>
              <Link href={`/pencari-kerja/lowongan/${app.listingId}`} className="group block">
                <div
                  className={`${surfaceCard} flex items-center gap-3 p-4 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold group-hover:underline">
                      {app.listing.title}
                    </div>
                    <div className="truncate text-xs text-[#54675F] dark:text-[#9FB3AC]">
                      {app.listing.company.companyName} · {app.listing.kecamatan}
                    </div>
                    <div className="mt-2">
                      <Badge color={statusColor[app.status]}>{app.status}</Badge>
                    </div>
                  </div>
                  <ScoreBar score={app.matchScore} />
                </div>
              </Link>
            </Stagger>
          ))}
        </div>
      )}
    </div>
  );
}
