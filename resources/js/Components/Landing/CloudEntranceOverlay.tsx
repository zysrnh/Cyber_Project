import { useEffect, useState } from 'react';

interface CloudPuff {
    className: string;
    gradient: string;
}

const LEFT_BACK_PUFFS: CloudPuff[] = [
    {
        className: '-top-[16%] -left-[10%] h-[58%] w-[98%]',
        gradient:
            'radial-gradient(ellipse at 44% 48%, rgba(255,226,188,0.92) 0%, rgba(247,188,144,0.72) 24%, rgba(224,146,118,0.38) 46%, rgba(181,114,104,0.12) 62%, transparent 74%)',
    },
    {
        className: 'top-[2%] left-[18%] h-[50%] w-[90%]',
        gradient:
            'radial-gradient(ellipse at 48% 50%, rgba(252,212,172,0.88) 0%, rgba(235,164,126,0.62) 26%, rgba(196,126,102,0.28) 48%, rgba(142,88,72,0.08) 64%, transparent 74%)',
    },
    {
        className: 'top-[22%] -left-[12%] h-[56%] w-[100%]',
        gradient:
            'radial-gradient(ellipse at 46% 50%, rgba(232,162,130,0.9) 0%, rgba(188,116,94,0.66) 26%, rgba(126,74,62,0.32) 48%, rgba(78,46,38,0.1) 64%, transparent 74%)',
    },
    {
        className: 'top-[32%] left-[24%] h-[48%] w-[84%]',
        gradient:
            'radial-gradient(ellipse at 50% 50%, rgba(244,186,148,0.84) 0%, rgba(198,132,106,0.54) 28%, rgba(136,84,68,0.2) 52%, transparent 72%)',
    },
    {
        className: 'top-[48%] -left-[8%] h-[62%] w-[102%]',
        gradient:
            'radial-gradient(ellipse at 46% 52%, rgba(112,64,52,0.94) 0%, rgba(67,40,34,0.72) 28%, rgba(42,25,22,0.36) 50%, rgba(33,20,18,0.12) 65%, transparent 75%)',
    },
    {
        className: 'top-[58%] left-[20%] h-[54%] w-[88%]',
        gradient:
            'radial-gradient(ellipse at 48% 52%, rgba(86,49,40,0.9) 0%, rgba(49,30,26,0.62) 30%, rgba(33,20,18,0.22) 54%, transparent 74%)',
    },
];

const RIGHT_BACK_PUFFS: CloudPuff[] = [
    {
        className: '-top-[16%] -right-[10%] h-[58%] w-[98%]',
        gradient:
            'radial-gradient(ellipse at 56% 48%, rgba(255,228,192,0.92) 0%, rgba(247,188,144,0.72) 24%, rgba(224,146,118,0.38) 46%, rgba(181,114,104,0.12) 62%, transparent 74%)',
    },
    {
        className: 'top-[4%] right-[18%] h-[50%] w-[90%]',
        gradient:
            'radial-gradient(ellipse at 52% 50%, rgba(252,212,172,0.88) 0%, rgba(235,164,126,0.62) 26%, rgba(196,126,102,0.28) 48%, rgba(142,88,72,0.08) 64%, transparent 74%)',
    },
    {
        className: 'top-[22%] -right-[12%] h-[56%] w-[100%]',
        gradient:
            'radial-gradient(ellipse at 54% 50%, rgba(232,162,130,0.9) 0%, rgba(188,116,94,0.66) 26%, rgba(126,74,62,0.32) 48%, rgba(78,46,38,0.1) 64%, transparent 74%)',
    },
    {
        className: 'top-[30%] right-[24%] h-[48%] w-[84%]',
        gradient:
            'radial-gradient(ellipse at 50% 50%, rgba(244,186,148,0.84) 0%, rgba(198,132,106,0.54) 28%, rgba(136,84,68,0.2) 52%, transparent 72%)',
    },
    {
        className: 'top-[48%] -right-[8%] h-[62%] w-[102%]',
        gradient:
            'radial-gradient(ellipse at 54% 52%, rgba(112,64,52,0.94) 0%, rgba(67,40,34,0.72) 28%, rgba(42,25,22,0.36) 50%, rgba(33,20,18,0.12) 65%, transparent 75%)',
    },
    {
        className: 'top-[58%] right-[20%] h-[54%] w-[88%]',
        gradient:
            'radial-gradient(ellipse at 52% 52%, rgba(86,49,40,0.9) 0%, rgba(49,30,26,0.62) 30%, rgba(33,20,18,0.22) 54%, transparent 74%)',
    },
];

const LEFT_FRONT_PUFFS: CloudPuff[] = [
    {
        className: '-top-[12%] -left-[14%] h-[54%] w-[94%]',
        gradient:
            'radial-gradient(ellipse at 44% 48%, rgba(255,234,202,0.84) 0%, rgba(247,188,144,0.56) 28%, rgba(224,146,118,0.22) 50%, transparent 72%)',
    },
    {
        className: 'top-[16%] left-[10%] h-[52%] w-[90%]',
        gradient:
            'radial-gradient(ellipse at 48% 50%, rgba(248,196,158,0.8) 0%, rgba(210,140,110,0.5) 30%, rgba(154,94,76,0.18) 52%, transparent 72%)',
    },
    {
        className: 'top-[40%] -left-[10%] h-[54%] w-[96%]',
        gradient:
            'radial-gradient(ellipse at 46% 52%, rgba(164,98,76,0.84) 0%, rgba(98,56,44,0.56) 30%, rgba(49,30,26,0.2) 54%, transparent 74%)',
    },
    {
        className: 'top-[56%] left-[14%] h-[54%] w-[88%]',
        gradient:
            'radial-gradient(ellipse at 48% 54%, rgba(74,42,35,0.88) 0%, rgba(33,20,18,0.6) 32%, rgba(33,20,18,0.2) 56%, transparent 74%)',
    },
];

const RIGHT_FRONT_PUFFS: CloudPuff[] = [
    {
        className: '-top-[12%] -right-[14%] h-[54%] w-[94%]',
        gradient:
            'radial-gradient(ellipse at 56% 48%, rgba(255,234,202,0.84) 0%, rgba(247,188,144,0.56) 28%, rgba(224,146,118,0.22) 50%, transparent 72%)',
    },
    {
        className: 'top-[16%] right-[10%] h-[52%] w-[90%]',
        gradient:
            'radial-gradient(ellipse at 52% 50%, rgba(248,196,158,0.8) 0%, rgba(210,140,110,0.5) 30%, rgba(154,94,76,0.18) 52%, transparent 72%)',
    },
    {
        className: 'top-[40%] -right-[10%] h-[54%] w-[96%]',
        gradient:
            'radial-gradient(ellipse at 54% 52%, rgba(164,98,76,0.84) 0%, rgba(98,56,44,0.56) 30%, rgba(49,30,26,0.2) 54%, transparent 74%)',
    },
    {
        className: 'top-[56%] right-[14%] h-[54%] w-[88%]',
        gradient:
            'radial-gradient(ellipse at 52% 54%, rgba(74,42,35,0.88) 0%, rgba(33,20,18,0.6) 32%, rgba(33,20,18,0.2) 56%, transparent 74%)',
    },
];

function CloudBank({ className, puffs }: { className: string; puffs: CloudPuff[] }) {
    return (
        <div
            className={`${className} will-change-[transform,opacity]`}
            style={{ backfaceVisibility: 'hidden' }}
        >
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
        }, 1900);

        return () => window.clearTimeout(timer);
    }, [visible]);

    if (!visible) return null;

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
        >
            {/* Lightweight warm sunset dusk veil */}
            <div
                className="cloud-backdrop-fade absolute inset-0 will-change-[opacity]"
                style={{
                    background:
                        'linear-gradient(180deg, rgba(252,210,170,0.68) 0%, rgba(226,154,122,0.62) 46%, rgba(49,30,26,0.8) 100%)',
                }}
            />

            {/* Back mist banks */}
            <CloudBank
                className="cloud-part-left-back absolute inset-y-0 -left-[18%] w-[84%]"
                puffs={LEFT_BACK_PUFFS}
            />
            <CloudBank
                className="cloud-part-right-back absolute inset-y-0 -right-[18%] w-[84%]"
                puffs={RIGHT_BACK_PUFFS}
            />

            {/* Front cloud puffs */}
            <CloudBank
                className="cloud-part-left-front absolute inset-y-0 -left-[14%] w-[76%]"
                puffs={LEFT_FRONT_PUFFS}
            />
            <CloudBank
                className="cloud-part-right-front absolute inset-y-0 -right-[14%] w-[76%]"
                puffs={RIGHT_FRONT_PUFFS}
            />
        </div>
    );
}
