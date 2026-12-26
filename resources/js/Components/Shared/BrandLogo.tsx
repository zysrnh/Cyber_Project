interface BrandLogoProps {
    variant?: 'rpg' | 'normal';
    theme?: 'light' | 'dark';
    className?: string;
}

export function BrandLogo({
    variant = 'rpg',
    theme = 'dark',
    className = 'h-7 sm:h-9 w-auto',
}: BrandLogoProps) {
    const src =
        variant === 'rpg'
            ? '/images/logo/rpg-horizontal-white.webp'
            : theme === 'dark'
              ? '/images/logo/normal-horizontal-white.svg'
              : '/images/logo/normal-horizontal-dark.svg';

    return (
        <img
            src={src}
            alt="CyberTavern"
            draggable={false}
            className={`block object-contain pointer-events-none select-none ${
                variant === 'rpg'
                    ? 'drop-shadow-[0_2px_6px_rgba(12,6,4,0.8)]'
                    : ''
            } ${className}`}
        />
    );
}
