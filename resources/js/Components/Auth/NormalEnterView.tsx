import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, router } from '@inertiajs/react';
import {
    ArrowLeft, ArrowRight, Box, Cloud, Database, Layers, LayoutTemplate, LogIn,
    Megaphone, Moon, PanelsTopLeft, PenTool, ShieldCheck, ShoppingBag, Smartphone,
    Sun, Swords, Target, TrendingUp, Type, type LucideIcon,
} from 'lucide-react';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { DIVISION_NPCS } from '@/data/divisionNpcs';
import { runInkViewTransition } from '@/lib/inkTransition';
import { useIndonesiaNormalDark } from '@/lib/timeOfDay';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import { PanelVisual, type PanelId } from './PanelVisual';
import './NormalEnterView.css';

export interface NormalEnterViewProps {
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onRequestModeSwitch: (event?: React.MouseEvent<HTMLButtonElement>) => void;
}

interface PanelConfig {
    id: PanelId;
    num: string;
    eyebrow: { id: string; en: string };
    title: { id: string; en: string };
    shortTitle: { id: string; en: string };
    tagline: { id: string; en: string };
    description: { id: string; en: string };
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
    },
];

const classIcons: Record<string, LucideIcon> = {
    Warrior: Layers, Swordsman: PanelsTopLeft, Squire: Database, Guard: Cloud, Thief: ShieldCheck, Lancer: Smartphone,
    Apprentice: PenTool, Scholar: Type, Acolyte: LayoutTemplate, Conjurer: Box,
    Scout: Megaphone, Archer: Target, Rogue: TrendingUp, Brawler: ShoppingBag,
};

function usePanelParallax() {
    const ref = useRef<HTMLElement>(null);

    useEffect(() => {
        const root = ref.current;
        if (!root) return;

        const motion = matchMedia('(min-width: 961px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
        let frame = 0;
        let x = 0, y = 0, targetX = 0, targetY = 0;

        const update = () => {
            x += (targetX - x) * .14;
            y += (targetY - y) * .14;
            const settled = Math.abs(targetX - x) + Math.abs(targetY - y) < .01;
            if (settled) {
                x = targetX;
                y = targetY;
            }
            root.style.setProperty('--nev-x', x.toFixed(2) + 'px');
            root.style.setProperty('--nev-y', y.toFixed(2) + 'px');
            frame = settled ? 0 : requestAnimationFrame(update);
        };
        const move = (event: PointerEvent) => {
            if (!motion.matches || event.pointerType !== 'mouse') return;
            targetX = (event.clientX / window.innerWidth - .5) * 22;
            targetY = (event.clientY / window.innerHeight - .5) * 16;
            if (!frame) frame = requestAnimationFrame(update);
        };
        const recenter = () => {
            targetX = targetY = 0;
            if (!frame && (x || y)) frame = requestAnimationFrame(update);
        };
        const reset = () => {
            cancelAnimationFrame(frame);
            frame = x = y = targetX = targetY = 0;
            root.style.removeProperty('--nev-x');
            root.style.removeProperty('--nev-y');
        };
        root.addEventListener('pointermove', move, { passive: true });
        root.addEventListener('pointerleave', recenter);
        motion.addEventListener('change', reset);
        return () => {
            root.removeEventListener('pointermove', move);
            root.removeEventListener('pointerleave', recenter);
            motion.removeEventListener('change', reset);
            reset();
        };
    }, []);

    return ref;
}

export function NormalEnterView({
    lang,
    onChangeLang,
    onRequestModeSwitch,
}: NormalEnterViewProps) {
    const [dark, toggleDark] = useIndonesiaNormalDark();
    const panelRef = usePanelParallax();
    const [previewId, setPreviewId] = useState<PanelId>('npc-prog');
    const [selectedId, setSelectedId] = useState<PanelId | null>(null);
    const [swipeDir, setSwipeDir] = useState<'next' | 'prev'>('next');
    const previewTimer = useRef<number | undefined>(undefined);
    const swipeStartX = useRef<number | null>(null);
    const cancelPreview = () => window.clearTimeout(previewTimer.current);
    useEffect(() => cancelPreview, []);

    const handleToggleDark = (event: React.MouseEvent<HTMLButtonElement>) => {
        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        void runInkViewTransition(
            event,
            () => {
                flushSync(() => toggleDark());
            },
            850,
            'circle',
            reducedMotion,
        );
    };

    const previewPanel = (id: PanelId) => {
        cancelPreview();
        if (!selectedId && previewId !== id) {
            previewTimer.current = window.setTimeout(() => setPreviewId(id), 85);
        }
    };

    const openPanel = (id: PanelId) => {
        cancelPreview();
        setPreviewId(id);
        setSelectedId(id);
        if (window.matchMedia('(max-width: 960px)').matches) {
            window.scrollTo({ top: 0, behavior: 'instant' });
        }
    };

    const isEn = lang === 'en';

    useEffect(() => {
        if (!selectedId) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setSelectedId(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedId]);

    const activePanel = PANELS.find((p) => p.id === (selectedId ?? previewId)) ?? PANELS[0];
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
                    <button
                        type="button"
                        className="nev-brand"
                        onClick={() => router.visit('/')}
                        aria-label={isEn ? 'Back to Home' : 'Kembali ke Beranda'}
                        title={isEn ? 'Back to Home' : 'Kembali ke Beranda'}
                    >
                        <BrandLogo variant="normal" theme={dark ? 'dark' : 'light'} className="h-9 w-auto" />
                    </button>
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
                        onClick={handleToggleDark}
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

            <main ref={panelRef} className={selectedPanel ? 'nev-main nev-reading' : 'nev-main'}>
                <aside id="nev-directory" aria-label={isEn ? 'Division directory' : 'Direktori divisi'}>
                    {selectedPanel ? (
                        <section key={selectedPanel.id} className="nev-detail" aria-live="polite">
                            <button type="button" className="nev-detail-back" onClick={() => setSelectedId(null)}>
                                <ArrowLeft size={16} />
                                {isEn ? 'All Divisions' : 'Semua Divisi'}
                            </button>
                            <div className="nev-detail-copy">
                                <span className="nev-kicker">{selectedPanel.num} · {selectedPanel.eyebrow[lang]}</span>
                                <h1>{selectedPanel.title[lang]}</h1>
                                <p>{selectedPanel.description[lang]}</p>
                            </div>
                            {selectedDivisionMeta && (
                                <div className="nev-detail-classes">
                                    <h2>{isEn ? 'Available Class Paths' : 'Jalur Kelas Tersedia'}</h2>
                                    <ul className="nev-class-list">
                                        {selectedDivisionMeta.classDetails.map(cls => {
                                            const Icon = classIcons[cls.name] ?? Layers;
                                            return (
                                                <li key={cls.name}>
                                                    <span className="nev-class-icon"><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span>
                                                    <div>
                                                        <strong>{cls.name}</strong>
                                                        <p>{cls.focus[lang]}</p>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            )}
                            <div className="nev-detail-actions">
                                <Link className="nev-primary-btn" href="/register">
                                    {isEn ? 'Register with Invite' : 'Daftar dengan Undangan'}
                                    <ArrowRight size={16} />
                                </Link>
                                <Link className="nev-secondary-btn" href="/login">
                                    <LogIn size={16} />
                                    {isEn ? 'Sign In' : 'Masuk Akun'}
                                </Link>
                            </div>
                        </section>
                    ) : (
                        <div className="nev-sidebar">
                            <div className="nev-sidebar-head">
                                <span className="nev-kicker">
                                    {isEn ? 'INTERNSHIP LOBBY' : 'LOBI DIVISI PKL'}
                                </span>
                                <h1>{isEn ? 'Choose Your Track' : 'Pilih Jalur PKL'}</h1>
                            </div>
                            <nav className="nev-list">
                                {PANELS.map((panel) => {
                                    const isCurrent = previewId === panel.id;
                                    return (
                                        <button
                                            key={panel.id}
                                            type="button"
                                            className={`nev-list-item ${isCurrent ? 'is-active' : ''}`}
                                            aria-current={isCurrent ? 'true' : undefined}
                                            onPointerEnter={event => { if (event.pointerType === 'mouse') previewPanel(panel.id); }}
                                            onPointerLeave={cancelPreview}
                                            onFocus={event => {
                                                cancelPreview();
                                                if (event.target.matches(':focus-visible')) setPreviewId(panel.id);
                                            }}
                                            onClick={() => openPanel(panel.id)}
                                        >
                                            <span className="nev-list-num">{panel.num}</span>
                                            <span className="nev-list-name">{panel.shortTitle[lang]}</span>
                                            <ArrowRight size={14} className="nev-list-arrow" />
                                        </button>
                                    );
                                })}
                            </nav>

                            <div className="nev-sidebar-cta">
                                <Link className="nev-primary-btn" href="/login">
                                    <LogIn size={15} />
                                    {isEn ? 'Sign In' : 'Masuk Akun'}
                                </Link>
                                <Link className="nev-secondary-btn" href="/register">
                                    {isEn ? 'Register Token' : 'Daftar Undangan'}
                                    <ArrowRight size={14} />
                                </Link>
                            </div>
                        </div>
                    )}
                </aside>

                <section
                    className="nev-stage"
                    aria-label={isEn ? 'Interactive division panels' : 'Panel divisi interaktif'}
                    onTouchStart={(e) => {
                        swipeStartX.current = e.touches[0]?.clientX ?? null;
                    }}
                    onTouchEnd={(e) => {
                        if (swipeStartX.current === null || selectedId) return;
                        const delta = (e.changedTouches[0]?.clientX ?? 0) - swipeStartX.current;
                        swipeStartX.current = null;
                        if (Math.abs(delta) < 42) return;
                        const dir = delta < 0 ? 'next' : 'prev';
                        setSwipeDir(dir);
                        const curIdx = PANELS.findIndex((p) => p.id === previewId);
                        const nextIdx = (curIdx + (dir === 'next' ? 1 : -1) + PANELS.length) % PANELS.length;
                        setPreviewId(PANELS[nextIdx].id);
                    }}
                    data-swipe={swipeDir}
                >
                    <div className="nev-accordion">
                        {PANELS.map((panel, index) => {
                            const isExpanded = activePanel.id === panel.id;
                            return (
                                <button
                                    key={panel.id}
                                    type="button"
                                    className={`nev-slice ${isExpanded ? 'is-expanded' : ''}`}
                                    onPointerEnter={(event) => {
                                        if (event.pointerType === 'mouse') previewPanel(panel.id);
                                    }}
                                    onPointerLeave={cancelPreview}
                                    onFocus={(event) => { if (!selectedPanel && event.target.matches(':focus-visible')) setPreviewId(panel.id); }}
                                    onClick={() => {
                                        if (selectedId === panel.id) {
                                            setSelectedId(null);
                                            return;
                                        }
                                        if (
                                            !selectedId &&
                                            activePanel.id !== panel.id &&
                                            typeof window !== 'undefined' &&
                                            window.matchMedia('(max-width: 960px)').matches
                                        ) {
                                            setPreviewId(panel.id);
                                            return;
                                        }
                                        openPanel(panel.id);
                                    }}
                                    style={{ '--following': PANELS.length - 1 - index } as React.CSSProperties}
                                    aria-label={panel.title[lang]}
                                    aria-expanded={selectedId === panel.id}
                                    aria-controls="nev-directory"
                                >
                                    <span className="nev-glass" aria-hidden="true">
                                        <span className="nev-card-face" />
                                    </span>
                                    <span className="nev-slice-num">{panel.num}</span>
                                    <div className="nev-slice-inner">
                                        <div className="nev-slice-glow" aria-hidden="true" />
                                        <svg className="nev-card-orbit" viewBox="0 0 320 260" fill="none" stroke="currentColor" aria-hidden="true">
                                            <circle cx="160" cy="130" r="111" strokeDasharray="3 6" />
                                            <ellipse cx="160" cy="130" rx="152" ry="54" transform="rotate(-16 160 130)" />
                                        </svg>
                                        <PanelVisual id={panel.id} />

                                        <span className="nev-hover-name" aria-hidden="true">{panel.shortTitle[lang]}</span>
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

                    {!selectedPanel && (
                        <div className="nev-mobile-dots" role="tablist" aria-label={isEn ? 'Select division preview' : 'Pilih preview divisi'}>
                            {PANELS.map((panel, idx) => {
                                const isCurrent = activePanel.id === panel.id;
                                return (
                                    <button
                                        key={panel.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={isCurrent}
                                        aria-label={panel.shortTitle[lang]}
                                        className={isCurrent ? 'is-active' : ''}
                                        onClick={() => {
                                            const curIdx = PANELS.findIndex((p) => p.id === activePanel.id);
                                            setSwipeDir(idx >= curIdx ? 'next' : 'prev');
                                            setPreviewId(panel.id);
                                        }}
                                    />
                                );
                            })}
                        </div>
                    )}

                    <div className="nev-stage-caption">
                        <span className="nev-stage-watermark" aria-hidden="true">
                            {activePanel.num}
                        </span>
                        <p>
                            {selectedPanel
                                ? (isEn ? 'Select another panel to switch tracks' : 'Klik panel lain untuk beralih divisi')
                                : (isEn
                                    ? 'Hover to preview · Click a panel for details'
                                    : 'Arahkan kursor untuk pratinjau · Klik panel untuk detail divisi')}
                        </p>
                    </div>
                </section>
            </main>
        </div>
    );
}
