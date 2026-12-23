import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';

const MAX_IMAGE_WAIT_MS = 1100;
const INITIAL_WAIT_MS = 650;

function waitForCriticalImages(maxWaitMs: number): Promise<void> {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return Promise.resolve();
    }

    const images = Array.from(document.querySelectorAll('img')).filter((img) => {
        if (img.loading === 'lazy') return false;
        const rect = img.getBoundingClientRect();
        return rect.width > 0 || rect.height > 0 || !img.complete;
    });

    const pending = images
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map(
            (img) =>
                new Promise<void>((resolve) => {
                    const done = () => resolve();
                    img.addEventListener('load', done, { once: true });
                    img.addEventListener('error', done, { once: true });
                    if (typeof img.decode === 'function') {
                        img.decode().then(done).catch(done);
                    }
                }),
        );

    if (pending.length === 0) {
        return Promise.resolve();
    }

    return Promise.race([
        Promise.all(pending).then(() => undefined),
        new Promise<void>((resolve) => window.setTimeout(resolve, maxWaitMs)),
    ]);
}

function NormalMonogramLoader({ dark }: { dark: boolean }) {
    const orbits = [-24, -20, -16, -12, -8, -4, 0, 4, 8, 12];

    return (
        <div className="flex flex-col items-center gap-4">
            <svg
                viewBox="0 0 240 240"
                aria-hidden="true"
                className="h-32 w-32 sm:h-36 sm:w-36 select-none"
            >
                {/* Outer thin circular ring */}
                <circle
                    cx="120"
                    cy="120"
                    r="82"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="0.9"
                    strokeOpacity="0.45"
                />

                {/* Layered diagonal wireframe orbital ribbons */}
                <g className="origin-center animate-[spin_18s_linear_infinite]">
                    {orbits.map((deg, idx) => (
                        <ellipse
                            key={deg}
                            cx="120"
                            cy="120"
                            rx="102"
                            ry={28 + idx * 1.8}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="0.75"
                            strokeOpacity={0.22 + (idx / orbits.length) * 0.28}
                            transform={`rotate(${-34 + deg * 0.7} 120 120)`}
                        />
                    ))}
                </g>

                {/* Top-right 4-point star sparkle */}
                <path
                    d="M174 34 L179 52 L197 57 L179 62 L174 80 L169 62 L151 57 L169 52 Z"
                    fill="currentColor"
                    className="animate-pulse"
                />

                {/* Bottom-left 4-point star sparkle */}
                <path
                    d="M54 164 L57.5 176.5 L70 180 L57.5 183.5 L54 196 L50.5 183.5 L38 180 L50.5 176.5 Z"
                    fill="currentColor"
                    className="animate-pulse"
                />

                {/* Interlocking bold geometric CT monogram */}
                <text
                    x="92"
                    y="128"
                    textAnchor="middle"
                    fill="currentColor"
                    fontFamily="Inter, system-ui, sans-serif"
                    fontWeight="900"
                    fontSize="94"
                    letterSpacing="-4"
                >
                    C
                </text>
                <text
                    x="140"
                    y="174"
                    textAnchor="middle"
                    fill="currentColor"
                    fontFamily="Inter, system-ui, sans-serif"
                    fontWeight="900"
                    fontSize="94"
                    letterSpacing="-4"
                >
                    T
                </text>
            </svg>

            <div className="flex flex-col items-center gap-2">
                <p
                    className={`text-[11px] font-bold uppercase tracking-[0.34em] ${
                        dark ? 'text-[#F6F4EF]/85' : 'text-[#1C1917]/85'
                    }`}
                >
                    CYBERTAVERN
                </p>
                <div
                    className={`h-[2px] w-24 overflow-hidden ${
                        dark ? 'bg-[#3A3430]' : 'bg-[#DED8CC]'
                    }`}
                >
                    <div
                        className={`h-full w-1/2 animate-[pulse_1.1s_ease-in-out_infinite] ${
                            dark ? 'bg-[#F6F4EF]' : 'bg-[#1C1917]'
                        }`}
                    />
                </div>
            </div>
        </div>
    );
}

/**
 * Global Inertia route-transition & image preloading curtain so backgrounds
 * and RPG scene assets never flash missing when navigating between pages.
 */
export function TavernPageLoader({ initialComponent }: { initialComponent: string }) {
    const [component, setComponent] = useState(initialComponent);
    const isNormalLanding = () =>
        typeof window !== 'undefined' &&
        window.localStorage.getItem('landing_mode') === 'normal';
    const isNightMode = () =>
        typeof window !== 'undefined' &&
        window.localStorage.getItem('landing_time') === 'night';

    const [visible, setVisible] = useState(true);
    const navigatedRef = useRef(false);
    const revealTimerRef = useRef<number | null>(null);
    const slowPostTimerRef = useRef<number | null>(null);

    useEffect(() => {
        let cancelled = false;

        const clearTimers = () => {
            if (revealTimerRef.current !== null) {
                window.clearTimeout(revealTimerRef.current);
                revealTimerRef.current = null;
            }
            if (slowPostTimerRef.current !== null) {
                window.clearTimeout(slowPostTimerRef.current);
                slowPostTimerRef.current = null;
            }
        };

        const revealAfterImages = (maxWait: number) => {
            clearTimers();
            window.requestAnimationFrame(() => {
                window.requestAnimationFrame(() => {
                    waitForCriticalImages(maxWait).then(() => {
                        if (!cancelled) {
                            setVisible(false);
                        }
                    });
                });
            });
        };

        // Initial page load reveal once critical images are ready
        revealAfterImages(INITIAL_WAIT_MS);

        const offStart = router.on('start', (event) => {
            const visit = event.detail.visit;
            if (visit.prefetch) return;
            navigatedRef.current = false;
            clearTimers();

            if (visit.method === 'get') {
                setVisible(true);
            } else {
                // Only show curtain on POST/PUT/DELETE if it takes longer than quick inline validation
                slowPostTimerRef.current = window.setTimeout(() => {
                    if (!cancelled) setVisible(true);
                }, 220);
            }
        });

        const offNavigate = router.on('navigate', (event) => {
            setComponent(event.detail.page.component);
            navigatedRef.current = true;
            clearTimers();
            setVisible(true);
            revealAfterImages(MAX_IMAGE_WAIT_MS);
        });

        const offFinish = router.on('finish', () => {
            if (slowPostTimerRef.current !== null) {
                window.clearTimeout(slowPostTimerRef.current);
                slowPostTimerRef.current = null;
            }
            if (!navigatedRef.current && !cancelled) {
                setVisible(false);
            }
        });

        return () => {
            cancelled = true;
            clearTimers();
            offStart();
            offNavigate();
            offFinish();
        };
    }, []);

    const showNormalLoader = component === 'Landing' && isNormalLanding();
    const darkNormal = isNightMode();

    return (
        <div
            aria-hidden={!visible}
            aria-busy={visible}
            className={`fixed inset-0 z-[999] flex flex-col items-center justify-center transition-opacity duration-300 ${
                showNormalLoader
                    ? darkNormal
                        ? 'bg-[#141210] text-[#F6F4EF]'
                        : 'bg-[#F6F4EF] text-[#1C1917]'
                    : 'bg-[#120A06]'
            } ${visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        >
            {showNormalLoader ? (
                <NormalMonogramLoader dark={darkNormal} />
            ) : (
                <div className="flex flex-col items-center gap-3">
                    <img
                        src="/landing/ui/nav-active-star.webp"
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="h-9 w-9 animate-[spin_3.2s_linear_infinite] drop-shadow-[0_0_12px_rgba(240,190,110,0.65)] select-none"
                    />
                    <p className="font-cinzel text-xs font-bold uppercase tracking-[0.28em] text-[#F0BE6E]/90">
                        CYBERTAVERN
                    </p>
                </div>
            )}
        </div>
    );
}
