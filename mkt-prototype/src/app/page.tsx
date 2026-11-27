import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { computeMatch } from "@/lib/matching";
import { displayFont, Button } from "@/components/ui";
import {
  IconBriefcase,
  IconBuilding,
  IconShield,
  IconChart,
  IconArrowRight,
  IconCheck,
  IconTarget,
} from "@/components/icons";

export const dynamic = "force-dynamic";

const portals = [
  {
    href: "/pencari-kerja",
    n: "01",
    title: "Pencari Kerja",
    desc: "Susun profil kompetensi, lihat skor kecocokan tiap lowongan, dapat rekomendasi pelatihan.",
    icon: IconBriefcase,
  },
  {
    href: "/perusahaan",
    n: "02",
    title: "Perusahaan",
    desc: "Pasang lowongan dengan syarat skill, pelamar otomatis terurut dari yang paling cocok.",
    icon: IconBuilding,
  },
  {
    href: "/admin",
    n: "03",
    title: "Admin Disnaker",
    desc: "Verifikasi perusahaan dan lowongan, kelola katalog skill baku dan program pelatihan.",
    icon: IconShield,
  },
  {
    href: "/dashboard-agregat",
    n: "04",
    title: "Dashboard Agregat",
    desc: "Statistik ketenagakerjaan per kecamatan dan per skill, tanpa identitas individu.",
    icon: IconChart,
  },
];

const riset = [
  { angka: "5,69%", ket: "TPT Kota Malang 2025", sub: "di atas Jatim 3,88% & nasional 4,85%" },
  { angka: "≈2×", ket: "Pelamar per lowongan", sub: "job fair 2026: 3.480 pendaftar, 1.697 lowongan" },
  { angka: "7,24%", ket: "TPT lulusan SMK", sub: "lebih tinggi dari SMA 5,14% — indikasi skill mismatch" },
];

const langkah = [
  { n: "01", t: "Profil kompetensi", d: "Pencari kerja mendaftarkan skill dari katalog baku Disnaker." },
  { n: "02", t: "Skor transparan", d: "Skill wajib menyumbang 70% skor, skill plus 30%. Tanpa AI, bisa dijelaskan." },
  { n: "03", t: "Tutup selisihnya", d: "Skill yang belum dimiliki langsung dipetakan ke program pelatihan." },
];

const demoAccounts = [
  { role: "Pencari kerja", email: "dedi@contoh.id", pass: "jobseeker123" },
  { role: "Perusahaan", email: "teknologinusantara@contoh.id", pass: "company123" },
  { role: "Admin", email: "admin@disnaker.malangkota.go.id", pass: "admin123" },
];

/**
 * Contoh hidup di hero: pasangan profil↔lowongan dengan skor tertinggi yang MASIH
 * punya skill kurang. Pasangan 100% tidak dipakai karena justru menyembunyikan
 * gap — padahal gap itu yang dijawab rekomendasi pelatihan.
 */
async function getContohPencocokan() {
  const [profiles, listings] = await Promise.all([
    prisma.jobSeekerProfile.findMany({ include: { skills: { include: { skill: true } } } }),
    prisma.jobListing.findMany({
      where: { status: "AKTIF" },
      include: { company: true, requiredSkills: { include: { skill: true } } },
    }),
  ]);

  type Contoh = {
    score: number;
    pendidikan: string;
    jurusan: string | null;
    kecamatan: string;
    judul: string;
    skills: { name: string; owned: boolean; wajib: boolean }[];
  };

  const kandidat: Contoh[] = [];

  for (const p of profiles) {
    const owned = new Set(p.skills.map((s) => s.skillId));
    if (owned.size === 0) continue;
    for (const l of listings) {
      if (l.requiredSkills.length === 0) continue;
      const m = computeMatch(
        [...owned],
        l.requiredSkills.map((rs) => ({ skillId: rs.skillId, wajib: rs.wajib }))
      );
      kandidat.push({
        score: m.score,
        pendidikan: p.pendidikan,
        jurusan: p.jurusan,
        kecamatan: p.kecamatan,
        judul: l.title,
        skills: l.requiredSkills.map((rs) => ({
          name: rs.skill.name,
          owned: owned.has(rs.skillId),
          wajib: rs.wajib,
        })),
      });
    }
  }

  if (kandidat.length === 0) return null;
  kandidat.sort((a, b) => b.score - a.score);
  // Utamakan yang masih menyisakan gap supaya mekanismenya terlihat.
  return kandidat.find((k) => k.skills.some((s) => !s.owned)) ?? kandidat[0];
}

export default async function Home() {
  const [lowongan, pencariKerja, perusahaan, pelatihan, demandRaw, skillNames, contoh] =
    await Promise.all([
      prisma.jobListing.count({ where: { status: "AKTIF" } }),
      prisma.jobSeekerProfile.count(),
      prisma.company.count({ where: { verified: true } }),
      prisma.trainingProgram.count(),
      prisma.listingSkill.groupBy({
        by: ["skillId"],
        where: { listing: { status: "AKTIF" } },
        _count: { _all: true },
      }),
      prisma.skill.findMany(),
      getContohPencocokan(),
    ]);

  const nameById = new Map(skillNames.map((s) => [s.id, s.name]));
  const skillTicker = demandRaw
    .sort((a, b) => b._count._all - a._count._all)
    .map((d) => nameById.get(d.skillId))
    .filter((v): v is string => Boolean(v));
  const ticker = skillTicker.length > 0 ? skillTicker : skillNames.map((s) => s.name);

  const stats = [
    { v: lowongan, l: "Lowongan aktif" },
    { v: pencariKerja, l: "Pencari kerja" },
    { v: perusahaan, l: "Perusahaan" },
    { v: pelatihan, l: "Program pelatihan" },
  ];

  return (
    <div className="flex min-h-full flex-col">
      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden bg-[#0F2A24] text-white dark:bg-[#0C1F1A]">
        <div
          className="pointer-events-none absolute -top-32 -right-20 h-96 w-96 rounded-full bg-[#C5F04A]/15 blur-3xl"
          style={{ animation: "floatSlow 11s ease-in-out infinite" }}
        />

        {/* bar atas */}
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C5F04A] text-sm font-extrabold text-[#0F2A24]">
              M
            </span>
            <span className={`${displayFont} font-extrabold`}>MKT</span>
          </div>
          <Link href="/masuk">
            <Button size="sm" variant="accent">
              Masuk
            </Button>
          </Link>
        </div>

        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 pt-8 pb-16 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pt-14 lg:pb-24">
          {/* kiri: judul */}
          <div
            className="opacity-0 lg:col-span-7"
            style={{ animation: "fadeUp 0.5s ease-out forwards" }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-[11px] font-bold tracking-wider text-[#C5F04A] uppercase">
              Smart City · Kota Malang
            </span>

            <h1
              className={`${displayFont} mt-6 text-[2.75rem] leading-[0.98] font-extrabold tracking-tight text-balance sm:text-6xl lg:text-7xl`}
            >
              Kompetensi
              <br />
              bertemu
              <br />
              <span className="text-[#C5F04A]">peluang.</span>
            </h1>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-white/60 sm:text-base">
              Pencocokan skill pencari kerja dengan kebutuhan industri Kota Malang — beserta
              pelatihan untuk menutup selisihnya.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard-agregat">
                <Button variant="accent">
                  Lihat data publik <IconArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="#portal">
                <Button variant="secondary" className="!bg-white/10 !text-white hover:!bg-white/20">
                  Jelajahi portal
                </Button>
              </Link>
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-7 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.l}>
                  <dt className={`${displayFont} text-3xl font-extrabold text-[#C5F04A]`}>{s.v}</dt>
                  <dd className="mt-0.5 text-[11px] leading-tight text-white/45">{s.l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* kanan: contoh pencocokan nyata */}
          {contoh ? (
            <div
              className="opacity-0 lg:col-span-5 lg:pt-10"
              style={{ animation: "fadeUp 0.55s ease-out 0.15s forwards" }}
            >
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm sm:p-6">
                <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-white/40 uppercase">
                  <IconTarget className="h-3.5 w-3.5" />
                  Contoh pencocokan
                </div>

                <div className="mt-5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-xs text-white/40">Pencari kerja</div>
                    <div className="truncate font-bold">
                      Lulusan {contoh.pendidikan}
                      {contoh.jurusan ? ` ${contoh.jurusan}` : ""}
                    </div>
                    <div className="text-xs text-white/40">Kec. {contoh.kecamatan}</div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`${displayFont} text-5xl leading-none font-extrabold text-[#C5F04A] tabular-nums`}
                    >
                      {contoh.score.toFixed(0)}
                      <span className="text-2xl">%</span>
                    </div>
                    <div className="text-[10px] tracking-wider text-white/40 uppercase">cocok</div>
                  </div>
                </div>

                <div className="my-5 flex items-center gap-3">
                  <span className="h-px flex-1 bg-white/10" />
                  <IconArrowRight className="h-4 w-4 rotate-90 text-white/25" />
                  <span className="h-px flex-1 bg-white/10" />
                </div>

                <div className="text-xs text-white/40">Lowongan</div>
                <div className="truncate font-bold">{contoh.judul}</div>

                <ul className="mt-4 flex flex-col gap-1.5">
                  {contoh.skills.map((s) => (
                    <li
                      key={s.name}
                      className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm ${
                        s.owned ? "bg-[#C5F04A]/15 text-[#C5F04A]" : "bg-white/5 text-white/40"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {s.owned ? (
                          <IconCheck className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-current opacity-50" />
                        )}
                        <span className="truncate">{s.name}</span>
                      </span>
                      <span className="shrink-0 text-[10px] font-bold tracking-wide uppercase opacity-60">
                        {s.wajib ? "wajib" : "plus"}
                      </span>
                    </li>
                  ))}
                </ul>

                <p className="mt-4 text-[11px] leading-relaxed text-white/35">
                  Skor rule-based: skill wajib 70%, skill plus 30%. Identitas pelamar disamarkan.
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* ticker skill */}
        {ticker.length > 0 ? (
          <div className="relative flex overflow-hidden border-y border-white/10 py-3.5">
            <div
              className="flex shrink-0 gap-8 pr-8 whitespace-nowrap"
              style={{ animation: "marquee 32s linear infinite" }}
            >
              {[...ticker, ...ticker].map((name, i) => (
                <span
                  key={i}
                  className="flex items-center gap-8 text-sm font-semibold tracking-wide text-white/35 uppercase"
                >
                  {name}
                  <span className="text-[#C5F04A]">✳</span>
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* ---------- LATAR MASALAH ---------- */}
      <section className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="mb-3 h-1 w-10 rounded-full bg-[#C5F04A]" />
            <h2 className={`${displayFont} text-3xl font-extrabold tracking-tight text-balance`}>
              Ekonomi tumbuh, pengangguran bertahan
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#54675F] dark:text-[#9FB3AC]">
              Isu prioritas hasil analisis APKL–USG kelompok 22, divalidasi ke data BPS dan
              pemberitaan Disnaker Kota Malang.
            </p>
          </div>

          <div className="grid gap-px overflow-hidden rounded-2xl bg-[#E3E1D8] sm:grid-cols-3 lg:col-span-8 dark:bg-[#1F3A33]">
            {riset.map((r) => (
              <div key={r.ket} className="bg-[#F6F5F0] p-6 dark:bg-[#0A1512]">
                <div
                  className={`${displayFont} text-4xl font-extrabold tracking-tight text-[#0F2A24] tabular-nums dark:text-[#C5F04A]`}
                >
                  {r.angka}
                </div>
                <div className="mt-2 text-sm font-bold">{r.ket}</div>
                <div className="mt-1 text-xs leading-relaxed text-[#54675F] dark:text-[#9FB3AC]">
                  {r.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CARA KERJA ---------- */}
      <section className="bg-white py-16 lg:py-24 dark:bg-[#0F1D19]">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <h2 className={`${displayFont} text-3xl font-extrabold tracking-tight`}>Cara kerjanya</h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-[#E3E1D8] md:grid-cols-3 dark:bg-[#1F3A33]">
            {langkah.map((s) => (
              <div key={s.n} className="group bg-white p-7 dark:bg-[#0F1D19]">
                <div
                  className={`${displayFont} text-5xl font-extrabold text-[#E3E1D8] transition-colors duration-200 group-hover:text-[#C5F04A] dark:text-[#1F3A33]`}
                >
                  {s.n}
                </div>
                <h3 className={`${displayFont} mt-4 text-lg font-extrabold`}>{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#54675F] dark:text-[#9FB3AC]">
                  {s.d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- PORTAL ---------- */}
      <section id="portal" className="mx-auto w-full max-w-6xl scroll-mt-6 px-5 py-16 sm:px-8 lg:py-24">
        <h2 className={`${displayFont} text-3xl font-extrabold tracking-tight`}>Empat portal</h2>
        <p className="mt-2 text-sm text-[#54675F] dark:text-[#9FB3AC]">
          Satu sistem, empat sudut pandang pemangku kepentingan.
        </p>

        <div className="mt-8 border-t border-[#E3E1D8] dark:border-[#1F3A33]">
          {portals.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className="group flex items-center gap-4 border-b border-[#E3E1D8] py-6 transition-colors sm:gap-6 dark:border-[#1F3A33]"
            >
              <span
                className={`${displayFont} w-8 shrink-0 text-sm font-extrabold text-[#B4B1A4] transition-colors group-hover:text-[#0F2A24] dark:group-hover:text-[#C5F04A]`}
              >
                {p.n}
              </span>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDEBE2] text-[#0F2A24] transition-all duration-200 group-hover:scale-110 group-hover:bg-[#C5F04A] dark:bg-[#1C322C] dark:text-[#C5F04A] dark:group-hover:text-[#0F2A24]">
                <p.icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`${displayFont} block text-lg font-extrabold transition-transform duration-200 group-hover:translate-x-1`}
                >
                  {p.title}
                </span>
                <span className="mt-0.5 block text-sm text-[#54675F] dark:text-[#9FB3AC]">
                  {p.desc}
                </span>
              </span>
              <IconArrowRight className="h-5 w-5 shrink-0 text-[#C8C5B8] transition-transform duration-200 group-hover:translate-x-1.5 group-hover:text-[#0F2A24] dark:group-hover:text-[#C5F04A]" />
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- AKUN DEMO + FOOTER ---------- */}
      <footer className="bg-[#0F2A24] text-white dark:bg-[#0C1F1A]">
        <div className="mx-auto w-full max-w-6xl px-5 py-14 sm:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-4">
              <div className="mb-3 h-1 w-10 rounded-full bg-[#C5F04A]" />
              <h2 className={`${displayFont} text-2xl font-extrabold`}>Akun demo</h2>
              <p className="mt-2 text-sm text-white/50">
                Pakai kredensial ini untuk mencoba tiap peran.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-8">
              {demoAccounts.map((a) => (
                <div
                  key={a.email}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:border-[#C5F04A]/40"
                >
                  <div className="text-[11px] font-bold tracking-wider text-[#C5F04A] uppercase">
                    {a.role}
                  </div>
                  <div className="mt-2 truncate font-mono text-xs text-white/80">{a.email}</div>
                  <div className="font-mono text-xs text-white/40">{a.pass}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/35">
            <span>Malang Kerja Terhubung — prototipe praktikum Smart City</span>
            <span>Kelompok 22 · Kota Malang</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
