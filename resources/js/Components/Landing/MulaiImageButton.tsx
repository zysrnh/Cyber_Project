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
    'group relative inline-flex items-center justify-center rounded-[6px] transition-transform duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--l-gold)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--l-night)]';

function ButtonImage() {
    return (
        <img
            src="/landing/mulai-button.png"
            alt=""
            draggable={false}
            className="h-[52px] sm:h-[58px] w-auto select-none drop-shadow-[0_8px_20px_rgba(15,8,4,0.65)] transition-[transform,filter] duration-200 group-hover:brightness-110 group-hover:drop-shadow-[0_10px_24px_rgba(240,181,105,0.3)] motion-reduce:transition-none"
        />
    );
}

export function MulaiImageButton(props: MulaiImageButtonProps) {
    if (typeof props.href === 'string') {
        const { href, label, className = '', disabled } = props;
        return (
            <Link
                href={href}
                aria-disabled={disabled || undefined}
                className={`${BASE_CLASSES} cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${className}`}
            >
                <ButtonImage />
                <span className="sr-only">{label}</span>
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
                    : 'cursor-pointer hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0'
            } ${className}`}
            {...buttonProps}
        >
            <ButtonImage />
            <span className="sr-only">{label}</span>
        </button>
    );
}

