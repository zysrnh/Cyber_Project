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
    lineId?: number;
    rank?: ClassRank;
    stars?: 1 | 2 | 3 | 4;
    stats?: CardStats;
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
            normal: 'Klik kartu di tengah untuk membuka detail tingkatan proyek.',
        },
        items: [
            {
                id: 'warrior',
                lineId: 1,
                rank: 'C' as ClassRank,
                stats: EXISTING_CARD_STATS.warrior,
                name: { rpg: 'WARRIOR', normal: 'TINGKAT BASIC' },
                tier: { rpg: 'Tingkat Basic', normal: 'Web & CRUD Dasar' },
                summary: {
                    rpg: 'Membangun fondasi CRUD web dan merancang antarmuka mandiri sebelum menghadapi Boss pertama.',
                    normal: 'Mengerjakan proyek web dasar dan desain antarmuka secara mandiri sebelum evaluasi tahap awal.',
                },
                imageFront: '/landing/card-front-1.png',
            },
            {
                id: 'knight',
                lineId: 3,
                rank: 'B' as ClassRank,
                stats: EXISTING_CARD_STATS.knight,
                name: { rpg: 'KNIGHT', normal: 'TINGKAT ADVANCE' },
                tier: { rpg: 'Tingkat Advance', normal: 'Sistem Terintegrasi' },
                summary: {
                    rpg: 'Hasil Class Upgrade dengan tantangan arsitektur multi-peran, alur transaksi, dan keahlian lanjutan.',
                    normal: 'Tahap lanjutan dengan fitur multi-pengguna, alur data kompleks, dan pengujian menyeluruh.',
                },
                imageFront: '/landing/card-front-2.png',
            },
            {
                id: 'grandmaster',
                rank: 'S' as ClassRank,
                stats: EXISTING_CARD_STATS.grandmaster,
                name: { rpg: 'GRANDMASTER', normal: 'TINGKAT EXPERT' },
                tier: { rpg: 'Tingkat Expert', normal: 'Proyek Skala Lanjut' },
                summary: {
                    rpg: 'Menghadapi Final Boss untuk memperebutkan Golden Ticket sebagai jalur prioritas rekrutmen.',
                    normal: 'Evaluasi akhir bersama penilai utama untuk menentukan kelulusan unggulan dan rekomendasi kerja.',
                },
                imageFront: '/landing/card-front-3.png',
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
