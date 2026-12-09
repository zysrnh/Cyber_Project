import { useEffect, useState } from 'react';

interface CloudPuff {
    className: string;
    gradient: string;
}

const LEFT_BACK_PUFFS: CloudPuff[] = [
    {
        className: '-top-[14%] -left-[8%] h-[52%] w-[92%]',
        gradient:
            'radial-gradient(ellipse at 45% 48%, rgba(252,218,196,0.9) 0%, rgba(242,181,176,0.68) 34%, rgba(212,168,194,0.28) 58%, transparent 74%)',
    },
    {
        className: 'top-[4%] left-[22%] h-[44%] w-[86%]',
        gradient:
            'radial-gradient(ellipse at 48% 50%, rgba(248,205,190,0.86) 0%, rgba(226,174,192,0.58) 36%, rgba(182,150,188,0.22) 58%, transparent 74%)',
    },
    {
        className: 'top-[24%] -left-[10%] h-[50%] w-[95%]',
        gradient:
            'radial-gradient(ellipse at 46% 50%, rgba(216,174,204,0.88) 0%, rgba(168,142,186,0.62) 36%, rgba(110,90,142,0.24) 58%, transparent 74%)',
    },
    {
        className: 'top-[34%] left-[28%] h-[42%] w-[78%]',
        gradient:
            'radial-gradient(ellipse at 50% 50%, rgba(235,190,202,0.82) 0%, rgba(180,152,190,0.5) 38%, transparent 72%)',
    },
    {
        className: 'top-[52%] -left-[6%] h-[56%] w-[96%]',
        gradient:
            'radial-gradient(ellipse at 46% 52%, rgba(92,72,120,0.92) 0%, rgba(56,42,84,0.68) 38%, rgba(34,24,56,0.28) 60%, transparent 75%)',
    },
    {
        className: 'top-[62%] left-[24%] h-[48%] w-[82%]',
        gradient:
            'radial-gradient(ellipse at 48% 52%, rgba(74,56,102,0.88) 0%, rgba(42,31,69,0.58) 40%, transparent 74%)',
    },
];

const RIGHT_BACK_PUFFS: CloudPuff[] = [
    {
        className: '-top-[14%] -right-[8%] h-[52%] w-[92%]',
        gradient:
            'radial-gradient(ellipse at 55% 48%, rgba(252,222,198,0.9) 0%, rgba(242,181,176,0.68) 34%, rgba(212,168,194,0.28) 58%, transparent 74%)',
    },
    {
        className: 'top-[6%] right-[22%] h-[44%] w-[86%]',
        gradient:
            'radial-gradient(ellipse at 52% 50%, rgba(248,205,190,0.86) 0%, rgba(226,174,192,0.58) 36%, rgba(182,150,188,0.22) 58%, transparent 74%)',
    },
    {
        className: 'top-[24%] -right-[10%] h-[50%] w-[95%]',
        gradient:
            'radial-gradient(ellipse at 54% 50%, rgba(216,174,204,0.88) 0%, rgba(168,142,186,0.62) 36%, rgba(110,90,142,0.24) 58%, transparent 74%)',
    },
    {
        className: 'top-[32%] right-[28%] h-[42%] w-[78%]',
        gradient:
            'radial-gradient(ellipse at 50% 50%, rgba(235,190,202,0.82) 0%, rgba(180,152,190,0.5) 38%, transparent 72%)',
    },
    {
        className: 'top-[52%] -right-[6%] h-[56%] w-[96%]',
        gradient:
            'radial-gradient(ellipse at 54% 52%, rgba(92,72,120,0.92) 0%, rgba(56,42,84,0.68) 38%, rgba(34,24,56,0.28) 60%, transparent 75%)',
    },
    {
        className: 'top-[62%] right-[24%] h-[48%] w-[82%]',
        gradient:
            'radial-gradient(ellipse at 52% 52%, rgba(74,56,102,0.88) 0%, rgba(42,31,69,0.58) 40%, transparent 74%)',
    },
];

const LEFT_FRONT_PUFFS: CloudPuff[] = [
    {
        className: '-top-[10%] -left-[12%] h-[48%] w-[88%]',
        gradient:
            'radial-gradient(ellipse at 44% 48%, rgba(255,228,208,0.82) 0%, rgba(242,181,176,0.56) 36%, transparent 72%)',
    },
    {
        className: 'top-[18%] left-[12%] h-[46%] w-[84%]',
        gradient:
            'radial-gradient(ellipse at 48% 50%, rgba(236,192,204,0.78) 0%, rgba(186,154,192,0.48) 38%, transparent 72%)',
    },
    {
        className: 'top-[42%] -left-[8%] h-[48%] w-[90%]',
        gradient:
            'radial-gradient(ellipse at 46% 52%, rgba(146,122,168,0.82) 0%, rgba(84,64,112,0.54) 40%, transparent 74%)',
    },
    {
        className: 'top-[58%] left-[16%] h-[50%] w-[82%]',
        gradient:
            'radial-gradient(ellipse at 48% 54%, rgba(62,46,90,0.86) 0%, rgba(27,20,48,0.58) 42%, transparent 74%)',
    },
];

const RIGHT_FRONT_PUFFS: CloudPuff[] = [
    {
        className: '-top-[10%] -right-[12%] h-[48%] w-[88%]',
        gradient:
            'radial-gradient(ellipse at 56% 48%, rgba(255,228,208,0.82) 0%, rgba(242,181,176,0.56) 36%, transparent 72%)',
    },
    {
        className: 'top-[18%] right-[12%] h-[46%] w-[84%]',
        gradient:
            'radial-gradient(ellipse at 52% 50%, rgba(236,192,204,0.78) 0%, rgba(186,154,192,0.48) 38%, transparent 72%)',
    },
    {
        className: 'top-[42%] -right-[8%] h-[48%] w-[90%]',
        gradient:
            'radial-gradient(ellipse at 54% 52%, rgba(146,122,168,0.82) 0%, rgba(84,64,112,0.54) 40%, transparent 74%)',
    },
    {
        className: 'top-[58%] right-[16%] h-[50%] w-[82%]',
        gradient:
            'radial-gradient(ellipse at 52% 54%, rgba(62,46,90,0.86) 0%, rgba(27,20,48,0.58) 42%, transparent 74%)',
    },
];

function CloudBank({ className, puffs }: { className: string; puffs: CloudPuff[] }) {
    return (
        <div className={`${className} will-change-transform`}>
            {puffs.map((puff, index) => (
                <div
                    key={index}
                    className={`absolute rounded-full ${puff.className}`}
                    style={{ background: puff.gradient }}
                />
            ))}
        </div>
    );
}

export function CloudEntranceOverlay() {
    const [visible, setVisible] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });

    useEffect(() => {
        if (!visible) return;

        const timer = window.setTimeout(() => {
            setVisible(false);
        }, 1950);

        return () => window.clearTimeout(timer);
    }, [visible]);

    if (!visible) return null;

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
        >
            {/* Soft atmospheric dusk veil & subtle focus reveal */}
            <div
                className="cloud-backdrop-fade absolute inset-0 backdrop-blur-[5px]"
                style={{
                    background:
                        'linear-gradient(180deg, rgba(247,203,188,0.52) 0%, rgba(201,163,196,0.48) 46%, rgba(36,26,60,0.68) 100%)',
                }}
            />

            {/* Back mist banks (wider & softer, slower parallax) */}
            <CloudBank
                className="cloud-part-left-back absolute inset-y-0 -left-[18%] w-[84%] blur-[46px] md:blur-[64px]"
                puffs={LEFT_BACK_PUFFS}
            />
            <CloudBank
                className="cloud-part-right-back absolute inset-y-0 -right-[18%] w-[84%] blur-[46px] md:blur-[64px]"
                puffs={RIGHT_BACK_PUFFS}
            />

            {/* Front cloud puffs (brighter sunlit wisps, faster parting) */}
            <CloudBank
                className="cloud-part-left-front absolute inset-y-0 -left-[14%] w-[76%] blur-[34px] md:blur-[48px]"
                puffs={LEFT_FRONT_PUFFS}
            />
            <CloudBank
                className="cloud-part-right-front absolute inset-y-0 -right-[14%] w-[76%] blur-[34px] md:blur-[48px]"
                puffs={RIGHT_FRONT_PUFFS}
            />
        </div>
    );
}
