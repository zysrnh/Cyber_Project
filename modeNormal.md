# Mode Normal — Cyberlabs PKL Portal

Dokumentasi khusus untuk tampilan **Mode Normal** pada aplikasi **Cyber_Project** (`CYBERLABS`). Mode ini menyediakan antarmuka formal dan bersih tanpa metafora RPG, sehingga mudah dipahami oleh pembina sekolah, mentor, dan pengguna umum, sambil tetap menjaga isolasi agar perubahan di Mode Normal tidak memengaruhi **Mode RPG**.

---

## 1. Tipe & Model Web

- **Kategori Utama:** *Internship Management System* / Sistem Informasi Manajemen PKL (**SIM-PKL**) — **EdTech SaaS**
- **Arsitektur Pengguna:** *Multi-role Web Application (B2B2C)* (Super Admin, Pembina Sekolah, Pembina Cyberlabs, Mentor, Penilai Utama, Siswa PKL)
- **Gaya Visual:** *Minimal Editorial / Clean SaaS* (latar hangat terang, border tipis, fokus keterbacaan)

---

## 2. Sistem Tipografi (Khusus Mode Normal)

Mode Normal menggunakan kombinasi 3 font tanpa mengubah font `Cinzel` / `Cormorant Garamond` pada Mode RPG:

| Peran | Font Family | Class Utility | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Navbar, Deskripsi, Isi Card** | `Inter` | `font-sans` | Link navigasi navbar, paragraf deskripsi, isi kartu, daftar divisi |
| **Judul & Heading** | `Plus Jakarta Sans` | `font-normal-heading` | Brand `CYBERLABS`, heading `h1`–`h3`, angka tahapan (`01–04`) |
| **Label & Tombol** | `Poppins` | `font-normal-ui` | Badge `CL` & `MODE NORMAL`, eyebrow/tag/stamp, label tier, tombol aksi (`ID/EN`, `Mode RPG`, `Dashboard`, `Masuk`, `Mulai`, `REWIND`) |

### Sumber Font & Isolasi CSS
- **Inter:** Terpasang lokal via `@fontsource/inter`.
- **Plus Jakarta Sans** (`500–800`) & **Poppins** (`500–700`): Dimuat lewat Google Fonts di `resources/views/app.blade.php`.
- **Utility CSS:** `.font-normal-heading` dan `.font-normal-ui` didefinisikan di luar `@layer base` pada bagian akhir `resources/css/app.css` agar menimpa default `Cinzel` pada `h1–h3` hanya di elemen Mode Normal.

---

## 3. Palet Warna Mode Normal (`NormalLandingView.tsx`)

| Peran | Hex |
| :--- | :--- |
| Latar Utama (*Canvas*) | `#F6F4EF` |
| Permukaan Kartu / Navbar | `#FFFFFF` |
| Latar Panel Sekunder (Slide 05 kanan) | `#EAE5DA` |
| Border / Divider | `#DED8CC` |
| Teks Utama | `#1C1917` |
| Teks Deskripsi / Sekunder | `#57534E` |
| Teks Muted / Meta | `#78716C` |
| Aksen Utama (Terracotta) | `#7A351E` (hover: `#5E2715`) |

---

## 4. Struktur File Terkait

- `resources/js/Components/Landing/NormalLandingView.tsx` — Komponen utama landing page Mode Normal (navbar editorial + horizontal slide deck 5 slide).
- `resources/js/Pages/Landing.tsx` — Pengatur toggle antara Mode RPG dan Mode Normal.
- `resources/js/Pages/Landing/landingContent.ts` — Sumber teks dual-mode (`rpg` / `normal`) dan dual-bahasa (`id` / `en`).
- `resources/views/app.blade.php` — Pemuatan Google Fonts (*Plus Jakarta Sans* & *Poppins*).
- `resources/css/app.css` — Definisi utility `.font-normal-heading` dan `.font-normal-ui`.

---

## 5. Struktur 5 Slide & Navigasi

| Slide | Key | Nama Nav (ID / EN) | Isi Utama |
| :--- | :--- | :--- | :--- |
| **01** | `hero` | Beranda / Overview | Cover `CYBERLABS` dan ringkasan sistem |
| **02** | `workflow` | Alur / Workflow | 4 tahap PKL (`01 Token & Jalur`, `02 Kalibrasi Proyek`, `03 Jurnal & Bukti`, `04 Evaluasi Akhir`) |
| **03** | `features` | Fitur / Features | Grid modul utama dari `landingContent.features.questBoard.items` |
| **04** | `classes` | Divisi / Tracks | Tingkatan proyek (`Basic`, `Advance`, `Expert`) serta jalur **Programmer**, **DKV / Design**, dan **Digital Marketer** |
| **05** | `cta` | Mulai / Start | Ajakan registrasi/masuk, tombol `REWIND` kembali ke Slide 01, dan footer hak cipta |

### Cara Navigasi
- Klik tab navigasi di navbar (desktop maupun menu mobile).
- Scroll mouse / touchpad (`wheel`), gestur swipe horizontal (layar sentuh), atau tombol panah keyboard (`ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown` / `PageUp` / `PageDown`).
- Progress bar tipis `3px` di bagian bawah menampilkan posisi slide aktif.
- Kontrol tombol `< >` dan indikator angka `*01 / 05` di pojok kanan bawah telah dihapus agar tampilan lebih bersih.

---

## 6. Pemetaan Istilah (Mode Normal vs Mode RPG)

| Mode Normal | Mode RPG | Keterangan |
| :--- | :--- | :--- |
| Siswa PKL | Traveler | Peserta magang/PKL |
| Sekolah | Guild | Asal sekolah peserta |
| Dashboard Utama | Tavern | Area pusat lintas sekolah |
| Super Admin | Game Master / Tavern Keeper | Pengelola sistem, periode, token, dataset |
| Pembina Sekolah | Guild Leader | Penyebar token & pemantau siswa |
| Pembina Cyberlabs | Quest Master / Tavern Warden | Pengatur jadwal pelatihan & pemantau lintas sekolah |
| Mentor | Trainer / Guild Instructor | Pembimbing teknis & penilai milestone |
| Penilai Utama / CEO | Main Boss / Final Boss | Penguji evaluasi akhir / penentu *Golden Ticket* |
| Proyek Utama PKL | Main Quest | Proyek web (`Basic → Advance → Expert`) |
| Absen & Daily Report | Daily Quest | Laporan harian & bukti progres |
| Pelatihan Mingguan | Weekly Side Quest | Jadwal pelatihan rutin |
| Aktivitas Masa Tunggu | Minigame Arena | Pengisi waktu tunggu jadwal evaluasi |
| Sidang / Evaluasi Proyek | Judgement Day (Boss Battle) | Pengujian kelayakan naik tingkat |

