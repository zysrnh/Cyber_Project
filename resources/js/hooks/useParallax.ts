import { useEffect, useState } from 'react';

export interface ParallaxState {
    scrollY: number;
    mouseX: number;
    mouseY: number;
    reducedMotion: boolean;
}

export function useParallax(): ParallaxState {
    const [state, setState] = useState<ParallaxState>({
        scrollY: 0,
        mouseX: 0,
        mouseY: 0,
        reducedMotion: false,
    });

    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        const updateMotion = () => {
            setState((prev) => ({ ...prev, reducedMotion: mediaQuery.matches }));
        };
        updateMotion();

        if (mediaQuery.matches) {
            mediaQuery.addEventListener('change', updateMotion);
            return () => mediaQuery.removeEventListener('change', updateMotion);
        }

        let frameId = 0;
        let nextScrollY = window.scrollY;
        let nextMouseX = 0;
        let nextMouseY = 0;

        const flush = () => {
            frameId = 0;
            setState((prev) => ({
                ...prev,
                scrollY: nextScrollY,
                mouseX: nextMouseX,
                mouseY: nextMouseY,
            }));
        };

        const schedule = () => {
            if (!frameId) {
                frameId = window.requestAnimationFrame(flush);
            }
        };

        const handleScroll = () => {
            nextScrollY = window.scrollY;
            schedule();
        };

        const handleMouseMove = (event: MouseEvent) => {
            const normX = event.clientX / window.innerWidth - 0.5;
            const normY = event.clientY / window.innerHeight - 0.5;
            nextMouseX = normX * 28; // max +-14px
            nextMouseY = normY * 28;
            schedule();
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        mediaQuery.addEventListener('change', updateMotion);

        return () => {
            if (frameId) window.cancelAnimationFrame(frameId);
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('mousemove', handleMouseMove);
            mediaQuery.removeEventListener('change', updateMotion);
        };
    }, []);

    return state;
}
