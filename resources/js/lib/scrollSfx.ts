let cachedCtx: AudioContext | null = null;
let rankUpSample: Promise<AudioBuffer> | null = null;

export function primeRankUpAudio(): void {
    const ctx = getAudioContext();
    if (ctx?.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
    }
    if (ctx) {
        rankUpSample ??= fetch('/landing/ui/class-level-up.mp3')
            .then((response) => {
                if (!response.ok) throw new Error('Rank up audio unavailable');
                return response.arrayBuffer();
            })
            .then((data) => ctx.decodeAudioData(data))
            .catch((error: unknown) => {
                rankUpSample = null;
                throw error;
            });
    }
}

export async function playRankUpSampleSfx(): Promise<(() => void) | null> {
    const ctx = getAudioContext();
    if (!ctx) return null;

    primeRankUpAudio();
    try {
        const buffer = await rankUpSample;
        if (!buffer) return null;
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        source.buffer = buffer;
        gain.gain.value = 0.68;
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start();
        return () => {
            try {
                source.stop();
            } catch {
                // Playback has already finished.
            }
        };
    } catch {
        return null;
    }
}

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

/**
 * Plays a gentle rising shimmer tone as the rank-up ritual charges up.
 */
export function playRankUpChargeSfx(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    try {
        const ctx = getAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const shimmer = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        shimmer.type = 'triangle';

        osc.frequency.setValueAtTime(196.0, now); // G3
        osc.frequency.exponentialRampToValueAtTime(392.0, now + 0.52); // G4

        shimmer.frequency.setValueAtTime(392.0, now);
        shimmer.frequency.exponentialRampToValueAtTime(784.0, now + 0.52);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.09, now + 0.36);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.56);

        osc.connect(gain);
        shimmer.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        shimmer.start(now);
        osc.stop(now + 0.58);
        shimmer.stop(now + 0.58);
    } catch {
        // Ignore audio errors on restricted devices/browsers
    }
}

/**
 * Plays a clear, resonant celebratory fanfare chord when a traveler promotes in rank.
 */
export function playRankUpSfx(mode: 'rpg' | 'normal' = 'rpg'): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    try {
        const ctx = getAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const master = ctx.createGain();
        master.gain.value = 0.55;
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -18;
        limiter.ratio.value = 5;
        master.connect(limiter);
        limiter.connect(ctx.destination);

        const impactBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.26), ctx.sampleRate);
        const impactData = impactBuffer.getChannelData(0);
        for (let i = 0; i < impactData.length; i++) {
            impactData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.045));
        }
        const impact = ctx.createBufferSource();
        impact.buffer = impactBuffer;
        const impactFilter = ctx.createBiquadFilter();
        impactFilter.type = 'lowpass';
        impactFilter.frequency.value = mode === 'rpg' ? 1800 : 2800;
        const impactGain = ctx.createGain();
        impactGain.gain.value = 0.22;
        impact.connect(impactFilter);
        impactFilter.connect(impactGain);
        impactGain.connect(master);
        impact.start(now);
        // Heroic fifth-to-octave RPG arpeggio or crisp cyber major-9th chime
        const arpeggio =
            mode === 'rpg'
                ? [293.66, 440.0, 587.33, 739.99, 880.0] // D4 - A4 - D5 - F#5 - A5
                : [392.0, 493.88, 587.33, 783.99, 987.77]; // G4 - B4 - D5 - G5 - B5

        // Warm bass foundation
        const bass = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(mode === 'rpg' ? 146.83 : 196.0, now);
        bassGain.gain.setValueAtTime(0.0001, now);
        bassGain.gain.linearRampToValueAtTime(0.14, now + 0.05);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
        bass.connect(bassGain);
        bassGain.connect(master);
        bass.start(now);
        bass.stop(now + 1.4);

        // Layered harmonic fanfare notes
        arpeggio.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const overtone = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = mode === 'rpg' ? 'triangle' : 'sine';
            overtone.type = 'sine';

            const start = now + idx * 0.085;
            const isFinal = idx === arpeggio.length - 1;
            const duration = isFinal ? 1.45 : 0.65;

            osc.frequency.setValueAtTime(freq, start);
            overtone.frequency.setValueAtTime(freq * 2, start);

            const peak = isFinal ? 0.16 : 0.115;
            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.linearRampToValueAtTime(peak, start + 0.028);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

            osc.connect(gain);
            overtone.connect(gain);
            gain.connect(master);

            osc.start(start);
            overtone.start(start);
            osc.stop(start + duration + 0.04);
            overtone.stop(start + duration + 0.04);
        });
    } catch {
        // Ignore audio errors on restricted devices/browsers
    }
}
