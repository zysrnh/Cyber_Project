<?php

namespace Database\Seeders;

use App\Models\ProjectTheme;
use App\Models\RpgClassLine;
use App\Models\User;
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
            // 50 Project Basic — lengkap dengan studi kasus jelas untuk siswa
            ['Data Buku', 'Pendidikan', 'basic', 10, 'Perpustakaan sekolah masih mencatat koleksi buku di buku tulis, sehingga petugas sering bingung buku apa saja yang tersedia. Dibutuhkan aplikasi untuk mendata koleksi, memperbarui informasinya, menghapus buku yang sudah rusak, dan mencari buku dengan cepat.'],
            ['Data Siswa', 'Pendidikan', 'basic', 10, 'Bagian tata usaha kesulitan mencari biodata siswa karena datanya tersebar di banyak berkas. Aplikasi ini mengumpulkan data siswa di satu tempat agar mudah dicari, diperbarui saat naik kelas, dan dirapikan saat ada yang pindah atau lulus.'],
            ['Data Guru', 'Pendidikan', 'basic', 10, 'Kepala sekolah ingin tahu siapa saja guru yang mengajar dan pelajaran apa yang dipegang. Aplikasi ini membantu staf mengelola profil guru sehingga informasinya selalu terbaru saat ada guru baru atau pergantian tugas mengajar.'],
            ['Data Karyawan', 'Operasional', 'basic', 10, 'Sebuah usaha kecil mulai menambah pegawai, tetapi datanya masih disimpan di chat dan kertas. Pemilik membutuhkan aplikasi untuk melihat siapa saja yang bekerja, posisinya apa, dan sejak kapan bergabung.'],
            ['Inventaris Barang', 'Operasional', 'basic', 11, 'Kantor sering kehilangan jejak barang seperti laptop, kursi, dan proyektor. Aplikasi ini dipakai untuk mendata barang milik kantor, mengetahui letaknya, dan memantau mana yang masih bagus atau perlu diperbaiki.'],
            ['Data Produk Toko', 'Niaga', 'basic', 10, 'Pemilik toko sering lupa harga dan sisa barang dagangannya. Dengan aplikasi ini, ia bisa mengelola daftar produk, mengubah harga, dan segera tahu barang mana yang perlu dibeli lagi.'],
            ['Data Pelanggan', 'Niaga', 'basic', 10, 'Sebuah toko ingin menghubungi pelanggan tetap saat ada promo, tetapi kontaknya tercecer. Aplikasi ini menyimpan data pelanggan agar mudah ditemukan dan diperbarui ketika mereka ganti nomor atau alamat.'],
            ['Data Supplier', 'Niaga', 'basic', 10, 'Bagian pembelian sering bingung harus memesan barang ke siapa. Aplikasi ini mencatat para pemasok beserta cara menghubunginya, sehingga pemesanan ulang bisa dilakukan lebih cepat.'],
            ['Buku Tamu', 'Layanan Publik', 'basic', 10, 'Resepsionis kantor masih memakai buku tamu kertas yang sulit dicari kembali. Aplikasi ini mencatat siapa saja yang datang, dari mana, dan apa keperluannya, sehingga riwayat kunjungan mudah dilihat.'],
            ['To-Do List', 'Personal', 'basic', 10, 'Seorang pelajar sering lupa mengerjakan tugas karena daftarnya hanya diingat di kepala. Aplikasi ini membantunya mencatat pekerjaan, melihat batas waktunya, dan menandai mana yang sudah selesai.'],
            ['Catatan Harian', 'Personal', 'basic', 10, 'Seseorang ingin menyimpan ide dan pengalaman harian secara rapi. Aplikasi ini menjadi tempat menulis catatan, memperbaikinya kapan saja, mengelompokkannya, dan menghapus yang sudah tidak diperlukan.'],
            ['Buku Kontak', 'Personal', 'basic', 10, 'Nomor penting sering hilang saat ganti ponsel. Aplikasi ini menyimpan daftar kenalan di satu tempat, bisa dikelompokkan seperti keluarga, teman, atau kerja, serta mudah dicari saat dibutuhkan.'],
            ['Pemasukan & Pengeluaran', 'Personal', 'basic', 11, 'Seorang anak kos sering kehabisan uang sebelum akhir bulan tanpa tahu penyebabnya. Aplikasi ini mencatat setiap uang masuk dan keluar agar ia bisa melihat ke mana uangnya pergi dan berapa sisanya.'],
            ['Uang Kas Kelas', 'Pendidikan', 'basic', 11, 'Bendahara kelas kewalahan mengingat siapa yang sudah dan belum bayar kas. Aplikasi ini mencatat setiap pembayaran sehingga laporan ke teman sekelas dan wali kelas jadi jelas.'],
            ['Absensi Sederhana', 'Pendidikan', 'basic', 10, 'Ketua kelas masih mengabsen di kertas yang gampang hilang. Aplikasi ini mencatat siapa yang hadir, sakit, izin, atau alpa setiap hari, sehingga rekapnya mudah dilihat kembali.'],
            ['Data Nilai Siswa', 'Pendidikan', 'basic', 11, 'Seorang guru kesulitan mengumpulkan nilai tugas dan ujian dari beberapa kelas. Aplikasi ini membantu menyimpan dan memperbaiki nilai siswa agar perkembangan belajar mereka terlihat jelas.'],
            ['Jadwal Pelajaran', 'Pendidikan', 'basic', 10, 'Jadwal pelajaran sering berubah dan siswa bingung mengikuti versi terbaru. Aplikasi ini dipakai bagian kurikulum untuk menyusun dan memperbarui jadwal tiap kelas sehingga semua melihat informasi yang sama.'],
            ['Data Ekstrakurikuler', 'Pendidikan', 'basic', 10, 'Sekolah punya banyak ekstrakurikuler, tetapi informasinya hanya menyebar dari mulut ke mulut. Aplikasi ini menampilkan daftar kegiatan, pembinanya, serta kapan dan di mana latihan diadakan.'],
            ['Pendaftaran Ekskul', 'Pendidikan', 'basic', 10, 'Pendaftaran ekskul dengan formulir kertas membuat pembina repot merekap. Aplikasi ini menampung pendaftaran siswa sehingga pembina bisa melihat peminat tiap kegiatan dan mengubah data jika ada yang pindah pilihan.'],
            ['Peminjaman Buku', 'Pendidikan', 'basic', 11, 'Petugas perpustakaan sering tidak tahu buku sedang dibawa siapa. Aplikasi ini mencatat peminjaman dan pengembalian agar buku yang terlambat dikembalikan bisa segera ditagih.'],
            ['Peminjaman Alat Lab', 'Pendidikan', 'basic', 11, 'Alat laboratorium sering tidak kembali setelah praktikum. Aplikasi ini mencatat siapa meminjam alat apa, berapa banyak, dan apakah sudah dikembalikan.'],
            ['Data Menu Restoran', 'Niaga', 'basic', 10, 'Sebuah warung makan sering mengganti menu dan harga, sementara daftar cetaknya cepat usang. Aplikasi ini membantu pemilik mengatur daftar makanan dan minuman serta menandai mana yang sedang habis.'],
            ['Reservasi Meja', 'Jasa', 'basic', 11, 'Kafe yang ramai sering menerima pesanan tempat lewat telepon lalu lupa mencatat. Aplikasi ini menyimpan daftar reservasi agar meja tidak dipesan ganda dan tamu terlayani dengan baik.'],
            ['Data Resep Masakan', 'Konten & Media', 'basic', 10, 'Seseorang yang suka memasak menyimpan resep di potongan kertas yang berantakan. Aplikasi ini mengumpulkan resep lengkap dengan bahan dan cara membuatnya, sehingga mudah dicari dan disempurnakan.'],
            ['Order Laundry', 'Jasa', 'basic', 11, 'Usaha laundry kadang tertukar atau lupa cucian milik siapa. Aplikasi ini mencatat cucian yang masuk, biayanya, dan perkembangannya dari diproses sampai diambil pelanggan.'],
            ['Servis Motor', 'Jasa', 'basic', 11, 'Bengkel motor kewalahan mengatur antrean dan keluhan pelanggan. Aplikasi ini mencatat motor yang datang, masalahnya, biaya perbaikan, serta apakah pengerjaannya sudah selesai.'],
            ['Rental Mobil', 'Jasa', 'basic', 11, 'Pemilik usaha rental sering salah menjanjikan mobil yang ternyata sedang dipakai. Aplikasi ini mengelola daftar kendaraan, harga sewanya, dan status tersedia atau sedang disewa.'],
            ['Data Kamar Kos', 'Jasa', 'basic', 11, 'Ibu kos kesulitan mengingat kamar mana yang kosong dan siapa penghuninya. Aplikasi ini membantu mengelola kamar, harga, dan penghuni agar calon penyewa bisa cepat dilayani.'],
            ['Booking Lapangan Futsal', 'Jasa', 'basic', 11, 'Pengelola lapangan futsal sering menerima dua tim di jam yang sama. Aplikasi ini mencatat jadwal sewa sehingga bentrok bisa dihindari dan pendapatan lebih mudah dipantau.'],
            ['Data Film', 'Konten & Media', 'basic', 10, 'Seorang penggemar film sering lupa judul yang sudah atau ingin ditonton. Aplikasi ini menyimpan daftar film beserta genre dan penilaian pribadinya.'],
            ['Playlist Musik', 'Konten & Media', 'basic', 10, 'Seseorang ingin mengumpulkan lagu favorit dari berbagai tempat dalam satu daftar. Aplikasi ini membantunya menambah, merapikan, dan menemukan lagu sesuai suasana hati.'],
            ['Wishlist Belanja', 'Personal', 'basic', 10, 'Keinginan belanja sering membuat uang habis tanpa rencana. Aplikasi ini mencatat barang impian, perkiraan harganya, dan mana yang paling penting untuk dibeli lebih dulu.'],
            ['Data Hewan Peliharaan', 'Jasa', 'basic', 10, 'Sebuah tempat penitipan hewan perlu mengingat setiap hewan yang dititipkan. Aplikasi ini mencatat jenis, usia, dan pemiliknya sehingga perawatan tidak tertukar.'],
            ['Antrean Klinik', 'Layanan Publik', 'basic', 11, 'Klinik kecil sering ramai dan pasien berebut giliran. Aplikasi ini mengatur daftar antrean harian agar petugas tahu siapa yang dipanggil berikutnya dan siapa yang sudah selesai.'],
            ['Data Obat Apotek', 'Niaga', 'basic', 11, 'Apotek perlu memastikan tidak menjual obat yang kedaluwarsa atau kehabisan stok. Aplikasi ini membantu petugas memantau persediaan, harga, dan masa berlaku obat.'],
            ['Blog Sederhana', 'Konten & Media', 'basic', 10, 'Seorang penulis pemula ingin punya tempat sendiri untuk membagikan tulisan. Aplikasi ini memungkinkannya menerbitkan artikel, memperbaiki isinya, mengelompokkannya, dan menghapus yang sudah tidak relevan.'],
            ['Berita Sekolah', 'Konten & Media', 'basic', 10, 'Pengumuman sekolah di mading sering terlewat oleh siswa dan orang tua. Aplikasi ini membantu admin menerbitkan dan memperbarui berita sekolah agar bisa dibaca kapan saja.'],
            ['Galeri Foto', 'Konten & Media', 'basic', 10, 'Foto kegiatan organisasi tersebar di ponsel para anggota. Aplikasi ini menjadi galeri bersama untuk mengunggah foto, mengelompokkannya per acara, dan menghapus yang tidak layak.'],
            ['Agenda Kegiatan', 'Komunitas', 'basic', 10, 'Panitia organisasi sering lupa jadwal acara dan siapa penanggung jawabnya. Aplikasi ini mencatat rencana kegiatan lengkap dengan waktu dan tempat agar semua anggota siap.'],
            ['Data Event', 'Komunitas', 'basic', 10, 'Panitia seminar kewalahan merekap pendaftar dari banyak pesan masuk. Aplikasi ini mengelola daftar peserta sehingga mudah dicek saat hari acara.'],
            ['Pengaduan Warga', 'Layanan Publik', 'basic', 11, 'Warga sering mengeluh soal jalan rusak atau sampah, tetapi laporannya tidak terpantau. Aplikasi ini menampung pengaduan dan memperlihatkan mana yang belum, sedang, atau sudah ditangani.'],
            ['Data Warga RT', 'Layanan Publik', 'basic', 10, 'Ketua RT kesulitan saat kelurahan meminta data warga mendadak. Aplikasi ini membantu mendata penduduk dan memperbaruinya saat ada yang pindah atau datang.'],
            ['Arsip Surat Masuk', 'Operasional', 'basic', 10, 'Surat yang diterima kantor sering terselip di tumpukan berkas. Aplikasi ini mengarsipkan surat masuk agar asal, isi pokok, dan tanggalnya mudah ditelusuri.'],
            ['Arsip Surat Keluar', 'Operasional', 'basic', 10, 'Staf administrasi sering lupa surat apa saja yang sudah dikirim dan kepada siapa. Aplikasi ini menyimpan riwayat surat keluar supaya penomoran rapi dan mudah diperiksa.'],
            ['Data Paket Wisata', 'Niaga', 'basic', 10, 'Agen perjalanan ingin menawarkan paket liburan dengan informasi yang selalu terbaru. Aplikasi ini mengelola pilihan paket, tujuan, harga, dan lama perjalanannya.'],
            ['Lowongan Kerja', 'Komunitas', 'basic', 10, 'Banyak alumni mencari kerja, sementara info lowongan hanya lewat grup chat. Aplikasi ini mengumpulkan lowongan, memperbaruinya, dan menghapus yang sudah ditutup.'],
            ['Data Kursus', 'Pendidikan', 'basic', 10, 'Lembaga kursus perlu menampilkan pilihan kelas kepada calon peserta. Aplikasi ini mengelola daftar kelas, pengajar, biaya, dan lama belajarnya.'],
            ['Donasi', 'Komunitas', 'basic', 11, 'Sebuah komunitas menggalang dana dan para donatur ingin laporan yang terbuka. Aplikasi ini mencatat setiap sumbangan beserta program tujuannya agar pengelolaan dana bisa dipertanggungjawabkan.'],
            ['Barang Hilang & Temuan', 'Pendidikan', 'basic', 10, 'Siswa sering kehilangan barang, sementara barang temuan menumpuk di ruang guru. Aplikasi ini mencatat laporan kehilangan dan temuan agar barang bisa kembali ke pemiliknya.'],
            ['Tiket Helpdesk IT', 'Operasional', 'basic', 11, 'Karyawan melapor kerusakan komputer lewat lisan sehingga banyak yang terlupakan. Aplikasi ini mencatat setiap laporan, tingkat kepentingannya, dan perkembangan penanganannya oleh tim IT.'],

            // 30 Project Advance
            ['Kasir dan Stok Toko', 'Niaga & Stok', 'advance', 16, 'Pemilik toko sering selisih antara barang terjual dan sisa stok. Aplikasi ini mencatat penjualan di kasir, mengurangi stok secara otomatis, memberi peringatan saat barang menipis, dan menyajikan laporan keuntungan. Kasir hanya melayani transaksi, sedangkan pemilik mengatur barang dan melihat laporan.'],
            ['Booking Klinik', 'Kesehatan & Jasa', 'advance', 16, 'Pasien menumpuk karena datang di jam yang sama. Aplikasi ini membuat pasien bisa memilih dokter dan jadwal dari rumah, mencegah jadwal bentrok, dan mengatur urutan antrean. Dokter melihat daftar pasiennya serta mencatat hasil pemeriksaan.'],
            ['Ujian Online', 'Pendidikan', 'advance', 17, 'Guru kewalahan mengoreksi ujian satu per satu. Aplikasi ini dipakai untuk membuat soal, menjalankan ujian dengan batas waktu, dan menghitung nilai pilihan ganda otomatis. Soal esai tetap diperiksa guru sebelum nilai akhir diumumkan.'],
            ['Peminjaman Ruangan', 'Operasional', 'advance', 16, 'Dua kegiatan sering memakai ruangan yang sama di waktu yang sama. Aplikasi ini menampilkan jadwal ruangan, menerima pengajuan, dan meminta persetujuan petugas. Pengajuan yang bentrok otomatis ditolak.'],
            ['Helpdesk IT', 'Operasional IT', 'advance', 16, 'Laporan kerusakan hanya disampaikan lisan dan sering terlupakan. Aplikasi ini menerima laporan karyawan, membagikannya ke teknisi, dan memantau sampai selesai. Atasan bisa melihat masalah yang paling sering muncul.'],
            ['Manajemen Kos', 'Properti & Jasa', 'advance', 16, 'Pemilik kos punya banyak kamar dan sering lupa siapa yang belum bayar. Aplikasi ini membuat tagihan bulanan, mencatat bukti pembayaran yang dikonfirmasi pemilik, dan menandai yang terlambat. Penghuni juga bisa melaporkan kerusakan.'],
            ['Absensi dan Cuti Karyawan', 'HR & Operasional', 'advance', 17, 'Rekap kehadiran akhir bulan memakan waktu berhari-hari. Aplikasi ini mencatat jam masuk dan pulang, menerima pengajuan cuti, meminta persetujuan atasan, dan menghitung sisa cuti serta rekap otomatis.'],
            ['Uang Kas Multi Organisasi', 'Keuangan & Komunitas', 'advance', 17, 'Beberapa organisasi kampus mencatat kas dengan cara berbeda dan sulit diperiksa. Aplikasi ini memberi tiap organisasi ruangnya sendiri dengan bendahara dan anggota. Anggota melihat tagihannya, sementara pengawas memantau laporan.'],
            ['LMS Sederhana', 'Pendidikan', 'advance', 17, 'Materi dan tugas tercecer di grup chat. Aplikasi ini menjadi tempat guru membagikan materi, menerima tugas, dan memberi nilai. Siswa bisa melihat tenggat waktu dan perkembangan belajarnya.'],
            ['Penerimaan Siswa Baru', 'Pendidikan', 'advance', 18, 'Calon siswa harus antre hanya untuk menyerahkan berkas. Aplikasi ini menerima pendaftaran dan unggahan dokumen, lalu panitia memeriksa, menyeleksi, dan mengumumkan hasil. Pendaftar bisa memantau status kapan saja.'],
            ['Perpustakaan Digital', 'Pendidikan', 'advance', 16, 'Petugas sulit mengatur antrean buku yang banyak peminatnya. Aplikasi ini mengelola peminjaman, pemesanan buku yang sedang dipinjam, dan menghitung denda keterlambatan yang dibayar langsung di meja petugas.'],
            ['Pengajuan Surat Desa', 'Layanan Publik', 'advance', 17, 'Warga harus bolak-balik ke kantor desa untuk mengurus surat. Aplikasi ini menerima pengajuan dari rumah, diperiksa petugas, disetujui kepala desa, lalu surat siap dicetak dengan nomor otomatis.'],
            ['Sistem Pemilihan Ketua OSIS', 'Pendidikan & Komunitas', 'advance', 17, 'Pemilihan dengan kertas lama dihitung dan rawan diragukan. Aplikasi ini menampilkan profil kandidat, memastikan tiap pemilih hanya memilih sekali, menjaga pilihan tetap rahasia, dan menampilkan hasil setelah pemilihan ditutup.'],
            ['Manajemen Proyek Tim', 'Kolaborasi', 'advance', 17, 'Anggota tim tidak tahu siapa mengerjakan apa. Aplikasi ini membagi pekerjaan, menampilkan perkembangannya dalam papan tugas, menyimpan diskusi, dan mengingatkan tenggat yang sudah dekat.'],
            ['Bimbingan Skripsi', 'Pendidikan', 'advance', 16, 'Mahasiswa dan dosen sering kehilangan catatan revisi. Aplikasi ini mengatur jadwal bimbingan, menyimpan berkas tiap revisi, dan mencatat masukan dosen sampai mahasiswa dinyatakan siap sidang.'],
            ['Poin Pelanggaran dan Prestasi Siswa', 'Pendidikan', 'advance', 16, 'Guru BK kesulitan merekap perilaku siswa. Aplikasi ini mencatat poin pelanggaran dan prestasi, memberi peringatan saat mencapai batas tertentu, dan memungkinkan wali kelas serta orang tua memantau.'],
            ['Inventaris dengan QR', 'Operasional', 'advance', 18, 'Pengecekan barang kantor masih dilakukan manual satu per satu. Aplikasi ini memberi tiap barang kode QR yang bisa dipindai untuk melihat riwayat, lokasi, peminjaman, dan jadwal perawatannya.'],
            ['Antrean Layanan Publik', 'Layanan Publik', 'advance', 17, 'Orang menunggu lama tanpa tahu gilirannya. Aplikasi ini memberi nomor antrean, menampilkan panggilan di layar secara langsung, dan membagi pengunjung ke beberapa loket. Pengelola bisa melihat jam paling ramai.'],
            ['Manajemen Bengkel', 'Jasa & Operasional', 'advance', 17, 'Bengkel sering lupa riwayat servis pelanggan. Aplikasi ini mencatat kendaraan, membagi pekerjaan ke mekanik, mengurangi stok suku cadang, membuat nota, dan mengingatkan jadwal servis berikutnya.'],
            ['Gudang Multi Cabang', 'Logistik & Stok', 'advance', 18, 'Satu cabang kehabisan barang sementara cabang lain menumpuk. Aplikasi ini memantau stok tiap cabang, mengatur pemindahan barang dengan persetujuan, dan menyimpan riwayat keluar masuk.'],
            ['Sistem Arisan', 'Keuangan & Komunitas', 'advance', 16, 'Pencatatan arisan di buku sering menimbulkan salah paham. Aplikasi ini mengelola kelompok, mencatat setoran yang dikonfirmasi pengurus, mengundi penerima secara adil, dan menyimpan riwayat tiap putaran.'],
            ['Donasi dan Relawan Bencana', 'Sosial & Komunitas', 'advance', 17, 'Bantuan menumpuk di satu posko dan kurang di posko lain. Aplikasi ini mencatat kebutuhan tiap posko, bantuan barang yang masuk, penyalurannya, serta penugasan relawan.'],
            ['Penjadwalan Pelajaran', 'Pendidikan', 'advance', 17, 'Menyusun jadwal manual sering membuat guru bentrok. Aplikasi ini membantu bagian kurikulum menyusun jadwal, menolak bentrok guru atau ruangan, dan menampilkan jadwal pribadi untuk guru dan siswa.'],
            ['Manajemen Magang PKL', 'Pendidikan', 'advance', 18, 'Pembimbing sulit memantau banyak siswa magang. Aplikasi ini mencatat absensi dan jurnal harian, meminta persetujuan pembimbing, memberi penilaian, dan menyusun rekap akhir.'],
            ['Pre-Order Kantin', 'Niaga & F&B', 'advance', 16, 'Siswa antre panjang saat jam istirahat. Aplikasi ini membuat siswa bisa memesan sebelumnya, penjual mengatur pesanan berdasarkan jam ambil, dan pembayaran dilakukan tunai saat makanan diambil.'],
            ['Forum Tanya Jawab', 'Komunitas', 'advance', 16, 'Pertanyaan yang sama terus berulang di grup. Aplikasi ini menjadi tempat bertanya dan menjawab, memberi suara pada jawaban terbaik, mencari topik lama, serta dijaga oleh moderator.'],
            ['Rental Alat Camping', 'Rental & Jasa', 'advance', 16, 'Pemilik rental sering menjanjikan tenda yang ternyata masih dipinjam. Aplikasi ini mengecek ketersediaan per tanggal, menerima pemesanan, menghitung biaya dan denda, serta mencatat kondisi alat saat kembali.'],
            ['Posyandu Digital', 'Kesehatan & Publik', 'advance', 17, 'Kader kesulitan membaca perkembangan balita dari buku catatan. Aplikasi ini mencatat penimbangan dan imunisasi, menampilkan grafik pertumbuhan, dan mengingatkan jadwal berikutnya.'],
            ['Reimburse Karyawan', 'HR & Keuangan', 'advance', 16, 'Pengajuan penggantian biaya sering hilang di meja atasan. Aplikasi ini menerima pengajuan beserta foto nota, meneruskannya ke atasan lalu keuangan, dan menunjukkan posisinya. Dana tetap dibayarkan secara manual.'],
            ['Bank Sampah', 'Lingkungan & Komunitas', 'advance', 17, 'Nasabah tidak tahu berapa tabungan dari sampah yang disetor. Aplikasi ini mencatat setoran, menghitung nilainya sesuai jenis dan berat, menampilkan saldo, dan mencatat penarikan yang diserahkan petugas.'],

            // 20 Project Expert (Web + Aplikasi)
            ['Ojek Kampus', 'Transportasi · Web & App', 'expert', 24, 'Mahasiswa sering kesulitan cari tumpangan di sekitar kampus. Penumpang memesan lewat aplikasi, pengemudi terdekat menerima, dan posisinya terlihat bergerak di peta. Admin memverifikasi pengemudi dan menangani keluhan lewat web. Ongkos dibayar tunai.'],
            ['Pesan Antar Kantin', 'Niaga & F&B · Web & App', 'expert', 24, 'Antrean kantin terlalu panjang saat istirahat. Pembeli memesan lewat aplikasi, penjual mengelola pesanan yang masuk secara langsung, dan pengantar mendapat tugas antar. Pengelola memantau semua kios lewat web. Pembayaran dilakukan di tempat.'],
            ['Absensi Wajah dan Lokasi', 'HR & AI · Web & App', 'expert', 25, 'Perusahaan sering menemukan titip absen. Karyawan absen lewat aplikasi dengan verifikasi wajah dan lokasi, sementara HRD mengatur jadwal kerja, menyetujui cuti, dan membaca rekap lewat web.'],
            ['Telekonsultasi Klinik', 'Kesehatan · Web & App', 'expert', 25, 'Pasien dari daerah jauh sulit datang untuk keluhan ringan. Pasien memesan jadwal, mengobrol atau video call dengan dokter, dan menerima catatan resep. Klinik mengelola dokter serta rekam medis lewat web dengan akses yang terbatas.'],
            ['Pelacakan Bus Sekolah', 'Transportasi · Web & App', 'expert', 24, 'Orang tua cemas karena tidak tahu posisi bus. Sopir menjalankan aplikasi selama perjalanan, orang tua melihat posisinya dan mendapat pemberitahuan saat bus mendekat. Sekolah mengatur rute dan daftar penumpang lewat web.'],
            ['Tanggap Darurat Warga', 'Layanan Publik · Web & App', 'expert', 25, 'Laporan kebakaran atau banjir sering terlambat sampai. Warga mengirim laporan berisi foto dan lokasi, petugas terdekat menerima tugas, dan pusat komando memantau semua kejadian di peta.'],
            ['Ujian Online Anti Curang', 'Pendidikan · Web & App', 'expert', 25, 'Ujian jarak jauh mudah diakali. Siswa mengerjakan lewat aplikasi yang mencatat saat mereka keluar layar, jawaban tetap tersimpan ketika internet putus, dan pengawas memantau peserta secara langsung lewat web.'],
            ['Pertanian Pintar', 'IoT & Analitik · Web & App', 'expert', 25, 'Petani sulit memantau kondisi lahan setiap saat. Alat sensor mengirim data kelembapan dan suhu, aplikasi memberi peringatan serta kendali penyiraman, dan web menampilkan riwayat untuk perencanaan tanam.'],
            ['Survei Lapangan Offline', 'Operasional · Web & App', 'expert', 24, 'Petugas sensus bekerja di daerah tanpa sinyal. Data diisi lewat aplikasi lalu terkirim saat sinyal kembali, dengan penanganan data ganda. Koordinator membagi wilayah dan memeriksa hasil lewat web.'],
            ['Parkir Cerdas', 'Smart City · Web & App', 'expert', 24, 'Pengendara berkeliling mencari tempat parkir kosong. Aplikasi menampilkan slot tersedia dan menerima pemesanan, petugas memindai tiket saat keluar masuk, dan pengelola memantau okupansi lewat web. Biaya dibayar di pos.'],
            ['Manajemen Event dan Tiket QR', 'Event · Web & App', 'expert', 24, 'Antrean masuk acara kacau karena pengecekan manual. Peserta mendaftar dan menerima tiket QR, panitia memindai tiket meski sinyal buruk, dan penyelenggara melihat jumlah kehadiran secara langsung.'],
            ['Rantai Distribusi Barang', 'Logistik · Web & App', 'expert', 25, 'Distributor tidak tahu posisi barang setelah keluar gudang. Gudang menyiapkan kiriman, kurir memperbarui status dan bukti terima lewat aplikasi, toko memantau pesanan, dan manajemen membaca kinerja lewat web.'],
            ['Marketplace Barang Bekas Kampus', 'E-Commerce · Web & App', 'expert', 24, 'Jual beli barang di grup chat cepat tenggelam. Mahasiswa memasang barang, menawar lewat chat, membuat janji bertemu, dan memberi ulasan. Moderator menangani laporan penipuan lewat web. Transaksi dilakukan langsung.'],
            ['Smart RT RW', 'Layanan Publik · Web & App', 'expert', 24, 'Urusan warga tersebar di kertas dan banyak grup. Warga mengajukan surat, melihat pengumuman, membayar iuran secara tunai yang dikonfirmasi bendahara, dan menekan tombol darurat. Pengurus mengelola semuanya lewat web.'],
            ['Rekam Medis Posyandu Terpadu', 'Kesehatan · Web & App', 'expert', 25, 'Data balita dari banyak posyandu sulit digabungkan. Kader mencatat lewat aplikasi, orang tua melihat perkembangan anak, dan puskesmas memantau wilayah yang berisiko lewat web.'],
            ['Platform Belajar Live', 'Pendidikan · Web & App', 'expert', 25, 'Bimbel ingin kelas daring yang rapi. Pengajar membuka kelas langsung, murid bertanya, mengerjakan kuis, dan menonton rekaman. Pengelola mengatur kelas, peserta, dan laporan belajar lewat web.'],
            ['Perawatan Aset Pabrik', 'Industri · Web & App', 'expert', 25, 'Mesin sering rusak mendadak karena perawatan terlewat. Teknisi memindai kode mesin, mengisi daftar periksa, dan melapor kerusakan. Supervisor menjadwalkan perawatan serta menganalisis waktu henti lewat web.'],
            ['Pencarian Barang Hilang Berbasis AI', 'AI & Komunitas · Web & App', 'expert', 25, 'Barang temuan di kampus jarang kembali ke pemiliknya. Pengguna mengunggah foto, sistem menyarankan barang yang mirip, lalu petugas memverifikasi kepemilikan sebelum diserahkan.'],
            ['Koperasi Digital', 'Keuangan · Web & App', 'expert', 25, 'Anggota koperasi sulit mengetahui simpanan dan pinjamannya. Anggota memantau saldo dan mengajukan pinjaman lewat aplikasi, pengurus menyetujui berjenjang dan mencatat angsuran tunai, dan setiap perubahan tercatat untuk diaudit.'],
            ['SaaS Kasir Multi Usaha', 'SaaS & Niaga · Web & App', 'expert', 26, 'Banyak usaha kecil butuh kasir tetapi tidak mampu membuat sendiri. Satu layanan dipakai banyak toko dengan data terpisah, kasir tetap bisa berjualan saat internet mati, dan pemilik memantau semua cabang lewat web.'],
        ];

        $keptTitlesByDifficulty = collect($themes)
            ->groupBy(fn (array $t): string => $t[2])
            ->map(fn ($group): array => $group->map(fn (array $t): string => $t[0])->values()->all());

        foreach (['basic', 'advance', 'expert'] as $difficulty) {
            $oldIds = ProjectTheme::query()
                ->where('difficulty', $difficulty)
                ->whereNotIn('title', $keptTitlesByDifficulty->get($difficulty, []))
                ->pluck('id');

            if ($oldIds->isNotEmpty()) {
                User::query()->whereIn('project_theme_id', $oldIds)->update(['project_theme_id' => null]);
                ProjectTheme::query()->whereIn('id', $oldIds)->delete();
            }
        }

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
