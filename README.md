      # Cyber_Project

Sistem Informasi Manajemen PKL berbasis web dengan konsep gamifikasi **RPG** (studi kasus: **Cyberlabs**). Dirancang untuk mengatasi project PKL yang monoton, menggantikan pelaporan progres via WhatsApp, serta memfasilitasi pemantauan *real-time* oleh pembina sekolah, pembina perusahaan, dan mentor di luar sesi *Judgement Day*.

---

## 1. Dual Mode Bahasa (RPG vs Normal)

Sistem menyediakan fitur *toggle* bahasa/istilah di antarmuka:
- **Mode RPG (Default):** Menggunakan metafora dunia RPG (*Traveler, Guild, Tavern, Main Quest, Boss Battle*) untuk meningkatkan keterlibatan siswa.
- **Mode Normal:** Mengubah label/istilah ke bahasa formal standar (tanpa menghilangkan fitur) agar mudah dipahami oleh pembina atau pengguna yang belum terbiasa dengan istilah game.

| Mode RPG (Default) | Mode Normal | Keterangan |
| :--- | :--- | :--- |
| **Traveler** | Siswa PKL | Peserta magang/PKL yang menjalankan proyek & naik level lewat EXP. |
| **Guild** | Sekolah | Asal sekolah peserta PKL. |
| **Tavern** | Dashboard Utama | Area berkumpul seluruh sekolah/peserta dalam satu platform. |
| **Game Master / Tavern Keeper** | Super Admin | Pengelola sistem, periode, token, dataset, dan rekap akhir. |
| **Guild Leader** | Pembina Sekolah | Guru/pembina sekolah yang menyebar token & memantau siswa secara *real-time*. |
| **Quest Master / Tavern Warden** | Pembina Cyberlabs | Pengatur jadwal pelatihan mingguan & pemantau lintas sekolah. |
| **Trainer / Guild Instructor** | Mentor | Pembimbing teknis, penilai *screenshot milestone*, & penerima tiket bimbingan. |
| **Main Boss / Final Boss** | Penilai Utama / CEO | Penguji saat *Judgement Day*, penentu *Class Upgrade* & *Golden Ticket*. |
| **Main Quest** | Proyek Utama PKL | Proyek web (*Basic → Advance → Expert*) dengan progres milestone `0%–100%`. |
| **Daily Quest** | Absen & Daily Report | Laporan harian + tautan progres (pengganti setor di WhatsApp). |
| **Weekly Side Quest** | Pelatihan Mingguan | Jadwal pelatihan rutin dari Cyberlabs. |
| **Minigame Arena** | Aktivitas Masa Tunggu | Fitur pengisi waktu tunggu jadwal *Judgement Day* (+EXP). |
| **Judgement Day (Boss Battle)** | Sidang / Evaluasi Proyek | Pengujian kelayakan naik tingkat hingga penentuan *Golden Ticket*. |

---

## 2. Aturan Periode & 3 Tingkatan Project

- **Durasi Periode PKL:** Tersedia pilihan **1 bulan, 3 bulan, 6 bulan, atau custom** sesuai kontrak sekolah.
- **Batas Minimal Lulus:** Siswa minimal wajib menyelesaikan tingkatan **Basic**. Jika masa PKL habis sebelum mencapai *Expert*, siswa yang telah menyelesaikan minimal *Basic* otomatis berstatus **Lulus PKL Reguler** (sertifikat).

| Tingkatan | Fokus Materi & Tema | Syarat Naik Level / Output |
| :--- | :--- | :--- |
| **1. Basic** | **Web & CRUD Simple** (sesuai materi dasar Cyberlabs).<br>Contoh tema hasil kuesioner: *Company Profile* (Restoran, Hotel, Klinik), Katalog Produk, Pendataan Sederhana, Blog Mini. | Selesaikan *Main Quest* `100%` → Lulus *Judgement Day* (Boss 1) → **Class Upgrade** (evolusi *Class*, misal *Warrior → Knight*). |
| **2. Advance** | **Aplikasi Web Lebih Kompleks**.<br>Contoh: *E-Commerce*, sistem transaksi, manajemen multi-role. | Selesaikan *Main Quest* `100%` → Lulus *Judgement Day* (Boss 2) → **Class Upgrade** ke level *Expert*. |
| **3. Expert** | **Proyek Skala Lanjut / Studi Kasus Khusus**.<br>Menguji arsitektur, integrasi, dan kualitas UI/UX secara menyeluruh. | Menghadapi **Final Boss** untuk menentukan **Golden Ticket (Yes / No)**: jalur prioritas rekrutmen Cyberlabs atau Lulus Reguler. |

> **Catatan UI/UX:** Desain UI/UX tidak di-*generate* oleh AI (hemat biaya) dan tidak dibebankan ke tim UI/UX internal. Siswa merancang UI/UX sendiri sesuai tema untuk menguji kreativitas, lalu dinilai oleh *Trainer* dan *Main Boss*.

---

## 3. Alur Lengkap Sistem (Flowchart)

### A. Alur Utama: Traveler (Siswa PKL)

```mermaid
flowchart TD
    A1["1. Terima Invite Token dari Guild Leader (Ada Expire)"] --> A2{"Token Valid?"}
    A2 -- "Expired" --> A3["Minta Link Baru ke Guild Leader"]
    A2 -- "Valid" --> A4["2. Registrasi Traveler (Otomatis Masuk Guild & Periode)"]
    A4 --> A5["3. Pilih Class RPG Awal (Warrior, Archer, dll)"]

    A5 --> B1["4. Masuk Tavern -> Klik 'Start Your Journey'"]
    B1 --> B2["5. Isi Kuesioner Behavior (Dataset -> Tema Basic & CRUD Simple)"]
    B2 --> B3["6. Pilih Sub-Tema & Buat Nama Project"]
    B3 --> B4["7. Masuk Main Quest (Milestone 0% - 100%)"]

    B4 --> C1["Daily Quest: Absen & Daily Report (+EXP)"]
    B4 --> C2["Weekly Side Quest: Pelatihan (+EXP)"]
    B4 --> C3["Upload SS Milestone (ACC Trainer -> % Naik)"]
    B4 --> C4["Ajukan Bimbingan: Langsung / Tiket Online"]

    C1 & C2 & C3 & C4 --> C5["8. Dipantau Real-Time (Guild Leader, Quest Master, Trainer)"]
    C5 --> C6{"Main Quest 100%?"}
    C6 -- "Belum" --> C7["Lanjut Kerjakan Quest"]
    C6 -- "Sudah 100%" --> C8["9. Ajukan Judgement Day -> Buka Minigame Arena (+EXP)"]

    C8 --> D1["10. Hari-H Judgement Day (Boss Battle - Sekali Evaluasi)"]
    D1 --> D2{"Tingkatan Saat Ini?"}
    D2 -- "Basic / Advance" --> D4["Class Upgrade (Evolusi) -> Lanjut Level Berikutnya"]
    D2 -- "Expert (Final Boss)" --> D5{"Golden Ticket?"}
    D5 -- "Yes" --> D6["Lulus PKL + Golden Ticket Cyberlabs"]
    D5 -- "No" --> D7["Lulus PKL Reguler (Sertifikat)"]
```

### B. Alur Peran Pengelola & Pembimbing

1. **Game Master (Super Admin):**
   `Kelola Guild & Periode (1/3/6 Bln/Custom)` → `Kelola Akun Peran` → `Buat Invite Token (Terikat Guild + Expire)` → `Kirim ke Guild Leader` → `Kelola Dataset Tema, Minigame & EXP` → `Monitoring Global Tavern` → `Rekap Hasil Akhir`.
2. **Guild Leader (Pembina Sekolah):**
   `Terima Token dari Game Master` → `Sebar Link/Token ke Siswa Sekolahnya` → `Cek Daftar Traveler (Auto-bind Guild)` → `Pantau Real-Time (Daily, Weekly, Main Quest)` → `Rekap Nilai & Golden Ticket`.
3. **Quest Master (Pembina Cyberlabs):**
   `Pilih Guild & Periode` → `Buat Jadwal Pelatihan (Weekly Side Quest)` → `Monitoring Lintas Guild (Daily Report, Pelatihan, Main Quest)`.
4. **Trainer (Mentor):**
   `Pilih Guild Binaan` → (`Cek Upload SS Milestone: ACC [% Naik] / Revisi` & `Terima Bimbingan: Langsung / Tiket Online`) → `Verifikasi Quest 100%` → `Jadwalkan Hari-H Judgement Day`. *(Catatan: revisi hanya terjadi di tahap Trainer sebelum 100%).*
5. **Main Boss / Final Boss (CEO / Penilai Utama):**
   `Lihat Jadwal Boss Battle` → `Uji Project, UI/UX & Input Nilai (Sekali Evaluasi, Tanpa Revisi)` → `Keputusan`: **Class Upgrade** (Basic/Advance) / **Golden Ticket Yes or No** (Expert).

---

## 4. Rencana Tech Stack

- **Environment Lokal:** Laragon (PHP, MySQL, Node.js)
- **Backend:** Laravel + Inertia.js
- **Frontend:** React + TypeScript + Tailwind CSS
- **Animasi & UX:** Tailwind CSS transitions + Framer Motion / Motion (dengan *lazy loading* pada *Minigame Arena* agar tetap ringan dan *smooth*)
- **Rekomendasi Tema (Dataset):** Model dilatih secara *offline* dengan Python (*scikit-learn*), lalu bobot/aturannya ditanam di Laravel agar server web tetap ringan.

---

## 5. Dokumen Pendukung di Repositori

- `Pertanyaan_Wawancara_Perusahaan_IT.pdf` — Daftar pertanyaan wawancara analisis kebutuhan sistem informasi.
- `Konsep_Sistem_PKL_Cyberlabs.pdf` — Ringkasan latar belakang masalah dan konsep solusi yang ditawarkan.
- `Flowchart_Sistem_PKL_Cyberlabs.pdf` — Diagram visual alur *Traveler*, 5 peran pengelola, dan kamus metafora RPG.
- `docs/ROLE_PROGRESSION.md` — Tabel 14 jalur *Class* & 4 tingkatan *Rank* (`Rank C` hingga `Rank S`) untuk evolusi *Traveler*.

---

## 6. Menjalankan Proyek Secara Lokal

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate:db seed
php artisan serve
npm run dev
```
