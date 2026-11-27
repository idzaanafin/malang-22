import { ReactNode } from "react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app-shell";
import {
  IconHome,
  IconBuilding,
  IconBriefcase,
  IconSparkle,
  IconBook,
} from "@/components/icons";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await requireRole("ADMIN");
  const user = await prisma.user.findUnique({ where: { id: session.userId } });

  return (
    <AppShell
      portalName="Admin Disnaker"
      identity={user?.adminName ?? user?.email ?? ""}
      links={[
        { href: "/admin", label: "Beranda", short: "Beranda", icon: <IconHome className="h-5 w-5" /> },
        { href: "/admin/perusahaan", label: "Perusahaan", short: "Usaha", icon: <IconBuilding className="h-5 w-5" /> },
        { href: "/admin/lowongan", label: "Lowongan", short: "Lowongan", icon: <IconBriefcase className="h-5 w-5" /> },
        { href: "/admin/skill", label: "Katalog Skill", short: "Skill", icon: <IconSparkle className="h-5 w-5" /> },
        { href: "/admin/pelatihan", label: "Katalog Pelatihan", short: "Latihan", icon: <IconBook className="h-5 w-5" /> },
      ]}
    >
      {children}
    </AppShell>
  );
}
