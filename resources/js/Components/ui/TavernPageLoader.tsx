import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { resolveIndonesiaTimeMode } from '@/lib/timeOfDay';

const MAX_IMAGE_WAIT_MS = 1100;
const INITIAL_WAIT_MS = 650;
const MIN_NORMAL_LOADER_MS = 900;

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

function NormalMonogramLoader({
    dark,
    visible,
    progressFilled,
}: {
    dark: boolean;
    visible: boolean;
    progressFilled: boolean;
}) {
    const orbits = [-24, -20, -16, -12, -8, -4, 0, 4, 8, 12];

    return (
        <div
            className={`flex flex-col items-center gap-4 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                visible ? 'scale-100 opacity-100' : 'scale-[0.96] opacity-0'
            }`}
        >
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
                    stroke={dark ? '#7096D1' : '#334EAC'}
                    strokeWidth="0.9"
                    strokeOpacity="0.5"
                />

                {/* Layered diagonal wireframe orbital ribbons centered at (120, 120) */}
                <g
                    className="animate-[spin_18s_linear_infinite]"
                    style={{ transformOrigin: '120px 120px' }}
                >
                    {orbits.map((deg, idx) => (
                        <ellipse
                            key={deg}
                            cx="120"
                            cy="120"
                            rx="102"
                            ry={28 + idx * 1.8}
                            fill="none"
                            stroke={dark ? '#7096D1' : '#334EAC'}
                            strokeWidth="0.75"
                            strokeOpacity={0.22 + (idx / orbits.length) * 0.3}
                            transform={`rotate(${-34 + deg * 0.7} 120 120)`}
                        />
                    ))}
                </g>

                {/* Top-right 4-point star sparkle */}
                <path
                    d="M174 34 L179 52 L197 57 L179 62 L174 80 L169 62 L151 57 L169 52 Z"
                    fill={dark ? '#7096D1' : '#334EAC'}
                />

                {/* Bottom-left 4-point star sparkle */}
                <path
                    d="M54 164 L57.5 176.5 L70 180 L57.5 183.5 L54 196 L50.5 183.5 L38 180 L50.5 176.5 Z"
                    fill={dark ? '#7096D1' : '#334EAC'}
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

            <div className="flex flex-col items-center gap-2.5">
                <span
                    className={`text-[11px] font-bold tracking-[0.28em] uppercase ${
                        dark ? 'text-[#A8C2EA]' : 'text-[#334EAC]'
                    }`}
                >
                    CyberTavern
                </span>
                <div
                    className={`h-[2px] w-28 overflow-hidden ${
                        dark ? 'bg-[#122452]' : 'bg-[#D0E3FF]'
                    }`}
                >
                    <div
                        className={`h-full transition-[width] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            dark ? 'bg-[#7096D1]' : 'bg-[#334EAC]'
                        }`}
                        style={{ width: progressFilled ? '100%' : '8%' }}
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
        typeof window !== 'undefined' && resolveIndonesiaTimeMode() === 'night';

    const [visible, setVisible] = useState(true);
    const [progressFilled, setProgressFilled] = useState(false);
    const navigatedRef = useRef(false);
    const revealTimerRef = useRef<number | null>(null);
    const slowPostTimerRef = useRef<number | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        (window as Window & { __tavernLoaderVisible?: boolean }).__tavernLoaderVisible = visible;
        window.dispatchEvent(new CustomEvent('tavern:loader-state', { detail: { visible } }));

        // Hard failsafe: never allow the loader curtain to stay stuck indefinitely
        if (!visible) return;
        const guard = window.setTimeout(() => {
            setVisible(false);
        }, 2400);
        return () => window.clearTimeout(guard);
    }, [visible]);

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

        const startProgressSweep = () => {
            setProgressFilled(false);
            window.requestAnimationFrame(() => {
                window.requestAnimationFrame(() => {
                    if (!cancelled) setProgressFilled(true);
                });
            });
        };

        const revealAfterImages = (maxWait: number, targetComponent: string) => {
            clearTimers();
            const minHold =
                targetComponent === 'Landing' && isNormalLanding()
                    ? MIN_NORMAL_LOADER_MS
                    : 0;

            const minDelayPromise =
                minHold > 0
                    ? new Promise<void>((resolve) => {
                          revealTimerRef.current = window.setTimeout(resolve, minHold);
                      })
                    : Promise.resolve();

            window.requestAnimationFrame(() => {
                window.requestAnimationFrame(() => {
                    Promise.all([waitForCriticalImages(maxWait), minDelayPromise]).then(() => {
                        if (!cancelled) {
                            setVisible(false);
                        }
                    });
                });
            });
        };

        // Initial page load reveal
        startProgressSweep();
        revealAfterImages(INITIAL_WAIT_MS, initialComponent);

        const offStart = router.on('start', (event) => {
            const visit = event.detail.visit;
            if (visit.prefetch) return;
            navigatedRef.current = false;
            clearTimers();

            if (visit.method === 'get') {
                setVisible(true);
                startProgressSweep();
            } else {
                // Only show curtain on POST/PUT/DELETE if it takes longer than quick inline validation
                slowPostTimerRef.current = window.setTimeout(() => {
                    if (!cancelled) {
                        setVisible(true);
                        startProgressSweep();
                    }
                }, 220);
            }
        });

        const offNavigate = router.on('navigate', (event) => {
            const nextComponent = event.detail.page.component;
            setComponent(nextComponent);
            navigatedRef.current = true;
            clearTimers();
            setVisible(true);
            startProgressSweep();
            revealAfterImages(MAX_IMAGE_WAIT_MS, nextComponent);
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
    }, [initialComponent]);

    const isNormalPublicPage =
        component === 'Landing' ||
        component === 'Auth/Enter' ||
        component === 'Auth/Login' ||
        component === 'Auth/Register';
    const showNormalLoader = isNormalPublicPage && isNormalLanding();
    const darkNormal = isNightMode();

    return (
        <div
            aria-hidden={!visible}
            aria-busy={visible}
            className={`fixed inset-0 z-[999] flex flex-col items-center justify-center transition-opacity duration-500 ease-out ${
                showNormalLoader
                    ? darkNormal
                        ? 'bg-[#050C1F] text-[#F2F7FF]'
                        : 'bg-[#F9FCFF] text-[#081F5C]'
                    : 'bg-[#120A06]'
            } ${visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        >
            {showNormalLoader ? (
                <NormalMonogramLoader
                    dark={darkNormal}
                    visible={visible}
                    progressFilled={progressFilled}
                />
            ) : (
                <div className="flex flex-col items-center gap-4">
                    <BrandLogo
                        variant="rpg"
                        className="h-14 w-auto drop-shadow-[0_0_18px_rgba(240,190,110,0.35)]"
                    />
                    <div className="h-[2px] w-28 overflow-hidden bg-[#2E1E14]">
                        <div
                            className="h-full bg-[#F0B569] transition-[width] duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                            style={{ width: progressFilled ? '100%' : '10%' }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
