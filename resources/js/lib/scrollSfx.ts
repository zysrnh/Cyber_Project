let cachedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!cachedCtx) {
        cachedCtx = new AudioCtx();
    }
    if (cachedCtx.state === 'suspended') {
        void cachedCtx.resume().catch(() => undefined);
    }
    return cachedCtx;
}

/**
 * Plays a short, subtle parchment scroll unroll + soft wooden roller tap
 * synthesized via Web Audio API (no external audio download required).
 */
export function playScrollSfx(direction: 'open' | 'flip' = 'flip'): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    try {
        const ctx = getAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const duration = direction === 'open' ? 0.34 : 0.22;

        // 1. Filtered noise burst mimicking parchment fibers unrolling
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        let lastOut = 0;
        for (let i = 0; i < sampleCount; i++) {
            const white = Math.random() * 2 - 1;
            // Slightly softened noise texture (pseudo-pink)
            lastOut = (lastOut + 0.08 * white) / 1.08;
            data[i] = lastOut * 2.8;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(1.15, now);
        if (direction === 'open') {
            filter.frequency.setValueAtTime(900, now);
            filter.frequency.exponentialRampToValueAtTime(2200, now + duration * 0.65);
            filter.frequency.exponentialRampToValueAtTime(1100, now + duration);
        } else {
            filter.frequency.setValueAtTime(1200, now);
            filter.frequency.exponentialRampToValueAtTime(2600, now + duration * 0.55);
            filter.frequency.exponentialRampToValueAtTime(1400, now + duration);
        }

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(direction === 'open' ? 0.22 : 0.16, now + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + duration + 0.02);

        // 2. Gentle muted wooden roller tap near the end of unroll
        const tapStart = now + duration * 0.72;
        const osc = ctx.createOscillator();
        const tapGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(195, tapStart);
        osc.frequency.exponentialRampToValueAtTime(95, tapStart + 0.055);

        tapGain.gain.setValueAtTime(0.0001, tapStart);
        tapGain.gain.exponentialRampToValueAtTime(0.035, tapStart + 0.008);
        tapGain.gain.exponentialRampToValueAtTime(0.0001, tapStart + 0.065);

        osc.connect(tapGain);
        tapGain.connect(ctx.destination);
        osc.start(tapStart);
        osc.stop(tapStart + 0.075);
    } catch {
        // Ignore audio errors on restricted devices/browsers
    }
}

/**
 * Plays a crisp, light book page-turn sound synthesized via Web Audio API.
 */
export function playBookFlipSfx(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    try {
        const ctx = getAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const duration = 0.19;
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        let lastOut = 0;
        for (let i = 0; i < sampleCount; i++) {
            const white = Math.random() * 2 - 1;
            lastOut = (lastOut + 0.18 * white) / 1.18;
            // Quick paper flutter envelope with a crisp middle snap
            const p = i / sampleCount;
            const env = Math.sin(Math.PI * p) ** 1.3;
            data[i] = lastOut * 3.1 * env;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(1.4, now);
        filter.frequency.setValueAtTime(1500, now);
        filter.frequency.exponentialRampToValueAtTime(3400, now + duration * 0.45);
        filter.frequency.exponentialRampToValueAtTime(1600, now + duration);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.24, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + duration + 0.02);
    } catch {
        // Ignore audio errors on restricted devices/browsers
    }
}
