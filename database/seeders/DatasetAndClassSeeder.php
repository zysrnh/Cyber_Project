<?php

namespace Database\Seeders;

use App\Models\ProjectTheme;
use App\Models\RpgClassLine;
use Illuminate\Database\Seeder;

class DatasetAndClassSeeder extends Seeder
{
    public function run(): void
    {
        $classLines = [
            [1, 'warrior', 'Warrior', 'Berserker', 'Warlord', 'Conqueror', 'Fullstack Web Core', 'Garda depan pembangun aplikasi web tangguh dari fondasi hingga produksi.', 'Jalur pengembangan web fullstack end-to-end dengan fokus stabilitas sistem.'],
            [2, 'swordsman', 'Swordsman', 'Myrmidon', 'Blademaster', 'Sovereign', 'Frontend Engineering', 'Pendekar antarmuka presisi yang menajamkan interaksi dan kecepatan UI.', 'Jalur rekayasa frontend modern berbasis komponen dan performa rendering.'],
            [3, 'squire', 'Squire', 'Knight', 'Paladin', 'Templar', 'Backend & Security', 'Penjaga benteng data, autentikasi, dan arsitektur server yang kokoh.', 'Jalur backend, keamanan akses, manajemen peran, dan integritas database.'],
            [4, 'guard', 'Guard', 'Sentinel', 'Bulwark', 'Juggernaut', 'DevOps & Infrastructure', 'Perisai ketahanan deployment, CI/CD, dan pemantauan infrastruktur.', 'Jalur infrastruktur server, otomatisasi deployment, dan keandalan layanan.'],
            [5, 'apprentice', 'Apprentice', 'Magus', 'Arcanist', 'Oracle', 'AI & Intelligent Systems', 'Perapal algoritma cerdas dan integrasi otomasi berbasis data.', 'Jalur kecerdasan buatan, pemrosesan data, dan sistem rekomendasi.'],
            [6, 'scholar', 'Scholar', 'Wizard', 'Sage', 'Luminary', 'Data Analytics & BI', 'Cendekiawan pengurai data mentah menjadi wawasan strategis.', 'Jalur analitik data, pelaporan dashboard, dan pemodelan informasi.'],
            [7, 'archer', 'Archer', 'Marksman', 'Deadeye', 'Hawkeye', 'QA & Automated Testing', 'Penembak jitu pemburu bug dan penjaga mutu fitur sebelum rilis.', 'Jalur pengujian perangkat lunak, test otomatis, dan jaminan kualitas.'],
            [8, 'scout', 'Scout', 'Ranger', 'Pathfinder', 'Warden', 'Mobile App Development', 'Penjelajah lintas perangkat untuk pengalaman aplikasi mobile responsif.', 'Jalur pengembangan aplikasi mobile lintas platform dan sinkronisasi API.'],
            [9, 'thief', 'Thief', 'Assassin', 'Phantom', 'Reaper', 'Cybersecurity & Audit', 'Penguji celah keamanan yang menutup lubang sebelum musuh menyusup.', 'Jalur audit keamanan aplikasi web, validasi input, dan mitigasi risiko.'],
            [10, 'rogue', 'Rogue', 'Stalker', 'Nightshade', 'Wraith', 'API & System Integration', 'Penghubung jalur rahasia antar layanan eksternal dan webhook.', 'Jalur integrasi API pihak ketiga, webhook, dan sinkronisasi microservice.'],
            [11, 'acolyte', 'Acolyte', 'Cleric', 'Hierophant', 'Seraph', 'UI/UX & Accessibility', 'Perawat kenyamanan pengguna melalui alur ergonomis dan aksesibel.', 'Jalur riset pengalaman pengguna, desain sistem, dan aksesibilitas antarmuka.'],
            [12, 'brawler', 'Brawler', 'Pugilist', 'Champion', 'Titan', 'E-Commerce & Transactional', 'Petarung alur transaksi cepat, keranjang, dan pencatatan inventori.', 'Jalur sistem transaksi niaga, katalog produk, dan manajemen pesanan.'],
            [13, 'lancer', 'Lancer', 'Dragoon', 'Valkyrie', 'Centurion', 'Real-Time & Collaborative', 'Penombak cepat untuk notifikasi instan dan kolaborasi langsung.', 'Jalur fitur real-time, pelacakan progres langsung, dan notifikasi sistem.'],
            [14, 'conjurer', 'Conjurer', 'Summoner', 'Astral', 'Paragon', 'Creative Web & Gamification', 'Peramu dunia interaktif, animasi imersif, dan mekanik gamifikasi.', 'Jalur web kreatif interaktif, animasi antarmuka, dan sistem gamifikasi.'],
        ];

        foreach ($classLines as [$num, $slug, $c, $b, $a, $s, $focus, $descRpg, $descNormal]) {
            RpgClassLine::query()->updateOrCreate(
                ['line_number' => $num],
                [
                    'slug' => $slug,
                    'rank_c_name' => $c,
                    'rank_b_name' => $b,
                    'rank_a_name' => $a,
                    'rank_s_name' => $s,
                    'domain_focus' => $focus,
                    'description_rpg' => $descRpg,
                    'description_normal' => $descNormal,
                    'is_active' => true,
                ],
            );
        }

        $themes = [
            ['Sistem Inventaris Gudang Sekolah', 'Manajemen Data', 'basic', 10, 'Pencatatan stok barang masuk-keluar, kategori, dan laporan peminjaman dasar.'],
            ['Portal Absensi & Jurnal Harian PKL', 'Pendidikan', 'basic', 12, 'Rekap kehadiran harian siswa, catatan progres, dan verifikasi pembina.'],
            ['Marketplace Produk Kreatif Siswa', 'E-Commerce', 'advance', 18, 'Katalog multi-toko, keranjang belanja, manajemen pesanan, dan ulasan pembeli.'],
            ['Sistem Ticketing & Helpdesk IT', 'Operasional', 'advance', 16, 'Pelaporan kendala berbasis prioritas, penugasan teknisi, dan pelacakan SLA.'],
            ['Dashboard Analitik Kinerja & Prediksi Nilai', 'Analitik Data', 'expert', 24, 'Visualisasi tren capaian lintas periode dengan rekomendasi intervensi otomatis.'],
            ['Platform Kolaborasi Proyek Real-Time', 'Kolaborasi', 'expert', 25, 'Papan kanban tim, komentar langsung, log aktivitas, dan evaluasi milestone.'],
        ];

        foreach ($themes as [$title, $category, $difficulty, $weight, $description]) {
            ProjectTheme::query()->updateOrCreate(
                ['title' => $title],
                [
                    'category' => $category,
                    'difficulty' => $difficulty,
                    'weight' => $weight,
                    'description' => $description,
                    'is_active' => true,
                ],
            );
        }
    }
}
