<?php

namespace Database\Seeders;

use App\Enums\DivisionType;
use App\Models\Quest;
use Illuminate\Database\Seeder;

class QuestSeeder extends Seeder
{
    public function run(): void
    {
        $quests = [
            // ================= DAILY QUESTS =================
            [
                'code' => 'DAILY-CHECKIN',
                'frequency' => 'daily',
                'division' => null,
                'title' => 'Presensi & Standup Pagi',
                'category' => 'Disiplin',
                'description' => 'Catat kehadiran tepat waktu dan tulis target kerja utama yang ingin diselesaikan hari ini.',
                'xp_reward' => 10,
                'sort_order' => 1,
            ],
            [
                'code' => 'DAILY-LOGBOOK',
                'frequency' => 'daily',
                'division' => null,
                'title' => 'Isi Jurnal Harian PKL',
                'category' => 'Logbook',
                'description' => 'Rekap aktivitas, kendala teknis, dan solusi yang dikerjakan hari ini sebelum jam pulang.',
                'xp_reward' => 15,
                'sort_order' => 2,
            ],
            [
                'code' => 'DAILY-PROGRESS',
                'frequency' => 'daily',
                'division' => null,
                'title' => 'Setor Bukti Progres Harian',
                'category' => 'Progres',
                'description' => 'Unggah minimal satu hasil kerja konkret (commit, desain, atau draft konten) ke kanal tim.',
                'xp_reward' => 20,
                'sort_order' => 3,
            ],
            [
                'code' => 'DAILY-PROG-COMMIT',
                'frequency' => 'daily',
                'division' => DivisionType::PROGRAMMER->value,
                'title' => 'Push Clean Commit & Test',
                'category' => 'Engineering',
                'description' => 'Pastikan perubahan kode hari ini rapi, teruji tanpa error, dan di-push ke branch proyek.',
                'xp_reward' => 25,
                'sort_order' => 4,
            ],
            [
                'code' => 'DAILY-DKV-VISUAL',
                'frequency' => 'daily',
                'division' => DivisionType::DKV->value,
                'title' => 'Eksplorasi & Revisi Aset Visual',
                'category' => 'Desain',
                'description' => 'Selesaikan satu iterasi layout, ilustrasi, atau komponen UI sesuai arahan mentor kreatif.',
                'xp_reward' => 25,
                'sort_order' => 4,
            ],
            [
                'code' => 'DAILY-DM-CAMPAIGN',
                'frequency' => 'daily',
                'division' => DivisionType::DIGITAL_MARKETER->value,
                'title' => 'Pantau Metrik & Copy Harian',
                'category' => 'Marketing',
                'description' => 'Cek performa kampanye/konten harian dan siapkan minimal satu ide copy atau hook baru.',
                'xp_reward' => 25,
                'sort_order' => 4,
            ],

            // ================= WEEKLY QUESTS =================
            [
                'code' => 'WEEKLY-SPRINT-DEMO',
                'frequency' => 'weekly',
                'division' => null,
                'title' => 'Demo Progres Mingguan',
                'category' => 'Presentasi',
                'description' => 'Tampilkan hasil pengerjaan satu minggu terakhir di hadapan Quest Master dan Trainer.',
                'xp_reward' => 50,
                'sort_order' => 1,
            ],
            [
                'code' => 'WEEKLY-MENTOR-REVIEW',
                'frequency' => 'weekly',
                'division' => null,
                'title' => 'Evaluasi & Feedback Mentor',
                'category' => 'Evaluasi',
                'description' => 'Catat seluruh masukan mentor mingguan dan buat daftar perbaikan untuk sprint berikutnya.',
                'xp_reward' => 40,
                'sort_order' => 2,
            ],
            [
                'code' => 'WEEKLY-MILESTONE',
                'frequency' => 'weekly',
                'division' => null,
                'title' => 'Tuntaskan Target Milestone',
                'category' => 'Milestone',
                'description' => 'Selesaikan minimal satu modul atau deliverable utama sesuai timeline proyek PKL.',
                'xp_reward' => 60,
                'sort_order' => 3,
            ],
            [
                'code' => 'WEEKLY-PROG-REVIEW',
                'frequency' => 'weekly',
                'division' => DivisionType::PROGRAMMER->value,
                'title' => 'Code Review & Refactoring',
                'category' => 'Engineering',
                'description' => 'Lakukan review pull request, perbaiki bug prioritas, dan rapikan struktur kode modul aktif.',
                'xp_reward' => 55,
                'sort_order' => 4,
            ],
            [
                'code' => 'WEEKLY-DKV-PORTFOLIO',
                'frequency' => 'weekly',
                'division' => DivisionType::DKV->value,
                'title' => 'Finalisasi Paket Desain Mingguan',
                'category' => 'Desain',
                'description' => 'Kumpulkan file final siap pakai lengkap dengan mockup presentasi dan dokumentasi gaya.',
                'xp_reward' => 55,
                'sort_order' => 4,
            ],
            [
                'code' => 'WEEKLY-DM-REPORT',
                'frequency' => 'weekly',
                'division' => DivisionType::DIGITAL_MARKETER->value,
                'title' => 'Laporan Insight & Funnel Mingguan',
                'category' => 'Marketing',
                'description' => 'Susun ringkasan performa reach, CTR, dan konversi minggu ini beserta rekomendasi optimasi.',
                'xp_reward' => 55,
                'sort_order' => 4,
            ],
        ];

        foreach ($quests as $quest) {
            Quest::query()->updateOrCreate(
                ['code' => $quest['code']],
                [
                    'frequency' => $quest['frequency'],
                    'division' => $quest['division'],
                    'title' => $quest['title'],
                    'category' => $quest['category'],
                    'description' => $quest['description'],
                    'xp_reward' => $quest['xp_reward'],
                    'is_active' => true,
                    'sort_order' => $quest['sort_order'],
                ],
            );
        }
    }
}
