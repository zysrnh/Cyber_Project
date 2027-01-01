interface BrandLogoProps {
    variant?: 'rpg' | 'normal';
    theme?: 'light' | 'dark';
    size?: 'sm' | 'md';
    className?: string;
}

export function BrandLogo({
    variant = 'rpg',
    theme = 'dark',
    size = 'md',
    className = '',
}: BrandLogoProps) {
    const src =
        variant === 'rpg'
            ? '/images/logo/rpg-icon-white.webp'
            : theme === 'dark'
              ? '/images/logo/normal-emblem-white.svg'
              : '/images/logo/normal-emblem-dark.svg';

    const sizeClass =
        size === 'sm'
            ? 'h-9 sm:h-10 w-auto'
            : variant === 'rpg'
              ? 'h-11 sm:h-[52px] w-auto'
              : 'h-10 sm:h-12 w-auto';

    return (
        <img
            src={src}
            alt="CyberTavern"
            draggable={false}
            className={`block object-contain pointer-events-none select-none ${
                variant === 'rpg'
                    ? 'drop-shadow-[0_2px_8px_rgba(12,6,4,0.85)]'
                    : ''
            } ${sizeClass} ${className}`}
        />
    );
}
