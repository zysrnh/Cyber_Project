import type { ButtonHTMLAttributes } from 'react';
import { Link } from '@inertiajs/react';

interface MulaiImageButtonBaseProps {
    label: string;
    className?: string;
}

type MulaiImageButtonAsButton = MulaiImageButtonBaseProps &
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
        href?: undefined;
    };

type MulaiImageButtonAsLink = MulaiImageButtonBaseProps & {
    href: string;
    disabled?: boolean;
};

export type MulaiImageButtonProps = MulaiImageButtonAsButton | MulaiImageButtonAsLink;

const BASE_CLASSES =
    'group relative inline-flex min-h-[46px] items-center justify-center gap-3.5 rounded-[4px] border border-[var(--l-gold)]/90 bg-[var(--l-night)]/95 px-8 py-3 font-cinzel text-[13px] font-bold uppercase tracking-[0.22em] text-[var(--l-gold)] shadow-tavern transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--l-gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--l-night)]';

function DiamondOrnament() {
    return (
        <svg viewBox="0 0 12 12" aria-hidden="true" className="h-2.5 w-2.5 shrink-0 text-current">
            <polygon points="6,1 11,6 6,11 1,6" fill="currentColor" />
        </svg>
    );
}

function ButtonContent({ label }: { label: string }) {
    return (
        <>
            <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-[3px] rounded-[2px] border border-[var(--l-amber)]/35 transition-colors duration-200 group-hover:border-[var(--l-gold)]/60"
            />
            <DiamondOrnament />
            <span className="leading-none">{label}</span>
            <DiamondOrnament />
        </>
    );
}

export function MulaiImageButton(props: MulaiImageButtonProps) {
    if (typeof props.href === 'string') {
        const { href, label, className = '', disabled } = props;
        return (
            <Link
                href={href}
                aria-disabled={disabled || undefined}
                className={`${BASE_CLASSES} cursor-pointer hover:-translate-y-0.5 hover:border-[var(--l-gold)] hover:bg-[var(--l-magenta)] hover:text-white active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${className}`}
            >
                <ButtonContent label={label} />
            </Link>
        );
    }

    const { label, className = '', disabled, type = 'button', ...buttonProps } = props;
    return (
        <button
            type={type}
            disabled={disabled}
            className={`${BASE_CLASSES} ${
                disabled
                    ? 'cursor-wait opacity-80'
                    : 'cursor-pointer hover:-translate-y-0.5 hover:border-[var(--l-gold)] hover:bg-[var(--l-magenta)] hover:text-white active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0'
            } ${className}`}
            {...buttonProps}
        >
            <ButtonContent label={label} />
        </button>
    );
}
