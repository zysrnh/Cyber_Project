import { useEffect, useState } from 'react';

interface CloudPuff {
    className: string;
    gradient: string;
}

/* Top/mid sky wisps use P1 atmosphere (Jasmine #F7D475, Cocoa Brown #E2782F, Sienna #872408, Seal Brown #4A230E);
   lower stone/shadow mist uses P2 stone depths (Shiny Rubber #3D3539, Kurobeni #241B1C). */
const LEFT_BACK_PUFFS: CloudPuff[] = [
    {
        className: '-top-[16%] -left-[10%] h-[58%] w-[98%]',
        gradient:
            'radial-gradient(ellipse at 44% 48%, rgba(247,212,117,0.92) 0%, rgba(240,181,105,0.72) 24%, rgba(226,120,47,0.36) 46%, rgba(135,36,8,0.12) 62%, transparent 74%)',
    },
    {
        className: 'top-[2%] left-[18%] h-[50%] w-[90%]',
        gradient:
            'radial-gradient(ellipse at 48% 50%, rgba(247,212,117,0.86) 0%, rgba(226,120,47,0.6) 26%, rgba(135,36,8,0.28) 48%, rgba(74,35,14,0.08) 64%, transparent 74%)',
    },
    {
        className: 'top-[22%] -left-[12%] h-[56%] w-[100%]',
        gradient:
            'radial-gradient(ellipse at 46% 50%, rgba(226,120,47,0.88) 0%, rgba(135,36,8,0.62) 26%, rgba(74,35,14,0.32) 48%, rgba(36,27,28,0.1) 64%, transparent 74%)',
    },
    {
        className: 'top-[32%] left-[24%] h-[48%] w-[84%]',
        gradient:
            'radial-gradient(ellipse at 50% 50%, rgba(240,181,105,0.82) 0%, rgba(118,96,88,0.52) 28%, rgba(79,72,79,0.2) 52%, transparent 72%)',
    },
    {
        className: 'top-[48%] -left-[8%] h-[62%] w-[102%]',
        gradient:
            'radial-gradient(ellipse at 46% 52%, rgba(74,35,14,0.94) 0%, rgba(61,53,57,0.74) 28%, rgba(36,27,28,0.4) 50%, rgba(36,27,28,0.14) 65%, transparent 75%)',
    },
    {
        className: 'top-[58%] left-[20%] h-[54%] w-[88%]',
        gradient:
            'radial-gradient(ellipse at 48% 52%, rgba(79,72,79,0.9) 0%, rgba(61,53,57,0.64) 30%, rgba(36,27,28,0.24) 54%, transparent 74%)',
    },
];

const RIGHT_BACK_PUFFS: CloudPuff[] = [
    {
        className: '-top-[16%] -right-[10%] h-[58%] w-[98%]',
        gradient:
            'radial-gradient(ellipse at 56% 48%, rgba(247,212,117,0.92) 0%, rgba(240,181,105,0.72) 24%, rgba(226,120,47,0.36) 46%, rgba(135,36,8,0.12) 62%, transparent 74%)',
    },
    {
        className: 'top-[4%] right-[18%] h-[50%] w-[90%]',
        gradient:
            'radial-gradient(ellipse at 52% 50%, rgba(247,212,117,0.86) 0%, rgba(226,120,47,0.6) 26%, rgba(135,36,8,0.28) 48%, rgba(74,35,14,0.08) 64%, transparent 74%)',
    },
    {
        className: 'top-[22%] -right-[12%] h-[56%] w-[100%]',
        gradient:
            'radial-gradient(ellipse at 54% 50%, rgba(226,120,47,0.88) 0%, rgba(135,36,8,0.62) 26%, rgba(74,35,14,0.32) 48%, rgba(36,27,28,0.1) 64%, transparent 74%)',
    },
    {
        className: 'top-[30%] right-[24%] h-[48%] w-[84%]',
        gradient:
            'radial-gradient(ellipse at 50% 50%, rgba(240,181,105,0.82) 0%, rgba(118,96,88,0.52) 28%, rgba(79,72,79,0.2) 52%, transparent 72%)',
    },
    {
        className: 'top-[48%] -right-[8%] h-[62%] w-[102%]',
        gradient:
            'radial-gradient(ellipse at 54% 52%, rgba(74,35,14,0.94) 0%, rgba(61,53,57,0.74) 28%, rgba(36,27,28,0.4) 50%, rgba(36,27,28,0.14) 65%, transparent 75%)',
    },
    {
        className: 'top-[58%] right-[20%] h-[54%] w-[88%]',
        gradient:
            'radial-gradient(ellipse at 52% 52%, rgba(79,72,79,0.9) 0%, rgba(61,53,57,0.64) 30%, rgba(36,27,28,0.24) 54%, transparent 74%)',
    },
];

const LEFT_FRONT_PUFFS: CloudPuff[] = [
    {
        className: '-top-[12%] -left-[14%] h-[54%] w-[94%]',
        gradient:
            'radial-gradient(ellipse at 44% 48%, rgba(247,212,117,0.84) 0%, rgba(226,120,47,0.54) 28%, rgba(135,36,8,0.22) 50%, transparent 72%)',
    },
    {
        className: 'top-[16%] left-[10%] h-[52%] w-[90%]',
        gradient:
            'radial-gradient(ellipse at 48% 50%, rgba(240,181,105,0.8) 0%, rgba(226,120,47,0.48) 30%, rgba(118,96,88,0.18) 52%, transparent 72%)',
    },
    {
        className: 'top-[40%] -left-[10%] h-[54%] w-[96%]',
        gradient:
            'radial-gradient(ellipse at 46% 52%, rgba(118,96,88,0.84) 0%, rgba(74,35,14,0.56) 30%, rgba(36,27,28,0.22) 54%, transparent 74%)',
    },
    {
        className: 'top-[56%] left-[14%] h-[54%] w-[88%]',
        gradient:
            'radial-gradient(ellipse at 48% 54%, rgba(61,53,57,0.88) 0%, rgba(36,27,28,0.64) 32%, rgba(36,27,28,0.22) 56%, transparent 74%)',
    },
];

const RIGHT_FRONT_PUFFS: CloudPuff[] = [
    {
        className: '-top-[12%] -right-[14%] h-[54%] w-[94%]',
        gradient:
            'radial-gradient(ellipse at 56% 48%, rgba(247,212,117,0.84) 0%, rgba(226,120,47,0.54) 28%, rgba(135,36,8,0.22) 50%, transparent 72%)',
    },
    {
        className: 'top-[16%] right-[10%] h-[52%] w-[90%]',
        gradient:
            'radial-gradient(ellipse at 52% 50%, rgba(240,181,105,0.8) 0%, rgba(226,120,47,0.48) 30%, rgba(118,96,88,0.18) 52%, transparent 72%)',
    },
    {
        className: 'top-[40%] -right-[10%] h-[54%] w-[96%]',
        gradient:
            'radial-gradient(ellipse at 54% 52%, rgba(118,96,88,0.84) 0%, rgba(74,35,14,0.56) 30%, rgba(36,27,28,0.22) 54%, transparent 74%)',
    },
    {
        className: 'top-[56%] right-[14%] h-[54%] w-[88%]',
        gradient:
            'radial-gradient(ellipse at 52% 54%, rgba(61,53,57,0.88) 0%, rgba(36,27,28,0.64) 32%, rgba(36,27,28,0.22) 56%, transparent 74%)',
    },
];

const CENTER_MIST_PUFFS: CloudPuff[] = [
    {
        className: '-top-[10%] left-[15%] h-[65%] w-[70%]',
        gradient:
            'radial-gradient(ellipse at 50% 48%, rgba(255,248,241,0.92) 0%, rgba(247,212,117,0.72) 26%, rgba(226,120,47,0.34) 52%, transparent 74%)',
    },
    {
        className: 'top-[22%] left-[8%] h-[62%] w-[84%]',
        gradient:
            'radial-gradient(ellipse at 50% 50%, rgba(240,181,105,0.88) 0%, rgba(135,36,8,0.52) 32%, rgba(74,35,14,0.22) 56%, transparent 76%)',
    },
    {
        className: 'top-[46%] left-[14%] h-[64%] w-[72%]',
        gradient:
            'radial-gradient(ellipse at 50% 52%, rgba(74,35,14,0.92) 0%, rgba(61,53,57,0.68) 32%, rgba(36,27,28,0.28) 58%, transparent 76%)',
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

export interface CloudEntranceOverlayProps {
    active?: boolean;
}

export function CloudEntranceOverlay({ active = true }: CloudEntranceOverlayProps) {
    const [visible, setVisible] = useState<boolean>(() => {
        if (typeof window === 'undefined') return false;
        return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    });

    useEffect(() => {
        if (!visible || !active) return;

        const timer = window.setTimeout(() => {
            setVisible(false);
        }, 2450);

        return () => window.clearTimeout(timer);
    }, [visible, active]);

    if (!visible) return null;

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
        >
            {/* Rich warm sunset veil (P1 Jasmine/Cocoa Brown -> P2 Kurobeni) */}
            <div
                className={`${active ? 'cloud-backdrop-fade' : ''} absolute inset-0 will-change-[opacity]`}
                style={{
                    background:
                        'linear-gradient(180deg, rgba(247,212,117,0.78) 0%, rgba(226,120,47,0.72) 44%, rgba(36,27,28,0.92) 100%)',
                    opacity: active ? undefined : 0.96,
                }}
            />

            {/* Back mist banks */}
            <CloudBank
                className={`${active ? 'cloud-part-left-back' : ''} absolute inset-y-0 -left-[18%] w-[88%]`}
                puffs={LEFT_BACK_PUFFS}
            />
            <CloudBank
                className={`${active ? 'cloud-part-right-back' : ''} absolute inset-y-0 -right-[18%] w-[88%]`}
                puffs={RIGHT_BACK_PUFFS}
            />

            {/* Center volumetric fog bank expanding past camera */}
            <CloudBank
                className={`${active ? 'cloud-part-center-mist' : ''} absolute inset-0`}
                puffs={CENTER_MIST_PUFFS}
            />

            {/* Front cloud puffs */}
            <CloudBank
                className={`${active ? 'cloud-part-left-front' : ''} absolute inset-y-0 -left-[14%] w-[80%]`}
                puffs={LEFT_FRONT_PUFFS}
            />
            <CloudBank
                className={`${active ? 'cloud-part-right-front' : ''} absolute inset-y-0 -right-[14%] w-[80%]`}
                puffs={RIGHT_FRONT_PUFFS}
            />
        </div>
    );
}
