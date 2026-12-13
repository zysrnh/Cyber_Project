import { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react';
import { FantasyScrollPanel } from '@/Components/Admin/FantasyScrollPanel';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { SceneLayout } from '@/Layouts/SceneLayout';
import type { LandingLang, LandingMode } from '@/Pages/Landing/landingContent';

type FocusedZone = 'login' | 'register' | 'npc-dkv' | 'npc-dm' | 'npc-prog' | null;

interface DivisionClassItem {
    name: string;
    path: string;
    focus: { id: string; en: string };
}

interface NpcSpotlightMeta {
    id: 'npc-dkv' | 'npc-dm' | 'npc-prog';
    layerKeys: string[];
    sceneBgSrc?: string;
    spotX: string;
    spotY: string;
    hitboxClass: string;
    labelPositionClass: string;
    portraits: Array<{ src: string; alt: string }>;
    eyebrow: { id: { rpg: string; normal: string }; en: { rpg: string; normal: string } };
    title: { id: { rpg: string; normal: string }; en: { rpg: string; normal: string } };
    badge: { id: string; en: string };
    desc: { id: { rpg: string; normal: string }; en: { rpg: string; normal: string } };
    classes: string[];
    classDetails?: DivisionClassItem[];
    dialogSide: 'left' | 'right';
}

const DIVISION_NPCS: NpcSpotlightMeta[] = [
    {
        id: 'npc-dkv',
        layerKeys: ['frieren-table'],
        sceneBgSrc: '/landing/login/dkv-frieren-bg.webp',
        spotX: '16%',
        spotY: '68%',
        hitboxClass: 'left-[9.5%] top-[53%] w-[13%] h-[30%]',
        labelPositionClass: '-top-8 left-1/2 -translate-x-1/2',
        portraits: [{ src: '/landing/login/npc/dkv-frieren.webp', alt: 'Senior DKV Illusionist' }],
        eyebrow: {
            id: { rpg: 'Divisi DKV · Mage & Illusionist', normal: 'Divisi Desain Komunikasi Visual' },
            en: { rpg: 'DKV Division · Mage & Illusionist', normal: 'Visual Communication Design' },
        },
        title: {
            id: { rpg: 'Apa Itu Illusionist?', normal: 'Tentang Divisi DKV' },
            en: { rpg: 'What Is an Illusionist?', normal: 'About Visual Design (DKV)' },
        },
        badge: { id: '4 Jalur Class', en: '4 Class Lines' },
        desc: {
            id: {
                rpg: 'Illusionist & Enchanter mengubah ide abstrak menjadi karya visual yang memikat. Lewat Visual Illusion (estetika), Color Enchantment (warna & tipografi), dan Crowd Charm, mereka memoles benteng party agar mempesona.',
                normal: 'Divisi DKV berfokus pada identitas visual, desain antarmuka (UI/UX), tipografi, ilustrasi, serta produksi konten kreatif dan animasi yang menarik perhatian audiens.',
            },
            en: {
                rpg: 'Illusionists & Enchanters turn abstract ideas into captivating visuals—wielding Visual Illusion, Color Enchantment, and Crowd Charm to make the party stronghold unforgettable.',
                normal: 'Visual Communication Design focuses on brand identity, UI/UX design, typography, illustration, and creative motion media.',
            },
        },
        classes: ['Apprentice', 'Scholar', 'Acolyte', 'Conjurer'],
        classDetails: [
            {
                name: 'Apprentice',
                path: 'Apprentice → Magus → Arcanist → Oracle',
                focus: {
                    id: 'Visual Design, Ilustrasi & Color Enchantment',
                    en: 'Visual Design, Illustration & Color Enchantment',
                },
            },
            {
                name: 'Scholar',
                path: 'Scholar → Wizard → Sage → Luminary',
                focus: {
                    id: 'Brand Identity, Tipografi & Konsep Visual',
                    en: 'Brand Identity, Typography & Visual Concept',
                },
            },
            {
                name: 'Acolyte',
                path: 'Acolyte → Cleric → Hierophant → Seraph',
                focus: {
                    id: 'UI/UX Design, Wireframe & Design System',
                    en: 'UI/UX Design, Wireframing & Design Systems',
                },
            },
            {
                name: 'Conjurer',
                path: 'Conjurer → Summoner → Astral → Paragon',
                focus: {
                    id: 'Motion Graphic, 3D & Creative Media',
                    en: 'Motion Graphics, 3D & Creative Media',
                },
            },
        ],
        dialogSide: 'right',
    },
    {
        id: 'npc-dm',
        layerKeys: ['gen'],
        sceneBgSrc: '/landing/login/bard-bar-bg.webp',
        spotX: '58%',
        spotY: '68%',
        hitboxClass: 'left-[52%] top-[50%] w-[12%] h-[42%]',
        labelPositionClass: '-top-8 left-1/2 -translate-x-1/2',
        portraits: [{ src: '/landing/login/npc/dm-gen.webp', alt: 'Senior Digital Marketer Strategist' }],
        eyebrow: {
            id: { rpg: 'Divisi Digital Marketer · Bard & Strategist', normal: 'Divisi Digital Marketing' },
            en: { rpg: 'Digital Marketer Division · Bard & Strategist', normal: 'Digital Marketing Division' },
        },
        title: {
            id: { rpg: 'Apa Itu Bard?', normal: 'Tentang Digital Marketer' },
            en: { rpg: 'What Is a Bard?', normal: 'About Digital Marketing' },
        },
        badge: { id: '4 Jalur Class', en: '4 Class Lines' },
        desc: {
            id: {
                rpg: 'Bard adalah juru cerita sekaligus ahli taktik pasar di dalam party. Dengan Persuasion Chant (copywriting), Eagle Eye (analitik & algoritma), dan Lure Target (ads & SEO), Bard menarik massa menuju benteng produk.',
                normal: 'Digital Marketer berperan membangun daya tarik audiens lewat copywriting, analitik tren, media sosial, iklan berbayar, SEO, dan strategi konversi penjualan.',
            },
            en: {
                rpg: 'Bards are the storytellers and market tacticians of the party—combining Persuasion Chant (copywriting), Eagle Eye (analytics & SEO), and Lure Target (ads & funnels) to bring audiences into the fortress.',
                normal: 'Digital Marketers drive audience growth through copywriting, trend analytics, social media, paid ads, SEO, and sales conversion funnels.',
            },
        },
        classes: ['Scout', 'Archer', 'Rogue', 'Brawler'],
        classDetails: [
            {
                name: 'Scout',
                path: 'Scout → Ranger → Pathfinder → Warden',
                focus: {
                    id: 'Social Media, Storytelling & Content Growth',
                    en: 'Social Media, Storytelling & Content Growth',
                },
            },
            {
                name: 'Archer',
                path: 'Archer → Marksman → Deadeye → Hawkeye',
                focus: {
                    id: 'Performance Ads, Targeting & Conversion Funnel',
                    en: 'Performance Ads, Targeting & Conversion Funnel',
                },
            },
            {
                name: 'Rogue',
                path: 'Rogue → Stalker → Nightshade → Wraith',
                focus: {
                    id: 'Growth Hacking, SEO & Strategi Kampanye Viral',
                    en: 'Growth Hacking, SEO & Viral Campaign Strategy',
                },
            },
            {
                name: 'Brawler',
                path: 'Brawler → Pugilist → Champion → Titan',
                focus: {
                    id: 'E-Commerce, Copywriting Closing & Penjualan',
                    en: 'E-Commerce, Sales Copywriting & Conversion',
                },
            },
        ],
        dialogSide: 'right',
    },
    {
        id: 'npc-prog',
        layerKeys: ['kirito', 'eugeo'],
        sceneBgSrc: '/landing/login/prog-balcony-bg.webp',
        spotX: '47%',
        spotY: '20%',
        hitboxClass: 'left-[37%] top-[8%] w-[20%] h-[22%]',
        labelPositionClass: 'top-full mt-1 left-1/2 -translate-x-1/2',
        portraits: [
            { src: '/landing/login/npc/prog-kirito.webp', alt: 'Senior Programmer Artificer' },
            { src: '/landing/login/npc/prog-eugeo.webp', alt: 'Senior Programmer Architect' },
        ],
        eyebrow: {
            id: { rpg: 'Divisi Programmer · Artificer & Architect', normal: 'Divisi Pemrograman & Rekayasa' },
            en: { rpg: 'Programmer Division · Artificer & Architect', normal: 'Software Engineering Division' },
        },
        title: {
            id: { rpg: 'Apa Itu Artificer?', normal: 'Tentang Programmer' },
            en: { rpg: 'What Is an Artificer?', normal: 'About Programmer' },
        },
        badge: { id: '6 Jalur Class', en: '6 Class Lines' },
        desc: {
            id: {
                rpg: 'Artificer & Architect adalah perakit sistem dari balik layar. Lewat System Summoning (membangun aplikasi dari kode), Bug Extermination (debugging), dan Fortress Defense (keamanan & server), mereka membangun benteng utama party.',
                normal: 'Programmer bertanggung jawab membangun fondasi sistem dan aplikasi—mulai dari web fullstack, frontend, backend, mobile real-time, DevOps, hingga keamanan siber.',
            },
            en: {
                rpg: 'Artificers & Architects forge the foundation from behind the scenes—wielding System Summoning (code), Bug Extermination (debugging), and Fortress Defense (security & servers) to build the party stronghold.',
                normal: 'Programmers build core applications and infrastructure—spanning fullstack web, frontend, backend, real-time mobile, DevOps, and cybersecurity.',
            },
        },
        classes: ['Warrior', 'Swordsman', 'Squire', 'Guard', 'Thief', 'Lancer'],
        classDetails: [
            {
                name: 'Warrior',
                path: 'Warrior → Berserker → Warlord → Conqueror',
                focus: {
                    id: 'Fullstack Web Core & Produksi',
                    en: 'Fullstack Web Core & Production',
                },
            },
            {
                name: 'Swordsman',
                path: 'Swordsman → Myrmidon → Blademaster → Sovereign',
                focus: {
                    id: 'Frontend Engineering & Interaksi UI',
                    en: 'Frontend Engineering & UI Speed',
                },
            },
            {
                name: 'Squire',
                path: 'Squire → Knight → Paladin → Templar',
                focus: {
                    id: 'Backend, Database & Arsitektur Server',
                    en: 'Backend, Database & Server Architecture',
                },
            },
            {
                name: 'Guard',
                path: 'Guard → Sentinel → Bulwark → Juggernaut',
                focus: {
                    id: 'DevOps, CI/CD & Cloud Infrastructure',
                    en: 'DevOps, CI/CD & Cloud Infrastructure',
                },
            },
            {
                name: 'Thief',
                path: 'Thief → Assassin → Phantom → Reaper',
                focus: {
                    id: 'Cybersecurity, Audit & Bug Hunting',
                    en: 'Cybersecurity, Audit & Bug Hunting',
                },
            },
            {
                name: 'Lancer',
                path: 'Lancer → Dragoon → Valkyrie → Centurion',
                focus: {
                    id: 'Mobile App & Real-Time Systems',
                    en: 'Mobile App & Real-Time Systems',
                },
            },
        ],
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

    // Preload close-up NPC & Register scene images so switching scenes has zero flash or pop-in
    useEffect(() => {
        const preloadUrls = [
            '/landing/login/register-bar-bg.webp',
            '/landing/login/register-parchment.webp',
            '/landing/login/bard-bar-bg.webp',
            '/landing/login/prog-balcony-bg.webp',
            '/landing/login/dkv-frieren-bg.webp',
        ];
        preloadUrls.forEach((src) => {
            const img = new Image();
            img.src = src;
        });
    }, []);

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
    const activeNpcSceneBg = activeNpc?.sceneBgSrc;

    // Illuminate the actual separated PNG silhouette(s) when cursor hovers or focuses!
    const highlightedLayerKeys: string[] = (() => {
        if (!activeHighlight) return [];
        if (activeHighlight === 'register') return ['tavern-keeper'];
        if (activeHighlight === 'login') return ['barrels-backtable'];
        const npc = DIVISION_NPCS.find((n) => n.id === activeHighlight);
        return npc ? npc.layerKeys : [];
    })();

    const getSpotlightCoords = (zone: FocusedZone): { x: string; y: string; rx: string; ry: string } | null => {
        if (zone === 'login') return { x: '24%', y: '74%', rx: '34%', ry: '44%' };
        if (zone === 'register') return { x: '82%', y: '62%', rx: '36%', ry: '50%' };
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
                  ? `radial-gradient(ellipse ${spot.rx} ${spot.ry} at ${spot.x} ${spot.y}, rgba(255, 206, 128, 0.12) 0%, rgba(14, 8, 5, 0.58) 46%, rgba(8, 4, 3, 0.88) 84%)`
                  : `radial-gradient(ellipse ${spot.rx} ${spot.ry} at ${spot.x} ${spot.y}, rgba(255, 214, 138, 0.08) 0%, rgba(16, 9, 5, 0.22) 48%, rgba(8, 4, 3, 0.52) 86%)`,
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
                backgroundSrc={activeNpcSceneBg}
                highlightedLayerKeys={activeNpcSceneBg ? [] : highlightedLayerKeys}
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

                {/* Dynamic Spotlight Overlay: hidden when dedicated close-up NPC scene is active */}
                {!activeNpcSceneBg && (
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
                )}

                {/* =================================================================
                    INVISIBLE DIEGETIC HITBOXES — DIRECT CHARACTER GLOW ON HOVER (NO DOTS!)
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
                            onFocus={() => {
                                if (!focusedZone) setHoveredZone(npc.id);
                            }}
                            onBlur={() =>
                                setHoveredZone((prev) => (prev === npc.id ? null : prev))
                            }
                            onClick={() => setFocusedZone(npc.id)}
                            aria-label={npc.eyebrow[lang][mode]}
                            className={`fixed ${npc.hitboxClass} cursor-pointer focus:outline-none ${
                                isOtherFocused ? 'pointer-events-none z-10' : 'z-30'
                            }`}
                        >
                            {/* Clean RPG hover nameplate dead-centered above each NPC */}
                            <span
                                aria-hidden="true"
                                className={`pointer-events-none absolute ${npc.labelPositionClass} whitespace-nowrap rounded-[2px] border border-[#D4A15A]/60 bg-[#160D09]/88 px-3 py-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#F6E3B0] shadow-[0_6px_18px_rgba(0,0,0,0.88)] transition-all duration-200 ${
                                    isNpcHovered
                                        ? 'opacity-100 translate-y-0'
                                        : 'opacity-0 translate-y-1'
                                }`}
                            >
                                {npc.id === 'npc-dkv'
                                    ? isRpg
                                        ? 'DKV · Illusionist'
                                        : 'Divisi DKV'
                                    : npc.id === 'npc-dm'
                                      ? isRpg
                                          ? 'Digital · Bard'
                                          : 'Digital Marketing'
                                      : isRpg
                                        ? 'Programmer · Artificer'
                                        : 'Divisi Programmer'}
                            </span>
                        </button>
                    );
                })}

                {/* Direct Hitbox over Tavern Keeper & Bar Counter → glows Tavern Keeper & jumps straight to /register */}
                <button
                    type="button"
                    onMouseEnter={() => {
                        if (!focusedZone) setHoveredZone('register');
                    }}
                    onMouseLeave={() =>
                        setHoveredZone((prev) => (prev === 'register' ? null : prev))
                    }
                    onFocus={() => {
                        if (!focusedZone) setHoveredZone('register');
                    }}
                    onBlur={() =>
                        setHoveredZone((prev) => (prev === 'register' ? null : prev))
                    }
                    onClick={() => proceedTo('/register')}
                    aria-label={
                        isEn
                            ? 'Tavern Keeper — Register with Invite Seal'
                            : 'Tavern Keeper — Daftar dengan Segel Undangan'
                    }
                    className={`fixed left-[74.5%] top-[35%] w-[14%] h-[31%] cursor-pointer focus:outline-none ${
                        focusedZone ? 'pointer-events-none z-10' : 'z-30'
                    }`}
                >
                    <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[2px] border border-[#D4A15A]/60 bg-[#160D09]/88 px-3 py-1 font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#F6E3B0] shadow-[0_6px_18px_rgba(0,0,0,0.88)] transition-all duration-200 ${
                            isRegisterHovered
                                ? 'opacity-100 translate-y-0'
                                : 'opacity-0 translate-y-1'
                        }`}
                    >
                        {isEn
                            ? isRpg
                                ? 'Tavern Keeper · Register'
                                : 'Register Account'
                            : isRpg
                              ? 'Tavern Keeper · Daftar'
                              : 'Daftar Akun Baru'}
                    </span>
                </button>

                {/* =================================================================
                    LEFT DIEGETIC BUTTON — TAVERN SEATING AREA (LOGIN / MASUK)
                   ================================================================= */}
                <div
                    onMouseEnter={() => {
                        if (!focusedZone) setHoveredZone('login');
                    }}
                    onMouseLeave={() => setHoveredZone((prev) => (prev === 'login' ? null : prev))}
                    className={`fixed left-[19%] sm:left-[18.5%] top-[85%] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                        activeNpcSceneBg
                            ? 'opacity-0 pointer-events-none z-10'
                            : focusedZone === 'login'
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
                    RIGHT DIEGETIC BUTTON — TAVERN BAR COUNTER (DIRECT TO /register)
                   ================================================================= */}
                <div
                    onMouseEnter={() => {
                        if (!focusedZone) setHoveredZone('register');
                    }}
                    onMouseLeave={() =>
                        setHoveredZone((prev) => (prev === 'register' ? null : prev))
                    }
                    className={`fixed left-[81%] sm:left-[81.5%] top-[85%] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                        activeNpcSceneBg
                            ? 'opacity-0 pointer-events-none z-10'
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
                                isRegisterHovered
                                    ? 'w-[380px] h-[220px] opacity-100'
                                    : 'w-[280px] h-[160px] opacity-65'
                            }`}
                            style={{
                                background: isRegisterHovered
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
                            onClick={() => proceedTo('/register')}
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
                                        ? 'Approach Tavern Keeper'
                                        : 'Create New Account'
                                    : isRpg
                                      ? 'Hampiri Meja Bar Daftar'
                                      : 'Daftar Akun Baru'}
                            </span>
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0] shadow-[0_0_8px_rgba(255,224,140,0.9)] mt-1" />
                        </div>
                    </div>
                </div>

                {/* =================================================================
                    SPOTLIGHT EXPLANATION CALLOUT — LOGIN
                   ================================================================= */}
                {focusedZone === 'login' && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="fixed z-40 top-1/2 -translate-y-1/2 max-w-[390px] px-5 sm:px-0 desk-paper-enter left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-[10%] text-center md:text-left"
                    >
                        <p className="font-cinzel text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A85A] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                            {isEn
                                ? isRpg
                                    ? 'Tavern Member Table'
                                    : 'Registered User Access'
                                : isRpg
                                  ? 'Meja Penghuni Tavern'
                                  : 'Akses Pengguna Terdaftar'}
                        </p>

                        <h2 className="mt-2 font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.1em] text-[#FFF8F1] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
                            {isEn
                                ? isRpg
                                    ? 'Return to Adventure'
                                    : 'Sign In to Account'
                                : isRpg
                                  ? 'Kembali ke Petualangan'
                                  : 'Masuk ke Akun'}
                        </h2>

                        <div className="my-3.5 flex items-center justify-center md:justify-start gap-3">
                            <span className="h-[1px] w-16 bg-[#D4A15A]/70" />
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0]" />
                            <span className="h-[1px] w-10 bg-[#D4A15A]/35" />
                        </div>

                        <p className="font-sans text-sm leading-relaxed text-[#F5EFE6]/92 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                            {isEn
                                ? isRpg
                                    ? 'Take your seat again. Use your verified email and password to continue your Quests, monitor your Guild, or manage CyberTavern.'
                                    : 'Sign in with your registered email and password to open your role-based dashboard.'
                                : isRpg
                                  ? 'Duduk kembali di mejamu. Gunakan email dan kata sandi yang telah disahkan untuk melanjutkan Quest, memantau Guild, atau mengelola CyberTavern.'
                                  : 'Masuk menggunakan email dan kata sandi akun yang sudah terdaftar untuk membuka dashboard sesuai peranmu.'}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
                            <WoodButton
                                variant="secondary"
                                onClick={() => proceedTo('/login')}
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <span>
                                        {isEn
                                            ? isRpg
                                                ? 'Continue to Enter'
                                                : 'Go to Login'
                                            : isRpg
                                              ? 'Lanjut Masuk'
                                              : 'Ke Halaman Login'}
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
                    DEDICATED CLOSE-UP NPC SCENE + UNROLLING PARCHMENT SCROLL (e.g. Bard / Gen)
                   ================================================================= */}
                {activeNpc && activeNpc.sceneBgSrc && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="fixed inset-0 z-40 flex items-center justify-center lg:justify-end px-4 sm:px-8 lg:pr-[4%] pt-[80px] pb-4"
                    >
                        {/* Click backdrop on left side to return to Tavern Hall */}
                        <div
                            onClick={() => setFocusedZone(null)}
                            aria-hidden="true"
                            className="fixed inset-0 z-0 cursor-pointer"
                        />

                        <div className="relative z-10 w-full max-w-[540px]">
                            <FantasyScrollPanel delayMs={40} compact>
                                <div className="space-y-3.5">
                                    <div>
                                        <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#7A3415]">
                                            {activeNpc.eyebrow[lang][mode]}
                                        </p>
                                        <h2 className="mt-1 font-cinzel text-xl sm:text-[23px] font-bold uppercase tracking-[0.08em] text-[#241108]">
                                            {activeNpc.title[lang][mode]}
                                        </h2>
                                    </div>

                                    <p className="font-sans text-[12.5px] leading-relaxed font-medium text-[#2A160B]">
                                        {activeNpc.desc[lang][mode]}
                                    </p>

                                    <div className="pt-2.5 border-t border-[#6B3E21]/30">
                                        <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A3415] mb-2.5">
                                            {isEn
                                                ? `Class Lines Inside (${activeNpc.badge.en})`
                                                : `Jalur Class di Dalamnya (${activeNpc.badge.id})`}
                                        </p>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                                            {(activeNpc.classDetails ?? []).map((cls) => {
                                                const tiers = cls.path.split(' → ');
                                                const rankS = tiers[tiers.length - 1] ?? '';
                                                return (
                                                    <div
                                                        key={cls.name}
                                                        className="rounded-[3px] border border-[#6B3E21]/25 bg-[#7A441C]/[0.06] px-2.5 py-2"
                                                    >
                                                        <div className="flex items-baseline justify-between gap-1">
                                                            <span className="font-cinzel text-[12px] font-bold uppercase tracking-[0.08em] text-[#241108]">
                                                                {cls.name}
                                                            </span>
                                                            <span className="font-cinzel text-[9px] font-bold uppercase tracking-[0.08em] text-[#7A3415]">
                                                                → {rankS}
                                                            </span>
                                                        </div>
                                                        <p className="mt-0.5 font-sans text-[11px] leading-snug font-medium text-[#4A2A15]">
                                                            {cls.focus[lang]}
                                                        </p>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div className="pt-1.5 flex justify-center">
                                        <WoodButton
                                            variant="secondary"
                                            onClick={() => setFocusedZone(null)}
                                        >
                                            <span className="inline-flex items-center gap-1.5">
                                                <ArrowLeft className="h-3.5 w-3.5" />
                                                <span>
                                                    {isEn ? 'Back to Hall' : 'Kembali ke Aula'}
                                                </span>
                                            </span>
                                        </WoodButton>
                                    </div>
                                </div>
                            </FantasyScrollPanel>
                        </div>
                    </div>
                )}

                {/* =================================================================
                    SPOTLIGHT DIALOG — DIVISION SENIOR NPC (when no dedicated close-up scene yet)
                   ================================================================= */}
                {activeNpc && !activeNpc.sceneBgSrc && (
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

                            {/* Division Lore & Actions (Info-Only) */}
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
                                        onClick={() => setFocusedZone(null)}
                                    >
                                        <span className="inline-flex items-center gap-1.5">
                                            <ArrowLeft className="h-3.5 w-3.5" />
                                            <span>
                                                {isEn ? 'Back to Hall' : 'Kembali ke Aula'}
                                            </span>
                                        </span>
                                    </WoodButton>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </SceneLayout>
        </>
    );
}
