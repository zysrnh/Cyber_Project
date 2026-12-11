import { useEffect, useRef, useState } from 'react';

export interface NightFlashlightProps {
    active: boolean;
    reducedMotion?: boolean;
}

export function NightFlashlight({ active, reducedMotion = false }: NightFlashlightProps) {
    const overlayRef = useRef<HTMLDivElement | null>(null);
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
        if (!overlayEl) return;

        let rafId = 0;
        let hasMoved = false;
        let targetX = window.innerWidth * 0.5;
        let targetY = window.innerHeight * 0.5;
        let curX = targetX;
        let curY = targetY;

        const applyPos = (x: number, y: number) => {
            overlayEl.style.setProperty('--fx', `${x.toFixed(1)}px`);
            overlayEl.style.setProperty('--fy', `${y.toFixed(1)}px`);
        };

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
            setEnabled(!event.matches);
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
            className={`pointer-events-none fixed inset-0 z-40 transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                active && enabled ? 'opacity-100' : 'opacity-0'
            }`}
            style={{
                background:
                    'radial-gradient(circle at var(--fx, 50%) var(--fy, 50%), rgba(255, 224, 155, 0.08) 0px, rgba(255, 224, 155, 0.03) 110px, rgba(10, 7, 13, 0.08) 210px, rgba(10, 7, 13, 0.24) 340px, rgba(8, 6, 12, 0.36) 480px)',
            }}
        />
    );
}
