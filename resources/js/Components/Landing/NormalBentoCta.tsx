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

    // Entrance stagger (80ms) + incoming progress line stroke-dashoffset when section enters
    useEffect(() => {
        const root = rootRef.current;
        const leadPath = leadPathRef.current;
        if (!root) return;

        const tiles = root.querySelectorAll<HTMLElement>('[data-bento-tile]');

        if (reducedMotion) {
            tiles.forEach((tile) => {
                tile.style.opacity = '1';
                tile.style.transform = 'none';
            });
            if (leadPath) {
                leadPath.style.strokeDashoffset = '0';
            }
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

            if (leadPath) {
                const len = leadPath.getTotalLength();
                gsap.fromTo(
                    leadPath,
                    { strokeDasharray: len, strokeDashoffset: len },
                    {
                        strokeDashoffset: 0,
                        duration: 0.8,
                        ease: 'power3.out',
                    },
                );
            }
        }, root);

        return () => ctx.revert();
    }, [isActiveSlide, reducedMotion]);

    const destination = isAuthenticated ? '/dashboard' : '/register';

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
                transformOrigin: '130px 130px',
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
            {/* Full-canvas continuous journey line entering at (0, 342) matching Slide 03's exit */}
            <svg
                className="nbc-journey-svg"
                viewBox="0 0 1440 900"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <path
                    d="M 0 342 C 180 342, 310 356, 520 356 C 740 356, 860 322, 1040 340"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeDasharray="4 9"
                    opacity="0.45"
                />
                <path
                    ref={leadPathRef}
                    className="nbc-lead-path"
                    d="M 0 342 C 100 342, 140 348, 200 350"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                />
                <circle cx="198" cy="350" r="3.4" fill="currentColor" />
            </svg>

            {/* Subtle corner accents echoing Slides 01–03 */}
            <div className="nbc-ambient" aria-hidden="true">
                <span className="nbc-reticle" />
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
                            <g ref={orbitRef} className="nbc-gate-orbit">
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
