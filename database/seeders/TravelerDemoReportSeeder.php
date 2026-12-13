<?php

namespace Database\Seeders;

use App\Models\TravelerReport;
use App\Models\User;
use Illuminate\Database\Seeder;

class TravelerDemoReportSeeder extends Seeder
{
    /**
     * Seed multi-paragraph demo progress reports for traveler2@cybertavern.test.
     */
    public function run(): void
    {
        $traveler = User::query()
            ->where('email', 'traveler2@cybertavern.test')
            ->first();

        if (! $traveler) {
            return;
        }

        $reports = [
            [
                'report_date' => now()->subDays(5)->toDateString(),
                'type' => 'Harian',
                'title' => 'Perancangan Skema Database & Relasi Modul Inventaris Barang',
                'content' => "Hari ini saya menyelesaikan perancangan struktur tabel utama untuk sistem inventaris gudang sekolah, meliputi tabel kategori, lokasi penyimpanan, daftar aset, serta log barang masuk dan keluar.\n\nSetiap relasi antar tabel sudah dicek menggunakan foreign key constraint dan index pada kolom kode barang agar proses pencarian tetap cepat meskipun data transaksi bertambah banyak. Besok saya akan lanjut membuat seeder awal dan menguji validasi input stok agar tidak pernah bernilai negatif.",
                'status' => 'submitted',
            ],
            [
                'report_date' => now()->subDays(4)->toDateString(),
                'type' => 'Harian',
                'title' => 'Implementasi CRUD Master Barang, Filter Kategori, dan Pencarian Cepat',
                'content' => "Saya mengimplementasikan halaman manajemen master barang menggunakan Laravel Controller dan Inertia React dengan dukungan pagination serta filter berdasarkan kategori dan kondisi barang.\n\nSelain itu, saya menambahkan notifikasi konfirmasi sebelum menghapus data agar admin gudang tidak tidak sengaja menghapus aset aktif. Pada pengujian manual dengan 50 data dummy, proses filter dan sorting berjalan lancar tanpa lag berarti.",
                'status' => 'submitted',
            ],
            [
                'report_date' => now()->subDays(3)->toDateString(),
                'type' => 'Kendala',
                'title' => 'Kendala Sinkronisasi Stok Saat Terjadi Peminjaman Barang Bersamaan',
                'content' => "Saat melakukan simulasi pengajuan peminjaman dari dua akun siswa secara bersamaan pada barang yang stoknya tinggal 1 unit, sempat terjadi race condition sehingga kedua permintaan lolos validasi awal dan membuat stok tercatat minus satu.\n\nSebagai solusi sementara, saya membungkus proses checkout peminjaman di dalam DB::transaction() dan menambahkan lockForUpdate() pada baris data barang yang bersangkutan. Pengujian ulang menunjukkan transaksi kedua kini otomatis ditolak dengan pesan stok habis yang jelas.",
                'status' => 'submitted',
            ],
            [
                'report_date' => now()->subDays(2)->toDateString(),
                'type' => 'Harian',
                'title' => 'Pembuatan Alur Persetujuan Peminjaman & Pengembalian oleh Pembina',
                'content' => "Hari ini fokus mengerjakan fitur approval peminjaman barang oleh pembina lab. Pembina kini bisa melihat daftar pengajuan berstatus pending, mengecek catatan keperluan siswa, lalu menyetujui atau menolak pengajuan beserta alasan penolakannya.\n\nKetika barang dikembalikan, sistem otomatis mencatat tanggal pengembalian aktual dan memperbarui kondisi barang (Baik, Perlu Perbaikan, atau Rusak) ke riwayat log aset untuk memudahkan audit bulanan.",
                'status' => 'submitted',
            ],
            [
                'report_date' => now()->subDay()->toDateString(),
                'type' => 'Mingguan',
                'title' => 'Rekap Progres Pekan Pertama: Modul Inti Inventaris & Uji Coba Pengguna',
                'content' => "Selama pekan pertama PKL, seluruh fitur dasar modul inventaris mulai dari autentikasi peran, master data barang, transaksi peminjaman, hingga pencatatan pengembalian sudah berhasil berjalan di environment lokal.\n\nSaya juga sempat melakukan sesi demo singkat bersama pembina lapangan dan mencatat beberapa masukan terkait tampilan tabel di layar mobile serta kebutuhan tombol ekspor rekap bulanan ke format PDF atau Excel.\n\nTarget untuk pekan berikutnya adalah merapikan tampilan responsif di perangkat tablet/HP, menambahkan grafik ringkasan stok menipis di dashboard pembina, serta melengkapi automated feature test.",
                'status' => 'submitted',
            ],
            [
                'report_date' => now()->toDateString(),
                'type' => 'Harian',
                'title' => 'Optimasi Tampilan Mobile, Validasi Form Upload Bukti, dan Penulisan Unit Test',
                'content' => "Hari ini saya merapikan layout form dan tabel laporan agar tetap nyaman dibaca pada ukuran layar 390px ke atas tanpa ada elemen yang terpotong atau overflow ke samping.\n\nDi sisi backend, saya menambahkan feature test untuk memastikan hanya file gambar (JPG, PNG, WEBP) maksimal 4MB yang bisa diunggah sebagai bukti kondisi barang, serta memastikan file lama ikut terhapus dari storage saat entri laporan dihapus.",
                'status' => 'submitted',
            ],
        ];

        foreach ($reports as $report) {
            TravelerReport::query()->updateOrCreate(
                [
                    'user_id' => $traveler->id,
                    'report_date' => $report['report_date'],
                    'title' => $report['title'],
                ],
                [
                    'type' => $report['type'],
                    'content' => $report['content'],
                    'status' => $report['status'],
                ],
            );
        }
    }
}
