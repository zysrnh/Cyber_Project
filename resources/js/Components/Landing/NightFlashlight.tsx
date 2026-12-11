import { useEffect, useRef, useState } from 'react';

export interface NightFlashlightProps {
    active: boolean;
    reducedMotion?: boolean;
}

const GLOW_RADIUS = 170;

export function NightFlashlight({ active, reducedMotion = false }: NightFlashlightProps) {
    const overlayRef = useRef<HTMLDivElement | null>(null);
    const beamRef = useRef<HTMLDivElement | null>(null);
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        if (!active) {
            setEnabled(false);
            return;
        }

        const coarseMq = window.matchMedia('(pointer: coarse)');
        if (coarseMq.matches) {
            setEnabled(false);
            return;
        }

        const overlayEl = overlayRef.current;
        const beamEl = beamRef.current;
        if (!overlayEl || !beamEl) return;

        let rafId = 0;
        let hasMoved = false;
        let targetX = window.innerWidth * 0.5;
        let targetY = window.innerHeight * 0.5;
        let curX = targetX;
        let curY = targetY;

        const applyPos = (x: number, y: number) => {
            overlayEl.style.setProperty('--fx', `${x.toFixed(1)}px`);
            overlayEl.style.setProperty('--fy', `${y.toFixed(1)}px`);
            beamEl.style.transform = `translate3d(${(x - GLOW_RADIUS).toFixed(1)}px, ${(y - GLOW_RADIUS).toFixed(1)}px, 0)`;
        };

        // Start smoothly centered until first mouse movement
        applyPos(curX, curY);
        setEnabled(true);

        const tick = () => {
            const ease = 0.24;
            const dx = targetX - curX;
            const dy = targetY - curY;

            if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
                curX = targetX;
                curY = targetY;
                applyPos(curX, curY);
                rafId = 0;
                return;
            }

            curX += dx * ease;
            curY += dy * ease;
            applyPos(curX, curY);
            rafId = window.requestAnimationFrame(tick);
        };

        const handleMouseMove = (event: MouseEvent) => {
            targetX = event.clientX;
            targetY = event.clientY;

            if (!hasMoved) {
                hasMoved = true;
                curX = targetX;
                curY = targetY;
                applyPos(curX, curY);
                return;
            }

            if (reducedMotion) {
                curX = targetX;
                curY = targetY;
                applyPos(curX, curY);
                return;
            }

            if (!rafId) {
                rafId = window.requestAnimationFrame(tick);
            }
        };

        const handleMouseLeave = () => {
            targetX = window.innerWidth * 0.5;
            targetY = window.innerHeight * 0.5;
            if (reducedMotion) {
                curX = targetX;
                curY = targetY;
                applyPos(curX, curY);
            } else if (!rafId) {
                rafId = window.requestAnimationFrame(tick);
            }
        };

        const handleCoarseChange = (event: MediaQueryListEvent) => {
            if (event.matches) {
                setEnabled(false);
            } else {
                setEnabled(true);
            }
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        document.addEventListener('mouseleave', handleMouseLeave);
        coarseMq.addEventListener('change', handleCoarseChange);

        return () => {
            if (rafId) window.cancelAnimationFrame(rafId);
            window.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseleave', handleMouseLeave);
            coarseMq.removeEventListener('change', handleCoarseChange);
        };
    }, [active, reducedMotion]);

    return (
        <div
            ref={overlayRef}
            aria-hidden="true"
            className={`pointer-events-none fixed inset-0 z-40 overflow-hidden transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                active && enabled ? 'opacity-100' : 'opacity-0'
            }`}
        >
            {/* Punched-out night darkness surrounding the cursor flashlight beam */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at var(--fx, 50%) var(--fy, 50%), rgba(6, 5, 13, 0) 0px, rgba(6, 5, 13, 0.06) 95px, rgba(6, 5, 13, 0.38) 175px, rgba(6, 5, 13, 0.68) 270px, rgba(5, 4, 11, 0.78) 380px)',
                }}
            />

            {/* Subtle warm beam light inside the illuminated spot */}
            <div
                ref={beamRef}
                className="absolute left-0 top-0 h-[340px] w-[340px] will-change-transform"
            >
                <div
                    className="absolute inset-0 rounded-full"
                    style={{
                        mixBlendMode: 'soft-light',
                        background:
                            'radial-gradient(circle, rgba(255, 240, 198, 0.55) 0%, rgba(242, 196, 118, 0.25) 45%, transparent 72%)',
                    }}
                />
                <div
                    className="absolute left-1/2 top-1/2 h-[200px] w-[200px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                        mixBlendMode: 'screen',
                        background:
                            'radial-gradient(circle, rgba(255, 228, 165, 0.16) 0%, rgba(240, 181, 105, 0.07) 48%, transparent 74%)',
                    }}
                />
            </div>
        </div>
    );
}
