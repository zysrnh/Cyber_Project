# Mode Normal — CyberLabs PKL Portal

Dokumentasi ringkas untuk antarmuka **Mode Normal** pada **Cyber_Project**. Mode Normal menyajikan pengalaman manajemen PKL formal dan bersih tanpa metafora RPG, dengan tetap berbagi backend dan alur data yang sama dengan **Mode RPG**.

---

## 1. Karakteristik & Identitas Visual

- **Bahasa Desain:** Clean SaaS / Editorial Modern (flat, border halus, hierarki kontras jelas, tanpa gradien dekoratif berlebihan).
- **Tema Warna:** Mendukung **Light Mode** (`#F8FAFC` / `#FFFFFF` dengan aksen biru `#1E3A8A`–`#2563EB`) dan **Dark Mode** (`#090D16` / `#0F1629`).
- **Tipografi:** `Inter` (`@fontsource/inter`), `Plus Jakarta Sans`, dan `Poppins` melalui utility `.font-normal-heading` dan `.font-normal-ui` di `resources/css/app.css`.
- **Dukungan Bahasa:** Tersedia toggle **ID / EN** di navbar landing, login, dan header dashboard.

---

## 2. Alur Halaman Mode Normal

1. **Landing Page (`NormalLandingView.tsx`)**:
   - Navbar editorial dengan logo CyberLabs, navigasi slide horizontal, toggle `ID / EN`, toggle Light/Dark, toggle `Mode RPG`, dan tombol `Masuk`.
   - 5 slide utama: Beranda, Alur Kerja (`01–04`), Fitur Portal, Divisi & Tingkatan (`Basic`, `Advance`, `Expert` untuk **Programmer**, **DKV / Design**, **Digital Marketer**), serta CTA Mulai.
2. **Halaman Login (`Auth/Login.tsx`)**:
   - Desain clean 2-kolom dengan tombol kembali ke beranda/divisi dan toggle mode/tema/bahasa.
3. **Dashboard 6 Role (`Normal*Dashboard.tsx`)**:
   - Sidebar collapsible dengan navigasi per role, header pencarian, notifikasi, pengaturan foto profil, serta konten full-page yang terintegrasi dengan backend Laravel/Inertia.

---

## 3. Pemetaan Istilah (Mode Normal vs Mode RPG)

| Mode Normal | Mode RPG | Keterangan |
| :--- | :--- | :--- |
| **Siswa PKL** | Traveler | Peserta magang/PKL |
| **Sekolah** | Guild | Asal sekolah peserta |
| **Dashboard Utama** | Tavern | Area pusat lintas sekolah |
| **Super Admin** | Game Master / Tavern Keeper | Pengelola sistem, periode, token, dataset |
| **Pembina Sekolah** | Guild Leader | Penyebar token & pemantau siswa |
| **Pembina Cyberlabs** | Quest Master / Tavern Warden | Pengatur jadwal pelatihan & pemantau lintas sekolah |
| **Mentor** | Trainer / Guild Instructor | Pembimbing teknis & penilai milestone |
| **Penilai Utama / CEO** | Main Boss / Final Boss | Penguji evaluasi akhir / penentu *Golden Ticket* |
| **Proyek Utama PKL** | Main Quest | Proyek web (`Basic → Advance → Expert`) |
| **Absen & Daily Report** | Daily Quest | Laporan harian & bukti progres |
| **Pelatihan Mingguan** | Weekly Side Quest | Jadwal pelatihan rutin |
| **Aktivitas Masa Tunggu** | Minigame Arena | Pengisi waktu tunggu jadwal evaluasi |
| **Sidang / Evaluasi Proyek** | Judgement Day (Boss Battle) | Pengujian kelayakan naik tingkat |
