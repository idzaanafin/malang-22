import { ReactNode } from "react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app-shell";
import { IconHome, IconBriefcase, IconPlus } from "@/components/icons";

export default async function PerusahaanLayout({ children }: { children: ReactNode }) {
  const session = await requireRole("COMPANY");
  const company = await prisma.company.findUnique({ where: { userId: session.userId } });

  return (
    <AppShell
      portalName="Perusahaan"
      identity={company?.companyName ?? ""}
      links={[
        { href: "/perusahaan", label: "Beranda", short: "Beranda", icon: <IconHome className="h-5 w-5" /> },
        { href: "/perusahaan/lowongan", label: "Lowongan Saya", short: "Lowongan", icon: <IconBriefcase className="h-5 w-5" /> },
        { href: "/perusahaan/lowongan/baru", label: "Pasang Lowongan", short: "Pasang", icon: <IconPlus className="h-5 w-5" /> },
      ]}
    >
      {children}
    </AppShell>
  );
}
