export interface SurveyOption {
    value: string;
    labelId: string;
    labelEn: string;
    hintId?: string;
    hintEn?: string;
}

export interface SurveyQuestion {
    id: 'focus' | 'skillGoal' | 'projectName';
    stepNumber: number;
    type: 'choice' | 'text';
    questionId: string;
    questionEn: string;
    placeholderId?: string;
    placeholderEn?: string;
    helperId?: string;
    helperEn?: string;
    options?: SurveyOption[];
}

/**
 * Starter dataset untuk Survey Penentuan Main Quest Traveler.
 * Semua Traveler selalu memulai Main Quest pertama dari level Basic.
 */
export const MAIN_QUEST_SURVEY_DATASET: SurveyQuestion[] = [
    {
        id: 'focus',
        stepNumber: 1,
        type: 'choice',
        questionId: 'Tema proyek Basic apa yang paling ingin kamu kerjakan dulu?',
        questionEn: 'Which Basic project theme would you like to build first?',
        options: [
            {
                value: 'company_profile',
                labelId: 'Company Profile & Portofolio',
                labelEn: 'Company Profile & Portfolio',
                hintId: 'Website profil perusahaan, layanan, galeri karya, dan formulir kontak.',
                hintEn: 'Company profile website, services, portfolio gallery, and contact form.',
            },
            {
                value: 'landing_page',
                labelId: 'Landing Page & Kampanye Digital',
                labelEn: 'Landing Page & Digital Campaign',
                hintId: 'Halaman promosi produk/event yang menarik dengan CTA pendaftaran.',
                hintEn: 'Promotional product or event page with clear registration CTA.',
            },
            {
                value: 'operations',
                labelId: 'Sistem Inventaris & Manajemen Data',
                labelEn: 'Inventory & Data Management',
                hintId: 'Pencatatan stok barang masuk-keluar, kategori, dan laporan dasar.',
                hintEn: 'Stock in/out tracking, categories, and basic borrowing reports.',
            },
            {
                value: 'education',
                labelId: 'Portal Absensi & Jurnal Harian',
                labelEn: 'Attendance & Daily Journal Portal',
                hintId: 'Rekap kehadiran harian, catatan progres, dan verifikasi pembina.',
                hintEn: 'Daily attendance recap, progress notes, and mentor verification.',
            },
        ],
    },
    {
        id: 'skillGoal',
        stepNumber: 2,
        type: 'choice',
        questionId: 'Bagian teknis atau keterampilan fondasi apa yang ingin kamu fokuskan di tahap Basic ini?',
        questionEn: 'Which foundational skill do you want to focus on during this Basic stage?',
        options: [
            {
                value: 'ui_clarity',
                labelId: 'Tampilan Visual, Layout & Responsif',
                labelEn: 'Visual Design, Layout & Responsiveness',
                hintId: 'Merapikan struktur halaman, tipografi, dan kenyamanan di HP maupun desktop.',
                hintEn: 'Crafting clean page structure, typography, and mobile/desktop responsiveness.',
            },
            {
                value: 'crud_flow',
                labelId: 'Alur Form, Validasi & Pengolahan Data',
                labelEn: 'Forms, Validation & Data Flow',
                hintId: 'Memastikan data input, penyimpanan database, dan fitur edit/hapus berjalan rapi.',
                hintEn: 'Ensuring reliable form inputs, database storage, and CRUD flows.',
            },
            {
                value: 'reporting',
                labelId: 'Ringkasan Konten & Penyajian Informasi',
                labelEn: 'Content Structure & Information Clarity',
                hintId: 'Menyusun copywriting, katalog, atau rekap data agar mudah dibaca pengguna.',
                hintEn: 'Organizing copy, catalogs, or summaries so users grasp them quickly.',
            },
        ],
    },
    {
        id: 'projectName',
        stepNumber: 3,
        type: 'text',
        questionId: 'Apa nama project yang ingin kamu buat?',
        questionEn: 'What is the name of the project you want to build?',
        placeholderId: 'mis. Website Company Profile Kopi Nusantara',
        placeholderEn: 'e.g. Nusantara Coffee Company Profile',
        helperId: 'Beri nama singkat yang jelas untuk proyek Basic-mu. Nama ini akan disegel di Buku Petualang.',
        helperEn: 'Give a clear short title for your Basic project. This will be sealed inside your Journal Book.',
    },
];
