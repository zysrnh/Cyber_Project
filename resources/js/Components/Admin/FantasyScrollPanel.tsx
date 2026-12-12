import React from 'react';

interface FantasyScrollPanelProps {
    children: React.ReactNode;
    delayMs?: number;
    className?: string;
}

/**
 * Unrolling medieval parchment scroll composed from the 3 separated Guild GM Par layers:
 * guild-scroll-top.webp (wooden roller + side tassels) + guild-scroll-body.webp + guild-scroll-bottom.webp.
 * Horizontal padding (14.5%) keeps all text cleanly inside the painted double vertical border lines.
 */
export function FantasyScrollPanel({
    children,
    delayMs = 0,
    className = '',
}: FantasyScrollPanelProps) {
    return (
        <section
            className={`relative mx-auto w-full max-w-[560px] drop-shadow-[0_18px_28px_rgba(8,4,2,0.78)] ${className}`}
        >
            {/* Top Wooden Roller with Red-Gold Tassels hanging cleanly outside parchment edges */}
            <div
                className="guild-scroll-roller-in relative z-20 w-full pointer-events-none select-none"
                style={{ animationDelay: `${delayMs}ms` }}
            >
                <img
                    src="/landing/dashboard/guild-scroll-top.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="block w-full h-auto"
                />
            </div>

            {/* Expandable Unrolling Parchment Body */}
            <div
                className="guild-scroll-unroll relative z-10 mx-auto w-[81.5%] -mt-[26.5%] -mb-[3.4%]"
                style={{ animationDelay: `${delayMs + 60}ms` }}
            >
                <div
                    className="relative w-full min-h-[450px] px-[14.5%] pt-[16%] pb-[11%] text-[#2B170D] manuscript-ink"
                    style={{
                        backgroundImage: "url('/landing/dashboard/guild-scroll-body.webp')",
                        backgroundSize: '100% 100%',
                        backgroundRepeat: 'no-repeat',
                    }}
                >
                    <div
                        className="guild-scroll-ink-in relative z-10 min-w-0"
                        style={{ animationDelay: `${delayMs + 220}ms` }}
                    >
                        {children}
                    </div>
                </div>
            </div>

            {/* Bottom Wooden Roller */}
            <div
                className="guild-scroll-unroll relative z-20 w-full pointer-events-none select-none"
                style={{ animationDelay: `${delayMs + 90}ms` }}
            >
                <img
                    src="/landing/dashboard/guild-scroll-bottom.webp"
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="block w-full h-auto"
                />
            </div>
        </section>
    );
}
