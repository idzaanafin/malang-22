import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateApplicationStatusAction } from "./actions";
import {
  Card,
  Badge,
  ScoreBar,
  PageHeader,
  EmptyState,
  SectionTitle,
  Stagger,
  displayFont,
} from "@/components/ui";
import { IconInbox } from "@/components/icons";

const listingStatusColor: Record<string, "neutral" | "green" | "yellow" | "red"> = {
  MENUNGGU_VERIFIKASI: "yellow",
  AKTIF: "green",
  DITOLAK: "red",
  NONAKTIF: "neutral",
};
const listingStatusLabel: Record<string, string> = {
  MENUNGGU_VERIFIKASI: "Ditinjau",
  AKTIF: "Aktif",
  DITOLAK: "Ditolak",
  NONAKTIF: "Nonaktif",
};

const appStatusOptions = ["DIAJUKAN", "DILIHAT", "WAWANCARA", "DITERIMA", "DITOLAK"];
const appStatusColor: Record<string, "neutral" | "green" | "yellow" | "red" | "blue"> = {
  DIAJUKAN: "neutral",
  DILIHAT: "blue",
  WAWANCARA: "yellow",
  DITERIMA: "green",
  DITOLAK: "red",
};

export default async function LowonganDetailPerusahaanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireRole("COMPANY");
  const { id } = await params;

  const company = await prisma.company.findUnique({ where: { userId: session.userId } });
  if (!company) return <p>Perusahaan tidak ditemukan.</p>;

  const listing = await prisma.jobListing.findFirst({
    where: { id, companyId: company.id },
    include: { requiredSkills: { include: { skill: true } } },
  });
  if (!listing) notFound();

  const applications = await prisma.application.findMany({
    where: { listingId: listing.id },
    include: { profile: { include: { skills: { include: { skill: true } } } } },
    orderBy: { matchScore: "desc" },
  });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={listing.title}
        subtitle={`${listing.kecamatan} · ${listing.jobType.replaceAll("_", " ")}`}
        action={
          <Badge color={listingStatusColor[listing.status]}>
            {listingStatusLabel[listing.status]}
          </Badge>
        }
      />

      <Stagger delay={0.06}>
        <Card>
          {listing.catatanAdmin ? (
            <p className="mb-3 rounded-xl bg-[#FBDFE0] px-3 py-2 text-sm text-[#9E2A32] dark:bg-rose-500/10 dark:text-rose-300">
              Catatan admin: {listing.catatanAdmin}
            </p>
          ) : null}
          <p className="text-sm leading-relaxed text-[#54675F] dark:text-[#9FB3AC]">
            {listing.deskripsi}
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {listing.requiredSkills.map((rs) => (
              <Badge key={rs.id} color={rs.wajib ? "blue" : "neutral"}>
                {rs.skill.name}
                {rs.wajib ? "" : " · plus"}
              </Badge>
            ))}
          </div>
        </Card>
      </Stagger>

      <Stagger delay={0.12}>
        <Card>
          <SectionTitle>Pelamar ({applications.length})</SectionTitle>

          {applications.length === 0 ? (
            <EmptyState icon={<IconInbox className="h-5 w-5" />} title="Belum ada pelamar" />
          ) : (
            <div className="flex flex-col gap-3">
              {applications.map((app, i) => (
                <div
                  key={app.id}
                  className="rounded-xl border border-[#E3E1D8] p-3.5 dark:border-[#1F3A33]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`${displayFont} flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EDEBE2] text-xs font-extrabold dark:bg-[#1C322C]`}
                      >
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-bold">{app.profile.fullName}</div>
                        <div className="truncate text-xs text-[#54675F] dark:text-[#9FB3AC]">
                          {app.profile.pendidikan}
                          {app.profile.jurusan ? ` · ${app.profile.jurusan}` : ""} ·{" "}
                          {app.profile.kecamatan}
                        </div>
                      </div>
                    </div>
                    <ScoreBar score={app.matchScore} />
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {app.profile.skills.map((s) => (
                      <Badge key={s.id} color="neutral">
                        {s.skill.name}
                      </Badge>
                    ))}
                  </div>

                  <form
                    action={updateApplicationStatusAction}
                    className="mt-3 flex items-center gap-2 border-t border-[#EDEBE2] pt-3 dark:border-[#1F3A33]"
                  >
                    <input type="hidden" name="applicationId" value={app.id} />
                    <input type="hidden" name="listingId" value={listing.id} />
                    <Badge color={appStatusColor[app.status]}>{app.status}</Badge>
                    <select
                      name="status"
                      defaultValue={app.status}
                      className="ml-auto rounded-lg border border-[#E3E1D8] bg-white px-2 py-1.5 text-xs font-semibold dark:border-[#1F3A33] dark:bg-[#0F1D19]"
                    >
                      {appStatusOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0F2A24] px-3 py-1.5 text-xs font-bold text-white transition active:scale-95 dark:bg-[#C5F04A] dark:text-[#0F2A24]"
                    >
                      Simpan
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </Card>
      </Stagger>
    </div>
  );
}
