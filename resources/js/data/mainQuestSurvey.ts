export interface SurveyOption {
    value: string;
    labelId: string;
    labelEn: string;
    hintId?: string;
    hintEn?: string;
}

export interface SurveyQuestion {
    id: 'readiness' | 'focus' | 'workStyle';
    stepNumber: number;
    questionId: string;
    questionEn: string;
    options: SurveyOption[];
}

/**
 * Starter dataset untuk Survey Penentuan Main Quest Traveler.
 * Mudah ditambah/diubah sebelum dipindah ke tabel database di tahap lanjutan.
 */
export const MAIN_QUEST_SURVEY_DATASET: SurveyQuestion[] = [
    {
        id: 'readiness',
        stepNumber: 1,
        questionId: 'Seberapa siap pengalamanmu mengerjakan proyek nyata saat ini?',
        questionEn: 'How ready are you for building a real-world project right now?',
        options: [
            {
                value: 'basic',
                labelId: 'Masih Fondasi (Basic)',
                labelEn: 'Foundation Level (Basic)',
                hintId: 'Ingin fokus memahami alur CRUD, form, dan struktur dasar.',
                hintEn: 'Prefer focusing on core CRUD flows, forms, and fundamentals.',
            },
            {
                value: 'advance',
                labelId: 'Sudah Terbiasa (Menengah)',
                labelEn: 'Comfortable (Intermediate)',
                hintId: 'Siap menangani alur multi-role, transaksi, atau integrasi API.',
                hintEn: 'Ready for multi-role workflows, transactions, or API integration.',
            },
            {
                value: 'expert',
                labelId: 'Siap Tantangan Berat (Expert)',
                labelEn: 'Ready for Complex Systems (Expert)',
                hintId: 'Tertarik pada analitik data, real-time, atau arsitektur kompleks.',
                hintEn: 'Interested in data analytics, real-time systems, or complex architecture.',
            },
        ],
    },
    {
        id: 'focus',
        stepNumber: 2,
        questionId: 'Bidang masalah apa yang paling ingin kamu pecahkan di proyek PKL?',
        questionEn: 'Which problem domain interests you the most for your PKL project?',
        options: [
            {
                value: 'operations',
                labelId: 'Data, Inventaris & Operasional',
                labelEn: 'Data, Inventory & Operations',
                hintId: 'Sistem pencatatan, helpdesk, atau manajemen data terstruktur.',
                hintEn: 'Record management, helpdesk ticketing, or structured operations.',
            },
            {
                value: 'education',
                labelId: 'Pendidikan & Kolaborasi Tim',
                labelEn: 'Education & Team Collaboration',
                hintId: 'Portal belajar, absensi jurnal, atau ruang kerja kolaboratif.',
                hintEn: 'Learning portals, attendance journals, or collaborative workspaces.',
            },
            {
                value: 'commerce_analytics',
                labelId: 'E-Commerce & Analitik Visual',
                labelEn: 'E-Commerce & Visual Analytics',
                hintId: 'Katalog produk, transaksi, atau dashboard prediksi performa.',
                hintEn: 'Product catalogs, transactions, or performance analytics.',
            },
        ],
    },
    {
        id: 'workStyle',
        stepNumber: 3,
        questionId: 'Gaya pengerjaan mana yang paling cocok denganmu?',
        questionEn: 'Which working style suits you best?',
        options: [
            {
                value: 'structured',
                labelId: 'Terstruktur & Bertahap',
                labelEn: 'Structured & Step-by-Step',
                hintId: 'Nyaman mengikuti checklist harian dan milestone yang jelas.',
                hintEn: 'Comfortable following clear daily checklists and milestones.',
            },
            {
                value: 'exploratory',
                labelId: 'Eksploratif & Mandiri',
                labelEn: 'Exploratory & Self-Driven',
                hintId: 'Suka mencoba fitur baru dan merancang solusi sendiri.',
                hintEn: 'Enjoy experimenting with new features and designing solutions.',
            },
        ],
    },
];
