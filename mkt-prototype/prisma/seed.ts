import "dotenv/config";
import { PrismaClient, Role, JobType, ListingStatus } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const KECAMATAN = ["Klojen", "Blimbing", "Sukun", "Lowokwaru", "Kedungkandang"];

async function hash(pw: string) {
  return bcrypt.hash(pw, 10);
}

async function main() {
  console.log("Menghapus data lama...");
  await prisma.application.deleteMany();
  await prisma.listingSkill.deleteMany();
  await prisma.jobListing.deleteMany();
  await prisma.jobSeekerSkill.deleteMany();
  await prisma.trainingSkill.deleteMany();
  await prisma.trainingProgram.deleteMany();
  await prisma.jobSeekerProfile.deleteMany();
  await prisma.company.deleteMany();
  await prisma.skill.deleteMany();
  await prisma.user.deleteMany();

  console.log("Membuat katalog skill baku...");
  const skillDefs: { name: string; kategori: string }[] = [
    { name: "Pelayanan Pelanggan", kategori: "Soft Skill" },
    { name: "Komunikasi", kategori: "Soft Skill" },
    { name: "Kepemimpinan Tim", kategori: "Soft Skill" },
    { name: "Manajemen Waktu", kategori: "Soft Skill" },
    { name: "Bahasa Inggris Dasar", kategori: "Soft Skill" },
    { name: "Kasir & Operasional Ritel", kategori: "Teknis" },
    { name: "Microsoft Office", kategori: "Administratif" },
    { name: "Administrasi Perkantoran", kategori: "Administratif" },
    { name: "Akuntansi Dasar", kategori: "Administratif" },
    { name: "Desain Grafis", kategori: "Teknis" },
    { name: "Media Sosial & Digital Marketing", kategori: "Teknis" },
    { name: "Pemrograman Web Dasar", kategori: "Teknis" },
    { name: "Teknisi Komputer & Jaringan", kategori: "Teknis" },
    { name: "Pengelasan", kategori: "Teknis" },
    { name: "Tata Boga", kategori: "Teknis" },
    { name: "Perhotelan & Housekeeping", kategori: "Teknis" },
  ];
  const skills: Record<string, string> = {};
  for (const s of skillDefs) {
    const created = await prisma.skill.create({ data: s });
    skills[s.name] = created.id;
  }

  console.log("Membuat katalog pelatihan (rekomendasi menutup skill gap)...");
  const trainingDefs: {
    title: string;
    penyelenggara: string;
    deskripsi: string;
    durasi: string;
    moda: string;
    skillNames: string[];
  }[] = [
    {
      title: "Pelatihan Teknisi Komputer & Jaringan Dasar",
      penyelenggara: "BLK Kota Malang",
      deskripsi:
        "Pelatihan instalasi, konfigurasi jaringan lokal, dan troubleshooting perangkat komputer untuk lulusan SMK/SMA.",
      durasi: "10 hari",
      moda: "Luring",
      skillNames: ["Teknisi Komputer & Jaringan"],
    },
    {
      title: "Kursus Dasar Pemrograman Web",
      penyelenggara: "BLK Kota Malang bersama mitra vokasi",
      deskripsi:
        "Pengenalan HTML, CSS, JavaScript dasar, dan alur kerja membangun halaman web sederhana.",
      durasi: "15 hari",
      moda: "Hybrid",
      skillNames: ["Pemrograman Web Dasar"],
    },
    {
      title: "Pelatihan Customer Service & Pelayanan Prima",
      penyelenggara: "Disnaker PMPTSP Kota Malang",
      deskripsi:
        "Teknik komunikasi, penanganan keluhan, dan standar pelayanan untuk sektor ritel dan jasa.",
      durasi: "5 hari",
      moda: "Luring",
      skillNames: ["Pelayanan Pelanggan", "Komunikasi"],
    },
    {
      title: "Pelatihan Microsoft Office & Administrasi Perkantoran",
      penyelenggara: "BLK Kota Malang",
      deskripsi:
        "Penggunaan Word, Excel, dan tata kelola arsip/administrasi perkantoran modern.",
      durasi: "7 hari",
      moda: "Luring",
      skillNames: ["Microsoft Office", "Administrasi Perkantoran"],
    },
    {
      title: "Kursus Digital Marketing & Media Sosial untuk UMKM",
      penyelenggara: "Diskominfo Kota Malang",
      deskripsi:
        "Strategi konten, pengelolaan akun media sosial bisnis, dan dasar iklan digital.",
      durasi: "6 hari",
      moda: "Daring",
      skillNames: ["Media Sosial & Digital Marketing", "Desain Grafis"],
    },
    {
      title: "Pelatihan Bahasa Inggris Dasar untuk Dunia Kerja",
      penyelenggara: "Lembaga Kursus Mitra Disnaker",
      deskripsi:
        "Bahasa Inggris percakapan dan istilah kerja untuk sektor perhotelan dan pariwisata.",
      durasi: "20 hari",
      moda: "Luring",
      skillNames: ["Bahasa Inggris Dasar"],
    },
    {
      title: "Pelatihan Tata Boga & Keamanan Pangan",
      penyelenggara: "BLK Kota Malang",
      deskripsi:
        "Teknik dasar memasak, penyajian, dan standar keamanan pangan untuk industri F&B.",
      durasi: "12 hari",
      moda: "Luring",
      skillNames: ["Tata Boga"],
    },
    {
      title: "Pelatihan Pengelasan Dasar Bersertifikat",
      penyelenggara: "BLK Kota Malang",
      deskripsi:
        "Teknik pengelasan dasar SMAW dengan sertifikasi kompetensi.",
      durasi: "15 hari",
      moda: "Luring",
      skillNames: ["Pengelasan"],
    },
  ];
  for (const t of trainingDefs) {
    const created = await prisma.trainingProgram.create({
      data: {
        title: t.title,
        penyelenggara: t.penyelenggara,
        deskripsi: t.deskripsi,
        durasi: t.durasi,
        moda: t.moda,
      },
    });
    for (const skillName of t.skillNames) {
      await prisma.trainingSkill.create({
        data: { trainingId: created.id, skillId: skills[skillName] },
      });
    }
  }

  console.log("Membuat akun admin Disnaker...");
  await prisma.user.create({
    data: {
      email: "admin@disnaker.malangkota.go.id",
      passwordHash: await hash("admin123"),
      role: Role.ADMIN,
      adminName: "Admin Disnaker PMPTSP Kota Malang",
    },
  });

  console.log("Membuat akun & profil perusahaan...");
  const companyDefs = [
    {
      email: "giantmart@contoh.id",
      companyName: "Giant Mart Klojen",
      industri: "Ritel",
      kecamatan: "Klojen",
      deskripsi: "Minimarket keluarga dengan 3 cabang di Kota Malang.",
    },
    {
      email: "kedaikopi@contoh.id",
      companyName: "Kedai Kopi Rejeki",
      industri: "Food & Beverage",
      kecamatan: "Blimbing",
      deskripsi: "Kedai kopi lokal yang sedang berkembang di kawasan Blimbing.",
    },
    {
      email: "teknologinusantara@contoh.id",
      companyName: "PT Teknologi Nusantara Malang",
      industri: "Teknologi Informasi",
      kecamatan: "Lowokwaru",
      deskripsi: "Software house skala kecil-menengah yang melayani klien UMKM.",
    },
    {
      email: "hotelharmoni@contoh.id",
      companyName: "Hotel Harmoni Malang",
      industri: "Perhotelan",
      kecamatan: "Sukun",
      deskripsi: "Hotel bintang 2 yang melayani wisatawan domestik.",
    },
    {
      email: "bengkellas@contoh.id",
      companyName: "Bengkel Las Makmur Jaya",
      industri: "Manufaktur & Jasa",
      kecamatan: "Kedungkandang",
      deskripsi: "Bengkel las dan fabrikasi logam untuk kebutuhan konstruksi ringan.",
    },
  ];
  const companies: Record<string, string> = {};
  for (const c of companyDefs) {
    const user = await prisma.user.create({
      data: {
        email: c.email,
        passwordHash: await hash("company123"),
        role: Role.COMPANY,
        company: {
          create: {
            companyName: c.companyName,
            industri: c.industri,
            kecamatan: c.kecamatan,
            deskripsi: c.deskripsi,
            verified: true,
          },
        },
      },
      include: { company: true },
    });
    companies[c.companyName] = user.company!.id;
  }

  console.log("Membuat lowongan kerja...");
  const in30Days = new Date();
  in30Days.setDate(in30Days.getDate() + 30);

  const listingDefs: {
    companyName: string;
    title: string;
    deskripsi: string;
    kecamatan: string;
    jobType: JobType;
    gajiMin?: number;
    gajiMax?: number;
    status: ListingStatus;
    wajib: string[];
    tambahan: string[];
  }[] = [
    {
      companyName: "Giant Mart Klojen",
      title: "Kasir Toko Ritel",
      deskripsi:
        "Melayani transaksi pelanggan, mengelola kas harian, dan menjaga kerapian area kasir.",
      kecamatan: "Klojen",
      jobType: JobType.FULL_TIME,
      gajiMin: 2300000,
      gajiMax: 2800000,
      status: ListingStatus.AKTIF,
      wajib: ["Kasir & Operasional Ritel", "Pelayanan Pelanggan"],
      tambahan: ["Microsoft Office"],
    },
    {
      companyName: "Kedai Kopi Rejeki",
      title: "Barista / Pelayan Kedai",
      deskripsi:
        "Menyiapkan minuman, melayani pelanggan, dan membantu promosi media sosial kedai.",
      kecamatan: "Blimbing",
      jobType: JobType.PART_TIME,
      gajiMin: 1500000,
      gajiMax: 2000000,
      status: ListingStatus.AKTIF,
      wajib: ["Pelayanan Pelanggan", "Komunikasi"],
      tambahan: ["Media Sosial & Digital Marketing"],
    },
    {
      companyName: "PT Teknologi Nusantara Malang",
      title: "Web Developer Junior",
      deskripsi:
        "Membantu pengembangan dan pemeliharaan situs web klien UMKM, bekerja dalam tim kecil.",
      kecamatan: "Lowokwaru",
      jobType: JobType.FULL_TIME,
      gajiMin: 3500000,
      gajiMax: 5000000,
      status: ListingStatus.AKTIF,
      wajib: ["Pemrograman Web Dasar", "Komunikasi"],
      tambahan: ["Desain Grafis"],
    },
    {
      companyName: "PT Teknologi Nusantara Malang",
      title: "Staff Admin Kantor",
      deskripsi:
        "Mengelola dokumen, jadwal, dan korespondensi kantor sehari-hari.",
      kecamatan: "Lowokwaru",
      jobType: JobType.FULL_TIME,
      gajiMin: 2800000,
      gajiMax: 3200000,
      status: ListingStatus.MENUNGGU_VERIFIKASI,
      wajib: ["Administrasi Perkantoran", "Microsoft Office"],
      tambahan: ["Akuntansi Dasar"],
    },
    {
      companyName: "Hotel Harmoni Malang",
      title: "Staff Front Office",
      deskripsi:
        "Menyambut tamu, memproses check-in/check-out, dan menjawab pertanyaan tamu.",
      kecamatan: "Sukun",
      jobType: JobType.FULL_TIME,
      gajiMin: 2700000,
      gajiMax: 3100000,
      status: ListingStatus.AKTIF,
      wajib: ["Pelayanan Pelanggan", "Bahasa Inggris Dasar"],
      tambahan: ["Administrasi Perkantoran"],
    },
    {
      companyName: "Bengkel Las Makmur Jaya",
      title: "Teknisi Las",
      deskripsi:
        "Mengerjakan pengelasan konstruksi ringan sesuai pesanan pelanggan.",
      kecamatan: "Kedungkandang",
      jobType: JobType.HARIAN,
      gajiMin: 120000,
      gajiMax: 180000,
      status: ListingStatus.AKTIF,
      wajib: ["Pengelasan"],
      tambahan: ["Kepemimpinan Tim"],
    },
  ];

  for (const l of listingDefs) {
    const listing = await prisma.jobListing.create({
      data: {
        companyId: companies[l.companyName],
        title: l.title,
        deskripsi: l.deskripsi,
        kecamatan: l.kecamatan,
        jobType: l.jobType,
        gajiMin: l.gajiMin,
        gajiMax: l.gajiMax,
        batasLamaran: in30Days,
        status: l.status,
      },
    });
    for (const name of l.wajib) {
      await prisma.listingSkill.create({
        data: { listingId: listing.id, skillId: skills[name], wajib: true },
      });
    }
    for (const name of l.tambahan) {
      await prisma.listingSkill.create({
        data: { listingId: listing.id, skillId: skills[name], wajib: false },
      });
    }
  }

  console.log("Membuat akun & profil pencari kerja...");
  const jobseekerDefs: {
    email: string;
    fullName: string;
    kecamatan: string;
    pendidikan: string;
    jurusan?: string;
    pengalaman?: string;
    skillLevels: { name: string; level: "DASAR" | "MENENGAH" | "MAHIR" }[];
  }[] = [
    {
      email: "dedi@contoh.id",
      fullName: "Dedi Kurniawan",
      kecamatan: "Sukun",
      pendidikan: "SMK",
      jurusan: "Teknik Komputer dan Jaringan",
      pengalaman: "Magang 3 bulan di penyedia layanan internet lokal.",
      skillLevels: [
        { name: "Teknisi Komputer & Jaringan", level: "MAHIR" },
        { name: "Microsoft Office", level: "MENENGAH" },
        { name: "Komunikasi", level: "MENENGAH" },
      ],
    },
    {
      email: "siti@contoh.id",
      fullName: "Siti Rahma",
      kecamatan: "Blimbing",
      pendidikan: "SMA",
      pengalaman: "1 tahun kerja paruh waktu di toko pakaian.",
      skillLevels: [
        { name: "Pelayanan Pelanggan", level: "MAHIR" },
        { name: "Komunikasi", level: "MAHIR" },
        { name: "Media Sosial & Digital Marketing", level: "DASAR" },
      ],
    },
    {
      email: "budi@contoh.id",
      fullName: "Budi Santoso",
      kecamatan: "Kedungkandang",
      pendidikan: "SMK",
      jurusan: "Tata Boga",
      pengalaman: "Praktik kerja lapangan di restoran keluarga selama 6 bulan.",
      skillLevels: [
        { name: "Tata Boga", level: "MAHIR" },
        { name: "Pelayanan Pelanggan", level: "DASAR" },
      ],
    },
    {
      email: "nabila@contoh.id",
      fullName: "Nabila Putri",
      kecamatan: "Lowokwaru",
      pendidikan: "SMK",
      jurusan: "Multimedia",
      pengalaman: "Freelance desain konten media sosial untuk UMKM sekitar kampus.",
      skillLevels: [
        { name: "Desain Grafis", level: "MAHIR" },
        { name: "Media Sosial & Digital Marketing", level: "MAHIR" },
        { name: "Pemrograman Web Dasar", level: "DASAR" },
      ],
    },
  ];

  for (const j of jobseekerDefs) {
    const user = await prisma.user.create({
      data: {
        email: j.email,
        passwordHash: await hash("jobseeker123"),
        role: Role.JOBSEEKER,
        jobSeeker: {
          create: {
            fullName: j.fullName,
            kecamatan: j.kecamatan,
            pendidikan: j.pendidikan,
            jurusan: j.jurusan,
            pengalaman: j.pengalaman,
          },
        },
      },
      include: { jobSeeker: true },
    });
    for (const sl of j.skillLevels) {
      await prisma.jobSeekerSkill.create({
        data: {
          profileId: user.jobSeeker!.id,
          skillId: skills[sl.name],
          level: sl.level as never,
        },
      });
    }
  }

  console.log("Seed selesai.");
  console.log("Kecamatan yang dipakai:", KECAMATAN.join(", "));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
