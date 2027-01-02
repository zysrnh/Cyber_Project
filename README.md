# Cyber_Project — Sistem Informasi Manajemen PKL (Cyberlabs)

Sistem Informasi Manajemen PKL berbasis web dengan konsep **Dual Mode**: **Mode RPG** (gamifikasi _CyberTavern_) dan **Mode Normal** (antarmuka SaaS formal _CyberLabs_). Dirancang untuk menggantikan pelaporan progres manual via WhatsApp serta memfasilitasi pemantauan _real-time_ oleh pembina sekolah, pembina perusahaan, mentor, dan penilai utama.

---

## 1. Dual Mode & Bahasa

Sistem menyediakan toggle **Mode RPG / Mode Normal** serta **ID / EN** di antarmuka:

| Mode RPG                   | Mode Normal           | Peran                                                                        |
| :------------------------- | :-------------------- | :--------------------------------------------------------------------------- |
| **Traveler**               | Siswa PKL             | Peserta PKL yang mengerjakan proyek, laporan harian, dan naik tingkat.       |
| **Guild**                  | Sekolah               | Asal sekolah peserta PKL.                                                    |
| **Game Master**            | Super Admin           | Pengelola sekolah, periode, akun peran, invite token, dan rekap akhir.       |
| **Guild Leader**           | Pembina Sekolah       | Guru/pembina sekolah yang menyebar token & memantau siswa sekolahnya.        |
| **Quest Master**           | Pembina Cyberlabs     | Pengatur jadwal pelatihan mingguan & pemantau lintas sekolah.                |
| **Trainer**                | Mentor                | Pembimbing teknis per divisi/sekolah, penilai _milestone_ & tiket bimbingan. |
| **Main Boss / Final Boss** | Penilai Utama / CEO   | Penguji saat _Judgement Day_, penentu _Class Upgrade_ & _Golden Ticket_.     |
| **Main Quest**             | Proyek Utama PKL      | Proyek bertingkat (`Basic → Advance → Expert`) dengan progres `0%–100%`.     |
| **Daily Quest**            | Absen & Daily Report  | Laporan harian + bukti progres.                                              |
| **Weekly Side Quest**      | Pelatihan Mingguan    | Jadwal pelatihan rutin dari Cyberlabs.                                       |
| **Minigame Arena**         | Aktivitas Masa Tunggu | Pengisi waktu tunggu jadwal _Judgement Day_.                                 |

---

## 2. Tingkatan Proyek & Aturan PKL

- **Durasi Periode:** `1 bulan`, `3 bulan`, `6 bulan`, atau `custom` sesuai kontrak sekolah.
- **Divisi:** **Programmer**, **DKV / Design**, dan **Digital Marketer**.
- **3 Tingkatan Proyek:**
    1. **Basic:** Web & CRUD sederhana (_Company Profile_, Katalog, Pendataan, Blog Mini) → lulus evaluasi naik tingkat (**Class Upgrade**).
    2. **Advance:** Aplikasi web lebih kompleks (_E-Commerce_, transaksi, multi-role) → lulus evaluasi naik ke _Expert_.
    3. **Expert:** Proyek skala lanjut / studi kasus khusus → evaluasi **Final Boss** untuk penentuan **Golden Ticket (Yes / No)** atau Lulus PKL Reguler.

---

## 3. Tech Stack

- **Backend:** Laravel + Inertia.js + MySQL (Laragon)
- **Frontend:** React + TypeScript + Tailwind CSS v4 + Vite
- **Animasi & Aset:** Framer Motion (`motion`) + `@fontsource/inter`, `@fontsource/cinzel`, `@fontsource/cormorant-garamond`
- **Rekomendasi Tema:** Model _offline_ (`scikit-learn`) dengan bobot/aturan tertanam di Laravel

---

## 4. Menjalankan Proyek Secara Lokal

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
php artisan serve
npm run dev
```

### Akun Demo (Password: `password`)

| Role                             | Email                             |
| :------------------------------- | :-------------------------------- |
| Super Admin / Game Master        | `su@cybertavern.test`             |
| Pembina Sekolah / Guild Leader   | `leader@cybertavern.test`         |
| Pembina Cyberlabs / Quest Master | `questmaster@cybertavern.test`    |
| Mentor / Trainer (Programmer)    | `trainer@cybertavern.test`        |
| Mentor / Trainer (DKV)           | `mentor.kreatif@cybertavern.test` |
| Penilai Utama / Main Boss        | `boss@cybertavern.test`           |
| Siswa PKL / Traveler             | `traveler@cybertavern.test`       |

---

## 5. Dokumentasi di Repositori

- `docs/NORMAL_MODE.md` — Panduan desain, tipografi, dan alur halaman Mode Normal.
- `docs/RPG_DESIGN.md` — Sistem desain Mode RPG (_CyberTavern_).
- `docs/ROLE_PROGRESSION.md` — Tabel 14 jalur _Class_ & 4 tingkatan _Rank_ (`Rank C` hingga `Rank S`).
- `docs/LANDING_ASSETS.md` — Daftar aset visual landing page Mode RPG (`/public/landing/`).
- `docs/references/` — Dokumen PDF analisis awal (`Flowchart_Sistem_PKL_Cyberlabs.pdf`, `Konsep_Sistem_PKL_Cyberlabs.pdf`, `Pertanyaan_Wawancara_Perusahaan_IT.pdf`).
