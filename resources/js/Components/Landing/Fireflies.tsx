const ORBS = [
    { left: '12%', top: '18%', size: 8, duration: '6.5s', delay: '0s' },
    { left: '24%', top: '62%', size: 10, duration: '7.5s', delay: '-2s' },
    { left: '34%', top: '32%', size: 6, duration: '5.8s', delay: '-4s' },
    { left: '46%', top: '76%', size: 9, duration: '8.2s', delay: '-1s' },
    { left: '58%', top: '22%', size: 7, duration: '6.8s', delay: '-3.5s' },
    { left: '68%', top: '54%', size: 11, duration: '7.2s', delay: '-5s' },
    { left: '78%', top: '28%', size: 8, duration: '6.2s', delay: '-1.5s' },
    { left: '84%', top: '68%', size: 10, duration: '8s', delay: '-4.2s' },
    { left: '18%', top: '80%', size: 7, duration: '7s', delay: '-2.8s' },
    { left: '52%', top: '44%', size: 9, duration: '6.4s', delay: '-0.8s' },
    { left: '72%', top: '82%', size: 6, duration: '7.6s', delay: '-3s' },
    { left: '88%', top: '40%', size: 8, duration: '6.9s', delay: '-2.1s' },
];

export function Fireflies() {
    return (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {ORBS.map((orb, idx) => (
                <span
                    key={idx}
                    className="landing-firefly absolute rounded-full"
                    style={{
                        left: orb.left,
                        top: orb.top,
                        width: `${Math.round(orb.size * 2.2)}px`,
                        height: `${Math.round(orb.size * 2.2)}px`,
                        background:
                            'radial-gradient(circle, var(--l-gold) 0%, rgba(247,212,117,0.45) 45%, transparent 72%)',
                        animationDuration: orb.duration,
                        animationDelay: orb.delay,
                    }}
                />
            ))}
        </div>
    );
}
