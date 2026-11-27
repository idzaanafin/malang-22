import { prisma } from "@/lib/prisma";
import { setListingStatusAction } from "./actions";
import { Badge, Button, PageHeader, Stagger, surfaceCard } from "@/components/ui";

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

export default async function AdminLowonganPage() {
  const listings = await prisma.jobListing.findMany({
    include: { company: true, requiredSkills: { include: { skill: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  const pending = listings.filter((l) => l.status === "MENUNGGU_VERIFIKASI").length;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Verifikasi Lowongan" subtitle={`${pending} menunggu tindakan`} />

      <div className="flex flex-col gap-3">
        {listings.map((l, i) => (
          <Stagger key={l.id} delay={0.05 + Math.min(i, 8) * 0.04}>
            <div
              className={`${surfaceCard} overflow-hidden p-4 ${
                l.status === "MENUNGGU_VERIFIKASI"
                  ? "border-l-4 border-l-[#C96E00] dark:border-l-[#C9821A]"
                  : ""
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{l.title}</span>
                    <Badge color={statusColor[l.status]}>{statusLabel[l.status]}</Badge>
                  </div>
                  <div className="mt-0.5 truncate text-xs text-[#54675F] dark:text-[#9FB3AC]">
                    {l.company.companyName} · {l.kecamatan} · {l.jobType.replaceAll("_", " ")}
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1">
                {l.requiredSkills.map((rs) => (
                  <Badge key={rs.id} color={rs.wajib ? "blue" : "neutral"}>
                    {rs.skill.name}
                  </Badge>
                ))}
              </div>

              <form
                action={setListingStatusAction}
                className="mt-3 flex flex-col gap-2 border-t border-[#EDEBE2] pt-3 dark:border-[#1F3A33]"
              >
                <input type="hidden" name="listingId" value={l.id} />
                <input
                  name="catatanAdmin"
                  defaultValue={l.catatanAdmin ?? ""}
                  placeholder="Catatan untuk perusahaan (opsional)…"
                  className="w-full rounded-lg border border-[#E3E1D8] bg-[#FBFAF7] px-3 py-2 text-xs outline-none focus:border-[#0F2A24] dark:border-[#1F3A33] dark:bg-[#0F1D19]"
                />
                <div className="flex gap-2">
                  <Button type="submit" name="status" value="AKTIF" size="sm" variant="accent" className="flex-1">
                    Setujui
                  </Button>
                  <Button type="submit" name="status" value="DITOLAK" size="sm" variant="danger" className="flex-1">
                    Tolak
                  </Button>
                  <Button
                    type="submit"
                    name="status"
                    value="NONAKTIF"
                    size="sm"
                    variant="secondary"
                    className="flex-1"
                  >
                    Nonaktif
                  </Button>
                </div>
              </form>
            </div>
          </Stagger>
        ))}
      </div>
    </div>
  );
}
