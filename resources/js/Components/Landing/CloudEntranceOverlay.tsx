import { useEffect, useState } from 'react';

export function CloudEntranceOverlay() {
    const [visible, setVisible] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });

    useEffect(() => {
        if (!visible) return;

        const timer = window.setTimeout(() => {
            setVisible(false);
        }, 1820);

        return () => window.clearTimeout(timer);
    }, [visible]);

    if (!visible) return null;

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
            {/* Soft dusk veil that clears as clouds part */}
            <div
                className="cloud-backdrop-fade absolute inset-0"
                style={{
                    background:
                        'linear-gradient(180deg, rgba(242,181,176,0.48) 0%, rgba(201,163,196,0.52) 48%, rgba(42,31,69,0.68) 100%)',
                }}
            />

            {/* Left Cloud Mass — Back Layer (slower parallax) */}
            <div className="cloud-part-left-back absolute inset-y-0 -left-[12%] w-[74%] will-change-transform">
                <svg
                    viewBox="0 0 900 900"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                >
                    <defs>
                        <linearGradient id="cloudLeftBackGrad" x1="0" y1="0" x2="0.9" y2="1">
                            <stop offset="0%" stopColor="#F2B5B0" stopOpacity="0.88" />
                            <stop offset="45%" stopColor="#C9A3C4" stopOpacity="0.84" />
                            <stop offset="80%" stopColor="#8E7FB0" stopOpacity="0.86" />
                            <stop offset="100%" stopColor="#2A1F45" stopOpacity="0.94" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M0,0 L760,0 C730,110 815,210 745,320 C820,430 755,540 810,660 C760,760 805,830 750,900 L0,900 Z"
                        fill="url(#cloudLeftBackGrad)"
                    />
                    <ellipse cx="620" cy="210" rx="220" ry="150" fill="#F2B5B0" fillOpacity="0.35" />
                    <ellipse cx="660" cy="520" rx="240" ry="170" fill="#8E7FB0" fillOpacity="0.4" />
                    <ellipse cx="580" cy="790" rx="260" ry="150" fill="#2A1F45" fillOpacity="0.55" />
                </svg>
            </div>

            {/* Right Cloud Mass — Back Layer (slower parallax) */}
            <div className="cloud-part-right-back absolute inset-y-0 -right-[12%] w-[74%] will-change-transform">
                <svg
                    viewBox="0 0 900 900"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                >
                    <defs>
                        <linearGradient id="cloudRightBackGrad" x1="1" y1="0" x2="0.1" y2="1">
                            <stop offset="0%" stopColor="#F2B5B0" stopOpacity="0.88" />
                            <stop offset="45%" stopColor="#C9A3C4" stopOpacity="0.84" />
                            <stop offset="80%" stopColor="#8E7FB0" stopOpacity="0.86" />
                            <stop offset="100%" stopColor="#2A1F45" stopOpacity="0.94" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M900,0 L140,0 C175,120 95,230 165,350 C95,460 175,580 120,695 C170,790 125,845 170,900 L900,900 Z"
                        fill="url(#cloudRightBackGrad)"
                    />
                    <ellipse cx="280" cy="230" rx="220" ry="150" fill="#F2B5B0" fillOpacity="0.35" />
                    <ellipse cx="240" cy="540" rx="240" ry="170" fill="#8E7FB0" fillOpacity="0.4" />
                    <ellipse cx="320" cy="800" rx="260" ry="150" fill="#2A1F45" fillOpacity="0.55" />
                </svg>
            </div>

            {/* Left Cloud Mass — Front Layer (faster parallax) */}
            <div className="cloud-part-left-front absolute inset-y-0 -left-[10%] w-[68%] will-change-transform">
                <svg
                    viewBox="0 0 900 900"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                >
                    <defs>
                        <linearGradient id="cloudLeftFrontGrad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#F2B5B0" stopOpacity="0.72" />
                            <stop offset="42%" stopColor="#C9A3C4" stopOpacity="0.78" />
                            <stop offset="76%" stopColor="#51395B" stopOpacity="0.84" />
                            <stop offset="100%" stopColor="#1B1430" stopOpacity="0.92" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M0,0 L710,0 C670,130 760,240 690,370 C765,480 680,600 735,720 C690,810 725,860 680,900 L0,900 Z"
                        fill="url(#cloudLeftFrontGrad)"
                    />
                    <ellipse cx="520" cy="310" rx="210" ry="145" fill="#C9A3C4" fillOpacity="0.32" />
                    <ellipse cx="480" cy="700" rx="250" ry="175" fill="#1B1430" fillOpacity="0.45" />
                </svg>
            </div>

            {/* Right Cloud Mass — Front Layer (faster parallax) */}
            <div className="cloud-part-right-front absolute inset-y-0 -right-[10%] w-[68%] will-change-transform">
                <svg
                    viewBox="0 0 900 900"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                >
                    <defs>
                        <linearGradient id="cloudRightFrontGrad" x1="1" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#F2B5B0" stopOpacity="0.72" />
                            <stop offset="42%" stopColor="#C9A3C4" stopOpacity="0.78" />
                            <stop offset="76%" stopColor="#51395B" stopOpacity="0.84" />
                            <stop offset="100%" stopColor="#1B1430" stopOpacity="0.92" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M900,0 L190,0 C230,130 140,240 210,370 C135,480 220,600 165,720 C210,810 175,860 220,900 L900,900 Z"
                        fill="url(#cloudRightFrontGrad)"
                    />
                    <ellipse cx="380" cy="310" rx="210" ry="145" fill="#C9A3C4" fillOpacity="0.32" />
                    <ellipse cx="420" cy="700" rx="250" ry="175" fill="#1B1430" fillOpacity="0.45" />
                </svg>
            </div>
        </div>
    );
}
