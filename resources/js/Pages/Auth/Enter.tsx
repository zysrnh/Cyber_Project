import { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { SceneLayout } from '@/Layouts/SceneLayout';
import type { LandingLang, LandingMode } from '@/Pages/Landing/landingContent';

type FocusedZone = 'login' | 'register' | 'npc-dkv' | 'npc-dm' | 'npc-prog' | null;

interface NpcSpotlightMeta {
    id: 'npc-dkv' | 'npc-dm' | 'npc-prog';
    spotX: string;
    spotY: string;
    beaconClass: string;
    portraits: Array<{ src: string; alt: string }>;
    eyebrow: { id: { rpg: string; normal: string }; en: { rpg: string; normal: string } };
    title: { id: { rpg: string; normal: string }; en: { rpg: string; normal: string } };
    badge: { id: string; en: string };
    desc: { id: { rpg: string; normal: string }; en: { rpg: string; normal: string } };
    classes: string[];
    dialogSide: 'left' | 'right';
}

const DIVISION_NPCS: NpcSpotlightMeta[] = [
    {
        id: 'npc-dkv',
        spotX: '17%',
        spotY: '68%',
        beaconClass: 'left-[16.5%] top-[51%]',
        portraits: [{ src: '/landing/login/npc/dkv-frieren.webp', alt: 'Senior DKV Illusionist' }],
        eyebrow: {
            id: { rpg: 'Senior Divisi DKV · Illusionist', normal: 'Divisi Desain Komunikasi Visual' },
            en: { rpg: 'DKV Division Senior · Illusionist', normal: 'Visual Communication Design' },
        },
        title: {
            id: { rpg: 'Mage & Enchanter Visual', normal: 'Desain & Pengalaman Visual' },
            en: { rpg: 'Visual Mage & Enchanter', normal: 'Design & Visual Experience' },
        },
        badge: { id: '4 Jalur Class', en: '4 Class Lines' },
        desc: {
            id: {
                rpg: 'Mengubah ide abstrak menjadi karya visual yang memikat—mulai dari Visual Illusion, Color Enchantment, hingga UI/UX yang bikin audiens terpesona.',
                normal: 'Fokus pada branding, desain antarmuka (UI/UX), tipografi, ilustrasi, serta produksi konten kreatif dan animasi.',
            },
            en: {
                rpg: 'Turns abstract ideas into captivating visual illusions—mastering Color Enchantment, interface design, and motion craft.',
                normal: 'Focuses on branding, UI/UX design, typography, illustration, and creative motion media.',
            },
        },
        classes: ['Apprentice', 'Scholar', 'Acolyte', 'Conjurer'],
        dialogSide: 'right',
    },
    {
        id: 'npc-dm',
        spotX: '58%',
        spotY: '64%',
        beaconClass: 'left-[58.5%] top-[43%]',
        portraits: [{ src: '/landing/login/npc/dm-gen.webp', alt: 'Senior Digital Marketer Strategist' }],
        eyebrow: {
            id: { rpg: 'Senior Digital Marketer · Strategist', normal: 'Divisi Digital Marketing' },
            en: { rpg: 'Digital Marketing Senior · Strategist', normal: 'Digital Marketing Division' },
        },
        title: {
            id: { rpg: 'Bard & Ahli Taktik Pasar', normal: 'Strategi & Pertumbuhan Digital' },
            en: { rpg: 'Bard & Market Tactician', normal: 'Digital Growth & Strategy' },
        },
        badge: { id: '4 Jalur Class', en: '4 Class Lines' },
        desc: {
            id: {
                rpg: 'Menarik perhatian massa lewat Persuasion Chant, membaca algoritma dengan Eagle Eye, dan mengarahkan audiens menuju konversi.',
                normal: 'Fokus pada copywriting, analitik tren, kampanye media sosial, iklan berbayar, SEO, dan strategi konversi penjualan.',
            },
            en: {
                rpg: 'Captures audience attention with Persuasion Chant, reads algorithms via Eagle Eye, and guides traffic into conversion funnels.',
                normal: 'Focuses on copywriting, market analytics, social campaigns, performance ads, SEO, and sales conversion.',
            },
        },
        classes: ['Scout', 'Archer', 'Rogue', 'Brawler'],
        dialogSide: 'left',
    },
    {
        id: 'npc-prog',
        spotX: '47%',
        spotY: '20%',
        beaconClass: 'left-[47%] top-[9%]',
        portraits: [
            { src: '/landing/login/npc/prog-kirito.webp', alt: 'Senior Programmer Artificer' },
            { src: '/landing/login/npc/prog-eugeo.webp', alt: 'Senior Programmer Architect' },
        ],
        eyebrow: {
            id: { rpg: 'Duo Senior Programmer · Artificer & Architect', normal: 'Divisi Pemrograman & Rekayasa' },
            en: { rpg: 'Programmer Senior Duo · Artificer & Architect', normal: 'Software Engineering Division' },
        },
        title: {
            id: { rpg: 'Pembangun Benteng & Sistem', normal: 'Rekayasa Aplikasi & Infrastruktur' },
            en: { rpg: 'System Builders & Architects', normal: 'App & Infrastructure Engineering' },
        },
        badge: { id: '6 Jalur Class', en: '6 Class Lines' },
        desc: {
            id: {
                rpg: 'Merakit aplikasi dari baris kode lewat System Summoning, membasmi monster bug, dan menjaga keamanan benteng server dari balik layar.',
                normal: 'Fokus pada pengembangan web fullstack, frontend, backend, mobile real-time, DevOps, hingga audit keamanan sistem.',
            },
            en: {
                rpg: 'Forges applications from raw code via System Summoning, hunts down bugs, and fortifies server infrastructure.',
                normal: 'Focuses on fullstack web, frontend, backend, mobile real-time systems, DevOps, and security auditing.',
            },
        },
        classes: ['Warrior', 'Swordsman', 'Squire', 'Guard', 'Thief', 'Lancer'],
        dialogSide: 'right',
    },
];

export default function Enter() {
    const [mode, setMode] = useState<LandingMode>('rpg');
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [focusedZone, setFocusedZone] = useState<FocusedZone>(null);
    const [hoveredZone, setHoveredZone] = useState<FocusedZone>(null);
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        if (!focusedZone) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setFocusedZone(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [focusedZone]);

    const toggleMode = () => {
        setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'));
    };

    const proceedTo = (url: string) => {
        setExiting(true);
        window.setTimeout(() => {
            router.visit(url);
        }, 180);
    };

    const isRpg = mode === 'rpg';
    const isEn = lang === 'en';
    const activeHighlight = focusedZone ?? hoveredZone;
    const activeNpc = DIVISION_NPCS.find((n) => n.id === focusedZone) ?? null;

    const getSpotlightCoords = (zone: FocusedZone): { x: string; y: string; rx: string; ry: string } | null => {
        if (zone === 'login') return { x: '19%', y: '78%', rx: '34%', ry: '44%' };
        if (zone === 'register') return { x: '82%', y: '68%', rx: '36%', ry: '48%' };
        const npc = DIVISION_NPCS.find((n) => n.id === zone);
        if (npc) {
            return {
                x: npc.spotX,
                y: npc.spotY,
                rx: npc.id === 'npc-prog' ? '30%' : '26%',
                ry: npc.id === 'npc-prog' ? '34%' : '42%',
            };
        }
        return null;
    };

    const spot = getSpotlightCoords(activeHighlight);
    const spotlightStyle = spot
        ? {
              background: focusedZone
                  ? `radial-gradient(ellipse ${spot.rx} ${spot.ry} at ${spot.x} ${spot.y}, rgba(255, 206, 128, 0.14) 0%, rgba(14, 8, 5, 0.58) 46%, rgba(8, 4, 3, 0.88) 84%)`
                  : `radial-gradient(ellipse ${spot.rx} ${spot.ry} at ${spot.x} ${spot.y}, rgba(255, 214, 138, 0.13) 0%, rgba(16, 9, 5, 0.24) 48%, rgba(8, 4, 3, 0.56) 86%)`,
          }
        : undefined;

    const isLoginHovered = !focusedZone && hoveredZone === 'login';
    const isRegisterHovered = !focusedZone && hoveredZone === 'register';

    return (
        <>
            <Head
                title={
                    isEn
                        ? isRpg
                            ? 'CyberTavern Hall'
                            : 'Choose Access — CyberTavern'
                        : isRpg
                          ? 'Aula CyberTavern'
                          : 'Pilih Akses CyberTavern'
                }
            />

            <SceneLayout
                mode={mode}
                lang={lang}
                onChangeLang={setLang}
                onToggleMode={toggleMode}
                exiting={exiting}
                fullStage
            >
                <h1 className="sr-only">
                    {isEn
                        ? isRpg
                            ? 'Choose Login Table, Register Bar Counter, or Meet Division Seniors'
                            : 'Choose Login or Register'
                        : isRpg
                          ? 'Pilih Meja Masuk, Meja Bar Daftar, atau Temui Senior Divisi'
                          : 'Pilih Masuk atau Daftar'}
                </h1>

                {/* Dynamic Spotlight Overlay: soft preview on hover, dramatic focus on click */}
                <div
                    onClick={() => {
                        if (focusedZone) setFocusedZone(null);
                    }}
                    aria-hidden={!focusedZone}
                    className={`fixed inset-0 z-20 transition-all duration-400 ${
                        focusedZone
                            ? 'opacity-100 pointer-events-auto cursor-pointer'
                            : hoveredZone
                              ? 'opacity-100 pointer-events-none'
                              : 'opacity-0 pointer-events-none'
                    }`}
                    style={spotlightStyle}
                />

                {/* =================================================================
                    INTERACTIVE DIVISION SENIOR NPC BEACONS (Frieren, Gen, Kirito & Eugeo)
                   ================================================================= */}
                {DIVISION_NPCS.map((npc) => {
                    const isNpcFocused = focusedZone === npc.id;
                    const isNpcHovered = !focusedZone && hoveredZone === npc.id;
                    const isOtherFocused = focusedZone !== null && !isNpcFocused;

                    return (
                        <button
                            key={npc.id}
                            type="button"
                            onMouseEnter={() => {
                                if (!focusedZone) setHoveredZone(npc.id);
                            }}
                            onMouseLeave={() =>
                                setHoveredZone((prev) => (prev === npc.id ? null : prev))
                            }
                            onClick={() => setFocusedZone(npc.id)}
                            aria-label={npc.eyebrow[lang][mode]}
                            className={`fixed ${npc.beaconClass} -translate-x-1/2 -translate-y-1/2 group cursor-pointer transition-all duration-300 focus:outline-none ${
                                isNpcFocused
                                    ? 'z-30 scale-110'
                                    : isOtherFocused
                                      ? 'z-10 opacity-20 pointer-events-none scale-90'
                                      : 'z-30'
                            }`}
                        >
                            <span className="relative flex flex-col items-center">
                                {/* Soft golden beacon diamond */}
                                <span
                                    className={`relative flex h-6 w-6 items-center justify-center transition-transform duration-300 ${
                                        isNpcHovered || isNpcFocused ? 'scale-125' : 'scale-100'
                                    }`}
                                >
                                    <span className="absolute inset-0 rounded-full bg-[#F6D486]/30 blur-[6px] animate-pulse" />
                                    <span className="relative h-2.5 w-2.5 rotate-45 border border-[#FFF5D6] bg-[#E8B75D] shadow-[0_0_12px_rgba(255,220,130,0.95)]" />
                                </span>

                                {/* Hover label */}
                                <span
                                    className={`pointer-events-none mt-1.5 whitespace-nowrap rounded-[3px] border border-[#D4A15A]/45 bg-[#160D09]/85 px-2.5 py-0.5 font-cinzel text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#F6E3B0] shadow-[0_4px_14px_rgba(0,0,0,0.85)] transition-all duration-200 ${
                                        isNpcHovered || isNpcFocused
                                            ? 'opacity-100 translate-y-0'
                                            : 'opacity-0 -translate-y-1 group-focus-visible:opacity-100'
                                    }`}
                                >
                                    {npc.id === 'npc-dkv'
                                        ? isRpg
                                            ? 'DKV · Illusionist'
                                            : 'Divisi DKV'
                                        : npc.id === 'npc-dm'
                                          ? isRpg
                                              ? 'Digital · Strategist'
                                              : 'Digital Marketing'
                                          : isRpg
                                            ? 'Programmer · Artificer'
                                            : 'Divisi Programmer'}
                                </span>
                            </span>
                        </button>
                    );
                })}

                {/* =================================================================
                    LEFT DIEGETIC BUTTON — TAVERN SEATING AREA (LOGIN / MASUK)
                   ================================================================= */}
                <div
                    onMouseEnter={() => {
                        if (!focusedZone) setHoveredZone('login');
                    }}
                    onMouseLeave={() => setHoveredZone((prev) => (prev === 'login' ? null : prev))}
                    className={`fixed left-[19%] sm:left-[18.5%] top-[85%] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                        focusedZone === 'login'
                            ? 'z-30 scale-105'
                            : focusedZone !== null
                              ? 'z-10 opacity-25 pointer-events-none scale-95'
                              : isLoginHovered
                                ? 'z-30 -translate-y-[56%] scale-[1.06]'
                                : isRegisterHovered
                                  ? 'z-30 opacity-55 scale-[0.97]'
                                  : 'z-30'
                    }`}
                >
                    <div className="relative flex items-center justify-center">
                        {/* Unclipped soft golden aura centered behind the button */}
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                                isLoginHovered || focusedZone === 'login'
                                    ? 'w-[380px] h-[220px] opacity-100'
                                    : 'w-[280px] h-[160px] opacity-65'
                            }`}
                            style={{
                                background:
                                    isLoginHovered || focusedZone === 'login'
                                        ? 'radial-gradient(closest-side, rgba(255, 224, 150, 0.48) 0%, rgba(212, 152, 68, 0.18) 52%, transparent 100%)'
                                        : 'radial-gradient(closest-side, rgba(246, 212, 134, 0.26) 0%, transparent 100%)',
                                mixBlendMode: 'screen',
                            }}
                        />

                        <WoodButton
                            variant="primary"
                            pulse={!focusedZone}
                            onFocus={() => {
                                if (!focusedZone) setHoveredZone('login');
                            }}
                            onBlur={() => setHoveredZone((prev) => (prev === 'login' ? null : prev))}
                            onClick={() => setFocusedZone('login')}
                        >
                            {isEn ? (isRpg ? 'Enter' : 'Login') : isRpg ? 'Masuk' : 'Login'}
                        </WoodButton>

                        {/* Hover preview micro-caption positioned outside button box */}
                        <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 pb-2.5 flex flex-col items-center transition-all duration-250 ${
                                isLoginHovered
                                    ? 'opacity-100 translate-y-0'
                                    : 'opacity-0 translate-y-1'
                            }`}
                        >
                            <span className="whitespace-nowrap font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#F6E3B0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                {isEn
                                    ? isRpg
                                        ? 'Returning Adventurer Table'
                                        : 'Sign In to Account'
                                    : isRpg
                                      ? 'Meja Penghuni Lama'
                                      : 'Masuk ke Akun'}
                            </span>
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0] shadow-[0_0_8px_rgba(255,224,140,0.9)] mt-1" />
                        </div>
                    </div>
                </div>

                {/* =================================================================
                    RIGHT DIEGETIC BUTTON — TAVERN BAR COUNTER (REGISTER / DAFTAR)
                   ================================================================= */}
                <div
                    onMouseEnter={() => {
                        if (!focusedZone) setHoveredZone('register');
                    }}
                    onMouseLeave={() =>
                        setHoveredZone((prev) => (prev === 'register' ? null : prev))
                    }
                    className={`fixed left-[81%] sm:left-[81.5%] top-[85%] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                        focusedZone === 'register'
                            ? 'z-30 scale-105'
                            : focusedZone !== null
                              ? 'z-10 opacity-25 pointer-events-none scale-95'
                              : isRegisterHovered
                                ? 'z-30 -translate-y-[56%] scale-[1.06]'
                                : isLoginHovered
                                  ? 'z-30 opacity-55 scale-[0.97]'
                                  : 'z-30'
                    }`}
                >
                    <div className="relative flex items-center justify-center">
                        {/* Unclipped soft golden aura centered behind the button */}
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                                isRegisterHovered || focusedZone === 'register'
                                    ? 'w-[380px] h-[220px] opacity-100'
                                    : 'w-[280px] h-[160px] opacity-65'
                            }`}
                            style={{
                                background:
                                    isRegisterHovered || focusedZone === 'register'
                                        ? 'radial-gradient(closest-side, rgba(255, 224, 150, 0.48) 0%, rgba(212, 152, 68, 0.18) 52%, transparent 100%)'
                                        : 'radial-gradient(closest-side, rgba(246, 212, 134, 0.26) 0%, transparent 100%)',
                                mixBlendMode: 'screen',
                            }}
                        />

                        <WoodButton
                            variant="primary"
                            pulse={!focusedZone}
                            onFocus={() => {
                                if (!focusedZone) setHoveredZone('register');
                            }}
                            onBlur={() =>
                                setHoveredZone((prev) => (prev === 'register' ? null : prev))
                            }
                            onClick={() => setFocusedZone('register')}
                        >
                            {isEn ? 'Register' : isRpg ? 'Daftar' : 'Register'}
                        </WoodButton>

                        {/* Hover preview micro-caption positioned outside button box */}
                        <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 pb-2.5 flex flex-col items-center transition-all duration-250 ${
                                isRegisterHovered
                                    ? 'opacity-100 translate-y-0'
                                    : 'opacity-0 translate-y-1'
                            }`}
                        >
                            <span className="whitespace-nowrap font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#F6E3B0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                {isEn
                                    ? isRpg
                                        ? 'Tavern Keeper · Invite Seal'
                                        : 'Create New Account'
                                    : isRpg
                                      ? 'Meja Bar · Segel Undangan'
                                      : 'Daftar Akun Baru'}
                            </span>
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0] shadow-[0_0_8px_rgba(255,224,140,0.9)] mt-1" />
                        </div>
                    </div>
                </div>

                {/* =================================================================
                    SPOTLIGHT EXPLANATION CALLOUT — LOGIN / REGISTER
                   ================================================================= */}
                {(focusedZone === 'login' || focusedZone === 'register') && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        className={`fixed z-40 top-1/2 -translate-y-1/2 max-w-[390px] px-5 sm:px-0 desk-paper-enter ${
                            focusedZone === 'login'
                                ? 'left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-[10%] text-center md:text-left'
                                : 'left-1/2 -translate-x-1/2 md:translate-x-0 md:left-[10%] text-center md:text-left'
                        }`}
                    >
                        <p className="font-cinzel text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A85A] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                            {focusedZone === 'login'
                                ? isEn
                                    ? isRpg
                                        ? 'Tavern Member Table'
                                        : 'Registered User Access'
                                    : isRpg
                                      ? 'Meja Penghuni Tavern'
                                      : 'Akses Pengguna Terdaftar'
                                : isEn
                                  ? isRpg
                                      ? 'Tavern Keeper · Bar Counter'
                                      : 'New Account Registration'
                                  : isRpg
                                    ? 'Meja Bar · Tavern Keeper'
                                    : 'Pendaftaran Pengguna Baru'}
                        </p>

                        <h2 className="mt-2 font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.1em] text-[#FFF8F1] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
                            {focusedZone === 'login'
                                ? isEn
                                    ? isRpg
                                        ? 'Return to Adventure'
                                        : 'Sign In to Account'
                                    : isRpg
                                      ? 'Kembali ke Petualangan'
                                      : 'Masuk ke Akun'
                                : isEn
                                  ? isRpg
                                      ? 'Claim Your First Card'
                                      : 'Register with Token'
                                  : isRpg
                                    ? 'Lantik Kartu Pertamamu'
                                    : 'Daftar dengan Token'}
                        </h2>

                        <div className="my-3.5 flex items-center justify-center md:justify-start gap-3">
                            <span className="h-[1px] w-16 bg-[#D4A15A]/70" />
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0]" />
                            <span className="h-[1px] w-10 bg-[#D4A15A]/35" />
                        </div>

                        <p className="font-sans text-sm leading-relaxed text-[#F5EFE6]/92 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                            {focusedZone === 'login'
                                ? isEn
                                    ? isRpg
                                        ? 'Take your seat again. Use your verified email and password to continue your Quests, monitor your Guild, or manage CyberTavern.'
                                        : 'Sign in with your registered email and password to open your role-based dashboard.'
                                    : isRpg
                                      ? 'Duduk kembali di mejamu. Gunakan email dan kata sandi yang telah disahkan untuk melanjutkan Quest, memantau Guild, atau mengelola CyberTavern.'
                                      : 'Masuk menggunakan email dan kata sandi akun yang sudah terdaftar untuk membuka dashboard sesuai peranmu.'
                                : isEn
                                  ? isRpg
                                      ? 'Step up to the Tavern Keeper with your Invite Seal Code (CTV-XXXX-XXXX) from your Guild Leader or Game Master to register as a new member.'
                                      : 'Prepare the Invite Token Code from your supervisor to create a new account automatically linked to your school and internship period.'
                                  : isRpg
                                    ? 'Hampiri Tavern Keeper di meja bar dengan membawa Kode Segel Undangan (CTV-XXXX-XXXX) dari Guild Leader atau Game Master untuk melantik akunmu.'
                                    : 'Siapkan Kode Token Undangan dari pembina untuk membuat akun baru yang langsung terhubung ke sekolah dan periode PKL-mu.'}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
                            <WoodButton
                                variant="secondary"
                                onClick={() =>
                                    proceedTo(focusedZone === 'login' ? '/login' : '/register')
                                }
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <span>
                                        {focusedZone === 'login'
                                            ? isEn
                                                ? isRpg
                                                    ? 'Continue to Enter'
                                                    : 'Go to Login'
                                                : isRpg
                                                  ? 'Lanjut Masuk'
                                                  : 'Ke Halaman Login'
                                            : isEn
                                              ? isRpg
                                                  ? 'Continue to Register'
                                                  : 'Go to Register'
                                              : isRpg
                                                ? 'Lanjut Daftar'
                                                : 'Ke Halaman Daftar'}
                                    </span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </span>
                            </WoodButton>

                            <button
                                type="button"
                                onClick={() => setFocusedZone(null)}
                                className="inline-flex items-center gap-1 px-3 py-2 font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8DDD1]/80 hover:text-[#F6E3B0] transition-colors cursor-pointer"
                            >
                                <X className="h-3.5 w-3.5" />
                                <span>{isEn ? 'Back' : 'Kembali'}</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* =================================================================
                    SPOTLIGHT DIALOG — DIVISION SENIOR NPC (with transparent faceless portrait)
                   ================================================================= */}
                {activeNpc && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        className={`fixed z-40 top-1/2 -translate-y-1/2 w-[min(92vw,540px)] px-4 sm:px-0 desk-paper-enter ${
                            activeNpc.dialogSide === 'right'
                                ? 'left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-[7%]'
                                : 'left-1/2 -translate-x-1/2 md:translate-x-0 md:left-[7%]'
                        }`}
                    >
                        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
                            {/* Transparent Faceless Senior NPC Portrait(s) */}
                            <div className="relative flex items-end justify-center shrink-0">
                                <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -inset-6"
                                    style={{
                                        background:
                                            'radial-gradient(closest-side, rgba(255, 214, 134, 0.32) 0%, transparent 100%)',
                                    }}
                                />
                                <div className="relative flex items-end -space-x-6">
                                    {activeNpc.portraits.map((portrait, idx) => (
                                        <img
                                            key={portrait.src}
                                            src={portrait.src}
                                            alt={portrait.alt}
                                            draggable={false}
                                            className={`relative object-contain select-none drop-shadow-[0_14px_26px_rgba(0,0,0,0.85)] ${
                                                activeNpc.portraits.length > 1
                                                    ? idx === 0
                                                        ? 'h-44 sm:h-52 z-10'
                                                        : 'h-40 sm:h-48 opacity-95'
                                                    : 'h-48 sm:h-56'
                                            }`}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Division Lore & Actions */}
                            <div className="flex-1 text-center sm:text-left">
                                <div className="inline-flex items-center gap-1.5 font-cinzel text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#D9A85A] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                                    <Sparkles className="h-3 w-3" />
                                    <span>{activeNpc.eyebrow[lang][mode]}</span>
                                </div>

                                <h2 className="mt-1.5 font-cinzel text-xl sm:text-2xl font-bold uppercase tracking-[0.08em] text-[#FFF8F1] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
                                    {activeNpc.title[lang][mode]}
                                </h2>

                                <div className="my-3 flex items-center justify-center sm:justify-start gap-2.5">
                                    <span className="h-[1px] w-12 bg-[#D4A15A]/70" />
                                    <span className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0]" />
                                    <span className="font-cinzel text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F6E3B0]/85">
                                        {activeNpc.badge[lang]}
                                    </span>
                                </div>

                                <p className="font-sans text-[13.5px] leading-relaxed text-[#F5EFE6]/92 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                    {activeNpc.desc[lang][mode]}
                                </p>

                                <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-1.5">
                                    {activeNpc.classes.map((cls) => (
                                        <span
                                            key={cls}
                                            className="rounded-[3px] border border-[#D4A15A]/45 bg-[#1B100A]/80 px-2 py-0.5 font-cinzel text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F6E3B0]"
                                        >
                                            {cls}
                                        </span>
                                    ))}
                                </div>

                                <div className="mt-5 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                                    <WoodButton
                                        variant="secondary"
                                        onClick={() => proceedTo('/register')}
                                    >
                                        <span className="inline-flex items-center gap-1.5">
                                            <span>
                                                {isEn
                                                    ? isRpg
                                                        ? 'Join This Division'
                                                        : 'Register'
                                                    : isRpg
                                                      ? 'Daftar Jalur Ini'
                                                      : 'Daftar Akun'}
                                            </span>
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </span>
                                    </WoodButton>

                                    <button
                                        type="button"
                                        onClick={() => setFocusedZone(null)}
                                        className="inline-flex items-center gap-1 px-2.5 py-2 font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8DDD1]/80 hover:text-[#F6E3B0] transition-colors cursor-pointer"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                        <span>{isEn ? 'Back' : 'Kembali'}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </SceneLayout>
        </>
    );
}
