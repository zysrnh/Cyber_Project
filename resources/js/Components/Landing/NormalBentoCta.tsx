import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { landingContent, type LandingLang } from '@/Pages/Landing/landingContent';

export interface NormalBentoCtaProps {
    lang: LandingLang;
    isAuthenticated: boolean;
    isActiveSlide: boolean;
}

const HERO_STAR_D = 'M 0 -30 Q 2.5 -2.5 30 0 Q 2.5 2.5 0 30 Q -2.5 2.5 -30 0 Q -2.5 -2.5 0 -30 Z';

export function NormalBentoCta({
    lang,
    isAuthenticated,
    isActiveSlide,
}: NormalBentoCtaProps) {
    const bento = landingContent.cta.bento;
    const rootRef = useRef<HTMLDivElement>(null);
    const leadPathRef = useRef<SVGPathElement>(null);
    const leadLenRef = useRef(0);
    const orbitRef = useRef<SVGGElement>(null);
    const navTimerRef = useRef<number | null>(null);
    const [launching, setLaunching] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const update = () => setReducedMotion(mq.matches);
        update();
        mq.addEventListener('change', update);
        return () => mq.removeEventListener('change', update);
    }, []);

    // Cleanup navigation timer on unmount
    useEffect(() => {
        return () => {
            if (navTimerRef.current !== null) {
                window.clearTimeout(navTimerRef.current);
            }
        };
    }, []);

    // Entrance stagger (80ms) for Bento tiles
    useEffect(() => {
        const root = rootRef.current;
        if (!root) return;

        const tiles = root.querySelectorAll<HTMLElement>('[data-bento-tile]');

        if (reducedMotion) {
            tiles.forEach((tile) => {
                tile.style.opacity = '1';
                tile.style.transform = 'none';
            });
            return;
        }

        if (!isActiveSlide) return;

        const ctx = gsap.context(() => {
            gsap.fromTo(
                tiles,
                { opacity: 0, y: 20 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.48,
                    stagger: 0.08,
                    ease: 'power3.out',
                    clearProps: 'transform',
                },
            );
        }, root);

        return () => ctx.revert();
    }, [isActiveSlide, reducedMotion]);

    // Continuous solid progress line fill along upper arc when entering/leaving Slide 04
    useEffect(() => {
        const path = leadPathRef.current;
        if (!path) return;
        const len = leadLenRef.current || path.getTotalLength();
        leadLenRef.current = len;
        if (!path.style.strokeDasharray) {
            path.style.strokeDasharray = `${len}`;
            path.style.strokeDashoffset = `${isActiveSlide ? 0 : len}`;
        }

        gsap.killTweensOf(path);
        const targetOffset = isActiveSlide ? 0 : len;

        if (reducedMotion) {
            path.style.strokeDashoffset = `${targetOffset}`;
            return;
        }

        const tween = gsap.to(path, {
            strokeDashoffset: targetOffset,
            duration: isActiveSlide ? 0.95 : 0.45,
            delay: isActiveSlide ? 0.12 : 0,
            ease: 'power2.inOut',
            overwrite: 'auto',
        });

        return () => {
            tween.kill();
        };
    }, [isActiveSlide, reducedMotion]);

    const destination = isAuthenticated ? '/dashboard' : '/enter';

    const handleStartClick = () => {
        if (launching) return;

        if (reducedMotion) {
            router.visit(destination);
            return;
        }

        setLaunching(true);
        const orbit = orbitRef.current;
        if (orbit) {
            gsap.to(orbit, {
                rotation: '+=240',
                duration: 0.42,
                ease: 'power2.in',
                svgOrigin: '130 130',
            });
        }

        navTimerRef.current = window.setTimeout(() => {
            router.visit(destination);
        }, 380);
    };

    return (
        <div
            ref={rootRef}
            className="nbc-section"
            data-launching={launching ? 'true' : 'false'}
        >
            {/* Full-canvas continuous journey lines visible in the open margins around the Bento grid */}
            <svg
                className="nbc-journey-svg"
                viewBox="0 0 1440 900"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                {/* Upper sweep: dashed track + solid progress overlay entering at (0, 342) matching Slide 03 */}
                <path
                    d="M 0 342 C 95 342, 115 162, 260 132 C 520 78, 920 158, 1220 122 C 1345 106, 1405 170, 1440 218"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeDasharray="4 9"
                    opacity="0.55"
                />
                <path
                    ref={leadPathRef}
                    className="nbc-lead-path"
                    d="M 0 342 C 95 342, 115 162, 260 132 C 520 78, 920 158, 1220 122 C 1345 106, 1405 170, 1440 218"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                />
                <circle cx="260" cy="132" r="3.4" fill="currentColor" />
                <circle cx="1180" cy="126" r="3.4" fill="currentColor" />

                {/* Lower counter-arc across bottom open margin (echoing Slide 01's dual arcs) */}
                <path
                    d="M -20 792 Q 360 858, 760 808 T 1460 826"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.35"
                    strokeDasharray="4 9"
                    opacity="0.65"
                />
                <circle cx="760" cy="808" r="3" fill="currentColor" opacity="0.7" />
            </svg>

            {/* Balanced CyberLabs editorial ornaments in the open margins */}
            <div className="nbc-ambient" aria-hidden="true">
                <span className="nbc-reticle" />
                <span className="nbc-dots nbc-dots--tl" />
                <span className="nbc-dots nbc-dots--br" />
                <span className="nbc-cross nbc-cross--left">+</span>
                <span className="nbc-cross nbc-cross--right">+</span>
                <svg className="nbc-radar" viewBox="0 0 80 80" fill="none">
                    <circle cx="40" cy="40" r="30" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" />
                    <circle cx="40" cy="40" r="16" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.65" />
                    <path d="M 40 4 V 14 M 40 66 V 76 M 4 40 H 14 M 66 40 H 76" stroke="currentColor" strokeWidth="1" />
                </svg>
                <svg className="nbc-side-star" viewBox="-44 -44 88 88">
                    <path d={HERO_STAR_D} fill="currentColor" />
                </svg>
                <div className="nbc-ruler">
                    <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
                </div>
            </div>

            <div className="nbc-grid">
                {/* Tile A (7 cols, 2 rows): Hero CTA */}
                <article className="nbc-tile nbc-tile--a" data-bento-tile>
                    <div className="nbc-a-copy">
                        <h2>{bento.heading[lang]}</h2>
                        <p>{bento.description[lang]}</p>
                    </div>
                    <button
                        type="button"
                        className="nbc-cta-btn"
                        onClick={handleStartClick}
                        disabled={launching}
                    >
                        <span>
                            {isAuthenticated
                                ? bento.dashboardButton[lang]
                                : bento.button[lang]}
                        </span>
                        <ArrowRight size={17} aria-hidden="true" />
                    </button>
                </article>

                {/* Tile B (5 cols, 2 rows): Luminous Portal Gate with rotating Hero orbit + 4-point star */}
                <article
                    className="nbc-tile nbc-tile--b"
                    data-bento-tile
                    aria-hidden="true"
                >
                    <div className="nbc-gate-glow" />
                    <div className="nbc-gate">
                        <svg viewBox="0 0 260 260" fill="none" className="nbc-gate-svg">
                            <circle
                                cx="130"
                                cy="130"
                                r="96"
                                stroke="currentColor"
                                strokeOpacity="0.3"
                                strokeWidth="1.2"
                            />
                            <g ref={orbitRef}>
                                <g className="nbc-gate-orbit">
                                    <circle
                                        cx="130"
                                        cy="130"
                                        r="78"
                                        stroke="currentColor"
                                        strokeOpacity="0.62"
                                        strokeWidth="1.2"
                                        strokeDasharray="4 7"
                                    />
                                    <ellipse
                                        cx="130"
                                        cy="130"
                                        rx="106"
                                        ry="40"
                                        stroke="currentColor"
                                        strokeOpacity="0.6"
                                        strokeWidth="1.15"
                                        transform="rotate(-32 130 130)"
                                    />
                                    <ellipse
                                        cx="130"
                                        cy="130"
                                        rx="106"
                                        ry="40"
                                        stroke="currentColor"
                                        strokeOpacity="0.34"
                                        strokeWidth="1"
                                        transform="rotate(28 130 130)"
                                    />
                                </g>
                            </g>
                            <g className="nbc-gate-star" transform="translate(130, 130)">
                                <path d={HERO_STAR_D} fill="currentColor" />
                            </g>
                        </svg>
                    </div>
                </article>

                {/* Tile C (4 cols): Official invite link */}
                <article className="nbc-tile nbc-tile--c" data-bento-tile>
                    <div className="nbc-tile-kicker">
                        <span className="nbc-tile-num">01</span>
                        <span className="nbc-tile-label">{bento.tileCTitle[lang]}</span>
                    </div>
                    <p className="nbc-tile-text">{bento.tileC[lang]}</p>
                </article>

                {/* Tile D (4 cols): Clean horizontal daily report -> mentor review cycle */}
                <article className="nbc-tile nbc-tile--d" data-bento-tile>
                    <div className="nbc-tile-kicker">
                        <span className="nbc-tile-num">02</span>
                        <span className="nbc-tile-label">{bento.tileDTitle[lang]}</span>
                    </div>
                    <div className="nbc-cycle">
                        <span className="nbc-cycle-node">{bento.tileDFrom[lang]}</span>
                        <span className="nbc-cycle-bridge" aria-hidden="true">
                            <span className="nbc-cycle-line" />
                            <span className="nbc-cycle-orb" />
                        </span>
                        <span className="nbc-cycle-node nbc-cycle-node--end">
                            {bento.tileDTo[lang]}
                        </span>
                    </div>
                </article>

                {/* Tile E (4 cols): Unified workspace without WhatsApp */}
                <article className="nbc-tile nbc-tile--e" data-bento-tile>
                    <div className="nbc-tile-kicker">
                        <span className="nbc-tile-num">03</span>
                        <span className="nbc-tile-label">{bento.tileETitle[lang]}</span>
                    </div>
                    <p className="nbc-tile-text">{bento.tileE[lang]}</p>
                </article>
            </div>
        </div>
    );
}
