const PETALS = [
    { left: '6%', size: 8, duration: '13s', delay: '0s' },
    { left: '14%', size: 11, duration: '16s', delay: '-4s' },
    { left: '22%', size: 7, duration: '14s', delay: '-9s' },
    { left: '29%', size: 13, duration: '18s', delay: '-2s' },
    { left: '37%', size: 9, duration: '15s', delay: '-7s' },
    { left: '44%', size: 6, duration: '12s', delay: '-11s' },
    { left: '52%', size: 12, duration: '17s', delay: '-5s' },
    { left: '59%', size: 8, duration: '14s', delay: '-1s' },
    { left: '67%', size: 14, duration: '19s', delay: '-8s' },
    { left: '74%', size: 10, duration: '15s', delay: '-3s' },
    { left: '81%', size: 7, duration: '13s', delay: '-10s' },
    { left: '88%', size: 11, duration: '16s', delay: '-6s' },
    { left: '93%', size: 9, duration: '14s', delay: '-12s' },
    { left: '48%', size: 10, duration: '17s', delay: '-14s' },
];

export interface PetalsProps {
    count?: number;
}

export function Petals({ count = PETALS.length }: PetalsProps) {
    const visiblePetals = PETALS.slice(0, Math.max(0, Math.min(PETALS.length, count)));

    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-20" aria-hidden="true">
            {visiblePetals.map((petal, idx) => (
                <span
                    key={idx}
                    className="landing-petal absolute -top-6 block rounded-tl-full rounded-br-full bg-[var(--l-sky-top)]/80"
                    style={{
                        left: petal.left,
                        width: `${petal.size}px`,
                        height: `${Math.round(petal.size * 0.68)}px`,
                        animationDuration: petal.duration,
                        animationDelay: petal.delay,
                    }}
                />
            ))}
        </div>
    );
}
