import { Globe, Monitor, Apple, Terminal, Smartphone, Tablet } from 'lucide-react';
import { useInView } from '@/hooks/useInView';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';
import { QuestBoardPreview } from './QuestBoardPreview';

export interface FeaturesProps {
    mode: LandingMode;
}

const ROW_1_ICONS = [
    { name: 'Web', Icon: Globe },
    { name: 'Windows', Icon: Monitor },
    { name: 'macOS', Icon: Apple },
    { name: 'Linux', Icon: Terminal },
];

const ROW_2_ICONS = [
    { name: 'iPhone', Icon: Smartphone },
    { name: 'Android', Icon: Smartphone },
    { name: 'iPad', Icon: Tablet },
];

export function Features({ mode }: FeaturesProps) {
    const { ref, inView } = useInView<HTMLElement>(0.22);

    return (
        <section
            id="features"
            ref={ref}
            className="relative min-h-screen w-full overflow-hidden snap-start flex items-center py-24 px-6 md:px-12"
            style={{
                background:
                    'radial-gradient(ellipse 90% 80% at 68% 50%, var(--l-night-2) 0%, var(--l-night) 72%)',
            }}
        >
            <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 items-center">
                {/* Left 40% (5 cols) */}
                <div className="md:col-span-5 space-y-5">
                    <p
                        className={`text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--l-magenta-light)] transition-all duration-500 ${
                            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`}
                    >
                        {pickText(landingContent.features.eyebrow, mode)}
                    </p>

                    <h2
                        className={`font-cinzel font-semibold uppercase text-white leading-[1.05] tracking-[0.08em] transition-all duration-500 delay-[120ms] ${
                            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`}
                        style={{ fontSize: 'clamp(32px, 4.5vw, 56px)' }}
                    >
                        {pickText(landingContent.features.heading, mode)}
                    </h2>

                    <p
                        className={`text-[13px] leading-[1.7] text-[var(--l-text-dim)] max-w-[380px] transition-all duration-500 delay-[240ms] ${
                            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`}
                    >
                        {pickText(landingContent.features.body, mode)}
                    </p>

                    {/* Two neat rows of platform icons */}
                    <div
                        className={`pt-2 space-y-2.5 transition-all duration-500 delay-[360ms] ${
                            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                        }`}
                    >
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            {ROW_1_ICONS.map(({ name, Icon }) => (
                                <div
                                    key={name}
                                    className="inline-flex items-center gap-1.5 text-xs text-white/85"
                                >
                                    <Icon className="h-4 w-4 text-white" aria-hidden="true" />
                                    <span>{name}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            {ROW_2_ICONS.map(({ name, Icon }) => (
                                <div
                                    key={name}
                                    className="inline-flex items-center gap-1.5 text-xs text-white/85"
                                >
                                    <Icon className="h-4 w-4 text-white" aria-hidden="true" />
                                    <span>{name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right 60% (7 cols) — Interactive Quest Board Preview */}
                <div
                    className={`md:col-span-7 relative flex items-center justify-center transition-all duration-700 ${
                        inView ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10'
                    }`}
                >
                    <QuestBoardPreview mode={mode} />
                </div>
            </div>
        </section>
    );
}
