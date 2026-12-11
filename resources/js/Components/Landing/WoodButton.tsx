import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from '@inertiajs/react';

export type WoodButtonVariant = 'primary' | 'secondary' | 'icon';
export type WoodIconName = 'login' | 'logout' | 'prev' | 'next';

interface WoodButtonBaseProps {
    variant?: WoodButtonVariant;
    icon?: WoodIconName;
    className?: string;
    children?: ReactNode;
    'aria-label'?: string;
    title?: string;
}

type WoodButtonAsButton = WoodButtonBaseProps &
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
        href?: undefined;
    };

type WoodButtonAsLink = WoodButtonBaseProps & {
    href: string;
    disabled?: boolean;
};

export type WoodButtonProps = WoodButtonAsButton | WoodButtonAsLink;

function resolveFrameClass(variant: WoodButtonVariant, icon?: WoodIconName): string {
    if (variant === 'icon') {
        return `wood-icon-btn wood-icon-btn--${icon ?? 'login'}`;
    }
    if (variant === 'secondary') {
        return 'wood-btn wood-btn--secondary';
    }
    return 'wood-btn';
}

export function WoodButton(props: WoodButtonProps) {
    const { variant = 'primary', icon, className = '', children, ...rest } = props;
    const frameClass = `${resolveFrameClass(variant, icon)} ${className}`.trim();
    const content = variant === 'icon' ? null : <span className="wood-btn__label">{children}</span>;

    if (typeof props.href === 'string') {
        const { href, disabled, ...linkProps } = rest as Omit<WoodButtonAsLink, keyof WoodButtonBaseProps>;
        return (
            <Link
                href={href}
                aria-disabled={disabled || undefined}
                tabIndex={disabled ? -1 : undefined}
                className={frameClass}
                {...linkProps}
            >
                {content}
            </Link>
        );
    }

    const { type = 'button', disabled, ...buttonProps } = rest as Omit<WoodButtonAsButton, keyof WoodButtonBaseProps>;
    return (
        <button type={type} disabled={disabled} className={frameClass} {...buttonProps}>
            {content}
        </button>
    );
}
