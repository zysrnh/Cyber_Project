import type React from 'react';
import { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, LogIn, Moon, Sun, Swords, UserPlus } from 'lucide-react';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { DIVISION_NPCS } from '@/data/divisionNpcs';
import { useIndonesiaNormalDark } from '@/lib/timeOfDay';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import './NormalEnterView.css';

export interface NormalEnterViewProps {
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onRequestModeSwitch: (event?: React.MouseEvent<HTMLButtonElement>) => void;
}

type PanelId = 'npc-prog' | 'npc-dkv' | 'npc-dm' | 'account';

interface PanelConfig {
    id: PanelId;
    num: string;
    eyebrow: { id: string; en: string };
    title: { id: string; en: string };
    shortTitle: { id: string; en: string };
    tagline: { id: string; en: string };
    description: { id: string; en: string };
    highlights: { id: string[]; en: string[] };
}

const PANELS: PanelConfig[] = [
    {
        id: 'npc-prog',
        num: '01',
        eyebrow: { id: 'Divisi Rekayasa', en: 'Engineering Division' },
        title: { id: 'Programmer', en: 'Programmer' },
        shortTitle: { id: 'Programmer', en: 'Programmer' },
        tagline: {
            id: 'Web fullstack, frontend, backend & arsitektur sistem.',
            en: 'Fullstack web, frontend, backend & system architecture.',
        },
        description: {
            id: 'Membangun aplikasi web modern dari fondasi antarmuka, logika backend, basis data, hingga standar keamanan dan deployment produksi bersama mentor.',
            en: 'Build modern web applications from UI foundations, backend logic, and databases to security standards and production deployment with mentors.',
        },
        highlights: {
            id: ['Fullstack & Frontend Modern', 'Backend, API & Keamanan', 'Evaluasi Kode & Proyek Nyata'],
            en: ['Modern Fullstack & Frontend', 'Backend, API & Security', 'Code Reviews & Real Projects'],
        },
    },
    {
        id: 'npc-dkv',
        num: '02',
        eyebrow: { id: 'Divisi Kreatif', en: 'Creative Division' },
        title: { id: 'Desain Komunikasi Visual', en: 'Visual Communication Design' },
        shortTitle: { id: 'DKV', en: 'DKV' },
        tagline: {
            id: 'UI/UX, identitas visual, ilustrasi & gerak interaktif.',
            en: 'UI/UX, visual identity, illustration & interactive motion.',
        },
        description: {
            id: 'Merancang pengalaman antarmuka yang ergonomis, sistem desain yang konsisten, identitas merek, hingga aset visual kreatif untuk produk digital.',
            en: 'Design ergonomic user experiences, consistent design systems, brand identities, and creative visual assets for digital products.',
        },
        highlights: {
            id: ['UI/UX & Design System', 'Brand Identity & Tipografi', 'Visual Interaktif & Motion'],
            en: ['UI/UX & Design Systems', 'Brand Identity & Typography', 'Interactive Visuals & Motion'],
        },
    },
    {
        id: 'npc-dm',
        num: '03',
        eyebrow: { id: 'Divisi Strategi', en: 'Growth Division' },
        title: { id: 'Digital Marketer', en: 'Digital Marketer' },
        shortTitle: { id: 'Digital Marketer', en: 'Digital Marketer' },
        tagline: {
            id: 'SEO, riset pasar, kampanye digital & optimasi konversi.',
            en: 'SEO, market research, digital campaigns & conversion growth.',
        },
        description: {
            id: 'Mengelola strategi pertumbuhan organik dan berbayar, analisis audiens, funnel kampanye, serta copywriting terukur untuk mendorong konversi.',
            en: 'Drive organic and paid growth strategies, audience analytics, campaign funnels, and measurable copywriting that converts.',
        },
        highlights: {
            id: ['SEO & Riset Tren Pasar', 'Performance Ads & Funnel', 'Analitik & Copywriting'],
            en: ['SEO & Market Trend Research', 'Performance Ads & Funnels', 'Analytics & Copywriting'],
        },
    },
    {
        id: 'account',
        num: '04',
        eyebrow: { id: 'Portal Akun', en: 'Account Portal' },
        title: { id: 'Masuk & Daftar', en: 'Sign In & Register' },
        shortTitle: { id: 'Masuk / Daftar', en: 'Sign In / Join' },
        tagline: {
            id: 'Akses ruang kerja PKL menggunakan akun atau token undangan.',
            en: 'Access your internship workspace with an account or invite token.',
        },
        description: {
            id: 'Sudah terdaftar di CyberTavern? Masuk langsung ke dashboard. Peserta baru dapat mendaftar menggunakan tautan atau token undangan dari pembina sekolah.',
            en: 'Already registered on CyberTavern? Sign in directly to your dashboard. New interns can register using an invite link or token from their school advisor.',
        },
        highlights: {
            id: ['Masuk ke Dashboard PKL', 'Daftar dengan Token Pembina', 'Terhubung Mentor & Sekolah'],
            en: ['Sign In to Dashboard', 'Register with Advisor Token', 'Connected to Mentors & School'],
        },
    },
];

const STAR_D = 'M 0 -32 Q 3 -3 32 0 Q 3 3 0 32 Q -3 3 -32 0 Q -3 -3 0 -32 Z';

function PanelVisual({ id }: { id: PanelId }) {
    if (id === 'npc-prog') {
        return (
            <svg className="nev-art" viewBox="0 0 360 520" fill="none" aria-hidden="true">
                {/* Architectural blueprint grid */}
                <g stroke="currentColor" strokeOpacity="0.16" strokeWidth="1">
                    <path d="M 40 80 H 320 M 40 160 H 320 M 40 240 H 320 M 40 320 H 320 M 40 400 H 320" />
                    <path d="M 80 40 V 460 M 160 40 V 460 M 240 40 V 460 M 300 40 V 460" />
                </g>
                {/* Floating isometric glass code blocks */}
                <g className="nev-art-float">
                    <polygon
                        points="180,108 274,158 180,208 86,158"
                        fill="currentColor"
                        fillOpacity="0.12"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />
                    <polygon
                        points="180,174 274,224 180,274 86,224"
                        fill="currentColor"
                        fillOpacity="0.08"
                        stroke="currentColor"
                        strokeOpacity="0.7"
                        strokeWidth="1.2"
                        strokeDasharray="4 6"
                    />
                    <polygon
                        points="180,240 274,290 180,340 86,290"
                        fill="currentColor"
                        fillOpacity="0.16"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />
                    {/* Code brackets emblem */}
                    <path
                        d="M 152 146 L 134 158 L 152 170 M 208 146 L 226 158 L 208 170 M 186 142 L 174 174"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <circle cx="180" cy="108" r="4" fill="currentColor" />
                    <circle cx="274" cy="290" r="4" fill="currentColor" />
                    <circle cx="86" cy="290" r="4" fill="currentColor" />
                </g>
            </svg>
        );
    }

    if (id === 'npc-dkv') {
        return (
            <svg className="nev-art" viewBox="0 0 360 520" fill="none" aria-hidden="true">
                {/* Golden ratio circles & Bezier curve */}
                <g className="nev-art-float">
                    <circle cx="180" cy="220" r="118" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="4 7" />
                    <circle cx="180" cy="220" r="78" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeWidth="1.4" />
                    <rect
                        x="108"
                        y="148"
                        width="144"
                        height="144"
                        rx="18"
                        stroke="currentColor"
                        strokeOpacity="0.55"
                        strokeWidth="1.2"
                        transform="rotate(24 180 220)"
                    />
                    {/* Bezier curve with control handles */}
                    <path
                        d="M 74 310 C 110 140, 250 140, 286 290"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                    />
                    <line x1="74" y1="310" x2="118" y2="165" stroke="currentColor" strokeOpacity="0.5" strokeDasharray="3 4" />
                    <line x1="286" y1="290" x2="242" y2="165" stroke="currentColor" strokeOpacity="0.5" strokeDasharray="3 4" />
                    <circle cx="118" cy="165" r="5" fill="currentColor" />
                    <circle cx="242" cy="165" r="5" fill="currentColor" />
                    <rect x="69" y="305" width="10" height="10" fill="currentColor" />
                    <rect x="281" y="285" width="10" height="10" fill="currentColor" />
                </g>
            </svg>
        );
    }

    if (id === 'npc-dm') {
        return (
            <svg className="nev-art" viewBox="0 0 360 520" fill="none" aria-hidden="true">
                <g className="nev-art-float">
                    {/* Concentric signal radar */}
                    <circle cx="184" cy="186" r="108" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.1" strokeDasharray="3 7" />
                    <circle cx="184" cy="186" r="68" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1.2" />
                    <circle cx="184" cy="186" r="28" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.4" />
                    {/* Rising signal growth curve */}
                    <path
                        d="M 62 326 L 128 274 L 182 294 L 244 206 L 298 150"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path d="M 276 150 H 298 V 172" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    {/* Stepped metric bars */}
                    <rect x="86" y="316" width="20" height="44" rx="4" fill="currentColor" fillOpacity="0.16" />
                    <rect x="124" y="294" width="20" height="66" rx="4" fill="currentColor" fillOpacity="0.22" />
                    <rect x="162" y="270" width="20" height="90" rx="4" fill="currentColor" fillOpacity="0.28" />
                    <rect x="200" y="236" width="20" height="124" rx="4" fill="currentColor" fillOpacity="0.34" />
                    <circle cx="244" cy="206" r="5" fill="currentColor" />
                    <circle cx="298" cy="150" r="5" fill="currentColor" />
                </g>
            </svg>
        );
    }

    return (
        <svg className="nev-art" viewBox="0 0 360 520" fill="none" aria-hidden="true">
            <g className="nev-art-spin" style={{ transformOrigin: '180px 226px' }}>
                <circle cx="180" cy="226" r="112" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" strokeDasharray="4 8" />
                <ellipse cx="180" cy="226" rx="132" ry="48" stroke="currentColor" strokeOpacity="0.58" strokeWidth="1.2" transform="rotate(-28 180 226)" />
                <ellipse cx="180" cy="226" rx="132" ry="48" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1" transform="rotate(28 180 226)" />
            </g>
            <g transform="translate(180, 226)">
                <path d={STAR_D} fill="currentColor" />
            </g>
        </svg>
    );
}

export function NormalEnterView({
    lang,
    onChangeLang,
    onRequestModeSwitch,
}: NormalEnterViewProps) {
    const [dark, toggleDark] = useIndonesiaNormalDark();
    const [hoveredId, setHoveredId] = useState<PanelId>('npc-prog');
    const [selectedId, setSelectedId] = useState<PanelId | null>(null);

    const isEn = lang === 'en';

    useEffect(() => {
        if (!selectedId) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setSelectedId(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedId]);

    const activePanel = PANELS.find((p) => p.id === (selectedId ?? hoveredId)) ?? PANELS[0];
    const selectedPanel = selectedId ? PANELS.find((p) => p.id === selectedId) ?? null : null;
    const selectedDivisionMeta = selectedPanel
        ? DIVISION_NPCS.find((d) => d.id === selectedPanel.id) ?? null
        : null;

    return (
        <div className="nev-root" data-theme={dark ? 'dark' : 'light'}>
            {/* Background subtle editorial grid & diagonal ambient lines */}
            <svg className="nev-bg-lines" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
                <path
                    d="M -20 180 Q 340 110, 720 190 T 1460 150"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeDasharray="4 9"
                />
                <path
                    d="M -20 760 Q 420 820, 860 740 T 1460 790"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeDasharray="4 9"
                />
            </svg>

            {/* Top Navbar matching Normal Mode Landing */}
            <header className="nev-header">
                <div className="nev-header-left">
                    <Link href="/" className="nev-brand" aria-label="CyberTavern">
                        <BrandLogo variant="normal" className="h-9 w-auto" />
                    </Link>
                    <Link href="/" className="nev-back-link">
                        <ArrowLeft size={15} />
                        <span>{isEn ? 'Home' : 'Beranda'}</span>
                    </Link>
                </div>

                <div className="nev-header-actions">
                    <div className="nev-lang" role="group" aria-label={isEn ? 'Select language' : 'Pilih bahasa'}>
                        <button
                            type="button"
                            aria-pressed={lang === 'id'}
                            onClick={() => onChangeLang('id')}
                        >
                            ID
                        </button>
                        <button
                            type="button"
                            aria-pressed={lang === 'en'}
                            onClick={() => onChangeLang('en')}
                        >
                            EN
                        </button>
                    </div>
                    <button
                        type="button"
                        className="nev-icon-btn"
                        onClick={toggleDark}
                        aria-label={dark ? (isEn ? 'Light mode' : 'Mode terang') : (isEn ? 'Dark mode' : 'Mode gelap')}
                        title={dark ? (isEn ? 'Light mode' : 'Mode terang') : (isEn ? 'Dark mode' : 'Mode gelap')}
                    >
                        {dark ? <Sun size={18} /> : <Moon size={18} />}
                    </button>
                    <button
                        type="button"
                        className="nev-icon-btn"
                        onClick={onRequestModeSwitch}
                        aria-label={isEn ? 'RPG Mode' : 'Mode RPG'}
                        title={isEn ? 'RPG Mode' : 'Mode RPG'}
                    >
                        <Swords size={18} />
                    </button>
                    <Link href="/login" className="nev-login-pill">
                        <LogIn size={15} />
                        <span>{isEn ? 'Sign In' : 'Masuk'}</span>
                    </Link>
                </div>
            </header>

            <main className="nev-main">
                {/* Left Editorial Index Column (matching reference video's left selector list) */}
                <aside className="nev-sidebar" aria-label={isEn ? 'Division directory' : 'Direktori divisi'}>
                    <div className="nev-sidebar-head">
                        <span className="nev-kicker">
                            {isEn ? 'INTERNSHIP LOBBY' : 'LOBI DIVISI PKL'}
                        </span>
                        <h1>{isEn ? 'Choose Your Track' : 'Pilih Jalur PKL'}</h1>
                    </div>

                    <nav className="nev-list">
                        {PANELS.map((panel) => {
                            const isCurrent = (selectedId ?? hoveredId) === panel.id;
                            return (
                                <button
                                    key={panel.id}
                                    type="button"
                                    className={`nev-list-item ${isCurrent ? 'is-active' : ''}`}
                                    onMouseEnter={() => setHoveredId(panel.id)}
                                    onFocus={() => setHoveredId(panel.id)}
                                    onClick={() => setSelectedId(panel.id)}
                                >
                                    <span className="nev-list-num">{panel.num}</span>
                                    <span className="nev-list-name">{panel.shortTitle[lang]}</span>
                                    <ArrowRight size={14} className="nev-list-arrow" />
                                </button>
                            );
                        })}
                    </nav>

                    <div className="nev-sidebar-cta">
                        <button
                            type="button"
                            className="nev-primary-btn"
                            onClick={() => router.visit('/login')}
                        >
                            <LogIn size={15} />
                            <span>{isEn ? 'Sign In' : 'Masuk Akun'}</span>
                        </button>
                        <button
                            type="button"
                            className="nev-secondary-btn"
                            onClick={() => router.visit('/register')}
                        >
                            <UserPlus size={15} />
                            <span>{isEn ? 'Register Token' : 'Daftar Undangan'}</span>
                        </button>
                    </div>
                </aside>

                {/* Right Main Stage: Either 4 Slanted Diagonal Accordion Panels OR Selected Division Detail */}
                {!selectedPanel ? (
                    <section className="nev-stage" aria-label={isEn ? 'Interactive division panels' : 'Panel divisi interaktif'}>
                        <div className="nev-accordion">
                            {PANELS.map((panel) => {
                                const isExpanded = hoveredId === panel.id;
                                return (
                                    <button
                                        key={panel.id}
                                        type="button"
                                        className={`nev-slice ${isExpanded ? 'is-expanded' : ''}`}
                                        onMouseEnter={() => setHoveredId(panel.id)}
                                        onFocus={() => setHoveredId(panel.id)}
                                        onClick={() => setSelectedId(panel.id)}
                                        aria-expanded={isExpanded}
                                    >
                                        <div className="nev-slice-inner">
                                            <div className="nev-slice-glow" aria-hidden="true" />
                                            <div className="nev-slice-holo" aria-hidden="true" />
                                            <PanelVisual id={panel.id} />

                                            <span className="nev-slice-num">{panel.num}</span>

                                            <div className="nev-slice-copy">
                                                <span className="nev-slice-eyebrow">
                                                    {panel.eyebrow[lang]}
                                                </span>
                                                <h2>{panel.title[lang]}</h2>
                                                <p>{panel.tagline[lang]}</p>
                                                <span className="nev-slice-more">
                                                    {isEn ? 'Explore Track' : 'Lihat Detail'}
                                                    <ArrowRight size={14} />
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="nev-stage-caption">
                            <span className="nev-stage-watermark" aria-hidden="true">
                                {activePanel.num}
                            </span>
                            <p>
                                {isEn
                                    ? 'Hover a panel to preview · Click to inspect division tracks'
                                    : 'Arahkan kursor untuk pratinjau · Klik panel untuk detail divisi'}
                            </p>
                        </div>
                    </section>
                ) : (
                    <section className="nev-detail" aria-live="polite">
                        <div className="nev-detail-copy">
                            <button
                                type="button"
                                className="nev-detail-back"
                                onClick={() => setSelectedId(null)}
                            >
                                <ArrowLeft size={15} />
                                <span>{isEn ? 'All Divisions' : 'Semua Divisi'}</span>
                            </button>

                            <span className="nev-detail-eyebrow">
                                {selectedPanel.num} · {selectedPanel.eyebrow[lang]}
                            </span>
                            <h2>{selectedPanel.title[lang]}</h2>
                            <p className="nev-detail-desc">{selectedPanel.description[lang]}</p>

                            <ul className="nev-detail-highlights">
                                {selectedPanel.highlights[lang].map((point) => (
                                    <li key={point}>{point}</li>
                                ))}
                            </ul>

                            {selectedDivisionMeta && (
                                <div className="nev-detail-classes">
                                    <span className="nev-detail-classes-label">
                                        {isEn ? 'Available Class Paths' : 'Jalur Kelas Tersedia'}
                                    </span>
                                    <div className="nev-class-chips">
                                        {selectedDivisionMeta.classDetails.map((cls) => (
                                            <span key={cls.name} className="nev-class-chip">
                                                <strong>{cls.name}</strong>
                                                <em>{cls.focus[lang]}</em>
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="nev-detail-actions">
                                <button
                                    type="button"
                                    className="nev-primary-btn"
                                    onClick={() => router.visit('/register')}
                                >
                                    <span>{isEn ? 'Register with Invite' : 'Daftar dengan Undangan'}</span>
                                    <ArrowRight size={15} />
                                </button>
                                <button
                                    type="button"
                                    className="nev-secondary-btn"
                                    onClick={() => router.visit('/login')}
                                >
                                    <span>{isEn ? 'Sign In' : 'Masuk Akun'}</span>
                                </button>
                            </div>
                        </div>

                        <div className="nev-detail-visual" aria-hidden="true">
                            <div className="nev-detail-slant">
                                <div className="nev-detail-slant-inner">
                                    <div className="nev-slice-holo" />
                                    <PanelVisual id={selectedPanel.id} />
                                    <span className="nev-detail-big-num">{selectedPanel.num}</span>
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}
