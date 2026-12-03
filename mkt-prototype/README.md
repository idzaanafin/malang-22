# Malang Kerja Terhubung (MKT)

Platform ketenagakerjaan Kota Malang yang menghubungkan pencari kerja, perusahaan, dan
Disnaker melalui portal terpisah berdasarkan peran. Fitur mencakup profil kompetensi,
pencocokan lowongan berbasis aturan, pengelolaan lamaran, verifikasi lowongan, serta katalog
skill dan pelatihan.

## Deploy ke VPS dengan Docker

Persyaratan: Docker Engine dan Docker Compose plugin tersedia di VPS.

```bash
git clone <URL-repository>
cd malang-22/mkt-prototype
cp .env.example .env
openssl rand -hex 32
```

Salin hasil `openssl rand -hex 32` ke `SESSION_SECRET` di `.env`, lalu isi `ADMIN_EMAIL` dan
`ADMIN_PASSWORD` dengan email serta kata sandi admin yang kuat (minimal 12 karakter). Opsional:
ubah `ADMIN_NAME`. Jangan membagikan atau memasukkan `.env` ke Git.

Jalankan aplikasi:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f app
```

Aplikasi tersedia di `http://IP-VPS:8080`. Buka akses TCP port 8080 di firewall VPS. Untuk
penggunaan publik, arahkan reverse proxy seperti Nginx ke port ini dan aktifkan HTTPS.

Database SQLite disimpan di Docker named volume `production-data`, sehingga tetap ada saat
kontainer dibuat ulang atau image diperbarui. Data tidak diisi dengan akun, perusahaan,
lowongan, profil, skill, atau pelatihan contoh. Akun admin pertama dibuat dari variabel
environment saat aplikasi dijalankan; akun yang sama diperbarui dengan kredensial dari `.env`
pada setiap startup. Pendaftaran pencari kerja dan perusahaan tetap tersedia melalui portal
masing-masing.

Cookie sesi mengikuti protokol HTTPS yang diteruskan reverse proxy melalui
`X-Forwarded-Proto`. Jika HTTPS diterminasi oleh proxy yang tidak mengirim header tersebut,
atur `SESSION_COOKIE_SECURE=true` di `.env`. Untuk akses langsung melalui HTTP di port 8080,
biarkan `SESSION_COOKIE_SECURE=false`.

Untuk memperbarui aplikasi:

```bash
git pull
docker compose up -d --build
```

Jangan menghapus Docker volume `production-data` jika data produksi ingin dipertahankan.

## Pengembangan lokal

Gunakan Node.js 22+:

```bash
cp .env.example .env
```

Isi `SESSION_SECRET`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` di `.env`, lalu jalankan:

```bash
npm ci
npm run db:push
npm run db:seed
npm run dev -- --hostname 0.0.0.0 --port 8080
```

Buka <http://localhost:8080>. `npm run db:seed` hanya membuat atau memperbarui akun admin
yang dikonfigurasi; perintah ini tidak menghapus atau mengisi data aplikasi lainnya.

## Portal dan akses

- **Pencari kerja** — pendaftaran, profil, pencarian lowongan, dan lamaran.
- **Perusahaan** — pendaftaran, pengelolaan lowongan, dan proses pelamar.
- **Admin Disnaker** — verifikasi perusahaan/lowongan dan pengelolaan katalog skill/pelatihan.
- **Dashboard agregat** — statistik gabungan tanpa identitas individu.

Login mengarahkan pengguna ke portal yang sesuai peran akunnya. Akun admin tidak memiliki
kredensial bawaan; atur melalui `ADMIN_EMAIL` dan `ADMIN_PASSWORD`.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan server pengembangan |
| `npm run build` | Build produksi Next.js |
| `npm run start` | Jalankan server produksi Next.js |
| `npm run lint` | Jalankan ESLint |
| `npm run db:push` | Terapkan skema Prisma ke database |
| `npm run db:seed` | Buat/perbarui akun admin dari environment |

## Teknologi

- Next.js 16 App Router, Server Actions, TypeScript, Tailwind CSS v4
- Prisma dan SQLite
- Password di-hash dengan bcrypt; sesi menggunakan cookie `httpOnly` bertanda tangan HMAC
