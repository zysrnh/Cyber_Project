import { useEffect, useRef } from 'react';

type Depth = 0.2 | 0.5 | 1 | 1.4;
type Layer = { node: HTMLElement; depth: Depth; delay: number; kind: string; originX: string; originY: string };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/** One scheduler for the entire slide deck. Motion composes with card transforms. */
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
        let hovered: HTMLElement | null = null;

        const add = (section: HTMLElement, selector: string, depth: Depth, kind = '') => {
            const found = Array.from(section.querySelectorAll<HTMLElement>(selector));
            found.forEach((node, index) => {
                saved.set(node, node.getAttribute('style'));
                node.dataset.parallaxLayer = '';
                const computed = getComputedStyle(node);
                const origin = computed.translate === 'none' ? ['0px', '0px'] : computed.translate.split(' ');
                layers.get(section)!.push({
                    node, depth, kind,
                    originX: origin[0],
                    originY: origin[1] ?? '0px',
                    delay: kind === 'feature' ? index * 100 : kind === 'cta' ? 550 : 0,
                });
            });
        };
        sections.forEach(section => {
            layers.set(section, []);
            saved.set(section, section.getAttribute('style'));
            add(section, '.folio-signals, .folio-reticle, .npj-bg-orbit, .npj-watermark', 0.2, 'ornament');
            add(section, '.folio-art, .folio-dotfield, .folio-satellite, .folio-seal, .folio-ruler, .folio-radar, .npj-bg-dots', 0.5, 'ornament');
            add(section, '.folio-cross, .folio-spark, .folio-node, .folio-code-chip, .npj-bg-cross', 1.4, 'near');
            add(section, '.folio-wordmark-stage h1', 1, 'title');
            add(section, '.folio-features .folio-intro', 1);
            add(section, '.folio-features article', 1, 'feature');
            add(section, '.folio-classes > section > div > header, .landing-card-stage, .folio-card-controls', 1);
            add(section, '.folio-end .folio-intro > :not(.folio-action), .folio-end footer', 1, 'gather');
            add(section, '.folio-end .folio-action', 1, 'cta');
        });

        const reset = () => {
            saved.forEach((style, node) => {
                if (style === null) node.removeAttribute('style');
                else node.setAttribute('style', style);
            });
        };
        const stop = () => { cancelAnimationFrame(frame); frame = 0; previous = 0; };
        const tick = (now: number) => {
            frame = 0;
            if (reduced.matches || document.hidden || !visible.size) return;
            const dt = previous ? Math.min(now - previous, 64) : 16;
            previous = now;
            const lerp = 1 - Math.exp(-dt / 110);
            x += ((pointer.matches ? targetX : 0) - x) * lerp;
            y += ((pointer.matches ? targetY : 0) - y) * lerp;
            const intensity = pointer.matches ? 1 : 0.35;
            const bounds = root.getBoundingClientRect();
            // Read geometry before writing styles.
            const geometry = Array.from(visible, section => ({ section, rect: section.getBoundingClientRect() }));
            geometry.forEach(({ section, rect }) => {
                const progress = clamp((rect.left - bounds.left) / bounds.width, -1, 1);
                const scroll = section.scrollTop / Math.max(1, rect.height);
                const elapsed = now - (entered.get(section) ?? now);
                section.style.setProperty('--parallax-bg-x', `${(x * 0.2 + progress * 24) * intensity}px`);
                section.style.setProperty('--parallax-bg-y', `${(y * 0.2 - scroll * 24) * intensity}px`);
                section.style.setProperty('--parallax-far-x', `${(x * 0.5 + progress * 60) * intensity}px`);
                section.style.setProperty('--parallax-far-y', `${(y * 0.5 - scroll * 45) * intensity}px`);
                for (const layer of layers.get(section)!) {
                    const { node, depth, kind, delay } = layer;
                    const entrance = clamp((elapsed - delay) / 650, 0, 1);
                    const remaining = (1 - entrance) ** 3;
                    const mouseX = clamp(x * depth, -20, 20);
                    const mouseY = clamp(y * depth, -20, 20);
                    let dx = mouseX + progress * 100 * depth;
                    let dy = mouseY - scroll * 65 * depth;
                    let opacity = 1;
                    let scale = 1;
                    if (kind === 'title') {
                        dy -= Math.abs(progress) * 85;
                        opacity = 1 - Math.abs(progress) * 0.85;
                    }
                    if (kind === 'ornament') scale += Math.abs(progress) * 0.12;
                    if (kind === 'feature') {
                        dy += remaining * (24 + delay * 0.035);
                        scale -= remaining * 0.05;
                        opacity = 1 - remaining;
                    }
                    if (kind === 'gather' || kind === 'cta') {
                        dx += remaining * (kind === 'gather' ? 35 : -25);
                        dy += remaining * 22;
                        opacity = 1 - remaining;
                    }
                    node.style.translate = `calc(${layer.originX} + ${dx * intensity}px) calc(${layer.originY} + ${dy * intensity}px)`;
                    node.style.scale = String(1 + (scale - 1) * intensity);
                    // Keep theme and watermark opacity in CSS for layers that only move.
                    if (kind === 'title' || kind === 'feature' || kind === 'gather' || kind === 'cta') {
                        node.style.opacity = String(opacity);
                    }
                    if (kind === 'feature') {
                        node.style.rotate = hovered === node && pointer.matches ? `${-y} ${x} 0 2deg` : '0deg';
                    }
                }
            });
            frame = requestAnimationFrame(tick);
        };
        const start = () => {
            if (!frame && !reduced.matches && !document.hidden && visible.size) frame = requestAnimationFrame(tick);
        };
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                const section = entry.target as HTMLElement;
                if (entry.isIntersecting) {
                    if (!visible.has(section)) entered.set(section, performance.now());
                    visible.add(section);
                } else visible.delete(section);
            });
            if (visible.size) start(); else stop();
        }, { root, threshold: 0 });
        sections.forEach(section => observer.observe(section));
        const move = (event: PointerEvent) => {
            if (!pointer.matches || event.pointerType !== 'mouse') return;
            const rect = root.getBoundingClientRect();
            targetX = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 28, -14, 14);
            targetY = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 28, -14, 14);
            hovered = (event.target as Element).closest('.folio-features article');
        };
        const leave = () => { targetX = 0; targetY = 0; hovered = null; };
        const change = () => {
            stop(); reset(); leave(); x = 0; y = 0;
            root.dataset.parallax = reduced.matches ? 'off' : 'on';
            start();
        };
        const visibility = () => { if (document.hidden) stop(); else start(); };
        root.addEventListener('pointermove', move, { passive: true });
        root.addEventListener('pointerleave', leave);
        reduced.addEventListener('change', change);
        pointer.addEventListener('change', change);
        document.addEventListener('visibilitychange', visibility);
        change();
        return () => {
            stop(); observer.disconnect(); reset();
            saved.forEach((_, node) => delete node.dataset.parallaxLayer);
            delete root.dataset.parallax;
            root.removeEventListener('pointermove', move);
            root.removeEventListener('pointerleave', leave);
            reduced.removeEventListener('change', change);
            pointer.removeEventListener('change', change);
            document.removeEventListener('visibilitychange', visibility);
        };
    }, []);
    return ref;
}
