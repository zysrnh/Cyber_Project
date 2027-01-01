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
 * Plays a very soft, airy parchment scroll brush synthesized via Web Audio API.
 */
export function playScrollSfx(direction: 'open' | 'flip' = 'flip'): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    try {
        const ctx = getAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const duration = direction === 'open' ? 0.36 : 0.24;
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < sampleCount; i++) {
            const p = i / sampleCount;
            // Gentle slow swell — zero sharp transient/slap
            const env = Math.sin(Math.PI * p) ** 1.8;
            data[i] = (Math.random() * 2 - 1) * env * 0.5;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(1400, now);

        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(0.8, now);
        bp.frequency.setValueAtTime(direction === 'open' ? 1800 : 2100, now);
        bp.frequency.linearRampToValueAtTime(direction === 'open' ? 2800 : 3000, now + duration * 0.7);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(direction === 'open' ? 0.065 : 0.048, now + duration * 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        noise.connect(hp);
        hp.connect(bp);
        bp.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + duration + 0.02);
    } catch {
        // Ignore audio errors on restricted devices/browsers
    }
}

/**
 * Plays a gentle, whisper-soft paper page-turn sound (airy rustle, no slap).
 */
export function playBookFlipSfx(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    try {
        const ctx = getAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const duration = 0.28;
        const sampleCount = Math.floor(ctx.sampleRate * duration);
        const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < sampleCount; i++) {
            const p = i / sampleCount;
            // Smooth airy curve — gradual lift and soft settle
            const env = Math.pow(Math.sin(Math.PI * p), 2.1);
            data[i] = (Math.random() * 2 - 1) * env * 0.45;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        // High-pass removes muddy low-end thump that sounded like a slap
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(2200, now);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(5200, now);
        lp.frequency.linearRampToValueAtTime(3400, now + duration);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.055, now + 0.11);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        noise.connect(hp);
        hp.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        noise.start(now);
        noise.stop(now + duration + 0.02);
    } catch {
        // Ignore audio errors on restricted devices/browsers
    }
}
