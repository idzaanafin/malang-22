import { prisma } from "@/lib/prisma";
import { toggleCompanyVerifiedAction } from "./actions";
import { Badge, Button, PageHeader, Stagger, surfaceCard } from "@/components/ui";

export default async function AdminPerusahaanPage() {
  const companies = await prisma.company.findMany({
    include: { listings: true, user: true },
    orderBy: [{ verified: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Perusahaan" subtitle={`${companies.length} terdaftar`} />

      <div className="flex flex-col gap-3">
        {companies.map((c, i) => (
          <Stagger key={c.id} delay={0.05 + Math.min(i, 8) * 0.04}>
            <div className={`${surfaceCard} p-4`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{c.companyName}</span>
                    <Badge color={c.verified ? "green" : "yellow"}>
                      {c.verified ? "Terverifikasi" : "Belum"}
                    </Badge>
                  </div>
                  <div className="mt-0.5 truncate text-xs text-[#54675F] dark:text-[#9FB3AC]">
                    {c.industri} · {c.kecamatan}
                  </div>
                  <div className="truncate font-mono text-xs text-[#8A9A94]">{c.user.email}</div>
                </div>
                <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
                  <span className="text-xs text-[#8A9A94] sm:hidden">
                    {c.listings.length} lowongan
                  </span>
                  <form action={toggleCompanyVerifiedAction}>
                    <input type="hidden" name="companyId" value={c.id} />
                    <input type="hidden" name="verified" value={String(c.verified)} />
                    <Button type="submit" size="sm" variant={c.verified ? "secondary" : "accent"}>
                      {c.verified ? "Batalkan" : "Verifikasi"}
                    </Button>
                  </form>
                </div>
              </div>
            </div>
          </Stagger>
        ))}
      </div>
    </div>
  );
}
