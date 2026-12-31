import { getClassLine, RANK_STARS, type ClassRank } from '../../../../src/data/classLines.js';

export type LandingMode = 'rpg' | 'normal';
export type LandingLang = 'id' | 'en';
export type LandingTime = 'sunset' | 'night';

export interface DualText {
    rpg: string;
    normal: string;
    rpgEn?: string;
    normalEn?: string;
}

export interface QuestNoticeItem {
    id: string;
    tag: DualText;
    title: DualText;
    stamp: DualText;
    summary: DualText;
    tiltDeg: number;
    motif: 'scroll' | 'blade' | 'crest' | 'shield' | 'seal' | 'crown';
    urgent?: boolean;
}

export interface CardStats {
    top: number | string;
    right: number | string;
    bottom: number | string;
    left: number | string;
}

export interface ClassCardItem {
    id: string;
    name: DualText;
    tier: DualText;
    summary: DualText;
    imageFront: string;
    imageBg?: string;
    imageChar?: string;
    imageFrame?: string;
    lineId?: number;
    rank?: ClassRank;
    stars?: 1 | 2 | 3 | 4;
    stats?: CardStats;
    locked?: boolean;
}

const EXISTING_CARD_STATS: Record<string, CardStats> = {
    warrior: { top: 6, right: 4, bottom: 5, left: 5 },
    knight: { top: 8, right: 2, bottom: 7, left: 6 },
    grandmaster: { top: 9, right: 7, bottom: 8, left: 8 },
};

const UNKNOWN_STATS: CardStats = { top: '?', right: '?', bottom: '?', left: '?' };

function cardLayers(id: string): Pick<ClassCardItem, 'imageFront' | 'imageBg' | 'imageChar' | 'imageFrame'> {
    return {
        imageFront: `/landing/cards/full/${id}.webp`,
        imageBg: `/landing/cards/layers/${id}-bg.webp`,
        imageChar: `/landing/cards/layers/${id}-char.webp`,
        imageFrame: `/landing/cards/layers/${id}-frame.webp`,
    };
}

export function buildLineCards(lineId: number): ClassCardItem[] {
    const line = getClassLine(lineId);
    if (!line) return [];
    const ranks: ClassRank[] = ['C', 'B', 'A', 'S'];
    return ranks.map((rank) => {
        const className = line.ranks[rank].name;
        const id = className.toLowerCase();
        return {
            id,
            lineId,
            rank,
            stars: RANK_STARS[rank],
            name: {
                rpg: className.toUpperCase(),
                normal: `${className.toUpperCase()} · RANK ${rank}`,
                rpgEn: className.toUpperCase(),
                normalEn: `${className.toUpperCase()} · RANK ${rank}`,
            },
            tier: {
                rpg: `Rank ${rank}`,
                normal: `Jalur ${lineId} · Rank ${rank}`,
                rpgEn: `Rank ${rank}`,
                normalEn: `Path ${lineId} · Rank ${rank}`,
            },
            summary: { rpg: '', normal: '', rpgEn: '', normalEn: '' },
            imageFront: '',
            stats: EXISTING_CARD_STATS[id] ?? UNKNOWN_STATS,
        };
    });
}

export const landingContent = {
    brand: 'CyberTavern',
    loader: {
        status: {
            rpg: 'MEMBUKA GERBANG TAVERN',
            normal: 'MEMUAT SISTEM CYBERTAVERN',
            rpgEn: 'UNSEALING TAVERN GATE',
            normalEn: 'LOADING CYBERTAVERN SYSTEM',
        },
    },
    nav: {
        ariaLabel: {
            rpg: 'Navigasi halaman',
            normal: 'Navigasi halaman',
            rpgEn: 'Page navigation',
            normalEn: 'Page navigation',
        },
        langGroupLabel: {
            rpg: 'Pilih bahasa',
            normal: 'Pilih bahasa',
            rpgEn: 'Select language',
            normalEn: 'Select language',
        },
        links: [
            {
                id: 'hero',
                label: { rpg: 'Gerbang', normal: 'Beranda', rpgEn: 'Gate', normalEn: 'Home' },
            },
            {
                id: 'features',
                label: { rpg: 'Kekuatan', normal: 'Fitur', rpgEn: 'Quest Board', normalEn: 'Features' },
            },
            {
                id: 'classes',
                label: { rpg: 'Kelas', normal: 'Kelas', rpgEn: 'Classes', normalEn: 'Classes' },
            },
            {
                id: 'cta',
                label: { rpg: 'Petualangan', normal: 'Mulai', rpgEn: 'Tavern', normalEn: 'Start' },
            },
        ],
        login: { rpg: 'Masuk', normal: 'Masuk', rpgEn: 'Enter', normalEn: 'Sign In' },
        modeToggle: {
            rpg: 'Mode Normal',
            normal: 'Mode RPG',
            rpgEn: 'Normal Mode',
            normalEn: 'RPG Mode',
        },
        toNight: {
            rpg: 'Mode Malam',
            normal: 'Mode Malam',
            rpgEn: 'Night Mode',
            normalEn: 'Night Mode',
        },
        toSunset: {
            rpg: 'Mode Senja',
            normal: 'Mode Senja',
            rpgEn: 'Sunset Mode',
            normalEn: 'Sunset Mode',
        },
    },
    hero: {
        title: 'CyberTavern',
        subtitle: {
            rpg: 'Platform Belajar Gamifikasi',
            normal: 'Sistem Manajemen PKL Terpadu',
            rpgEn: 'Gamified Learning Platform',
            normalEn: 'Integrated Internship System',
        },
        cta: { rpg: 'Mulai', normal: 'Mulai', rpgEn: 'Start', normalEn: 'Start' },
        caption: {
            rpg: 'Gratis untuk siswa PKL',
            normal: 'Terintegrasi pembina dan mentor',
            rpgEn: 'Free for internship students',
            normalEn: 'Integrated with mentors & supervisors',
        },
    },
    features: {
        eyebrow: {
            rpg: 'Arena Terpusat',
            normal: 'Alur Terstruktur',
            rpgEn: 'Central Arena',
            normalEn: 'Structured Workflow',
        },
        heading: {
            rpg: 'SISTEM BELAJAR BERLEVEL',
            normal: 'SISTEM PROGRES TERSTRUKTUR',
            rpgEn: 'LEVELED LEARNING SYSTEM',
            normalEn: 'STRUCTURED PROGRESS SYSTEM',
        },
        body: {
            rpg: 'Setiap Traveler memulai dari Tavern dengan proyek unik sesuai minat, menyelesaikan Daily Quest dan pelatihan, lalu menghadapi Boss Battle untuk naik tingkat.',
            normal: 'Setiap siswa PKL mendapatkan proyek web unik berbasis kuesioner, melaporkan progres harian secara terpusat, dan dievaluasi langsung oleh mentor serta pembina.',
            rpgEn: 'Every Traveler begins at the Tavern with a unique interest-based project, completes Daily Quests and training, then faces Boss Battles to rank up.',
            normalEn: 'Every intern receives a tailored web project from an onboarding survey, submits daily progress centrally, and is reviewed directly by mentors.',
        },
        platformsRow1: ['Web', 'Windows', 'macOS', 'Linux'],
        platformsRow2: ['iPhone', 'Android', 'iPad'],
        journey: {
            heading: {
                id: 'Sistem Progres Terstruktur',
                en: 'Structured Progress System',
            },
            description: {
                id: 'Alur perjalanan siswa PKL dari latihan dasar hingga evaluasi kelulusan unggulan.',
                en: 'A guided internship journey from foundational drills to final honors evaluation.',
            },
            recurring: {
                from: { id: 'Lapor harian', en: 'Daily log' },
                to: { id: 'Ulasan mentor', en: 'Mentor review' },
            },
            stages: [
                {
                    id: 'foundation',
                    title: { id: 'Tugas Fondasi', en: 'Foundation Tasks' },
                    description: {
                        id: 'Latihan antarmuka dan pengolahan data bersama mentor.',
                        en: 'Interface and data-handling exercises guided by your mentor.',
                    },
                    mockup: {
                        items: [
                            { id: 'Komponen antarmuka responsif', en: 'Responsive UI components' },
                            { id: 'Alur pengolahan data CRUD', en: 'CRUD data-handling flow' },
                            { id: 'Ulasan praktik bersama mentor', en: 'Hands-on mentor review' },
                        ],
                    },
                },
                {
                    id: 'project',
                    title: { id: 'Proyek Unik', en: 'Unique Project' },
                    description: {
                        id: 'Aplikasi web sesuai hasil kuesioner topik dan minat.',
                        en: 'A tailored web application built from your topic and interest survey.',
                    },
                    mockup: {
                        choices: [
                            { id: 'Antarmuka Web', en: 'Web Interface' },
                            { id: 'Sistem Data', en: 'Data System' },
                            { id: 'Automasi', en: 'Automation' },
                        ],
                        cardTitle: { id: 'Aplikasi Web Personal', en: 'Personal Web App' },
                        cardMeta: { id: 'Topik sesuai minat', en: 'Interest-matched topic' },
                    },
                },
                {
                    id: 'basic',
                    title: { id: 'Tahap Basic', en: 'Basic Stage' },
                    description: {
                        id: 'Tuntaskan target dasar sebelum lanjut.',
                        en: 'Complete core targets before advancing.',
                    },
                    mockup: {
                        progressLabel: { id: 'Target dasar', en: 'Core targets' },
                        nextStage: { id: 'Tahap lanjut', en: 'Next stage' },
                        unlocked: { id: 'Terbuka', en: 'Unlocked' },
                    },
                },
                {
                    id: 'evaluation',
                    title: { id: 'Evaluasi Akhir', en: 'Final Evaluation' },
                    description: {
                        id: 'Penentuan kelulusan unggulan dan rekomendasi kerja.',
                        en: 'Final honors graduation verdict and career recommendation.',
                    },
                    mockup: {
                        badgeTitle: { id: 'Kelulusan Unggulan', en: 'Honors Graduation' },
                        badgeSubtitle: { id: 'Rekomendasi kerja', en: 'Career recommendation' },
                    },
                },
            ],
        },
        questBoard: {
            boardTitle: {
                rpg: 'Pratinjau Papan Misi Tavern',
                normal: 'Pratinjau Papan Tugas PKL',
                rpgEn: 'Tavern Quest Board Preview',
                normalEn: 'Internship Task Board Preview',
            },
            hint: {
                rpg: 'Pilih lembar misi pada papan untuk membaca detail tugas.',
                normal: 'Pilih kartu tugas pada papan untuk membaca detail tahapan.',
                rpgEn: 'Select a quest notice on the board to inspect its details.',
                normalEn: 'Select a task card on the board to view stage details.',
            },
            selectedLabel: { rpg: 'Dipilih', normal: 'Dipilih', rpgEn: 'Selected', normalEn: 'Selected' },
            detailLabel: { rpg: 'Detail', normal: 'Detail', rpgEn: 'Details', normalEn: 'Details' },
            items: [
                {
                    id: 'daily-quest',
                    tag: {
                        rpg: 'Misi Harian',
                        normal: 'Laporan Harian',
                        rpgEn: 'Daily Quest',
                        normalEn: 'Daily Log',
                    },
                    title: {
                        rpg: 'Daily Quest',
                        normal: 'Progres Harian',
                        rpgEn: 'Daily Quest',
                        normalEn: 'Daily Progress',
                    },
                    stamp: { rpg: 'HARIAN', normal: 'HARIAN', rpgEn: 'DAILY', normalEn: 'DAILY' },
                    summary: {
                        rpg: 'Catat perkembangan harian langsung di Tavern tanpa chat terpisah untuk mengumpulkan EXP misi.',
                        normal: 'Catat progres pengerjaan harian secara terpusat langsung melalui sistem tanpa laporan chat terpisah.',
                        rpgEn: 'Log daily progress right inside the Tavern without scattered chats to earn quest EXP.',
                        normalEn: 'Submit daily progress centrally through the platform without separate chat threads.',
                    },
                    tiltDeg: -1.8,
                    motif: 'scroll',
                },
                {
                    id: 'training',
                    tag: {
                        rpg: 'Pelatihan',
                        normal: 'Latihan Modul',
                        rpgEn: 'Training',
                        normalEn: 'Module Drill',
                    },
                    title: {
                        rpg: 'Arena Latihan',
                        normal: 'Tugas Fondasi',
                        rpgEn: 'Training Grounds',
                        normalEn: 'Foundation Tasks',
                    },
                    stamp: { rpg: 'AKTIF', normal: 'AKTIF', rpgEn: 'ACTIVE', normalEn: 'ACTIVE' },
                    summary: {
                        rpg: 'Latih dasar CRUD web, struktur antarmuka, dan logika kode bertahap sebelum tantangan kelas.',
                        normal: 'Kerjakan latihan antarmuka dan pengolahan data web bertahap bersama arahan mentor.',
                        rpgEn: 'Practice web CRUD basics, UI structure, and code logic step by step before class trials.',
                        normalEn: 'Complete guided UI and data-handling exercises step by step with mentor feedback.',
                    },
                    tiltDeg: 1.4,
                    motif: 'blade',
                },
                {
                    id: 'main-project',
                    tag: {
                        rpg: 'Misi Utama',
                        normal: 'Proyek Utama',
                        rpgEn: 'Main Quest',
                        normalEn: 'Core Project',
                    },
                    title: {
                        rpg: 'Proyek Unik Minat',
                        normal: 'Aplikasi Kuesioner',
                        rpgEn: 'Tailored Guild Project',
                        normalEn: 'Survey-Matched App',
                    },
                    stamp: { rpg: 'UTAMA', normal: 'UTAMA', rpgEn: 'MAIN', normalEn: 'CORE' },
                    summary: {
                        rpg: 'Setiap Traveler mendapat proyek web unik berbasis kuesioner minat untuk dikerjakan dari tahap awal.',
                        normal: 'Setiap siswa mengerjakan aplikasi web spesifik sesuai hasil kuesioner topik dan minat masing-masing.',
                        rpgEn: 'Each Traveler receives a custom web project matched to their interests from day one.',
                        normalEn: 'Every student builds a dedicated web application matched to their topic survey.',
                    },
                    tiltDeg: -0.9,
                    motif: 'crest',
                    urgent: true,
                },
                {
                    id: 'class-seal',
                    tag: {
                        rpg: 'Kelas Awal',
                        normal: 'Tahap Basic',
                        rpgEn: 'Starter Class',
                        normalEn: 'Basic Tier',
                    },
                    title: {
                        rpg: 'Kontrak Rank C',
                        normal: 'Proyek Tingkat Dasar',
                        rpgEn: 'Rank C Contract',
                        normalEn: 'Foundational Project',
                    },
                    stamp: { rpg: 'BASIC', normal: 'BASIC', rpgEn: 'BASIC', normalEn: 'BASIC' },
                    summary: {
                        rpg: 'Mulai dari segel dasar Warrior, Swordsman, atau Squire sebelum membuka kelas tingkat tinggi.',
                        normal: 'Fokus menuntaskan target tahap Basic sebelum dapat melanjutkan ke tingkatan proyek lanjutan.',
                        rpgEn: 'Start with a Rank C seal like Warrior, Swordsman, or Squire before unlocking higher tiers.',
                        normalEn: 'Complete Basic stage targets before advancing to higher project tiers.',
                    },
                    tiltDeg: 1.8,
                    motif: 'shield',
                },
                {
                    id: 'mentor-review',
                    tag: {
                        rpg: 'Evaluasi Guild',
                        normal: 'Tinjauan Mentor',
                        rpgEn: 'Guild Review',
                        normalEn: 'Mentor Review',
                    },
                    title: {
                        rpg: 'Verifikasi Pembina',
                        normal: 'Ulasan Pembimbing',
                        rpgEn: 'Mentor Verification',
                        normalEn: 'Supervisor Review',
                    },
                    stamp: { rpg: 'TINJAU', normal: 'TINJAU', rpgEn: 'REVIEW', normalEn: 'REVIEW' },
                    summary: {
                        rpg: 'Setiap progres dipantau dan dinilai langsung oleh mentor serta pembina sekolah secara transparan.',
                        normal: 'Pembina sekolah dan mentor memantau capaian serta memberi evaluasi langsung di tiap tahapan.',
                        rpgEn: 'Every milestone is tracked and scored transparently by guild mentors and advisors.',
                        normalEn: 'School advisors and mentors monitor achievements and review every stage directly.',
                    },
                    tiltDeg: -1.2,
                    motif: 'seal',
                },
                {
                    id: 'boss-battle',
                    tag: {
                        rpg: 'Ujian Puncak',
                        normal: 'Evaluasi Akhir',
                        rpgEn: 'Final Trial',
                        normalEn: 'Final Assessment',
                    },
                    title: {
                        rpg: 'Boss Battle',
                        normal: 'Penilaian Utama',
                        rpgEn: 'Boss Battle',
                        normalEn: 'Capstone Evaluation',
                    },
                    stamp: { rpg: 'FINAL', normal: 'FINAL', rpgEn: 'FINAL', normalEn: 'FINAL' },
                    summary: {
                        rpg: 'Hadapi Boss Battle untuk naik tingkat dan memperebutkan Golden Ticket sebagai jalur prioritas rekrutmen.',
                        normal: 'Ikuti evaluasi akhir bersama penilai utama untuk menentukan kelulusan unggulan dan rekomendasi kerja.',
                        rpgEn: 'Confront the Boss Battle to ascend in rank and claim a Golden Ticket priority track.',
                        normalEn: 'Take the final evaluation with lead reviewers to qualify for top recommendations.',
                    },
                    tiltDeg: 1.5,
                    motif: 'crown',
                    urgent: true,
                },
            ] as QuestNoticeItem[],
        },
    },
    classes: {
        eyebrow: {
            rpg: 'Jalur Evolusi',
            normal: 'Jalur Kelas',
            rpgEn: 'Evolution Path',
            normalEn: 'Class Paths',
        },
        heading: {
            rpg: 'PILIH KELAS PERJALANANMU',
            normal: 'Jalur Kelas PKL',
            rpgEn: 'CHOOSE YOUR CLASS PATH',
            normalEn: 'Internship Class Paths',
        },
        subtitle: {
            id: 'Kenali karakter kelas dasar sebelum membuka tingkatan lanjutan.',
            en: 'Explore foundational class characters before unlocking advanced tiers.',
        },
        prev: { rpg: 'SEBELUMNYA', normal: 'SEBELUMNYA', rpgEn: 'PREVIOUS', normalEn: 'PREVIOUS' },
        next: { rpg: 'BERIKUTNYA', normal: 'BERIKUTNYA', rpgEn: 'NEXT', normalEn: 'NEXT' },
        revealCta: {
            rpg: 'BUKA SEGEL KELAS',
            normal: 'Buka Kartu',
            rpgEn: 'BREAK CLASS SEAL',
            normalEn: 'Open Card',
        },
        closeCta: {
            rpg: 'TUTUP KARTU',
            normal: 'Tutup Kartu',
            rpgEn: 'CLOSE CARD',
            normalEn: 'Close Card',
        },
        revealingCta: {
            rpg: 'MEMBUKA SEGEL...',
            normal: 'MEMBUKA KARTU...',
            rpgEn: 'BREAKING SEAL...',
            normalEn: 'REVEALING CARD...',
        },
        tabListLabel: {
            rpg: 'Pilih kelas',
            normal: 'Pilih tingkatan',
            rpgEn: 'Choose class',
            normalEn: 'Choose tier',
        },
        sealedCenterAria: {
            rpg: 'Kartu kelas tersegel, tekan untuk membuka segel',
            normal: 'Kartu kelas dasar tersegel, tekan untuk membuka',
            rpgEn: 'Sealed class card, press to break the seal',
            normalEn: 'Sealed starter card, press to reveal',
        },
        sealedSideAria: {
            rpg: 'Kartu kelas tersegel',
            normal: 'Kartu kelas dasar tersegel',
            rpgEn: 'Sealed class card',
            normalEn: 'Sealed starter card',
        },
        lockedSuffix: {
            rpg: 'terkunci',
            normal: 'terkunci',
            rpgEn: 'locked',
            normalEn: 'locked',
        },
        sealedTabPrefix: {
            rpg: 'Kartu kelas',
            normal: 'Kartu tingkatan',
            rpgEn: 'Class card',
            normalEn: 'Tier card',
        },
        sealedTabSuffix: {
            rpg: 'tersegel',
            normal: 'tersegel',
            rpgEn: 'sealed',
            normalEn: 'sealed',
        },
        sealedPrompt: {
            rpg: 'Klik kartu di tengah atau tekan Buka Segel untuk memanggil kelas.',
            normal: 'Klik kartu di tengah untuk membuka detail kelas dasar.',
            rpgEn: 'Click the center card or press Break Class Seal to summon the class.',
            normalEn: 'Click the center card to view starter tier details.',
        },
        lockedCta: {
            rpg: 'TERKUNCI UNTUK PEMULA',
            normal: 'TERKUNCI · TAHAP LANJUT',
            rpgEn: 'LOCKED FOR NOVICES',
            normalEn: 'LOCKED · ADVANCED TIER',
        },
        items: [
            {
                id: 'warrior',
                lineId: 1,
                rank: 'C' as ClassRank,
                stats: EXISTING_CARD_STATS.warrior,
                name: { rpg: 'WARRIOR', normal: 'WARRIOR · BASIC', rpgEn: 'WARRIOR', normalEn: 'WARRIOR · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Web & CRUD',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Web & CRUD',
                },
                summary: {
                    rpg: 'Membangun fondasi CRUD web dan merancang antarmuka mandiri sebelum menghadapi Boss pertama.',
                    normal: 'Mengerjakan proyek web dasar dan desain antarmuka secara mandiri sebelum evaluasi tahap awal.',
                    rpgEn: 'Build web CRUD foundations and craft standalone interfaces before facing your first Boss.',
                    normalEn: 'Deliver foundational web features and clean UI before your initial stage review.',
                },
                ...cardLayers('warrior'),
            },
            {
                id: 'swordsman',
                lineId: 2,
                rank: 'C' as ClassRank,
                name: { rpg: 'SWORDSMAN', normal: 'SWORDSMAN · BASIC', rpgEn: 'SWORDSMAN', normalEn: 'SWORDSMAN · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Alur & Logika',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Flow & Logic',
                },
                summary: {
                    rpg: 'Mengasah struktur alur fitur, interaksi antarmuka, dan ketepatan logika kode pada misi awal.',
                    normal: 'Mengembangkan alur fitur aplikasi yang terstruktur serta logika dasar bersama pembimbing.',
                    rpgEn: 'Sharpen feature architecture, UI interactions, and code precision on early quests.',
                    normalEn: 'Develop structured application flows and core business logic alongside mentors.',
                },
                ...cardLayers('swordsman'),
            },
            {
                id: 'squire',
                lineId: 3,
                rank: 'C' as ClassRank,
                name: { rpg: 'SQUIRE', normal: 'SQUIRE · BASIC', rpgEn: 'SQUIRE', normalEn: 'SQUIRE · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Validasi Data',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Data Validation',
                },
                summary: {
                    rpg: 'Menyiapkan pertahanan sistem, validasi data dasar, dan konsistensi proyek sebelum naik kelas.',
                    normal: 'Mempelajari pengelolaan data, validasi input, dan standar kerapian kode pada proyek awal.',
                    rpgEn: 'Fortify system defenses, input validation, and project consistency before advancing.',
                    normalEn: 'Master data handling, form validation, and clean coding standards in early builds.',
                },
                ...cardLayers('squire'),
            },
            {
                id: 'guard',
                lineId: 4,
                rank: 'C' as ClassRank,
                name: { rpg: 'GUARD', normal: 'GUARD · BASIC', rpgEn: 'GUARD', normalEn: 'GUARD · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Keamanan Dasar',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Core Security',
                },
                summary: {
                    rpg: 'Menjaga stabilitas struktur backend, hak akses dasar, dan keandalan alur input data.',
                    normal: 'Memahami kontrol akses dasar, penanganan error, dan stabilitas fitur aplikasi web.',
                    rpgEn: 'Protect backend integrity, role permissions, and reliable data-entry pipelines.',
                    normalEn: 'Understand access control, error handling, and web feature stability.',
                },
                ...cardLayers('guard'),
            },
            {
                id: 'apprentice',
                lineId: 5,
                rank: 'C' as ClassRank,
                name: { rpg: 'APPRENTICE', normal: 'APPRENTICE · BASIC', rpgEn: 'APPRENTICE', normalEn: 'APPRENTICE · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Eksplorasi UI',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · UI Exploration',
                },
                summary: {
                    rpg: 'Memulai eksperimen komponen interaktif dan tata letak halaman web dari dasar.',
                    normal: 'Belajar membangun komponen frontend yang rapi, responsif, dan mudah dipahami pengguna.',
                    rpgEn: 'Begin crafting interactive components and clean page layouts from the ground up.',
                    normalEn: 'Build neat, responsive frontend components designed for real users.',
                },
                ...cardLayers('apprentice'),
            },
            {
                id: 'scholar',
                lineId: 6,
                rank: 'C' as ClassRank,
                name: { rpg: 'SCHOLAR', normal: 'SCHOLAR · BASIC', rpgEn: 'SCHOLAR', normalEn: 'SCHOLAR · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Dokumentasi & Data',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Data & Docs',
                },
                summary: {
                    rpg: 'Mencatat progres harian dengan rapi serta menyusun skema basis data yang bersih.',
                    normal: 'Berfokus pada perancangan skema tabel, relasi sederhana, dan dokumentasi progres proyek.',
                    rpgEn: 'Keep crisp daily logs and design clean relational database schemas.',
                    normalEn: 'Focus on table design, clean relationships, and thorough project documentation.',
                },
                ...cardLayers('scholar'),
            },
            {
                id: 'archer',
                lineId: 7,
                rank: 'C' as ClassRank,
                name: { rpg: 'ARCHER', normal: 'ARCHER · BASIC', rpgEn: 'ARCHER', normalEn: 'ARCHER · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Ketepatan Fitur',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Feature Precision',
                },
                summary: {
                    rpg: 'Menyelesaikan target milestone tepat waktu dengan fokus pada ketepatan tiap fungsi.',
                    normal: 'Menargetkan penyelesaian fitur inti secara presisi sesuai checklist bimbingan mentor.',
                    rpgEn: 'Hit every milestone target on time with pinpoint accuracy on core features.',
                    normalEn: 'Deliver core features accurately against mentor-approved checklists.',
                },
                ...cardLayers('archer'),
            },
            {
                id: 'scout',
                lineId: 8,
                rank: 'C' as ClassRank,
                name: { rpg: 'SCOUT', normal: 'SCOUT · BASIC', rpgEn: 'SCOUT', normalEn: 'SCOUT · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Riset & Prototipe',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Research & Prototype',
                },
                summary: {
                    rpg: 'Menjelajahi referensi desain antarmuka dan menyusun prototipe awal proyek web.',
                    normal: 'Melakukan riset kebutuhan pengguna dan membuat rancangan prototipe halaman awal.',
                    rpgEn: 'Scout interface references and assemble rapid early web prototypes.',
                    normalEn: 'Research user requirements and produce early interactive page prototypes.',
                },
                ...cardLayers('scout'),
            },
            {
                id: 'thief',
                lineId: 9,
                rank: 'C' as ClassRank,
                name: { rpg: 'THIEF', normal: 'THIEF · BASIC', rpgEn: 'THIEF', normalEn: 'THIEF · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Efisiensi Alur',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Workflow Speed',
                },
                summary: {
                    rpg: 'Bergerak cepat menuntaskan tugas harian dan mengoptimalkan alur kerja aplikasi.',
                    normal: 'Mengutamakan kecepatan eksekusi fitur ringan dan penyederhanaan langkah pengguna.',
                    rpgEn: 'Move swiftly through daily quests and streamline application workflows.',
                    normalEn: 'Prioritize fast delivery of lean features and frictionless user steps.',
                },
                ...cardLayers('thief'),
            },
            {
                id: 'rogue',
                lineId: 10,
                rank: 'C' as ClassRank,
                name: { rpg: 'ROGUE', normal: 'ROGUE · BASIC', rpgEn: 'ROGUE', normalEn: 'ROGUE · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Adaptasi Cepat',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Agile Fixes',
                },
                summary: {
                    rpg: 'Lincah menyelesaikan revisi Trainer dan menembus hambatan teknis di tahap awal.',
                    normal: 'Tanggap merespons masukan mentor serta memperbaiki detail teknis secara cepat.',
                    rpgEn: 'Resolve Trainer revisions nimbly and cut through early technical blockers.',
                    normalEn: 'Respond swiftly to mentor feedback and resolve technical edge cases.',
                },
                ...cardLayers('rogue'),
            },
            {
                id: 'acolyte',
                lineId: 11,
                rank: 'C' as ClassRank,
                name: { rpg: 'ACOLYTE', normal: 'ACOLYTE · BASIC', rpgEn: 'ACOLYTE', normalEn: 'ACOLYTE · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Konsistensi Laporan',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Steady Reporting',
                },
                summary: {
                    rpg: 'Menjaga ritme Daily Quest dan pelatihan mingguan dengan konsisten sejak hari pertama.',
                    normal: 'Menjaga kedisiplinan laporan harian, kehadiran pelatihan, dan kerapian hasil kerja.',
                    rpgEn: 'Maintain a steady cadence of Daily Quests and weekly training from day one.',
                    normalEn: 'Keep disciplined daily logs, training attendance, and neat deliverables.',
                },
                ...cardLayers('acolyte'),
            },
            {
                id: 'brawler',
                lineId: 12,
                rank: 'C' as ClassRank,
                name: { rpg: 'BRAWLER', normal: 'BRAWLER · BASIC', rpgEn: 'BRAWLER', normalEn: 'BRAWLER · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Eksekusi Langsung',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Hands-On Build',
                },
                summary: {
                    rpg: 'Menerjang tantangan ngoding langsung lewat praktik berulang dan perbaikan cepat.',
                    normal: 'Mengutamakan praktik langsung dalam membangun fitur CRUD dan pengujian manual.',
                    rpgEn: 'Tackle coding challenges head-on with hands-on iteration and fast fixes.',
                    normalEn: 'Focus on hands-on CRUD implementation and thorough manual testing.',
                },
                ...cardLayers('brawler'),
            },
            {
                id: 'lancer',
                lineId: 13,
                rank: 'C' as ClassRank,
                name: { rpg: 'LANCER', normal: 'LANCER · BASIC', rpgEn: 'LANCER', normalEn: 'LANCER · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Fokus Terarah',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Focused Execution',
                },
                summary: {
                    rpg: 'Menembus milestone demi milestone secara terarah menuju Boss Battle pertama.',
                    normal: 'Menyelesaikan tahapan proyek secara runtut dari awal hingga siap dievaluasi.',
                    rpgEn: 'Break through milestone after milestone straight toward your first Boss Battle.',
                    normalEn: 'Advance cleanly through each project phase until ready for evaluation.',
                },
                ...cardLayers('lancer'),
            },
            {
                id: 'conjurer',
                lineId: 14,
                rank: 'C' as ClassRank,
                name: { rpg: 'CONJURER', normal: 'CONJURER · BASIC', rpgEn: 'CONJURER', normalEn: 'CONJURER · BASIC' },
                tier: {
                    rpg: 'Kelas Basic · Rank C',
                    normal: 'Tingkat Basic · Kreativitas Visual',
                    rpgEn: 'Basic Class · Rank C',
                    normalEn: 'Basic Tier · Visual Craft',
                },
                summary: {
                    rpg: 'Meramu elemen visual dan interaksi dinamis menjadi proyek web yang berkarakter.',
                    normal: 'Menggabungkan estetika antarmuka mandiri dengan fungsionalitas web yang utuh.',
                    rpgEn: 'Weave visual polish and dynamic interactions into a distinctive web project.',
                    normalEn: 'Combine crafted UI aesthetics with complete end-to-end web functionality.',
                },
                ...cardLayers('conjurer'),
            },
            {
                id: 'higher-tier',
                locked: true,
                rank: 'S' as ClassRank,
                name: {
                    rpg: 'KELAS TINGKAT TINGGI',
                    normal: 'TINGKATAN LANJUTAN',
                    rpgEn: 'HIGHER TIER CLASSES',
                    normalEn: 'ADVANCED TIERS',
                },
                tier: {
                    rpg: 'Unknown · Rank B, A & S',
                    normal: 'Unknown · Advance & Expert',
                    rpgEn: 'Unknown · Rank B, A & S',
                    normalEn: 'Unknown · Advance & Expert',
                },
                summary: {
                    rpg: 'Kartu tingkat tinggi masih disegel dengan tanda tanya untuk pemula. Kuasai kelas Basic terlebih dahulu untuk membukanya.',
                    normal: 'Tingkatan Advance dan Expert baru terlihat setelah menyelesaikan proyek Basic dan evaluasi awal.',
                    rpgEn: 'Higher-tier cards remain sealed with a question mark for novices. Master a Basic class first to unlock them.',
                    normalEn: 'Advance and Expert tiers unlock after completing the Basic project and initial review.',
                },
                imageFront: '/landing/cards/full/unknown.webp',
            },
        ] as ClassCardItem[],
    },
    cta: {
        eyebrow: {
            rpg: 'Miliki Kartumu',
            normal: 'Mulai Sekarang',
            rpgEn: 'Claim Your Card',
            normalEn: 'Get Started',
        },
        heading: {
            rpg: 'MULAI PETUALANGANMU',
            normal: 'MULAI PROGRAM PKL',
            rpgEn: 'BEGIN YOUR ADVENTURE',
            normalEn: 'START YOUR INTERNSHIP',
        },
        doorAria: {
            rpg: 'Masuk ke Cybertavern',
            normal: 'Masuk ke Cybertavern',
            rpgEn: 'Enter Cybertavern',
            normalEn: 'Enter Cybertavern',
        },
        body: {
            rpg: 'Masuk menggunakan token Guild dari pembina sekolahmu, kumpulkan EXP dari setiap laporan harian, dan raih Golden Ticket di akhir perjalanan.',
            normal: 'Masuk dengan tautan undangan dari pembina sekolah, catat progres harian tanpa WhatsApp, dan pantau perkembangan secara langsung.',
            rpgEn: 'Sign in with a Guild token from your advisor, earn EXP from every daily report, and claim the Golden Ticket at journey’s end.',
            normalEn: 'Sign in with your school advisor’s invite link, log daily progress without WhatsApp, and track growth directly.',
        },
        button: { rpg: 'Mulai', normal: 'Mulai', rpgEn: 'Start', normalEn: 'Start' },
        bento: {
            heading: { id: 'Mulai Program PKL', en: 'Start Your Internship' },
            description: {
                id: 'Daftar lewat undangan pembina sekolah dan ikuti seluruh tahapan proyek secara terarah.',
                en: 'Join via your school advisor invitation and follow every project milestone in one workspace.',
            },
            button: { id: 'MULAI', en: 'START' },
            dashboardButton: { id: 'DASHBOARD', en: 'DASHBOARD' },
            tileCTitle: { id: 'Undangan Resmi', en: 'Official Invite' },
            tileC: {
                id: 'Masuk dengan tautan undangan dari pembina sekolah.',
                en: 'Sign in with an invitation link from your school advisor.',
            },
            tileDTitle: { id: 'Siklus Evaluasi', en: 'Review Cycle' },
            tileDFrom: { id: 'Lapor harian', en: 'Daily log' },
            tileDTo: { id: 'Ulasan mentor & pembina', en: 'Mentor & advisor review' },
            tileETitle: { id: 'Ruang Terpusat', en: 'Unified Space' },
            tileE: {
                id: 'Catat progres tanpa WhatsApp.',
                en: 'Track progress without WhatsApp.',
            },
        },
    },
    footer: {
        copyright: '© 2026 CyberTavern',
        navLabel: {
            rpg: 'Tautan bawah',
            normal: 'Tautan bawah',
            rpgEn: 'Footer links',
            normalEn: 'Footer links',
        },
    },
    login: {
        backHome: { rpg: 'Beranda', normal: 'Beranda', rpgEn: 'Home', normalEn: 'Home' },
        title: 'CYBER_PROJECT',
        subtitle: {
            rpg: 'Masuki gerbang petualanganmu',
            normal: 'Masuk untuk melanjutkan',
            rpgEn: 'Step through the adventure gate',
            normalEn: 'Sign in to continue',
        },
        emailLabel: { rpg: 'Email', normal: 'Email', rpgEn: 'Email', normalEn: 'Email' },
        emailPlaceholder: 'nama@email.com',
        passwordLabel: { rpg: 'Kata Sandi', normal: 'Kata Sandi', rpgEn: 'Password', normalEn: 'Password' },
        passwordPlaceholder: '••••••••',
        showPassword: 'Tampilkan kata sandi',
        hidePassword: 'Sembunyikan kata sandi',
        remember: {
            rpg: 'Ingat sesi masuk',
            normal: 'Ingat sesi masuk',
            rpgEn: 'Remember session',
            normalEn: 'Remember me',
        },
        submit: { rpg: 'Masuk', normal: 'Masuk', rpgEn: 'Enter', normalEn: 'Sign In' },
        processing: { rpg: 'Memproses', normal: 'Memproses', rpgEn: 'Entering', normalEn: 'Signing In' },
    },
} as const;

export function pickText(text: DualText, mode: LandingMode, lang: LandingLang = 'id'): string {
    if (lang === 'en') {
        const enText = mode === 'rpg' ? text.rpgEn : text.normalEn;
        if (enText) return enText;
    }
    return text[mode];
}
