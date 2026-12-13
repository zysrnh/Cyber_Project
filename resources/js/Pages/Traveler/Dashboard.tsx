import { useEffect, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { Award, Compass, ScrollText, Shield } from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { DivisionValue, SharedPageProps, UiMode } from '@/types/auth';

type TravelerTabKey = 'profile' | 'class' | 'quests';

interface TravelerProfile {
    name: string;
    email: string;
    division: DivisionValue;
    divisionLabelId: string;
    divisionLabelEn: string;
    divisionRpgTitle: string;
    guildName: string | null;
    guildCode: string | null;
    guildCity: string | null;
    periodName: string | null;
    periodDuration: string | null;
    periodStart: string | null;
    periodEnd: string | null;
}

interface TravelerClassLine {
    id: number;
    lineNumber: number;
    slug: string;
    rankCName: string;
    rankBName: string;
    rankAName: string;
    rankSName: string;
    domainFocus: string;
    descriptionRpg: string;
    descriptionNormal: string;
}

interface ProjectThemeSummary {
    id: number;
    title: string;
    category: string;
    difficulty: 'basic' | 'advance' | 'expert';
    weight: number;
    description: string | null;
}

interface TravelerDashboardProps {
    profile: TravelerProfile;
    classLine: TravelerClassLine | null;
    projectThemes: ProjectThemeSummary[];
}

export default function TravelerDashboard({
    profile,
    classLine,
    projectThemes,
}: TravelerDashboardProps) {
    const { flash } = usePage<SharedPageProps>().props;
    const [activeTab, setActiveTab] = useState<TravelerTabKey>('profile');
    const [mode, setMode] = useState<UiMode>('rpg');
    const [exiting, setExiting] = useState(false);
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [timeMode, setTimeMode] = useState<'sunset' | 'night'>(() => {
        if (typeof window === 'undefined') return 'sunset';
        return window.localStorage.getItem('landing_time') === 'night' ? 'night' : 'sunset';
    });

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('landing_time', timeMode);
    }, [timeMode]);

    const isEn = lang === 'en';
    const isRpg = mode === 'rpg';
    const isNight = timeMode === 'night';

    const handleLogout = () => {
        if (exiting) return;
        setExiting(true);
        window.setTimeout(() => router.post('/logout'), 180);
    };

    const navigateToGate = (event: React.MouseEvent) => {
        event.preventDefault();
        if (exiting) return;
        setExiting(true);
        window.setTimeout(() => router.visit('/'), 180);
    };

    const tabs: Array<{ key: TravelerTabKey; label: string }> = [
        {
            key: 'profile',
            label: isEn
                ? isRpg
                    ? "Traveler's Quarters"
                    : 'Profile & PKL'
                : isRpg
                  ? 'Kamar Petualang'
                  : 'Profil & PKL',
        },
        {
            key: 'class',
            label: isEn
                ? isRpg
                    ? 'Class Lineage'
                    : 'Skill Track'
                : isRpg
                  ? 'Jalur Class'
                  : 'Jalur Keahlian',
        },
        {
            key: 'quests',
            label: isEn
                ? isRpg
                    ? 'Quest Board'
                    : 'Project Themes'
                : isRpg
                  ? 'Papan Quest'
                  : 'Tema Proyek',
        },
    ];

    const divisionTitle = isEn ? profile.divisionLabelEn : profile.divisionLabelId;

    const difficultyStyle = (diff: ProjectThemeSummary['difficulty']) => {
        if (diff === 'expert') return 'border-[#8B2C16] bg-[#8B2C16]/15 text-[#7A200E]';
        if (diff === 'advance') return 'border-[#A66E1E] bg-[#C88E32]/20 text-[#613E0B]';
        return 'border-[#2E6B42] bg-[#2E6B42]/15 text-[#194729]';
    };

    return (
        <>
            <Head
                title={
                    isEn
                        ? isRpg
                            ? "Traveler's Quarters — CyberTavern"
                            : 'Student Dashboard — CyberTavern'
                        : isRpg
                          ? 'Kamar Petualang — CyberTavern'
                          : 'Dashboard Siswa PKL — CyberTavern'
                }
            />

            <div
                className={`landing-theme relative min-h-screen w-full overflow-x-clip bg-[#160e0b] text-[#F5EFE6] font-sans flex flex-col ${
                    isNight ? 'landing-night' : ''
                }`}
            >
                {/* Exit veil — eliminates white flash when logging out or returning to Gate */}
                <div
                    aria-hidden="true"
                    className={`pointer-events-none fixed inset-0 z-[70] bg-[#160e0b] transition-opacity duration-[200ms] ${
                        exiting ? 'opacity-100' : 'opacity-0'
                    }`}
                />

                {/* Cozy Traveler Inn Room Backdrop Layer */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
                >
                    <img
                        src="/landing/tavern/table-clean.webp"
                        alt=""
                        className={`block h-full w-full object-cover object-center transition-all duration-700 ${
                            isNight ? 'brightness-[0.68] contrast-[1.06]' : 'brightness-90'
                        }`}
                    />
                    <div
                        className="absolute inset-0"
                        style={{
                            background: isNight
                                ? 'radial-gradient(ellipse 80% 70% at 50% 42%, rgba(255, 198, 118, 0.10) 0%, rgba(18, 10, 8, 0.65) 70%, rgba(10, 5, 4, 0.90) 100%)'
                                : 'radial-gradient(ellipse 80% 70% at 50% 42%, rgba(255, 210, 134, 0.14) 0%, rgba(22, 13, 9, 0.45) 70%, rgba(12, 7, 5, 0.84) 100%)',
                        }}
                    />
                </div>

                {/* Top Navigation Bar */}
                <header className="sticky top-0 z-40 h-[72px] border-b border-[#462918]/85 bg-[#1B100B]/88 backdrop-blur-[2px] px-4 sm:px-8 md:px-12 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <a
                            href="/"
                            onClick={navigateToGate}
                            className="font-cinzel text-[15px] sm:text-[20px] font-bold uppercase tracking-[0.12em] text-[#FFF8F1] hover:text-[#F6E3B0] transition-colors shrink-0"
                        >
                            CyberTavern
                        </a>
                        <span className="hidden md:inline-block rounded-[2px] border border-[#D4A15A]/45 bg-[#2A1911] px-2 py-0.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#F0BE6E]">
                            {isRpg ? 'Traveler Quarters' : 'Siswa PKL'}
                        </span>
                    </div>

                    <div className="flex items-center gap-3 md:gap-6 shrink-0">
                        <nav
                            aria-label={isEn ? 'Traveler Navigation' : 'Navigasi Kamar Traveler'}
                            className="hidden lg:flex items-center gap-6 xl:gap-8"
                        >
                            {tabs.map((tab) => {
                                const active = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`relative font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] cursor-pointer whitespace-nowrap transition-colors ${
                                            active
                                                ? 'text-[#F6E3B0]'
                                                : 'text-[#FFF8F1]/80 hover:text-[#F6E3B0]'
                                        }`}
                                    >
                                        {tab.label}
                                        {active && (
                                            <img
                                                src="/landing/ui/nav-active-star.webp"
                                                alt=""
                                                aria-hidden="true"
                                                draggable={false}
                                                className="pointer-events-none select-none absolute -bottom-3.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2"
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </nav>

                        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                            <div
                                className="nav-thin-lang h-9 sm:h-10"
                                role="group"
                                aria-label={isEn ? 'Select Language' : 'Pilih Bahasa'}
                            >
                                <img
                                    src={
                                        isEn
                                            ? '/landing/ui/nav-lang-en.webp'
                                            : '/landing/ui/nav-lang-id.webp'
                                    }
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    className="h-full w-full object-contain pointer-events-none select-none"
                                />
                                <button
                                    type="button"
                                    aria-label="Bahasa Indonesia"
                                    aria-pressed={!isEn}
                                    onClick={() => setLang('id')}
                                    className="nav-thin-lang__btn nav-thin-lang__btn--id"
                                />
                                <button
                                    type="button"
                                    aria-label="English"
                                    aria-pressed={isEn}
                                    onClick={() => setLang('en')}
                                    className="nav-thin-lang__btn nav-thin-lang__btn--en"
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setTimeMode((prev) => (prev === 'sunset' ? 'night' : 'sunset'))
                                }
                                aria-label={
                                    isNight
                                        ? isEn
                                            ? 'Sunset Mode'
                                            : 'Mode Senja'
                                        : isEn
                                          ? 'Night Mode'
                                          : 'Mode Malam'
                                }
                                aria-pressed={isNight}
                                className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                            >
                                <img
                                    src={
                                        isNight
                                            ? '/landing/ui/nav-time-sun.webp'
                                            : '/landing/ui/nav-time-moon.webp'
                                    }
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    className="h-full w-full object-contain pointer-events-none select-none"
                                />
                            </button>

                            <button
                                type="button"
                                onClick={() => setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'))}
                                aria-label={mode === 'rpg' ? 'Mode Normal' : 'Mode RPG'}
                                aria-pressed={mode === 'rpg'}
                                className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                            >
                                <img
                                    src={
                                        mode === 'rpg'
                                            ? '/landing/ui/nav-mode-rpg.webp'
                                            : '/landing/ui/nav-mode-normal.webp'
                                    }
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    className="h-full w-full object-contain pointer-events-none select-none"
                                />
                            </button>

                            <a
                                href="/"
                                onClick={navigateToGate}
                                aria-label={isEn ? 'Main Gate' : 'Gerbang Utama'}
                                className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                            >
                                <img
                                    src="/landing/ui/nav-login.webp"
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    className="h-full w-full object-contain pointer-events-none select-none"
                                />
                            </a>

                            <button
                                type="button"
                                onClick={handleLogout}
                                aria-label={isEn ? 'Sign Out' : 'Keluar'}
                                className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                            >
                                <img
                                    src="/landing/ui/nav-logout.webp"
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    className="h-full w-full object-contain pointer-events-none select-none"
                                />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Mobile Tab Bar */}
                <div className="lg:hidden relative z-30 border-b border-[#462918]/70 bg-[#1B100B]/85 px-4 py-2 flex flex-wrap gap-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className={`rounded-[3px] border px-3 py-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.12em] cursor-pointer ${
                                activeTab === tab.key
                                    ? 'border-[#D4A15A] bg-[#5E2813] text-[#FFF3DC]'
                                    : 'border-[#5C3A21] bg-[#24160F] text-[#D9C7B0]'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Main Content Desk */}
                <main className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-8 py-6 sm:py-8 space-y-5 flex-1">
                    {flash.success && (
                        <div
                            role="status"
                            className="rounded-[4px] border border-[#2F6B48] bg-[#14251C]/95 px-4 py-3 text-xs text-[#BCE8CC]"
                        >
                            {flash.success}
                        </div>
                    )}

                    {flash.error && (
                        <div
                            role="alert"
                            className="rounded-[4px] border border-[#7A3535] bg-[#281314]/95 px-4 py-3 text-xs text-[#F4C2C0]"
                        >
                            {flash.error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Left Column: Class Card Display */}
                        <div className="lg:col-span-4 flex flex-col items-center">
                            <div className="w-full max-w-[290px] rounded-[6px] border-2 border-[#C89448]/75 bg-[#1B110B]/92 p-3 shadow-[0_22px_44px_rgba(6,3,1,0.82)]">
                                <div className="aspect-[3/4] w-full overflow-hidden rounded-[3px] border border-[#5B3A21]">
                                    <img
                                        src={`/landing/cards/${classLine?.slug ?? 'unknown'}.webp`}
                                        alt={classLine?.rankCName ?? 'Traveler Class'}
                                        className="h-full w-full object-cover"
                                        draggable={false}
                                    />
                                </div>
                                <div className="mt-3 text-center">
                                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#D9A85A]">
                                        {isRpg ? profile.divisionRpgTitle : divisionTitle}
                                    </p>
                                    <h1 className="mt-0.5 font-cinzel text-lg font-bold uppercase tracking-[0.08em] text-[#FFF8F1]">
                                        {classLine?.rankCName ?? '-'}
                                    </h1>
                                    <p className="mt-0.5 font-sans text-xs text-[#D9C7B0]/90">
                                        {profile.name}
                                    </p>
                                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-[2px] border border-[#D4A15A]/50 bg-[#2C1B12] px-2.5 py-0.5 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0]">
                                        <Award className="h-3 w-3" />
                                        <span>Rank C · Starter</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Parchment Panel matching Active Tab */}
                        <div className="lg:col-span-8">
                            <FantasyScrollPanel className="w-full">
                                {activeTab === 'profile' && (
                                    <div className="space-y-4">
                                        <div>
                                            <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                {isRpg
                                                    ? 'Kamar Pengelana · Identitas Guild'
                                                    : 'Profil & Penempatan PKL'}
                                            </p>
                                            <h2 className="mt-0.5 font-cinzel text-xl font-bold uppercase tracking-[0.06em] text-[#241108]">
                                                {profile.name}
                                            </h2>
                                            <p className="font-sans text-xs text-[#54321D]">
                                                {profile.email}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div className="rounded-[4px] border border-[#6E4728]/45 bg-[#FFFDF8]/75 p-3">
                                                <div className="flex items-center gap-2 text-[#7A3415]">
                                                    <Compass className="h-4 w-4" />
                                                    <span className="font-cinzel text-[10px] font-bold uppercase tracking-[0.14em]">
                                                        {isEn ? 'Division' : 'Divisi Aktif'}
                                                    </span>
                                                </div>
                                                <p className="mt-1 font-sans text-sm font-bold text-[#1C0E07]">
                                                    {divisionTitle}
                                                </p>
                                                <p className="font-sans text-xs text-[#54321D]">
                                                    {profile.divisionRpgTitle}
                                                </p>
                                            </div>

                                            <div className="rounded-[4px] border border-[#6E4728]/45 bg-[#FFFDF8]/75 p-3">
                                                <div className="flex items-center gap-2 text-[#7A3415]">
                                                    <Shield className="h-4 w-4" />
                                                    <span className="font-cinzel text-[10px] font-bold uppercase tracking-[0.14em]">
                                                        {isRpg ? 'Asal Guild & Periode' : 'Sekolah & Gelombang'}
                                                    </span>
                                                </div>
                                                <p className="mt-1 font-sans text-sm font-bold text-[#1C0E07]">
                                                    {profile.guildName ??
                                                        (isEn ? 'Not assigned' : 'Belum terhubung')}
                                                </p>
                                                <p className="font-sans text-xs text-[#54321D]">
                                                    {profile.periodName
                                                        ? `${profile.periodName} (${profile.periodStart ?? '-'} s/d ${profile.periodEnd ?? '-'})`
                                                        : isEn
                                                          ? 'No active period'
                                                          : 'Periode belum ditautkan'}
                                                </p>
                                            </div>
                                        </div>

                                        {classLine && (
                                            <div className="rounded-[4px] border border-[#6E4728]/45 bg-[#FFFDF8]/75 p-3.5">
                                                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A3415]">
                                                    {isEn ? 'Specialization Focus' : 'Fokus Spesialisasi'}
                                                </p>
                                                <p className="mt-1 font-sans text-sm font-bold text-[#1C0E07]">
                                                    {classLine.rankCName} — {classLine.domainFocus}
                                                </p>
                                                <p className="mt-1 font-sans text-xs leading-relaxed text-[#3F2414]">
                                                    {isRpg
                                                        ? classLine.descriptionRpg
                                                        : classLine.descriptionNormal}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {activeTab === 'class' && classLine && (
                                    <div className="space-y-4">
                                        <div>
                                            <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                {isRpg ? 'Pohon Evolusi Class' : 'Jenjang Kompetensi'}
                                            </p>
                                            <h2 className="mt-0.5 font-cinzel text-xl font-bold uppercase tracking-[0.06em] text-[#241108]">
                                                {classLine.rankCName} Lineage
                                            </h2>
                                        </div>

                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                            {[
                                                { tier: 'Rank C', name: classLine.rankCName, current: true },
                                                { tier: 'Rank B', name: classLine.rankBName, current: false },
                                                { tier: 'Rank A', name: classLine.rankAName, current: false },
                                                { tier: 'Rank S', name: classLine.rankSName, current: false },
                                            ].map((step) => (
                                                <div
                                                    key={step.tier}
                                                    className={`rounded-[4px] border p-3 text-center ${
                                                        step.current
                                                            ? 'border-[#8B2C16] bg-[#8B2C16]/15 ring-1 ring-[#C6862C]'
                                                            : 'border-[#6E4728]/40 bg-[#FFFDF8]/60 opacity-75'
                                                    }`}
                                                >
                                                    <span className="font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#7A3415]">
                                                        {step.tier}
                                                    </span>
                                                    <p className="mt-1 font-cinzel text-sm font-bold text-[#241108]">
                                                        {step.name}
                                                    </p>
                                                    <span className="mt-1 inline-block font-sans text-[10px] font-semibold text-[#54321D]">
                                                        {step.current
                                                            ? isEn
                                                                ? 'Active'
                                                                : 'Aktif'
                                                            : isEn
                                                              ? 'Locked'
                                                              : 'Terkunci'}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        <p className="font-sans text-xs leading-relaxed text-[#3F2414]">
                                            {isEn
                                                ? 'Complete Quest Projects and weekly evaluations from your Quest Master and Trainers to advance from Rank C toward Rank S.'
                                                : 'Selesaikan proyek Quest dan evaluasi berkala dari Quest Master & Trainer untuk naik peringkat dari Rank C hingga Rank S.'}
                                        </p>
                                    </div>
                                )}

                                {activeTab === 'quests' && (
                                    <div className="space-y-3.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <div>
                                                <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#7A3415]">
                                                    {isRpg
                                                        ? 'Katalog Tema Quest Tavern'
                                                        : 'Daftar Tema Proyek PKL'}
                                                </p>
                                                <h2 className="mt-0.5 font-cinzel text-xl font-bold uppercase tracking-[0.06em] text-[#241108]">
                                                    {isEn ? 'Available Quests' : 'Quest Tersedia'}
                                                </h2>
                                            </div>
                                            <ScrollText className="h-5 w-5 text-[#7A3415]" />
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {projectThemes.map((theme) => (
                                                <div
                                                    key={theme.id}
                                                    className="rounded-[4px] border border-[#6E4728]/45 bg-[#FFFDF8]/78 p-3"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span
                                                            className={`rounded-[2px] border px-2 py-0.5 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.12em] ${difficultyStyle(
                                                                theme.difficulty,
                                                            )}`}
                                                        >
                                                            {theme.difficulty} · +{theme.weight} XP
                                                        </span>
                                                        <span className="font-sans text-[11px] font-semibold text-[#6E4728]">
                                                            {theme.category}
                                                        </span>
                                                    </div>
                                                    <h3 className="mt-1.5 font-cinzel text-[13px] font-bold text-[#241108]">
                                                        {theme.title}
                                                    </h3>
                                                    {theme.description && (
                                                        <p className="mt-1 font-sans text-xs leading-snug text-[#4A2E1B]">
                                                            {theme.description}
                                                        </p>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </FantasyScrollPanel>
                        </div>
                    </div>
                </main>
            </div>
        </>
    );
}
