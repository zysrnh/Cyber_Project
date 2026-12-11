import { useEffect, useRef, useState } from 'react';

export interface NightFlashlightProps {
    active: boolean;
    reducedMotion?: boolean;
}

const GLOW_RADIUS = 190;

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
            {/* Soft warm-umber dim outside the beam so lanterns & candles keep shining */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at var(--fx, 50%) var(--fy, 50%), rgba(18, 12, 16, 0) 0px, rgba(18, 12, 16, 0.03) 130px, rgba(18, 12, 16, 0.14) 220px, rgba(18, 12, 16, 0.28) 340px)',
                }}
            />

            {/* Warm golden-amber flashlight spotlight inside the beam */}
            <div
                ref={beamRef}
                className="absolute left-0 top-0 h-[380px] w-[380px] will-change-transform"
            >
                <div
                    className="absolute inset-0 rounded-full"
                    style={{
                        mixBlendMode: 'soft-light',
                        background:
                            'radial-gradient(circle, rgba(255, 236, 185, 0.65) 0%, rgba(242, 196, 118, 0.32) 45%, transparent 72%)',
                    }}
                />
                <div
                    className="absolute left-1/2 top-1/2 h-[240px] w-[240px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                    style={{
                        mixBlendMode: 'screen',
                        background:
                            'radial-gradient(circle, rgba(247, 212, 117, 0.20) 0%, rgba(240, 181, 105, 0.08) 50%, transparent 74%)',
                    }}
                />
            </div>
        </div>
    );
}
