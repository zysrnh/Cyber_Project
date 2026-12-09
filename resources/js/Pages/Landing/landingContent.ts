import { getClassLine, RANK_STARS, type ClassRank } from '../../../../src/data/classLines.js';

export type LandingMode = 'rpg' | 'normal';

export interface DualText {
    rpg: string;
    normal: string;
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
    depthParallax?: boolean;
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
            name: { rpg: className.toUpperCase(), normal: `${className.toUpperCase()} · RANK ${rank}` },
            tier: { rpg: `Rank ${rank}`, normal: `Jalur ${lineId} · Rank ${rank}` },
            summary: { rpg: '', normal: '' },
            imageFront: '',
            stats: EXISTING_CARD_STATS[id] ?? UNKNOWN_STATS,
        };
    });
}

export const landingContent = {
    brand: 'CyberTavern',
    nav: {
        links: [
            { id: 'hero', label: { rpg: 'Gerbang', normal: 'Beranda' } },
            { id: 'features', label: { rpg: 'Kekuatan', normal: 'Fitur' } },
            { id: 'classes', label: { rpg: 'Kelas', normal: 'Kelas' } },
            { id: 'cta', label: { rpg: 'Petualangan', normal: 'Mulai' } },
        ],
        login: { rpg: 'Masuk', normal: 'Masuk' },
        modeToggle: { rpg: 'Mode Normal', normal: 'Mode RPG' },
    },
    hero: {
        title: 'CyberTavern',
        subtitle: {
            rpg: 'Platform Belajar Gamifikasi',
            normal: 'Sistem Manajemen PKL Terpadu',
        },
        cta: { rpg: 'Mulai', normal: 'Mulai' },
        caption: {
            rpg: 'Gratis untuk siswa PKL',
            normal: 'Terintegrasi pembina dan mentor',
        },
    },
    features: {
        eyebrow: {
            rpg: 'Arena Terpusat',
            normal: 'Alur Terstruktur',
        },
        heading: {
            rpg: 'SISTEM BELAJAR BERLEVEL',
            normal: 'SISTEM PROGRES TERSTRUKTUR',
        },
        body: {
            rpg: 'Setiap Traveler memulai dari Tavern dengan proyek unik sesuai minat, menyelesaikan Daily Quest dan pelatihan, lalu menghadapi Boss Battle untuk naik tingkat.',
            normal: 'Setiap siswa PKL mendapatkan proyek web unik berbasis kuesioner, melaporkan progres harian secara terpusat, dan dievaluasi langsung oleh mentor serta pembina.',
        },
        platformsRow1: ['Web', 'Windows', 'macOS', 'Linux'],
        platformsRow2: ['iPhone', 'Android', 'iPad'],
    },
    classes: {
        eyebrow: {
            rpg: 'Jalur Evolusi',
            normal: 'Tingkatan Proyek',
        },
        heading: {
            rpg: 'PILIH KELAS PERJALANANMU',
            normal: 'TINGKATAN PROYEK PKL',
        },
        prev: { rpg: 'SEBELUMNYA', normal: 'SEBELUMNYA' },
        next: { rpg: 'BERIKUTNYA', normal: 'BERIKUTNYA' },
        revealCta: { rpg: 'BUKA SEGEL KELAS', normal: 'BUKA KARTU TINGKATAN' },
        revealingCta: { rpg: 'MEMBUKA SEGEL...', normal: 'MEMBUKA KARTU...' },
        sealedPrompt: {
            rpg: 'Klik kartu di tengah atau tekan Buka Segel untuk memanggil kelas.',
            normal: 'Klik kartu di tengah untuk membuka detail kelas dasar.',
        },
        lockedCta: {
            rpg: 'TERKUNCI UNTUK PEMULA',
            normal: 'TERKUNCI · TAHAP LANJUT',
        },
        items: [
            {
                id: 'warrior',
                lineId: 1,
                rank: 'C' as ClassRank,
                stats: EXISTING_CARD_STATS.warrior,
                name: { rpg: 'WARRIOR', normal: 'WARRIOR · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Web & CRUD' },
                summary: {
                    rpg: 'Membangun fondasi CRUD web dan merancang antarmuka mandiri sebelum menghadapi Boss pertama.',
                    normal: 'Mengerjakan proyek web dasar dan desain antarmuka secara mandiri sebelum evaluasi tahap awal.',
                },
                imageFront: '/landing/cards/warrior.png',
                depthParallax: true,
            },
            {
                id: 'swordsman',
                lineId: 2,
                rank: 'C' as ClassRank,
                name: { rpg: 'SWORDSMAN', normal: 'SWORDSMAN · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Alur & Logika' },
                summary: {
                    rpg: 'Mengasah struktur alur fitur, interaksi antarmuka, dan ketepatan logika kode pada misi awal.',
                    normal: 'Mengembangkan alur fitur aplikasi yang terstruktur serta logika dasar bersama pembimbing.',
                },
                imageFront: '/landing/cards/swordsman.png',
                imageBg: '/landing/cards/layers/swordsman-bg.png',
                imageChar: '/landing/cards/layers/swordsman-char.png',
                imageFrame: '/landing/cards/layers/swordsman-frame.png',
            },
            {
                id: 'squire',
                lineId: 3,
                rank: 'C' as ClassRank,
                name: { rpg: 'SQUIRE', normal: 'SQUIRE · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Validasi Data' },
                summary: {
                    rpg: 'Menyiapkan pertahanan sistem, validasi data dasar, dan konsistensi proyek sebelum naik kelas.',
                    normal: 'Mempelajari pengelolaan data, validasi input, dan standar kerapian kode pada proyek awal.',
                },
                imageFront: '/landing/cards/squire.png',
            },
            {
                id: 'guard',
                lineId: 4,
                rank: 'C' as ClassRank,
                name: { rpg: 'GUARD', normal: 'GUARD · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Keamanan Dasar' },
                summary: {
                    rpg: 'Menjaga stabilitas struktur backend, hak akses dasar, dan keandalan alur input data.',
                    normal: 'Memahami kontrol akses dasar, penanganan error, dan stabilitas fitur aplikasi web.',
                },
                imageFront: '/landing/cards/guard.png',
            },
            {
                id: 'apprentice',
                lineId: 5,
                rank: 'C' as ClassRank,
                name: { rpg: 'APPRENTICE', normal: 'APPRENTICE · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Eksplorasi UI' },
                summary: {
                    rpg: 'Memulai eksperimen komponen interaktif dan tata letak halaman web dari dasar.',
                    normal: 'Belajar membangun komponen frontend yang rapi, responsif, dan mudah dipahami pengguna.',
                },
                imageFront: '/landing/cards/apprentice.png',
            },
            {
                id: 'scholar',
                lineId: 6,
                rank: 'C' as ClassRank,
                name: { rpg: 'SCHOLAR', normal: 'SCHOLAR · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Dokumentasi & Data' },
                summary: {
                    rpg: 'Mencatat progres harian dengan rapi serta menyusun skema basis data yang bersih.',
                    normal: 'Berfokus pada perancangan skema tabel, relasi sederhana, dan dokumentasi progres proyek.',
                },
                imageFront: '/landing/cards/scholar.png',
            },
            {
                id: 'archer',
                lineId: 7,
                rank: 'C' as ClassRank,
                name: { rpg: 'ARCHER', normal: 'ARCHER · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Ketepatan Fitur' },
                summary: {
                    rpg: 'Menyelesaikan target milestone tepat waktu dengan fokus pada ketepatan tiap fungsi.',
                    normal: 'Menargetkan penyelesaian fitur inti secara presisi sesuai checklist bimbingan mentor.',
                },
                imageFront: '/landing/cards/archer.png',
            },
            {
                id: 'scout',
                lineId: 8,
                rank: 'C' as ClassRank,
                name: { rpg: 'SCOUT', normal: 'SCOUT · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Riset & Prototipe' },
                summary: {
                    rpg: 'Menjelajahi referensi desain antarmuka dan menyusun prototipe awal proyek web.',
                    normal: 'Melakukan riset kebutuhan pengguna dan membuat rancangan prototipe halaman awal.',
                },
                imageFront: '/landing/cards/scout.png',
            },
            {
                id: 'thief',
                lineId: 9,
                rank: 'C' as ClassRank,
                name: { rpg: 'THIEF', normal: 'THIEF · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Efisiensi Alur' },
                summary: {
                    rpg: 'Bergerak cepat menuntaskan tugas harian dan mengoptimalkan alur kerja aplikasi.',
                    normal: 'Mengutamakan kecepatan eksekusi fitur ringan dan penyederhanaan langkah pengguna.',
                },
                imageFront: '/landing/cards/thief.png',
            },
            {
                id: 'rogue',
                lineId: 10,
                rank: 'C' as ClassRank,
                name: { rpg: 'ROGUE', normal: 'ROGUE · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Adaptasi Cepat' },
                summary: {
                    rpg: 'Lincah menyelesaikan revisi Trainer dan menembus hambatan teknis di tahap awal.',
                    normal: 'Tanggap merespons masukan mentor serta memperbaiki detail teknis secara cepat.',
                },
                imageFront: '/landing/cards/rogue.png',
            },
            {
                id: 'acolyte',
                lineId: 11,
                rank: 'C' as ClassRank,
                name: { rpg: 'ACOLYTE', normal: 'ACOLYTE · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Konsistensi Laporan' },
                summary: {
                    rpg: 'Menjaga ritme Daily Quest dan pelatihan mingguan dengan konsisten sejak hari pertama.',
                    normal: 'Menjaga kedisiplinan laporan harian, kehadiran pelatihan, dan kerapian hasil kerja.',
                },
                imageFront: '/landing/cards/acolyte.png',
            },
            {
                id: 'brawler',
                lineId: 12,
                rank: 'C' as ClassRank,
                name: { rpg: 'BRAWLER', normal: 'BRAWLER · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Eksekusi Langsung' },
                summary: {
                    rpg: 'Menerjang tantangan ngoding langsung lewat praktik berulang dan perbaikan cepat.',
                    normal: 'Mengutamakan praktik langsung dalam membangun fitur CRUD dan pengujian manual.',
                },
                imageFront: '/landing/cards/brawler.png',
            },
            {
                id: 'lancer',
                lineId: 13,
                rank: 'C' as ClassRank,
                name: { rpg: 'LANCER', normal: 'LANCER · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Fokus Terarah' },
                summary: {
                    rpg: 'Menembus milestone demi milestone secara terarah menuju Boss Battle pertama.',
                    normal: 'Menyelesaikan tahapan proyek secara runtut dari awal hingga siap dievaluasi.',
                },
                imageFront: '/landing/cards/lancer.png',
            },
            {
                id: 'conjurer',
                lineId: 14,
                rank: 'C' as ClassRank,
                name: { rpg: 'CONJURER', normal: 'CONJURER · BASIC' },
                tier: { rpg: 'Kelas Basic · Rank C', normal: 'Tingkat Basic · Kreativitas Visual' },
                summary: {
                    rpg: 'Meramu elemen visual dan interaksi dinamis menjadi proyek web yang berkarakter.',
                    normal: 'Menggabungkan estetika antarmuka mandiri dengan fungsionalitas web yang utuh.',
                },
                imageFront: '/landing/cards/conjurer.png',
            },
            {
                id: 'higher-tier',
                locked: true,
                rank: 'S' as ClassRank,
                name: { rpg: 'KELAS TINGKAT TINGGI', normal: 'TINGKATAN LANJUTAN' },
                tier: { rpg: 'Unknown · Rank B, A & S', normal: 'Unknown · Advance & Expert' },
                summary: {
                    rpg: 'Kartu tingkat tinggi masih disegel dengan tanda tanya untuk pemula. Kuasai kelas Basic terlebih dahulu untuk membukanya.',
                    normal: 'Tingkatan Advance dan Expert baru terlihat setelah menyelesaikan proyek Basic dan evaluasi awal.',
                },
                imageFront: '/landing/cards/unknown.png',
            },
        ] as ClassCardItem[],
    },
    cta: {
        eyebrow: {
            rpg: 'Miliki Kartumu',
            normal: 'Mulai Sekarang',
        },
        heading: {
            rpg: 'MULAI PETUALANGANMU',
            normal: 'MULAI PROGRAM PKL',
        },
        body: {
            rpg: 'Masuk menggunakan token Guild dari pembina sekolahmu, kumpulkan EXP dari setiap laporan harian, dan raih Golden Ticket di akhir perjalanan.',
            normal: 'Masuk dengan tautan undangan dari pembina sekolah, catat progres harian tanpa WhatsApp, dan pantau perkembangan secara langsung.',
        },
        button: { rpg: 'Mulai', normal: 'Mulai' },
    },
    footer: {
        copyright: '© 2026 Cyber_Project',
    },
    login: {
        backHome: { rpg: 'Beranda', normal: 'Beranda' },
        title: 'CYBER_PROJECT',
        subtitle: {
            rpg: 'Masuki gerbang petualanganmu',
            normal: 'Masuk untuk melanjutkan',
        },
        emailLabel: { rpg: 'Email', normal: 'Email' },
        emailPlaceholder: 'nama@email.com',
        passwordLabel: { rpg: 'Kata Sandi', normal: 'Kata Sandi' },
        passwordPlaceholder: '••••••••',
        showPassword: 'Tampilkan kata sandi',
        hidePassword: 'Sembunyikan kata sandi',
        remember: { rpg: 'Ingat sesi masuk', normal: 'Ingat sesi masuk' },
        submit: { rpg: 'Masuk', normal: 'Masuk' },
        processing: { rpg: 'Memproses', normal: 'Memproses' },
    },
} as const;

export function pickText(text: DualText, mode: LandingMode): string {
    return text[mode];
}
