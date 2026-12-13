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
            [1, 'warrior', 'programmer', 'Warrior', 'Berserker', 'Warlord', 'Conqueror', 'Fullstack Web Core', 'Garda depan pembangun aplikasi web tangguh dari fondasi hingga produksi.', 'Jalur pengembangan web fullstack end-to-end dengan fokus stabilitas sistem.'],
            [2, 'swordsman', 'programmer', 'Swordsman', 'Myrmidon', 'Blademaster', 'Sovereign', 'Frontend Engineering', 'Pendekar antarmuka presisi yang menajamkan interaksi dan kecepatan UI.', 'Jalur rekayasa frontend modern berbasis komponen dan performa rendering.'],
            [3, 'squire', 'programmer', 'Squire', 'Knight', 'Paladin', 'Templar', 'Backend & Security', 'Penjaga benteng data, autentikasi, dan arsitektur server yang kokoh.', 'Jalur backend, keamanan akses, manajemen peran, dan integritas database.'],
            [4, 'guard', 'programmer', 'Guard', 'Sentinel', 'Bulwark', 'Juggernaut', 'DevOps & Infrastructure', 'Perisai ketahanan deployment, CI/CD, dan pemantauan infrastruktur.', 'Jalur infrastruktur server, otomatisasi deployment, dan keandalan layanan.'],
            [5, 'apprentice', 'dkv', 'Apprentice', 'Magus', 'Arcanist', 'Oracle', 'AI & Intelligent Systems', 'Perapal ilusi cerdas dan integrasi visual generatif berbasis teknologi.', 'Jalur kecerdasan buatan visual, desain interaktif, dan sistem kreatif.'],
            [6, 'scholar', 'dkv', 'Scholar', 'Wizard', 'Sage', 'Luminary', 'Brand Story & Visual Analytics', 'Cendekiawan peramu konsep visual, tipografi, dan riset estetika.', 'Jalur riset visual, identitas merek, dan pemodelan informasi grafis.'],
            [7, 'archer', 'digital_marketer', 'Archer', 'Marksman', 'Deadeye', 'Hawkeye', 'Performance Ads & Targeting', 'Penembak jitu pembidik audiens yang tepat sasaran dan konversi tinggi.', 'Jalur iklan digital terukur, retargeting, dan optimasi funnel.'],
            [8, 'scout', 'digital_marketer', 'Scout', 'Ranger', 'Pathfinder', 'Warden', 'SEO & Trend Scouting', 'Penjelajah tren pasar, pencarian kata kunci, dan lalu lintas organik.', 'Jalur riset pasar, SEO/SEM, dan pertumbuhan trafik organik.'],
            [9, 'thief', 'programmer', 'Thief', 'Assassin', 'Phantom', 'Reaper', 'Cybersecurity & Audit', 'Penguji celah keamanan yang menutup lubang sebelum musuh menyusup.', 'Jalur audit keamanan aplikasi web, validasi input, dan mitigasi risiko.'],
            [10, 'rogue', 'digital_marketer', 'Rogue', 'Stalker', 'Nightshade', 'Wraith', 'Campaign Funnel & CRM', 'Penghubung jalur retensi audiens, automasi pesan, dan CRM.', 'Jalur automasi pemasaran, retensi pelanggan, dan analitik kampanye.'],
            [11, 'acolyte', 'dkv', 'Acolyte', 'Cleric', 'Hierophant', 'Seraph', 'UI/UX & Accessibility', 'Perawat kenyamanan pengguna melalui alur ergonomis dan estetika antarmuka.', 'Jalur riset pengalaman pengguna, desain sistem, dan aksesibilitas antarmuka.'],
            [12, 'brawler', 'digital_marketer', 'Brawler', 'Pugilist', 'Champion', 'Titan', 'E-Commerce & Conversion Growth', 'Petarung alur transaksi cepat, copywriting persuasi, dan optimasi penjualan.', 'Jalur sistem niaga digital, copywriting konversi, dan pertumbuhan penjualan.'],
            [13, 'lancer', 'programmer', 'Lancer', 'Dragoon', 'Valkyrie', 'Centurion', 'Real-Time & Collaborative', 'Penombak cepat untuk notifikasi instan dan kolaborasi langsung.', 'Jalur fitur real-time, pelacakan progres langsung, dan notifikasi sistem.'],
            [14, 'conjurer', 'dkv', 'Conjurer', 'Summoner', 'Astral', 'Paragon', 'Creative Web & Motion Illustration', 'Peramu dunia interaktif, ilustrasi imersif, dan gerak visual memikat.', 'Jalur desain web kreatif, animasi antarmuka, dan aset visual interaktif.'],
        ];

        foreach ($classLines as [$num, $slug, $division, $c, $b, $a, $s, $focus, $descRpg, $descNormal]) {
            RpgClassLine::query()->updateOrCreate(
                ['line_number' => $num],
                [
                    'slug' => $slug,
                    'division' => $division,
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
            ['Website Company Profile & Portofolio', 'Web & Branding', 'basic', 12, 'Profil perusahaan, daftar layanan, galeri portofolio karya, dan formulir kontak responsif.'],
            ['Landing Page Produk & Kampanye Digital', 'Digital & Kreatif', 'basic', 12, 'Halaman promosi interaktif, highlight program unggulan, testimoni, dan CTA pendaftaran.'],
            ['Sistem Inventaris Gudang Sekolah', 'Manajemen Data', 'basic', 10, 'Pencatatan stok barang masuk-keluar, kategori, dan laporan peminjaman dasar.'],
            ['Portal Absensi & Jurnal Harian PKL', 'Pendidikan', 'basic', 12, 'Rekap kehadiran harian siswa, catatan progres, dan verifikasi pembina.'],
            ['Katalog Produk UMKM & Order WhatsApp', 'UMKM & Niaga', 'basic', 12, 'Etalase produk lokal dengan kategori, varian harga, keranjang ringkas, dan checkout langsung ke WhatsApp.'],
            ['Website Studio Kreatif & Jasa Desain', 'Web & Branding', 'basic', 12, 'Showcase studi kasus agensi kreatif, paket layanan, testimoni klien, dan form konsultasi proyek.'],
            ['Portal Reservasi & Jadwal Layanan Jasa', 'Reservasi & Jasa', 'basic', 12, 'Pemesanan slot jadwal layanan (barbershop, bengkel, studio foto, atau klinik) lengkap dengan status konfirmasi.'],
            ['Website Event, Workshop & Pendaftaran Peserta', 'Event & Komunitas', 'basic', 12, 'Informasi jadwal acara, profil pembicara, kuota peserta, dan formulir registrasi tiket digital.'],
            ['Sistem Kasir Mini & Rekap Penjualan Harian', 'Operasional Toko', 'basic', 12, 'Pencatatan transaksi penjualan harian, hitung total otomatis, stok produk dasar, dan ringkasan omzet.'],
            ['Perpustakaan Mini & Peminjaman Buku', 'Pendidikan', 'basic', 11, 'Katalog buku dengan pencarian judul/penulis, status ketersediaan, serta catatan pinjam-kembali anggota.'],
            ['Direktori Wisata Lokal & Paket Trip', 'Pariwisata & Kreatif', 'basic', 12, 'Galeri destinasi wisata daerah, estimasi biaya, itinerary singkat, dan form permintaan paket perjalanan.'],
            ['Portal Pengaduan & Layanan Informasi Warga', 'Layanan Publik', 'basic', 12, 'Form pelaporan aspirasi atau kendala fasilitas, pelacakan status tindak lanjut, dan papan pengumuman.'],
            ['Website Profil Kafe, Menu Digital & Meja', 'Kuliner & F&B', 'basic', 12, 'Daftar menu makanan/minuman berbasis kategori, promo harian, galeri suasana, dan reservasi meja.'],
            ['Katalog Info Kos & Sewa Hunian Sekitar', 'Properti & Direktori', 'basic', 12, 'Pencarian kamar kos berdasarkan harga dan fasilitas, galeri foto kamar, serta kontak pemilik.'],
            ['Portal Donasi Sosial & Galang Aksi Komunitas', 'Sosial & Komunitas', 'basic', 12, 'Kampanye program sosial, progres target donasi, dokumentasi penyaluran, dan konfirmasi partisipasi.'],
            ['Mini Helpdesk & Antrean Servis Perangkat', 'Operasional IT', 'basic', 12, 'Pencatatan keluhan perbaikan perangkat, kode tiket pelacakan status servis, dan catatan teknisi.'],
            ['Portal Laundry & Pelacakan Status Cucian', 'Jasa & Operasional', 'basic', 12, 'Pencatatan order kiloan atau satuan, status proses (cuci, setrika, siap ambil), dan nota digital.'],
            ['Katalog Apotek Mini & Info Stok Obat', 'Kesehatan & Niaga', 'basic', 12, 'Pencarian daftar obat bebas dan suplemen, info aturan pakai dasar, serta pemantauan stok.'],
            ['Website Ekstrakurikuler & Galeri Prestasi Sekolah', 'Pendidikan & Komunitas', 'basic', 12, 'Profil tiap ekskul, jadwal latihan rutin, galeri dokumentasi lomba, dan form daftar anggota baru.'],
            ['Sistem Sewa Alat Kamera, Tenda & Perlengkapan', 'Rental & Inventaris', 'basic', 12, 'Katalog unit sewa dengan tarif harian, cek ketersediaan tanggal, dan log pengembalian alat.'],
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
