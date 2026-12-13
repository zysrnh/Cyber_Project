export interface SurveyOption {
    value: string;
    labelId: string;
    labelEn: string;
    hintId?: string;
    hintEn?: string;
}

export interface SurveyQuestion {
    id: 'focus' | 'skillGoal' | 'workStyle';
    stepNumber: number;
    questionId: string;
    questionEn: string;
    options: SurveyOption[];
}

/**
 * Starter dataset untuk Survey Penentuan Main Quest Traveler.
 * Semua Traveler selalu memulai Main Quest pertama dari level Basic.
 */
export const MAIN_QUEST_SURVEY_DATASET: SurveyQuestion[] = [
    {
        id: 'focus',
        stepNumber: 1,
        questionId: 'Bidang proyek Basic apa yang paling ingin kamu mulai dulu?',
        questionEn: 'Which Basic project domain would you like to start with?',
        options: [
            {
                value: 'operations',
                labelId: 'Manajemen Data & Inventaris',
                labelEn: 'Data & Inventory Management',
                hintId: 'Pencatatan stok, kategori barang, dan laporan dasar yang rapi.',
                hintEn: 'Structured stock logging, item categories, and basic reporting.',
            },
            {
                value: 'education',
                labelId: 'Portal Pendidikan & Jurnal',
                labelEn: 'Education & Journal Portal',
                hintId: 'Rekap presensi, catatan progres harian, dan verifikasi pembina.',
                hintEn: 'Attendance tracking, daily progress logs, and mentor verification.',
            },
            {
                value: 'commerce',
                labelId: 'Katalog & Layanan Digital',
                labelEn: 'Digital Catalog & Services',
                hintId: 'Penyajian produk atau informasi layanan yang jelas bagi pengguna.',
                hintEn: 'Clear product or service presentation for end users.',
            },
        ],
    },
    {
        id: 'skillGoal',
        stepNumber: 2,
        questionId: 'Keterampilan fondasi apa yang ingin kamu perkuat di tahap Basic ini?',
        questionEn: 'Which foundational skill do you want to strengthen in this Basic stage?',
        options: [
            {
                value: 'crud_flow',
                labelId: 'Alur Input, Validasi & CRUD',
                labelEn: 'Input Flows, Validation & CRUD',
                hintId: 'Memastikan data masuk-keluar tersimpan akurat dan bebas error.',
                hintEn: 'Ensuring reliable data entry, validation, and storage.',
            },
            {
                value: 'reporting',
                labelId: 'Rekap & Ringkasan Laporan',
                labelEn: 'Summaries & Structured Reports',
                hintId: 'Menyusun data mentah menjadi rekap harian yang mudah dibaca.',
                hintEn: 'Turning raw records into clear daily summaries.',
            },
            {
                value: 'ui_clarity',
                labelId: 'Kejelasan Antarmuka & Alur User',
                labelEn: 'Interface Clarity & User Flow',
                hintId: 'Membuat tampilan form dan daftar mudah dipahami pengguna.',
                hintEn: 'Crafting clean forms and lists that are effortless to use.',
            },
        ],
    },
    {
        id: 'workStyle',
        stepNumber: 3,
        questionId: 'Gaya pengerjaan mana yang paling membantumu berkembang?',
        questionEn: 'Which working style helps you grow best at the start?',
        options: [
            {
                value: 'structured',
                labelId: 'Terstruktur & Bertahap',
                labelEn: 'Structured & Step-by-Step',
                hintId: 'Mengikuti checklist harian dan milestone dasar secara runtut.',
                hintEn: 'Following clear daily checklists and foundational milestones.',
            },
            {
                value: 'collaborative',
                labelId: 'Aktif Diskusi & Feedback Mentor',
                labelEn: 'Collaborative & Feedback-Driven',
                hintId: 'Rutin verifikasi progres dengan Quest Master dan Trainer.',
                hintEn: 'Frequent progress check-ins with Quest Master and Trainers.',
            },
        ],
    },
];
