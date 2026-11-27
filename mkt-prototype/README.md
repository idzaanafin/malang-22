# Malang Kerja Terhubung (MKT)

Prototipe sistem Smart City — **Kelompok 22, Kota Malang**.

Isu prioritas (Modul 1.3): *Pengangguran Terbuka Kota Malang di Tengah Pertumbuhan Ekonomi*.
Solusi terpilih dari AHP + WDM (T2.3): **Alternatif B** — portal lowongan dengan pencocokan
kompetensi berbasis aturan dan rekomendasi pelatihan.

---

## Cara menjalankan

Pilih salah satu. **Docker** paling cepat kalau Node belum terpasang; **lokal** lebih enak kalau
mau sering mengubah kode.

### A. Docker (disarankan untuk demo)

```bash
cd mkt-prototype
docker compose up --build
```

Buka <http://localhost:3000>.

Skema database diterapkan dan data demo di-seed otomatis saat kontainer pertama kali jalan.
Database disimpan di Docker volume `sqlite-data`, bukan di folder proyek — ini disengaja karena
SQLite sering gagal mengunci file di atas bind-mount Windows/WSL2.

Mengulang dari data bersih:

```bash
docker compose down -v && docker compose up --build
```

### B. Lokal (Node.js 20+)

```bash
cd mkt-prototype
cp .env.example .env     # isi SESSION_SECRET dengan string acak
npm install              # otomatis menjalankan prisma generate
npm run db:push          # buat tabel di prisma/dev.db
npm run db:seed          # isi data demo
npm run dev
```

Buka <http://localhost:3000>.

---

## Akun demo

| Peran | Email | Kata sandi |
|---|---|---|
| Pencari kerja | `dedi@contoh.id` | `jobseeker123` |
| Perusahaan | `teknologinusantara@contoh.id` | `company123` |
| Admin Disnaker | `admin@disnaker.malangkota.go.id` | `admin123` |

Akun pencari kerja lain: `siti@`, `budi@`, `nabila@` (`@contoh.id`, sandi sama).
Perusahaan lain: `giantmart@`, `kedaikopi@`, `hotelharmoni@`, `bengkellas@` (`@contoh.id`).

Akun admin hanya dibuat lewat seed, tidak lewat formulir publik.

---

## Alur demo yang disarankan

1. **Beranda** (`/`) — hero menampilkan contoh pencocokan nyata dari database: profil pencari
   kerja (disamarkan) vs satu lowongan, lengkap dengan skor dan skill yang belum dimiliki.
2. **Dashboard Agregat** (`/dashboard-agregat`) — terbuka tanpa login. Tunjukkan grafik
   *skill dibutuhkan vs dimiliki* sebagai bukti skill mismatch.
3. **Perusahaan** — masuk, `Pasang Lowongan`, pilih skill wajib + skill plus. Lowongan masuk
   status *Ditinjau*.
4. **Admin Disnaker** — masuk, buka `Lowongan`, setujui lowongan tadi.
5. **Pencari kerja** — masuk, buka `Cari Lowongan`. Lowongan baru muncul dengan skor kecocokan.
   Buka detailnya: skill yang belum dimiliki dipetakan ke program pelatihan. Klik `Lamar`.
6. **Perusahaan** — buka lowongan tadi, pelamar sudah terurut dari skor tertinggi. Ubah status
   lamaran, lalu cek kembali dari sisi pencari kerja di menu `Lamaran Saya`.

---

## Cara skor kecocokan dihitung

Berbasis aturan, bukan AI — supaya bisa dijelaskan ke pengguna dan ke penguji
(lihat `src/lib/matching.ts`):

- Skill **wajib** menyumbang **70%** skor.
- Skill **plus** menyumbang **30%**.
- Jika lowongan tidak punya skill plus, seluruh bobot jatuh ke skill wajib.

```
skor = (skillWajibDimiliki / totalSkillWajib) × 70
     + (skillPlusDimiliki  / totalSkillPlus ) × 30
```

---

## Struktur

```
src/
  app/
    page.tsx              Beranda publik
    masuk/                Login (semua peran)
    dashboard-agregat/    Statistik publik, tanpa login
    pencari-kerja/        Portal pencari kerja  (daftar + area terproteksi)
    perusahaan/           Portal perusahaan     (daftar + area terproteksi)
    admin/                Dashboard Admin Disnaker
    keluar/               Route logout
  components/
    app-shell.tsx         Sidebar (desktop) + tab bar (mobile)
    auth-layout.tsx       Layout split untuk halaman masuk/daftar
    ui.tsx                Sistem komponen + token warna
    icons.tsx             Ikon SVG inline
  lib/
    matching.ts           Mesin pencocokan skill
    auth.ts, session.ts   Hash sandi + sesi cookie bertanda tangan
    prisma.ts             Prisma client
prisma/
  schema.prisma           Model data
  seed.ts                 Data demo
  count-users.ts          Dipakai entrypoint Docker untuk cek perlu seed atau tidak
```

---

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan hasil build |
| `npm run lint` | ESLint |
| `npm run db:push` | Terapkan skema ke database |
| `npm run db:seed` | Isi data demo |
| `npm run db:reset` | Kosongkan database lalu seed ulang |

---

## Catatan teknis

- **Next.js 16** (App Router, Server Actions) · **TypeScript** · **Tailwind CSS v4**
- **Prisma + SQLite** — dipilih agar prototipe bisa jalan tanpa memasang server database.
  Pada dokumen arsitektur (T2.4) basis datanya PostgreSQL; pindah ke sana cukup mengganti
  `provider` di `prisma/schema.prisma` dan `DATABASE_URL`.
- Sandi di-hash dengan bcrypt; sesi disimpan di cookie `httpOnly` yang ditandatangani HMAC.
- Dashboard agregat hanya menampilkan data gabungan tanpa identitas individu, mengikuti
  kebutuhan privasi pada T2.1 (UU No. 27 Tahun 2022).
- Seluruh data pada aplikasi ini adalah **data simulasi untuk keperluan praktikum**, bukan data
  ketenagakerjaan sebenarnya. Angka riset yang ditampilkan di beranda bersumber dari BPS dan
  pemberitaan yang dikumpulkan pada Modul 1.2.
