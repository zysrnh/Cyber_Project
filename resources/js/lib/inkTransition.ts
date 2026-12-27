import type React from 'react';

// Keep the same curve commands in each frame so the browser interpolates the ink edge.
function inkFrames(x: number, y: number): Keyframe[] {
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const size = Math.min(innerWidth, innerHeight);
    const samples = 256;

    return Array.from({ length: 13 }, (_, frame) => {
        const t = frame / 12;
        // Fade the ripples at both ends to start at a point and cover every corner.
        const amplitude = size * 0.075 * Math.sin(Math.PI * t);
        const points = Array.from({ length: samples }, (_, i) => {
            const a = (i / samples) * 2 * Math.PI;
            const ripple =
                Math.sin(9 * a + 5 * t) +
                0.55 * Math.cos(23 * a - 8 * t) +
                0.38 * Math.sin(47 * a + 11 * t) +
                0.26 * Math.cos(89 * a - 14 * t);
            const r = (radius + 48) * t + amplitude * ripple;
            const angle = a + 0.035 * Math.sin(17 * a + 6 * t) * Math.sin(Math.PI * t);
            return [x + r * Math.cos(angle), y + r * Math.sin(angle)];
        });

        const midpoint = (i: number) => {
            const [ax, ay] = points[i];
            const [bx, by] = points[(i + 1) % samples];
            return `${((ax + bx) / 2).toFixed(1)} ${((ay + by) / 2).toFixed(1)}`;
        };
        const curves = points.map(
            ([px, py], i) => `Q${px.toFixed(1)} ${py.toFixed(1)} ${midpoint(i)}`,
        );
        return { clipPath: `path("M${midpoint(samples - 1)}${curves.join('')}Z")` };
    });
}

/**
 * Runs a View Transition ink/circle reveal expanding from the clicked toggle button.
 */
export async function runInkViewTransition(
    event: React.MouseEvent<HTMLButtonElement> | undefined,
    applySwitch: () => void,
    duration = 1550,
    shape: 'ink' | 'circle' = 'ink',
    reducedMotion = false,
): Promise<void> {
    const root = document.documentElement;
    if (root.classList.contains('ink-mode-transition')) return;

    if (reducedMotion || !document.startViewTransition) {
        applySwitch();
        return;
    }

    const rect = event?.currentTarget?.getBoundingClientRect?.();
    const x = rect ? rect.left + rect.width / 2 : event?.clientX || window.innerWidth - 64;
    const y = rect ? rect.top + rect.height / 2 : event?.clientY || 36;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 4;
    const frames =
        shape === 'ink'
            ? inkFrames(x, y)
            : [
                  { clipPath: `circle(0px at ${x}px ${y}px)` },
                  { clipPath: `circle(${radius}px at ${x}px ${y}px)` },
              ];

    root.classList.add('ink-mode-transition');
    const transition = document.startViewTransition(applySwitch);
    let reveal: Animation | undefined;
    try {
        await transition.ready;
        reveal = root.animate(frames, {
            duration,
            easing: 'cubic-bezier(0.32, 0.08, 0.24, 1)',
            fill: 'forwards',
            pseudoElement: '::view-transition-new(root)',
        });
    } catch {
        transition.skipTransition();
    } finally {
        await transition.finished.catch(() => {});
        reveal?.cancel();
        root.classList.remove('ink-mode-transition');
    }
}
