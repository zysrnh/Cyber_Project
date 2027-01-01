export interface SurveyOption {
    value: string;
    labelId: string;
    labelEn: string;
    hintId?: string;
    hintEn?: string;
}

export interface SurveyQuestion {
    id:
        | 'focus'
        | 'audience'
        | 'featureStyle'
        | 'skillGoal'
        | 'workPace'
        | 'projectName';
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
 * Dataset Survey Penentuan Main Quest Traveler (6 langkah).
 * Semua Traveler memulai Main Quest pertama dari level Basic dengan output tema
 * acak berbobot & anti-duplikat agar proyek antar Traveler bervariasi.
 */
export const MAIN_QUEST_SURVEY_DATASET: SurveyQuestion[] = [
    {
        id: 'focus',
        stepNumber: 1,
        type: 'choice',
        questionId: 'Arah atau dunia proyek Basic apa yang paling bikin kamu tertarik?',
        questionEn: 'Which Basic project direction excites you the most?',
        options: [
            {
                value: 'company_profile',
                labelId: 'Branding, Profil Usaha & Agensi',
                labelEn: 'Branding, Business Profile & Agency',
                hintId: 'Menampilkan profil, identitas merek, daftar layanan, dan kepercayaan klien.',
                hintEn: 'Showcasing brand identity, services, and client trust.',
            },
            {
                value: 'landing_page',
                labelId: 'Produk, UMKM, Event & Kampanye',
                labelEn: 'Products, SMEs, Events & Campaigns',
                hintId: 'Etalase katalog, promo produk/acara, atau pemesanan praktis.',
                hintEn: 'Product catalogs, event promos, or quick bookings.',
            },
            {
                value: 'operations',
                labelId: 'Operasional, Stok, Kasir & Reservasi',
                labelEn: 'Operations, Inventory, POS & Booking',
                hintId: 'Pencatatan data transaksi, jadwal layanan, aset, dan pelaporan.',
                hintEn: 'Tracking transactions, schedules, assets, and daily records.',
            },
            {
                value: 'education',
                labelId: 'Edukasi, Komunitas & Layanan Publik',
                labelEn: 'Education, Community & Public Service',
                hintId: 'Portal belajar, perpustakaan, jurnal kegiatan, atau pengaduan warga.',
                hintEn: 'Learning portals, mini libraries, activity logs, or community desks.',
            },
        ],
    },
    {
        id: 'audience',
        stepNumber: 2,
        type: 'choice',
        questionId: 'Siapa pengguna utama yang paling ingin kamu bantu lewat proyek ini?',
        questionEn: 'Who is the main audience you want to serve with this project?',
        options: [
            {
                value: 'public_clients',
                labelId: 'Pelanggan Umum & Pengunjung Website',
                labelEn: 'General Customers & Web Visitors',
                hintId: 'Fokus pada kesan pertama yang kuat, informasi jelas, dan tombol aksi.',
                hintEn: 'Focused on strong first impressions, clarity, and call-to-action.',
            },
            {
                value: 'sme_merchants',
                labelId: 'Pelaku UMKM, Toko Lokal & Penyedia Jasa',
                labelEn: 'Local SMEs, Shops & Service Providers',
                hintId: 'Membantu usaha kecil memajang produk, harga, atau jadwal booking.',
                hintEn: 'Helping small businesses display items, pricing, or booking slots.',
            },
            {
                value: 'students_community',
                labelId: 'Siswa, Anggota Komunitas & Peserta Acara',
                labelEn: 'Students, Community Members & Event Guests',
                hintId: 'Mencatat kehadiran, pendaftaran, materi, atau peminjaman buku/alat.',
                hintEn: 'Managing attendance, sign-ups, resources, or borrowing.',
            },
            {
                value: 'internal_team',
                labelId: 'Admin, Petugas Operasional & Pembina',
                labelEn: 'Admins, Operations Staff & Mentors',
                hintId: 'Mempermudah rekap laporan, antrean tiket, dan kontrol data harian.',
                hintEn: 'Streamlining daily logs, ticket queues, and data control.',
            },
        ],
    },
    {
        id: 'featureStyle',
        stepNumber: 3,
        type: 'choice',
        questionId: 'Fitur inti seperti apa yang paling seru untuk kamu bangun?',
        questionEn: 'Which core feature sounds most fun for you to build?',
        options: [
            {
                value: 'showcase_gallery',
                labelId: 'Etalase Visual, Galeri & Testimoni',
                labelEn: 'Visual Showcase, Gallery & Testimonials',
                hintId: 'Menata foto, kartu layanan, dan cerita brand agar terlihat profesional.',
                hintEn: 'Curating photos, service cards, and brand storytelling.',
            },
            {
                value: 'booking_order',
                labelId: 'Formulir Pemesanan, Reservasi & Pendaftaran',
                labelEn: 'Booking, Reservation & Registration Forms',
                hintId: 'Pengguna bisa memilih jadwal, paket, atau mendaftar acara dengan mudah.',
                hintEn: 'Letting users pick slots, packages, or register smoothly.',
            },
            {
                value: 'catalog_search',
                labelId: 'Katalog Data, Filter Kategori & Pencarian',
                labelEn: 'Data Catalog, Category Filters & Search',
                hintId: 'Menampilkan banyak item (produk, buku, kos, wisata) agar cepat ditemukan.',
                hintEn: 'Organizing items (products, books, rentals, places) with quick filters.',
            },
            {
                value: 'tracking_recap',
                labelId: 'Pencatatan Transaksi, Tiket & Rekap Harian',
                labelEn: 'Transaction Logs, Tickets & Daily Recaps',
                hintId: 'Mencatat status proses masuk-keluar, kasir ringan, atau tindak lanjut.',
                hintEn: 'Tracking status flows, lightweight POS, or follow-ups.',
            },
        ],
    },
    {
        id: 'skillGoal',
        stepNumber: 4,
        type: 'choice',
        questionId: 'Keterampilan fondasi apa yang paling ingin kamu asah di tahap Basic ini?',
        questionEn: 'Which foundational skill do you want to sharpen in this Basic stage?',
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
        id: 'workPace',
        stepNumber: 5,
        type: 'choice',
        questionId: 'Gaya pengerjaan seperti apa yang paling cocok sama ritme belajarmu?',
        questionEn: 'Which working style matches your learning rhythm best?',
        options: [
            {
                value: 'creative_exploration',
                labelId: 'Eksplorasi Kreatif & Estetika Antarmuka',
                labelEn: 'Creative Exploration & Visual Craft',
                hintId: 'Suka bereksperimen dengan warna, ilustrasi, dan pengalaman pengguna.',
                hintEn: 'Enjoy experimenting with colors, layout polish, and user feel.',
            },
            {
                value: 'structured_logic',
                labelId: 'Terstruktur, Rapi & Berbasis Alur Data',
                labelEn: 'Structured, Clean & Data-Driven',
                hintId: 'Nyaman menyusun relasi data, status proses, dan aturan validasi.',
                hintEn: 'Comfortable organizing data relations, states, and validation rules.',
            },
            {
                value: 'practical_impact',
                labelId: 'Praktis & Langsung Terpakai Sehari-hari',
                labelEn: 'Practical & Ready for Real Daily Use',
                hintId: 'Fokus menyelesaikan masalah nyata di sekitar sekolah, toko, atau lingkungan.',
                hintEn: 'Focused on solving tangible problems around school, shops, or locals.',
            },
        ],
    },
    {
        id: 'projectName',
        stepNumber: 6,
        type: 'text',
        questionId: 'Apa nama project yang ingin kamu buat?',
        questionEn: 'What is the name of the project you want to build?',
        placeholderId: 'mis. Website Company Profile Kopi Nusantara',
        placeholderEn: 'e.g. Nusantara Coffee Company Profile',
        helperId: 'Beri nama singkat yang jelas untuk proyek Basic-mu. Nama ini akan disegel di Buku Petualang.',
        helperEn: 'Give a clear short title for your Basic project. This will be sealed inside your Journal Book.',
    },
];

const QUESTION_VARIANTS: Record<
    SurveyQuestion['id'],
    Array<{ questionId: string; questionEn: string }>
> = {
    focus: [
        {
            questionId: 'Arah atau dunia proyek Basic apa yang paling bikin kamu tertarik?',
            questionEn: 'Which Basic project direction excites you the most?',
        },
        {
            questionId: 'Kalau disuruh memilih satu tema aplikasi pertama, bidang mana yang paling kamu suka?',
            questionEn: 'If you had to pick one starter app theme, which field appeals to you most?',
        },
        {
            questionId: 'Jenis solusi digital seperti apa yang ingin kamu jadikan proyek PKL pertamamu?',
            questionEn: 'What kind of digital solution do you want as your first internship project?',
        },
    ],
    audience: [
        {
            questionId: 'Siapa pengguna utama yang paling ingin kamu bantu lewat proyek ini?',
            questionEn: 'Who is the main audience you want to serve with this project?',
        },
        {
            questionId: 'Target audiens mana yang paling terbayang akan memakai aplikasi buatanmu?',
            questionEn: 'Which target users do you picture using your app the most?',
        },
        {
            questionId: 'Aplikasi yang kamu bangun nantinya paling banyak dipakai oleh siapa?',
            questionEn: 'Who will interact with your finished project every day?',
        },
    ],
    featureStyle: [
        {
            questionId: 'Fitur inti seperti apa yang paling seru untuk kamu bangun?',
            questionEn: 'Which core feature sounds most fun for you to build?',
        },
        {
            questionId: 'Bagian fungsional mana yang paling ingin kamu eksplorasi di proyek ini?',
            questionEn: 'Which functional area are you most eager to explore in this project?',
        },
        {
            questionId: 'Kalau fokus pada satu keunggulan utama, fitur apa yang ingin kamu tonjolkan?',
            questionEn: 'If you focus on one standout feature, what do you want to highlight?',
        },
    ],
    skillGoal: [
        {
            questionId: 'Keterampilan fondasi apa yang paling ingin kamu asah di tahap Basic ini?',
            questionEn: 'Which foundational skill do you want to sharpen in this Basic stage?',
        },
        {
            questionId: 'Skill teknis mana yang paling ingin kamu tingkatkan selama mengerjakan proyek ini?',
            questionEn: 'Which technical skill do you want to level up during this project?',
        },
        {
            questionId: 'Di akhir proyek Basic ini, kamu paling ingin jago di bagian mana?',
            questionEn: 'By the end of this Basic project, what do you want to get really good at?',
        },
    ],
    workPace: [
        {
            questionId: 'Gaya pengerjaan seperti apa yang paling cocok sama ritme belajarmu?',
            questionEn: 'Which working style matches your learning rhythm best?',
        },
        {
            questionId: 'Saat ngoding atau merancang, pendekatan mana yang terasa paling nyaman buat kamu?',
            questionEn: 'When building something new, which approach feels most natural to you?',
        },
        {
            questionId: 'Cara kerja bagaimana yang bikin kamu paling betah menyelesaikan proyek?',
            questionEn: 'What workflow keeps you most engaged while finishing a project?',
        },
    ],
    projectName: [
        {
            questionId: 'Apa nama project yang ingin kamu buat?',
            questionEn: 'What is the name of the project you want to build?',
        },
        {
            questionId: 'Tulis judul atau nama proyek utama PKL yang ingin kamu wujudkan.',
            questionEn: 'Write the title of the main internship project you want to create.',
        },
        {
            questionId: 'Beri nama unik untuk proyek pertamamu sebelum kita segel.',
            questionEn: 'Give a unique title for your starter project before we seal it.',
        },
    ],
};

function shuffleArray<T>(items: T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

/**
 * Generates a unique randomized survey order per session:
 * - Randomizes wording variant for every question
 * - Shuffles order of steps 1–5 (projectName stays last at step 6)
 * - Shuffles option order inside every choice question
 * All underlying option values stay identical for backend validation.
 */
export function buildRandomizedSurveyDataset(): SurveyQuestion[] {
    const choiceQuestions = shuffleArray(
        MAIN_QUEST_SURVEY_DATASET.filter((q) => q.id !== 'projectName'),
    );
    const finalQuestion = MAIN_QUEST_SURVEY_DATASET.find((q) => q.id === 'projectName');
    const ordered = finalQuestion ? [...choiceQuestions, finalQuestion] : choiceQuestions;

    return ordered.map((question, index) => {
        const variants = QUESTION_VARIANTS[question.id] ?? [];
        const pickedVariant =
            variants.length > 0
                ? variants[Math.floor(Math.random() * variants.length)]
                : null;

        return {
            ...question,
            stepNumber: index + 1,
            questionId: pickedVariant?.questionId ?? question.questionId,
            questionEn: pickedVariant?.questionEn ?? question.questionEn,
            options: question.options ? shuffleArray(question.options) : undefined,
        };
    });
}
