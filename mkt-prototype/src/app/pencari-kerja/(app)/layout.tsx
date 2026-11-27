import { ReactNode } from "react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/app-shell";
import { IconHome, IconSearch, IconInbox, IconUser } from "@/components/icons";

export default async function PencariKerjaLayout({ children }: { children: ReactNode }) {
  const session = await requireRole("JOBSEEKER");
  const profile = await prisma.jobSeekerProfile.findUnique({
    where: { userId: session.userId },
  });

  return (
    <AppShell
      portalName="Pencari Kerja"
      identity={profile?.fullName ?? ""}
      links={[
        { href: "/pencari-kerja", label: "Beranda", short: "Beranda", icon: <IconHome className="h-5 w-5" /> },
        { href: "/pencari-kerja/lowongan", label: "Cari Lowongan", short: "Lowongan", icon: <IconSearch className="h-5 w-5" /> },
        { href: "/pencari-kerja/lamaran", label: "Lamaran Saya", short: "Lamaran", icon: <IconInbox className="h-5 w-5" /> },
        { href: "/pencari-kerja/profil", label: "Profil", short: "Profil", icon: <IconUser className="h-5 w-5" /> },
      ]}
    >
      {children}
    </AppShell>
  );
}
