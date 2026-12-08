import { useEffect, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { LogIn, Menu, X } from 'lucide-react';
import { Button, Divider, ProgressBar, Tabs } from '@/Components/ui';

type LanguageMode = 'rpg' | 'normal';

interface DualLabel {
    rpg: string;
    normal: string;
}

interface FlowStep {
    number: string;
    title: DualLabel;
    summary: DualLabel;
    detail: DualLabel;
}

interface ProjectTier {
    order: string;
    name: string;
    focus: string;
    examples: string;
    outcome: DualLabel;
    progressValue: number;
    tone: 'secondary' | 'accent' | 'deep-accent';
    featured?: boolean;
}

interface SystemRole {
    id: string;
    name: DualLabel;
    counterpart: DualLabel;
    scope: DualLabel;
    tasks: {
        rpg: string[];
        normal: string[];
    };
}

const MODE_GLOSSARY: Array<{ rpg: string; normal: string; note: string }> = [
    {
        rpg: 'Traveler',
        normal: 'Siswa PKL',
        note: 'Peserta magang yang menjalankan proyek dan mengumpulkan EXP.',
    },
    {
        rpg: 'Guild',
        normal: 'Sekolah',
        note: 'Asal sekolah peserta yang terikat langsung lewat invite token.',
    },
    {
        rpg: 'Main Quest',
        normal: 'Proyek Utama PKL',
        note: 'Proyek web berjenjang (Basic, Advance, Expert) dengan progres 0% sampai 100%.',
    },
    {
        rpg: 'Judgement Day',
        normal: 'Sidang Evaluasi',
        note: 'Evaluasi proyek sekali jalan tanpa revisi untuk menentukan kenaikan tingkat.',
    },
];

const FLOW_STEPS: FlowStep[] = [
    {
        number: '01',
        title: {
            rpg: 'Masuk Guild lewat Invite Token',
            normal: 'Registrasi dengan Invite Token',
        },
        summary: {
            rpg: 'Traveler mendaftar dari tautan bertanggal kedaluwarsa milik Guild Leader, lalu memilih Class awal.',
            normal: 'Siswa mendaftar dari tautan bertanggal kedaluwarsa milik Pembina Sekolah dan otomatis masuk ke periode PKL.',
        },
        detail: {
            rpg: 'Periode 1, 3, 6 bulan, atau custom langsung terikat ke akun.',
            normal: 'Durasi 1, 3, 6 bulan, atau custom langsung terikat ke sekolah.',
        },
    },
    {
        number: '02',
        title: {
            rpg: 'Kuesioner Penentuan Tema Quest',
            normal: 'Kuesioner Penentuan Tema Proyek',
        },
        summary: {
            rpg: 'Di Tavern, Traveler mengisi kuesioner behavior untuk mendapatkan rekomendasi sub-tema Basic dan memberi nama proyek.',
            normal: 'Di Dashboard Utama, siswa mengisi kuesioner behavior untuk memilih sub-tema proyek Basic dan memberi nama proyek.',
        },
        detail: {
            rpg: 'Model rekomendasi dilatih offline (scikit-learn) dan bobotnya berjalan ringan di Laravel.',
            normal: 'Rekomendasi tema berjalan di Laravel menggunakan bobot model offline (scikit-learn).',
        },
    },
    {
        number: '03',
        title: {
            rpg: 'Eksekusi Main Quest, Daily Quest, dan Side Quest',
            normal: 'Pengerjaan Proyek, Laporan Harian, dan Pelatihan',
        },
        summary: {
            rpg: 'Traveler mengirim absen harian, mengikuti pelatihan mingguan, mengunggah screenshot milestone untuk ACC Trainer, dan mengajukan bimbingan.',
            normal: 'Siswa mengisi absen dan laporan harian, mengikuti pelatihan mingguan, mengunggah bukti progres untuk verifikasi Mentor, dan membuka tiket bimbingan.',
        },
        detail: {
            rpg: 'Revisi hanya terjadi di tahap Trainer sebelum progres mencapai 100%.',
            normal: 'Revisi hanya dilakukan bersama Mentor sebelum progres proyek mencapai 100%.',
        },
    },
    {
        number: '04',
        title: {
            rpg: 'Masa Tunggu di Minigame Arena',
            normal: 'Aktivitas Masa Tunggu Sidang',
        },
        summary: {
            rpg: 'Saat Main Quest menyentuh 100%, Traveler mengajukan jadwal Judgement Day dan dapat mengisi waktu tunggu di Minigame Arena untuk tambahan EXP.',
            normal: 'Saat proyek utama mencapai 100%, siswa mengajukan jadwal sidang evaluasi dan dapat mengerjakan aktivitas pengisi waktu tunggu.',
        },
        detail: {
            rpg: 'Seluruh progres tetap terpantau real-time oleh Guild Leader dan Quest Master.',
            normal: 'Seluruh status tetap terpantau real-time oleh Pembina Sekolah dan Pembina Cyberlabs.',
        },
    },
    {
        number: '05',
        title: {
            rpg: 'Boss Battle (Evaluasi Sekali Jalan)',
            normal: 'Sidang Evaluasi Akhir (Sekali Jalan)',
        },
        summary: {
            rpg: 'Main Boss menguji proyek dan UI/UX pada hari-H tanpa siklus revisi, lalu menetapkan Class Upgrade atau Golden Ticket.',
            normal: 'Penilai Utama menguji proyek dan rancangan UI/UX pada hari sidang tanpa revisi, lalu menentukan kenaikan tingkat atau Golden Ticket.',
        },
        detail: {
            rpg: 'Minimal selesai Basic otomatis tercatat sebagai Lulus PKL Reguler bersertifikat.',
            normal: 'Penyelesaian minimal tingkat Basic memenuhi syarat Lulus PKL Reguler bersertifikat.',
        },
    },
];

const PROJECT_TIERS: ProjectTier[] = [
    {
        order: 'Tingkat 01',
        name: 'Basic',
        focus: 'Web dan CRUD sederhana sesuai materi dasar Cyberlabs.',
        examples: 'Company Profile (restoran, hotel, klinik), katalog produk, pendataan sederhana, atau blog mini.',
        outcome: {
            rpg: 'Progres 100%, lulus Boss 1, lalu Class Upgrade (misal Warrior ke Knight).',
            normal: 'Progres 100%, lulus evaluasi tahap 1, lalu naik ke tingkat Advance.',
        },
        progressValue: 34,
        tone: 'secondary',
    },
    {
        order: 'Tingkat 02',
        name: 'Advance',
        focus: 'Aplikasi web kompleks dengan alur transaksi dan manajemen multi-role.',
        examples: 'E-Commerce, sistem transaksi operasional, atau pengelolaan banyak peran pengguna.',
        outcome: {
            rpg: 'Progres 100%, lulus Boss 2, lalu Class Upgrade menuju tingkat Expert.',
            normal: 'Progres 100%, lulus evaluasi tahap 2, lalu naik ke tingkat Expert.',
        },
        progressValue: 68,
        tone: 'accent',
    },
    {
        order: 'Tingkat 03',
        name: 'Expert',
        focus: 'Proyek skala lanjut yang menguji arsitektur, integrasi, dan kualitas UI/UX menyeluruh.',
        examples: 'Studi kasus khusus Cyberlabs yang dirancang mandiri oleh peserta.',
        outcome: {
            rpg: 'Menghadapi Final Boss untuk keputusan Golden Ticket (Yes/No) ke jalur prioritas rekrutmen Cyberlabs.',
            normal: 'Sidang Penilai Utama untuk keputusan Golden Ticket (Yes/No) jalur prioritas rekrutmen Cyberlabs.',
        },
        progressValue: 100,
        tone: 'deep-accent',
        featured: true,
    },
];

const SYSTEM_ROLES: SystemRole[] = [
    {
        id: 'traveler',
        name: { rpg: 'Traveler', normal: 'Siswa PKL' },
        counterpart: { rpg: 'Padanan normal: Siswa PKL', normal: 'Padanan RPG: Traveler' },
        scope: {
            rpg: 'Menjalankan Main Quest, Daily Quest, Weekly Side Quest, hingga Boss Battle.',
            normal: 'Menjalankan proyek utama, laporan harian, pelatihan mingguan, hingga sidang evaluasi.',
        },
        tasks: {
            rpg: [
                'Registrasi menggunakan invite token dari Guild Leader dan memilih Class awal.',
                'Mengisi kuesioner behavior untuk memilih sub-tema proyek Basic.',
                'Mengisi Daily Quest (absen dan tautan progres) serta mengikuti Weekly Side Quest.',
                'Mengunggah screenshot milestone untuk ACC Trainer dan mengajukan tiket bimbingan bila terhambat.',
                'Mengajukan Judgement Day setelah progres 100% dan mengakses Minigame Arena selama menunggu jadwal.',
            ],
            normal: [
                'Mendaftar menggunakan invite token dari Pembina Sekolah agar otomatis masuk ke sekolah dan periode.',
                'Mengisi kuesioner behavior untuk memilih sub-tema proyek Basic.',
                'Mengisi absen, laporan harian beserta tautan progres, dan mengikuti pelatihan mingguan.',
                'Mengunggah bukti progres untuk diverifikasi Mentor dan mengajukan bimbingan langsung atau tiket online.',
                'Mengajukan jadwal sidang evaluasi saat progres 100% dan mengikuti pengujian akhir.',
            ],
        },
    },
    {
        id: 'game-master',
        name: { rpg: 'Game Master', normal: 'Super Admin' },
        counterpart: { rpg: 'Padanan normal: Super Admin', normal: 'Padanan RPG: Game Master' },
        scope: {
            rpg: 'Mengelola Guild, periode PKL, akun peran, invite token, dataset, dan rekap global Tavern.',
            normal: 'Mengelola data sekolah, periode PKL, akun pengguna, invite token, dataset tema, dan rekap akhir.',
        },
        tasks: {
            rpg: [
                'Mengatur Guild dan durasi periode PKL (1, 3, 6 bulan, atau custom).',
                'Mengelola akun seluruh peran pengelola dan pembimbing.',
                'Membuat invite token terikat Guild dengan batas waktu kedaluwarsa untuk dikirim ke Guild Leader.',
                'Mengelola dataset tema kuesioner, aturan EXP, serta memantau rekap akhir seluruh Tavern.',
            ],
            normal: [
                'Mengatur data sekolah dan kontrak durasi PKL (1, 3, 6 bulan, atau custom).',
                'Mengelola akun Pembina Sekolah, Pembina Cyberlabs, Mentor, dan Penilai Utama.',
                'Membuat invite token terikat sekolah dengan masa berlaku untuk dibagikan Pembina Sekolah.',
                'Mengelola dataset rekomendasi tema serta menyusun rekap akhir seluruh peserta.',
            ],
        },
    },
    {
        id: 'guild-leader',
        name: { rpg: 'Guild Leader', normal: 'Pembina Sekolah' },
        counterpart: { rpg: 'Padanan normal: Pembina Sekolah', normal: 'Padanan RPG: Guild Leader' },
        scope: {
            rpg: 'Menyebarkan token ke siswa sekolahnya dan memantau progres Traveler secara real-time.',
            normal: 'Menyebarkan token pendaftaran dan memantau aktivitas siswa sekolahnya secara real-time.',
        },
        tasks: {
            rpg: [
                'Menerima invite token dari Game Master dan membagikannya ke siswa sekolah terkait.',
                'Memeriksa daftar Traveler yang otomatis terikat ke Guild sekolah.',
                'Memantau Daily Quest, pelatihan mingguan, dan progres Main Quest tanpa menunggu laporan manual.',
                'Melihat rekap nilai akhir serta status Golden Ticket peserta.',
            ],
            normal: [
                'Menerima invite token dari Super Admin dan membagikannya ke siswa sekolah terkait.',
                'Memeriksa daftar siswa PKL yang otomatis terikat ke sekolah dan periode.',
                'Memantau absen harian, pelatihan mingguan, dan progres proyek utama secara langsung.',
                'Mengunduh atau meninjau rekap nilai akhir serta status kelulusan peserta.',
            ],
        },
    },
    {
        id: 'quest-master',
        name: { rpg: 'Quest Master', normal: 'Pembina Cyberlabs' },
        counterpart: { rpg: 'Padanan normal: Pembina Cyberlabs', normal: 'Padanan RPG: Quest Master' },
        scope: {
            rpg: 'Mengatur Weekly Side Quest dan memantau progres lintas Guild.',
            normal: 'Mengatur jadwal pelatihan mingguan dan memantau progres lintas sekolah.',
        },
        tasks: {
            rpg: [
                'Memilih Guild dan periode aktif yang sedang berjalan di Cyberlabs.',
                'Menyusun jadwal Weekly Side Quest (pelatihan mingguan rutin).',
                'Memantau laporan harian, kehadiran pelatihan, dan progres Main Quest lintas sekolah.',
            ],
            normal: [
                'Memilih sekolah dan periode aktif yang sedang berjalan di Cyberlabs.',
                'Menyusun jadwal pelatihan mingguan rutin untuk seluruh peserta.',
                'Memantau laporan harian, kehadiran pelatihan, dan progres proyek lintas sekolah.',
            ],
        },
    },
    {
        id: 'trainer',
        name: { rpg: 'Trainer', normal: 'Mentor' },
        counterpart: { rpg: 'Padanan normal: Mentor', normal: 'Padanan RPG: Trainer' },
        scope: {
            rpg: 'Membimbing teknis, menilai screenshot milestone, dan menjadwalkan Judgement Day.',
            normal: 'Membimbing teknis, memverifikasi bukti progres, dan menjadwalkan sidang evaluasi.',
        },
        tasks: {
            rpg: [
                'Memilih Guild binaan dan meninjau unggahan screenshot milestone.',
                'Memberikan ACC agar persentase naik atau meminta revisi sebelum progres 100%.',
                'Menangani permintaan bimbingan langsung maupun tiket bimbingan online.',
                'Memverifikasi Main Quest 100% dan menetapkan jadwal Judgement Day.',
            ],
            normal: [
                'Memilih kelompok binaan dan meninjau bukti progres proyek siswa.',
                'Menyetujui milestone agar persentase naik atau memberi catatan revisi sebelum 100%.',
                'Menangani jadwal bimbingan langsung maupun tiket bimbingan online.',
                'Memverifikasi kelengkapan proyek 100% lalu menjadwalkan hari sidang evaluasi.',
            ],
        },
    },
    {
        id: 'main-boss',
        name: { rpg: 'Main Boss / Final Boss', normal: 'Penilai Utama / CEO' },
        counterpart: { rpg: 'Padanan normal: Penilai Utama / CEO', normal: 'Padanan RPG: Main Boss / Final Boss' },
        scope: {
            rpg: 'Menguji proyek saat Judgement Day dan menetapkan Class Upgrade atau Golden Ticket.',
            normal: 'Menguji proyek saat sidang evaluasi dan menetapkan kenaikan tingkat atau Golden Ticket.',
        },
        tasks: {
            rpg: [
                'Melihat jadwal Boss Battle dari proyek yang sudah lolos verifikasi Trainer.',
                'Menguji fungsi proyek, rancangan UI/UX mandiri, dan menginput nilai dalam sekali evaluasi.',
                'Menetapkan Class Upgrade untuk tingkat Basic/Advance atau keputusan Golden Ticket (Yes/No) pada tingkat Expert.',
            ],
            normal: [
                'Melihat jadwal sidang dari proyek yang sudah diverifikasi 100% oleh Mentor.',
                'Menguji hasil proyek, kualitas UI/UX mandiri, dan menginput nilai dalam satu kali evaluasi.',
                'Menetapkan kenaikan tingkat Basic/Advance atau keputusan Golden Ticket (Yes/No) pada tingkat Expert.',
            ],
        },
    },
];

export default function Landing() {
    const [mode, setMode] = useState<LanguageMode>('rpg');
    const [activeRoleId, setActiveRoleId] = useState<string>(SYSTEM_ROLES[0].id);
    const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

    const activeRole = SYSTEM_ROLES.find((role) => role.id === activeRoleId) ?? SYSTEM_ROLES[0];

    useEffect(() => {
        if (!mobileMenuOpen) {
            return;
        }
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileMenuOpen]);

    const toggleMode = () => {
        setMode((current) => (current === 'rpg' ? 'normal' : 'rpg'));
    };

    const navItems = [
        { href: '#alur', label: mode === 'rpg' ? 'Alur Quest' : 'Alur PKL' },
        { href: '#tingkatan', label: 'Tingkatan' },
        { href: '#peran', label: 'Peran Sistem' },
    ];

    const loginCtaLabel = mode === 'rpg' ? 'Masuk ke Tavern' : 'Masuk ke Sistem';

    return (
        <>
            <Head title="Sistem Manajemen PKL Cyberlabs" />

            <div className="min-h-screen bg-mist-bg text-ink flex flex-col">
                <a
                    href="#konten-utama"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-mist-surface focus:outline-none focus:ring-2 focus:ring-ink-strong"
                >
                    Lewati ke konten utama
                </a>

                {/* Header */}
                <header className="sticky top-0 z-40 border-b border-muted/45 bg-mist-surface/95 backdrop-blur-xs">
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
                        <a
                            href="#beranda"
                            className="font-cinzel text-base sm:text-lg font-bold uppercase tracking-[0.12em] text-ink-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-sm py-1"
                        >
                            Cyber_Project
                        </a>

                        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-7">
                            {navItems.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    className="text-sm font-medium text-ink hover:text-primary transition-colors duration-150 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-sm"
                                >
                                    {item.label}
                                </a>
                            ))}
                        </nav>

                        <div className="hidden md:flex items-center gap-3">
                            <button
                                type="button"
                                role="switch"
                                aria-checked={mode === 'rpg'}
                                onClick={toggleMode}
                                className="inline-flex min-h-[44px] items-center gap-2 rounded border border-muted/60 bg-mist-bg px-3.5 text-xs font-medium text-ink-strong hover:border-primary/60 hover:bg-mist-alt transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                            >
                                <span className="text-text-muted">Bahasa:</span>
                                <span className="font-semibold text-primary">
                                    {mode === 'rpg' ? 'Mode RPG' : 'Mode Normal'}
                                </span>
                            </button>

                            <Link
                                href="/login"
                                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded border border-primary bg-primary px-4 text-sm font-medium tracking-wide text-mist-surface hover:bg-secondary hover:border-secondary transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                            >
                                <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                                <span>{loginCtaLabel}</span>
                            </Link>
                        </div>

                        {/* Mobile controls */}
                        <div className="flex md:hidden items-center gap-2">
                            <button
                                type="button"
                                role="switch"
                                aria-checked={mode === 'rpg'}
                                onClick={toggleMode}
                                className="inline-flex min-h-[44px] items-center rounded border border-muted/60 bg-mist-bg px-3 text-xs font-semibold text-primary hover:bg-mist-alt focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                            >
                                {mode === 'rpg' ? 'RPG' : 'Normal'}
                            </button>

                            <button
                                type="button"
                                aria-expanded={mobileMenuOpen}
                                aria-controls="menu-navigasi-mobile"
                                onClick={() => setMobileMenuOpen((open) => !open)}
                                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded border border-muted/60 bg-mist-surface px-3 text-xs font-medium text-ink-strong hover:bg-mist-alt focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                            >
                                {mobileMenuOpen ? (
                                    <X className="h-4 w-4" aria-hidden="true" />
                                ) : (
                                    <Menu className="h-4 w-4" aria-hidden="true" />
                                )}
                                <span>{mobileMenuOpen ? 'Tutup' : 'Menu'}</span>
                            </button>
                        </div>
                    </div>

                    {/* Mobile menu panel */}
                    {mobileMenuOpen && (
                        <nav
                            id="menu-navigasi-mobile"
                            aria-label="Navigasi seluler"
                            className="md:hidden border-t border-muted/40 bg-mist-surface px-4 py-4 space-y-2"
                        >
                            {navItems.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex min-h-[44px] items-center rounded px-3 text-sm font-medium text-ink-strong hover:bg-mist-alt hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                >
                                    {item.label}
                                </a>
                            ))}
                            <div className="pt-2">
                                <Link
                                    href="/login"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded border border-primary bg-primary px-4 text-sm font-medium text-mist-surface hover:bg-secondary hover:border-secondary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                >
                                    <LogIn className="h-4 w-4" aria-hidden="true" />
                                    <span>{loginCtaLabel}</span>
                                </Link>
                            </div>
                        </nav>
                    )}
                </header>

                <main id="konten-utama" className="flex-1">
                    {/* Section 1: Hero (Asymmetric split with atmospheric mist layers) */}
                    <section
                        id="beranda"
                        className="relative overflow-hidden border-b border-muted/40"
                    >
                        {/* Subtle mist backdrop matching Login.tsx palette */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-12 mist-layer-slow"
                            style={{
                                background:
                                    'radial-gradient(ellipse 75% 55% at 18% 18%, rgba(146, 171, 177, 0.30), transparent 68%), radial-gradient(ellipse 65% 50% at 85% 75%, rgba(99, 163, 180, 0.18), transparent 72%)',
                            }}
                        />

                        <div className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
                            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
                                {/* Left: Primary message and actions */}
                                <div className="lg:col-span-7 space-y-6">
                                    <h1
                                        className="font-cinzel font-bold uppercase tracking-[0.1em] text-ink-strong leading-tight"
                                        style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.85rem)' }}
                                    >
                                        {mode === 'rpg'
                                            ? 'Kelola PKL Cyberlabs dalam Satu Tavern'
                                            : 'Pantau Progres PKL Cyberlabs Secara Terstruktur'}
                                    </h1>

                                    <Divider className="max-w-xs" />

                                    <p className="max-w-xl text-base leading-relaxed text-ink">
                                        {mode === 'rpg'
                                            ? 'Gantikan setor progres lewat WhatsApp dengan alur Main Quest, Daily Quest, dan verifikasi milestone dari Trainer. Guild Leader, Quest Master, hingga Main Boss memantau perkembangan peserta secara real-time.'
                                            : 'Gantikan pelaporan progres lewat WhatsApp dengan pencatatan proyek utama, laporan harian, dan verifikasi milestone oleh Mentor. Pembina sekolah, pembina Cyberlabs, hingga Penilai Utama memantau perkembangan secara real-time.'}
                                    </p>

                                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2">
                                        <Link
                                            href="/login"
                                            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded border border-primary bg-primary px-6 py-2.5 text-sm font-medium tracking-wide text-mist-surface hover:bg-secondary hover:border-secondary transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                        >
                                            <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                                            <span>{loginCtaLabel}</span>
                                        </Link>

                                        <a
                                            href="#alur"
                                            className="inline-flex min-h-[44px] items-center justify-center rounded border border-muted/70 bg-mist-surface px-5 py-2.5 text-sm font-medium text-ink-strong hover:bg-mist-alt hover:border-primary/60 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                        >
                                            {mode === 'rpg' ? 'Pelajari Alur Quest' : 'Lihat Alur PKL'}
                                        </a>
                                    </div>
                                </div>

                                {/* Right: Live Dual-Mode Glossary Panel */}
                                <aside
                                    aria-label="Pratinjau Dual Mode Bahasa"
                                    className="lg:col-span-5 rounded-lg border border-muted/50 bg-mist-surface shadow-mist"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-muted/35 px-5 py-4">
                                        <div>
                                            <h2 className="font-cinzel text-sm font-semibold uppercase tracking-[0.08em] text-ink-strong">
                                                Dual Mode Bahasa
                                            </h2>
                                            <p className="text-xs text-text-muted mt-0.5">
                                                Tampilan dan fitur identik, hanya istilah yang berubah.
                                            </p>
                                        </div>
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            onClick={toggleMode}
                                            className="min-h-[44px] px-3.5"
                                        >
                                            {mode === 'rpg' ? 'Ubah ke Normal' : 'Ubah ke RPG'}
                                        </Button>
                                    </div>

                                    <dl className="divide-y divide-muted/30 px-5">
                                        {MODE_GLOSSARY.map((item) => (
                                            <div key={item.rpg} className="py-3.5 space-y-1">
                                                <dt className="flex items-baseline justify-between gap-3">
                                                    <span className="font-cormorant text-lg font-bold text-ink-strong">
                                                        {mode === 'rpg' ? item.rpg : item.normal}
                                                    </span>
                                                    <span className="text-xs text-text-muted">
                                                        {mode === 'rpg'
                                                            ? `Normal: ${item.normal}`
                                                            : `RPG: ${item.rpg}`}
                                                    </span>
                                                </dt>
                                                <dd className="text-xs leading-relaxed text-text-muted">
                                                    {item.note}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </aside>
                            </div>
                        </div>
                    </section>

                    {/* Section 2: 5-Stage Editorial Ledger (RHYTHM 3 contrast from Hero) */}
                    <section
                        id="alur"
                        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
                    >
                        <div className="max-w-2xl space-y-3 mb-10 sm:mb-12">
                            <h2
                                className="font-cinzel font-semibold uppercase tracking-[0.09em] text-ink-strong"
                                style={{ fontSize: 'clamp(1.25rem, 2.4vw, 1.65rem)' }}
                            >
                                {mode === 'rpg'
                                    ? 'Alur Perjalanan Traveler di Cyberlabs'
                                    : 'Alur Pelaksanaan PKL dari Token hingga Sidang'}
                            </h2>
                            <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                                {mode === 'rpg'
                                    ? 'Lima tahap utama mulai dari menerima invite token hingga penentuan Class Upgrade dan Golden Ticket.'
                                    : 'Lima tahap utama mulai dari pendaftaran invite token hingga sidang evaluasi akhir bersama Penilai Utama.'}
                            </p>
                        </div>

                        <ol className="divide-y divide-muted/45 border-y border-muted/45">
                            {FLOW_STEPS.map((step) => (
                                <li
                                    key={step.number}
                                    className="grid grid-cols-1 gap-3 py-6 md:grid-cols-12 md:items-baseline md:gap-8"
                                >
                                    <div className="md:col-span-2">
                                        <span className="font-cormorant text-3xl font-bold text-primary">
                                            {step.number}
                                        </span>
                                    </div>
                                    <div className="md:col-span-4">
                                        <h3 className="font-cinzel text-sm sm:text-base font-semibold uppercase tracking-[0.07em] text-ink-strong">
                                            {mode === 'rpg' ? step.title.rpg : step.title.normal}
                                        </h3>
                                    </div>
                                    <div className="md:col-span-6 space-y-1.5">
                                        <p className="text-sm leading-relaxed text-ink">
                                            {mode === 'rpg' ? step.summary.rpg : step.summary.normal}
                                        </p>
                                        <p className="text-xs leading-relaxed text-text-muted">
                                            {mode === 'rpg' ? step.detail.rpg : step.detail.normal}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </section>

                    {/* Section 3: 3 Tingkatan Project (Asymmetric sticky rules + progressive bands) */}
                    <section
                        id="tingkatan"
                        className="border-y border-muted/40 bg-mist-surface"
                    >
                        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
                                <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24 lg:self-start">
                                    <h2
                                        className="font-cinzel font-semibold uppercase tracking-[0.09em] text-ink-strong"
                                        style={{ fontSize: 'clamp(1.25rem, 2.2vw, 1.55rem)' }}
                                    >
                                        Aturan Periode dan Tiga Tingkatan
                                    </h2>
                                    <Divider />
                                    <p className="text-sm leading-relaxed text-ink">
                                        Periode PKL dapat diatur untuk 1 bulan, 3 bulan, 6 bulan, atau durasi custom sesuai kontrak sekolah. Peserta wajib menyelesaikan minimal tingkat Basic agar tercatat Lulus PKL Reguler bersertifikat.
                                    </p>
                                    <div className="rounded border border-muted/45 bg-mist-bg p-4 space-y-1.5">
                                        <h3 className="font-cinzel text-xs font-semibold uppercase tracking-[0.08em] text-ink-strong">
                                            Catatan Desain UI/UX
                                        </h3>
                                        <p className="text-xs leading-relaxed text-text-muted">
                                            Desain antarmuka tidak di-generate oleh AI dan tidak dibebankan ke tim UI/UX internal. Peserta merancang UI/UX sendiri lalu dinilai oleh{' '}
                                            {mode === 'rpg' ? 'Trainer dan Main Boss.' : 'Mentor dan Penilai Utama.'}
                                        </p>
                                    </div>
                                </div>

                                <div className="lg:col-span-8 space-y-5">
                                    {PROJECT_TIERS.map((tier) => (
                                        <article
                                            key={tier.name}
                                            className={`rounded-lg border p-5 sm:p-6 space-y-4 ${
                                                tier.featured
                                                    ? 'border-deep-accent/60 bg-mist-bg shadow-mist'
                                                    : 'border-muted/45 bg-mist-surface'
                                            }`}
                                        >
                                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                <div className="flex items-baseline gap-3">
                                                    <span
                                                        className={`font-cormorant text-lg font-bold ${
                                                            tier.featured ? 'text-deep-accent' : 'text-primary'
                                                        }`}
                                                    >
                                                        {tier.order}
                                                    </span>
                                                    <h3 className="font-cinzel text-base sm:text-lg font-bold uppercase tracking-[0.08em] text-ink-strong">
                                                        {tier.name}
                                                    </h3>
                                                </div>
                                                {tier.featured && (
                                                    <span className="rounded-sm bg-deep-accent px-2.5 py-1 text-xs font-medium text-mist-surface">
                                                        {mode === 'rpg' ? 'Final Boss' : 'Jalur Golden Ticket'}
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-sm font-medium text-ink-strong">{tier.focus}</p>
                                            <p className="text-sm leading-relaxed text-text-muted">
                                                Contoh tema: {tier.examples}
                                            </p>

                                            <div className="pt-1 space-y-2">
                                                <ProgressBar
                                                    value={tier.progressValue}
                                                    label={
                                                        mode === 'rpg'
                                                            ? tier.outcome.rpg
                                                            : tier.outcome.normal
                                                    }
                                                    tone={tier.tone}
                                                />
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 4: Interactive Role Explorer (Uses real Tabs component) */}
                    <section
                        id="peran"
                        className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
                    >
                        <div className="max-w-2xl space-y-3 mb-8">
                            <h2
                                className="font-cinzel font-semibold uppercase tracking-[0.09em] text-ink-strong"
                                style={{ fontSize: 'clamp(1.25rem, 2.4vw, 1.65rem)' }}
                            >
                                Enam Peran dalam Satu Alur Kerja
                            </h2>
                            <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                                Pilih peran di bawah untuk melihat tanggung jawab dan aksesnya di dalam sistem.
                            </p>
                        </div>

                        <Tabs
                            tabs={SYSTEM_ROLES.map((role) => ({
                                id: role.id,
                                label: mode === 'rpg' ? role.name.rpg : role.name.normal,
                            }))}
                            activeTab={activeRole.id}
                            onChange={setActiveRoleId}
                            className="flex-wrap gap-x-5 gap-y-2"
                        />

                        <div
                            role="tabpanel"
                            aria-label={mode === 'rpg' ? activeRole.name.rpg : activeRole.name.normal}
                            className="mt-6 rounded-lg border border-muted/45 bg-mist-surface p-6 sm:p-8 shadow-mist"
                        >
                            <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                                <div className="md:col-span-4 space-y-3">
                                    <h3 className="font-cinzel text-lg font-bold uppercase tracking-[0.08em] text-ink-strong">
                                        {mode === 'rpg' ? activeRole.name.rpg : activeRole.name.normal}
                                    </h3>
                                    <p className="text-xs font-medium text-primary">
                                        {mode === 'rpg'
                                            ? activeRole.counterpart.rpg
                                            : activeRole.counterpart.normal}
                                    </p>
                                    <p className="text-sm leading-relaxed text-text-muted">
                                        {mode === 'rpg' ? activeRole.scope.rpg : activeRole.scope.normal}
                                    </p>
                                </div>

                                <div className="md:col-span-8">
                                    <ol className="space-y-3">
                                        {(mode === 'rpg'
                                            ? activeRole.tasks.rpg
                                            : activeRole.tasks.normal
                                        ).map((task, index) => (
                                            <li
                                                key={task}
                                                className="flex items-start gap-3.5 text-sm leading-relaxed text-ink"
                                            >
                                                <span className="font-cormorant text-lg font-bold text-primary leading-snug shrink-0">
                                                    {String(index + 1).padStart(2, '0')}
                                                </span>
                                                <span>{task}</span>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Section 5: Focused Closing Action */}
                    <section className="border-t border-muted/40 bg-mist-surface">
                        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-16 text-center space-y-5">
                            <h2
                                className="font-cinzel font-semibold uppercase tracking-[0.1em] text-ink-strong"
                                style={{ fontSize: 'clamp(1.25rem, 2.4vw, 1.65rem)' }}
                            >
                                {mode === 'rpg'
                                    ? 'Masuk ke Tavern Sekarang'
                                    : 'Masuk ke Sistem PKL Cyberlabs'}
                            </h2>
                            <Divider className="max-w-xs mx-auto" />
                            <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                                Gunakan akun yang telah terdaftar atau tautan invite token dari pembina sekolah untuk mulai mencatat dan memantau progres PKL.
                            </p>
                            <div className="pt-2">
                                <Link
                                    href="/login"
                                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded border border-primary bg-primary px-6 py-2.5 text-sm font-medium tracking-wide text-mist-surface hover:bg-secondary hover:border-secondary transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
                                >
                                    <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span>{loginCtaLabel}</span>
                                </Link>
                            </div>
                        </div>
                    </section>
                </main>

                {/* Compact Footer (uses --color-ink per DESIGN.md) */}
                <footer className="bg-ink text-mist-surface">
                    <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
                        <div className="space-y-1">
                            <p className="font-cinzel text-sm font-semibold uppercase tracking-[0.12em] text-mist-surface">
                                Cyber_Project
                            </p>
                            <p className="text-xs text-mist-alt">
                                Sistem Informasi Manajemen PKL Cyberlabs.
                            </p>
                        </div>

                        <nav aria-label="Tautan footer" className="flex flex-wrap items-center gap-5 text-xs">
                            {navItems.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    className="py-2 text-mist-surface hover:text-mist-alt underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-mist-surface rounded-sm"
                                >
                                    {item.label}
                                </a>
                            ))}
                            <Link
                                href="/login"
                                className="py-2 text-mist-surface hover:text-mist-alt underline-offset-4 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-mist-surface rounded-sm"
                            >
                                {loginCtaLabel}
                            </Link>
                        </nav>
                    </div>
                </footer>
            </div>
        </>
    );
}
