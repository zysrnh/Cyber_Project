import React from 'react';

interface FantasyScrollPanelProps {
    children: React.ReactNode;
    delayMs?: number;
    className?: string;
    bodyClassName?: string;
    compact?: boolean;
    /** When true, physically rolls the parchment shut toward the top wooden roller. */
    rolled?: boolean;
}

/**
 * Unrolling medieval parchment scroll composed from the 3 separated Guild GM Par layers:
 * guild-scroll-top.webp (wooden roller + side tassels) + guild-scroll-body.webp + guild-scroll-bottom.webp.
 * Overlap (-mt-[32.5%] / -mb-[4.8%]) seals the paper seamlessly beneath both wooden rollers.
 */
export function FantasyScrollPanel({
    children,
    delayMs = 0,
    className = '',
    bodyClassName = '',
    compact = false,
    rolled = false,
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

            {/* Expandable Unrolling Parchment Body tucked seamlessly underneath both rollers */}
            <div
                className={`scroll-body-collapsible relative z-10 mx-auto w-[91%] sm:w-[81.5%] -mt-[28%] sm:-mt-[32.5%] -mb-[4.8%] ${
                    rolled ? 'is-rolled' : ''
                }`}
            >
                <div className="scroll-body-collapsible-inner">
                    <div
                        className="guild-scroll-unroll"
                        style={{ animationDelay: `${delayMs + 60}ms` }}
                    >
                        <div
                            className={`relative w-full text-[#2B170D] manuscript-ink overflow-hidden ${
                                compact
                                    ? 'min-h-[260px] sm:min-h-[300px] px-[8%] sm:px-[12.5%] pt-[14%] sm:pt-[15%] pb-[8%]'
                                    : 'min-h-[380px] sm:min-h-[460px] px-[8.5%] sm:px-[14.5%] pt-[19%] sm:pt-[22%] pb-[10%] sm:pb-[12%]'
                            } ${bodyClassName}`}
                            style={{
                                backgroundImage: "url('/landing/dashboard/guild-scroll-body.webp')",
                                backgroundSize: '100% 100%',
                                backgroundRepeat: 'no-repeat',
                            }}
                        >
                            {/* Soft top & bottom roller cast shadows on parchment */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 top-0 h-14 z-0"
                                style={{
                                    background:
                                        'linear-gradient(to bottom, rgba(36, 17, 7, 0.34) 0%, rgba(36, 17, 7, 0.10) 55%, transparent 100%)',
                                }}
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-10 z-0"
                                style={{
                                    background:
                                        'linear-gradient(to top, rgba(36, 17, 7, 0.28) 0%, transparent 100%)',
                                }}
                            />

                            <div
                                className={`scroll-ink-reveal relative z-10 min-w-0 ${
                                    rolled ? 'opacity-0' : 'opacity-100'
                                }`}
                                style={{ animationDelay: `${delayMs + 220}ms` }}
                            >
                                {children}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Wooden Roller */}
            <div
                className={`guild-scroll-unroll scroll-bottom-roller relative z-20 w-full pointer-events-none select-none ${
                    rolled ? 'is-rolled' : ''
                }`}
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
