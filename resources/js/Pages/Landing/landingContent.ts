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
                imageFront: '/landing/card-basic-warrior.jpg',
                imageBg: '/landing/card-basic-warrior-bg.png',
                imageChar: '/landing/card-basic-warrior-char.png',
                imageFrame: '/landing/card-basic-warrior-frame.png',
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
                imageFront: '/landing/card-basic-swordsman.jpg',
                imageBg: '/landing/card-basic-swordsman-bg.png',
                imageChar: '/landing/card-basic-swordsman-char.png',
                imageFrame: '/landing/card-basic-swordsman-frame.png',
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
                imageFront: '/landing/card-basic-squire.jpg',
                imageBg: '/landing/card-basic-squire-bg.png',
                imageChar: '/landing/card-basic-squire-char.png',
                imageFrame: '/landing/card-basic-squire-frame.png',
            },
            {
                id: 'higher-tier',
                locked: true,
                rank: 'S' as ClassRank,
                name: { rpg: 'KELAS TINGKAT TINGGI', normal: 'TINGKATAN LANJUTAN' },
                tier: { rpg: 'Terkunci · Rank B, A & S', normal: 'Terkunci · Advance & Expert' },
                summary: {
                    rpg: 'Kartu tingkat tinggi masih disegel dengan tanda tanya untuk pemula. Kuasai kelas Basic terlebih dahulu untuk membukanya.',
                    normal: 'Tingkatan Advance dan Expert baru terlihat setelah menyelesaikan proyek Basic dan evaluasi awal.',
                },
                imageFront: '',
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
