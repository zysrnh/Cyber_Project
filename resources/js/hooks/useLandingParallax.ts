import { useEffect, useRef } from 'react';

type Depth = 0.2 | 0.5 | 1 | 1.4;
type Layer = { node: HTMLElement; depth: Depth; delay: number; kind: string; originX: string; originY: string };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** One lightweight parallax scheduler for the vertical Normal landing page. */
export function useLandingParallax() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const root = ref.current;
        if (!root) return;
        const reduced = matchMedia('(prefers-reduced-motion: reduce)');
        const pointer = matchMedia('(hover: hover) and (pointer: fine)');
        const sections = Array.from(root.querySelectorAll<HTMLElement>('.folio-track > section'));
        const visible = new Set<HTMLElement>();
        const entered = new Map<HTMLElement, number>();
        const layers = new Map<HTMLElement, Layer[]>();
        const saved = new Map<HTMLElement, string | null>();
        let frame = 0;
        let previous = 0;
        let x = 0, y = 0, targetX = 0, targetY = 0;

        const add = (section: HTMLElement, selector: string, depth: Depth, kind = '') => {
            const found = Array.from(section.querySelectorAll<HTMLElement>(selector));
            found.forEach((node) => {
                saved.set(node, node.getAttribute('style'));
                node.dataset.parallaxLayer = '';
                const computed = getComputedStyle(node);
                const origin = computed.translate === 'none' ? ['0px', '0px'] : computed.translate.split(' ');
                layers.get(section)!.push({
                    node,
                    depth,
                    kind,
                    originX: origin[0],
                    originY: origin[1] ?? '0px',
                    delay: 0,
                });
            });
        };

        sections.forEach((section) => {
            layers.set(section, []);
            saved.set(section, section.getAttribute('style'));
            add(section, '.folio-signals, .folio-reticle, .npj-bg-orbit, .npj-watermark', 0.2, 'ornament');
            add(section, '.folio-art, .folio-dotfield, .folio-satellite, .folio-seal, .folio-ruler, .folio-radar, .npj-bg-dots', 0.5, 'ornament');
            add(section, '.folio-cross, .folio-spark, .folio-node, .folio-code-chip, .npj-bg-cross', 1.4, 'near');
        });

        const reset = () => {
            saved.forEach((style, node) => {
                if (style === null) node.removeAttribute('style');
                else node.setAttribute('style', style);
            });
        };

        const stop = () => {
            cancelAnimationFrame(frame);
            frame = 0;
            previous = 0;
        };

        const tick = (now: number) => {
            frame = 0;
            if (reduced.matches || document.hidden || !visible.size) return;
            const dt = previous ? Math.min(now - previous, 64) : 16;
            previous = now;
            const lerp = 1 - Math.exp(-dt / 110);
            x += ((pointer.matches ? targetX : 0) - x) * lerp;
            y += ((pointer.matches ? targetY : 0) - y) * lerp;
            const intensity = pointer.matches ? 1 : 0.35;
            const vh = Math.max(1, window.innerHeight);

            // Read geometry before writing styles.
            const geometry = Array.from(visible, (section) => ({
                section,
                rect: section.getBoundingClientRect(),
            }));

            geometry.forEach(({ section, rect }) => {
                const progress = clamp(-rect.top / Math.max(1, rect.height), -1, 1);
                const driftY = clamp((rect.top + rect.height / 2 - vh / 2) / vh, -1, 1);
                section.style.setProperty('--parallax-bg-x', `${(x * 0.2) * intensity}px`);
                section.style.setProperty('--parallax-bg-y', `${(y * 0.2 + driftY * -18) * intensity}px`);
                section.style.setProperty('--parallax-far-x', `${(x * 0.5) * intensity}px`);
                section.style.setProperty('--parallax-far-y', `${(y * 0.5 + progress * -28) * intensity}px`);

                for (const layer of layers.get(section)!) {
                    const { node, depth } = layer;
                    const mouseX = clamp(x * depth, -18, 18);
                    const mouseY = clamp(y * depth, -18, 18);
                    const dx = mouseX;
                    const dy = mouseY + driftY * -26 * depth;
                    node.style.translate = `calc(${layer.originX} + ${dx * intensity}px) calc(${layer.originY} + ${dy * intensity}px)`;
                }
            });

            if (pointer.matches && (Math.abs(targetX - x) > 0.05 || Math.abs(targetY - y) > 0.05)) {
                frame = requestAnimationFrame(tick);
            }
        };

        const start = () => {
            if (!frame && !reduced.matches && !document.hidden && visible.size) {
                frame = requestAnimationFrame(tick);
            }
        };

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const section = entry.target as HTMLElement;
                    if (entry.isIntersecting) {
                        if (!visible.has(section)) entered.set(section, performance.now());
                        visible.add(section);
                        section.dataset.inView = 'true';
                    } else {
                        visible.delete(section);
                        section.dataset.inView = 'false';
                    }
                });
                if (visible.size) start();
                else stop();
            },
            { root: null, threshold: 0.05 },
        );

        sections.forEach((section) => observer.observe(section));

        const move = (event: PointerEvent) => {
            if (!pointer.matches || event.pointerType !== 'mouse') return;
            targetX = clamp((event.clientX / Math.max(1, window.innerWidth) - 0.5) * 28, -14, 14);
            targetY = clamp((event.clientY / Math.max(1, window.innerHeight) - 0.5) * 28, -14, 14);
            start();
        };
        const leave = () => {
            targetX = 0;
            targetY = 0;
            start();
        };
        const onScroll = () => start();
        const change = () => {
            stop();
            reset();
            leave();
            x = 0;
            y = 0;
            root.dataset.parallax = reduced.matches ? 'off' : 'on';
            start();
        };
        const visibility = () => {
            if (document.hidden) stop();
            else start();
        };

        root.addEventListener('pointermove', move, { passive: true });
        root.addEventListener('pointerleave', leave);
        window.addEventListener('scroll', onScroll, { passive: true });
        reduced.addEventListener('change', change);
        pointer.addEventListener('change', change);
        document.addEventListener('visibilitychange', visibility);
        change();

        return () => {
            stop();
            observer.disconnect();
            reset();
            saved.forEach((_, node) => delete node.dataset.parallaxLayer);
            delete root.dataset.parallax;
            root.removeEventListener('pointermove', move);
            root.removeEventListener('pointerleave', leave);
            window.removeEventListener('scroll', onScroll);
            reduced.removeEventListener('change', change);
            pointer.removeEventListener('change', change);
            document.removeEventListener('visibilitychange', visibility);
        };
    }, []);

    return ref;
}
