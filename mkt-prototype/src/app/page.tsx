import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { displayFont } from "@/components/ui";
import {
  IconArrowRight,
  IconBriefcase,
  IconBuilding,
  IconChart,
  IconShield,
} from "@/components/icons";

export const dynamic = "force-dynamic";

const portals = [
  {
    href: "/pencari-kerja",
    registerHref: "/pencari-kerja/daftar",
    title: "Pencari kerja",
    description: "Buat profil kompetensi, cari lowongan, dan pantau lamaran.",
    icon: IconBriefcase,
  },
  {
    href: "/perusahaan",
    registerHref: "/perusahaan/daftar",
    title: "Perusahaan",
    description: "Daftarkan perusahaan, kelola lowongan, dan tinjau pelamar.",
    icon: IconBuilding,
  },
  {
    href: "/admin",
    title: "Admin Disnaker",
    description: "Verifikasi perusahaan dan lowongan, kelola skill serta pelatihan.",
    icon: IconShield,
  },
  {
    href: "/dashboard-agregat",
    title: "Dashboard agregat",
    description: "Lihat ringkasan ketenagakerjaan tanpa identitas individu.",
    icon: IconChart,
  },
];

export default async function Home() {
  const [activeListings, jobseekers, verifiedCompanies, trainingPrograms] = await Promise.all([
    prisma.jobListing.count({ where: { status: "AKTIF" } }),
    prisma.jobSeekerProfile.count(),
    prisma.company.count({ where: { verified: true } }),
    prisma.trainingProgram.count(),
  ]);

  const stats = [
    { label: "Lowongan aktif", value: activeListings },
    { label: "Pencari kerja", value: jobseekers },
    { label: "Perusahaan terverifikasi", value: verifiedCompanies },
    { label: "Program pelatihan", value: trainingPrograms },
  ];

  return (
    <main className="flex min-h-full flex-col">
      <header className="flex items-center justify-between gap-4 bg-[#0F2A24] px-5 py-5 text-white sm:px-8">
        <Link href="/" className={`${displayFont} flex items-center gap-2.5 font-extrabold`}>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C5F04A] text-[#0F2A24]">
            M
          </span>
          Malang Kerja Terhubung
        </Link>
        <Link
          href="/masuk"
          className="rounded-xl bg-[#C5F04A] px-4 py-2 text-sm font-bold text-[#0F2A24] transition hover:bg-white"
        >
          Masuk
        </Link>
      </header>

      <section className="bg-[#0F2A24] px-5 pt-12 pb-14 text-white sm:px-8 sm:pt-20 sm:pb-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#C5F04A] uppercase">
            Layanan ketenagakerjaan · Kota Malang
          </p>
          <h1 className={`${displayFont} mt-5 max-w-3xl text-4xl leading-tight font-extrabold sm:text-6xl`}>
            Kompetensi bertemu peluang.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/65 sm:text-base">
            Hubungkan pencari kerja dengan lowongan dan pelatihan, serta dukung perusahaan dan
            Disnaker mengelola prosesnya dalam satu platform.
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-5 border-t border-white/10 pt-6 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className={`${displayFont} text-3xl font-extrabold text-[#C5F04A]`}>
                  {stat.value}
                </dt>
                <dd className="mt-1 text-xs text-white/55">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#54675F] uppercase dark:text-[#9FB3AC]">
              Akses berdasarkan peran
            </p>
            <h2 className={`${displayFont} mt-2 text-2xl font-extrabold sm:text-3xl`}>
              Pilih portal Anda
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#54675F] dark:text-[#9FB3AC]">
            Setiap akun hanya dapat mengakses halaman sesuai perannya. Belum punya akun? Daftar
            sebagai pencari kerja atau perusahaan.
          </p>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {portals.map((portal) => (
            <article
              key={portal.href}
              className="rounded-2xl border border-[#E3E1D8] bg-white p-5 dark:border-[#1F3A33] dark:bg-[#132420]"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDEBE2] text-[#0F2A24] dark:bg-[#1C322C] dark:text-[#C5F04A]">
                  <portal.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className={`${displayFont} text-lg font-extrabold`}>{portal.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#54675F] dark:text-[#9FB3AC]">
                    {portal.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-4 text-sm font-bold">
                    <Link
                      href={portal.href}
                      className="inline-flex items-center gap-1 text-[#0F2A24] hover:underline dark:text-[#C5F04A]"
                    >
                      Buka portal <IconArrowRight className="h-4 w-4" />
                    </Link>
                    {portal.registerHref ? (
                      <Link
                        href={portal.registerHref}
                        className="text-[#54675F] hover:underline dark:text-[#9FB3AC]"
                      >
                        Daftar
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-[#E3E1D8] px-5 py-5 text-center text-xs text-[#54675F] dark:border-[#1F3A33] dark:text-[#9FB3AC]">
        Malang Kerja Terhubung · Kota Malang
      </footer>
    </main>
  );
}
