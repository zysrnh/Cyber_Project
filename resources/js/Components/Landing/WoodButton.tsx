import { useEffect, useRef, useState } from 'react';
import type { ButtonHTMLAttributes, CSSProperties, MouseEvent, ReactNode } from 'react';
import { Link } from '@inertiajs/react';

/**
 * Reusable wooden plaque & square icon button system.
 * Variants: 'primary' | 'secondary' | 'compact' | 'icon' (size: 'md' = 52px, 'sm' = 44px)
 * Icons: 'login' | 'logout' | 'prev' | 'next' | 'language' | 'profile' | 'settings' |
 *        'help' | 'sound-on' | 'sound-off' | 'menu' | 'close'
 */
export type WoodButtonVariant = 'primary' | 'secondary' | 'compact' | 'icon';
export type WoodIconName =
    | 'login'
    | 'logout'
    | 'prev'
    | 'next'
    | 'language'
    | 'profile'
    | 'settings'
    | 'help'
    | 'sound-on'
    | 'sound-off'
    | 'menu'
    | 'close';

interface WoodButtonBaseProps {
    variant?: WoodButtonVariant;
    icon?: WoodIconName;
    iconSize?: 'md' | 'sm';
    pulse?: boolean;
    animateEntrance?: boolean;
    entranceDelayMs?: number;
    bumpDirection?: 'prev' | 'next';
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
    'aria-label'?: string;
    'aria-pressed'?: boolean;
    'aria-busy'?: boolean;
    'aria-disabled'?: boolean;
    'aria-expanded'?: boolean;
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

function resolveFrameClass(variant: WoodButtonVariant, icon?: WoodIconName, iconSize: 'md' | 'sm' = 'md'): string {
    if (variant === 'icon') {
        return `wood-icon-btn wood-icon-btn--${icon ?? 'login'}${iconSize === 'sm' ? ' wood-icon-btn--sm' : ''}`;
    }
    if (variant === 'secondary') {
        return 'wood-btn wood-btn--secondary';
    }
    if (variant === 'compact') {
        return 'wood-btn wood-btn--compact';
    }
    return 'wood-btn';
}

export function WoodButton(props: WoodButtonProps) {
    const {
        variant = 'primary',
        icon,
        iconSize = 'md',
        pulse = false,
        animateEntrance = false,
        entranceDelayMs,
        bumpDirection,
        className = '',
        style,
        children,
        ...rest
    } = props;

    const elRef = useRef<HTMLButtonElement & HTMLAnchorElement>(null);
    const prevPressedRef = useRef<boolean | undefined>(props['aria-pressed']);
    const [entered, setEntered] = useState<boolean>(() => !animateEntrance);
    const [popActive, setPopActive] = useState(false);
    const [bumpActive, setBumpActive] = useState(false);

    // IntersectionObserver once entrance for section CTAs
    useEffect(() => {
        if (!animateEntrance || entered) return;
        const el = elRef.current;
        if (!el || typeof IntersectionObserver === 'undefined') {
            setEntered(true);
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setEntered(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.15 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [animateEntrance, entered]);

    // Pop + gold flash whenever aria-pressed transitions
    useEffect(() => {
        const nextPressed = props['aria-pressed'];
        if (nextPressed !== undefined && prevPressedRef.current !== undefined && prevPressedRef.current !== nextPressed) {
            setPopActive(true);
            const t = window.setTimeout(() => setPopActive(false), 420);
            prevPressedRef.current = nextPressed;
            return () => window.clearTimeout(t);
        }
        prevPressedRef.current = nextPressed;
    }, [props['aria-pressed']]);

    const triggerBump = () => {
        if (!bumpDirection) return;
        setBumpActive(false);
        window.requestAnimationFrame(() => setBumpActive(true));
        window.setTimeout(() => setBumpActive(false), 280);
    };

    const entranceClass =
        animateEntrance && !entered
            ? 'wood-cta-pending'
            : animateEntrance && entered
              ? 'wood-cta-enter'
              : entranceDelayMs !== undefined
                ? 'wood-nav-enter'
                : '';

    const frameClass = [
        resolveFrameClass(variant, icon, iconSize),
        pulse && variant === 'primary' ? 'wood-btn--pulse' : '',
        popActive ? 'wood-btn--pop' : '',
        bumpActive && bumpDirection ? `wood-btn--bump-${bumpDirection}` : '',
        entranceClass,
        className,
    ]
        .filter(Boolean)
        .join(' ');

    const mergedStyle: CSSProperties | undefined =
        entranceDelayMs !== undefined ? { animationDelay: `${entranceDelayMs}ms`, ...style } : style;

    const ariaLabel = props['aria-label'];
    const content =
        variant === 'icon' ? (
            <>
                {popActive ? <span aria-hidden="true" className="wood-btn__flash" /> : null}
                {ariaLabel ? (
                    <span role="tooltip" className="wood-tooltip">
                        {ariaLabel}
                    </span>
                ) : null}
            </>
        ) : (
            <>
                {popActive ? <span aria-hidden="true" className="wood-btn__flash" /> : null}
                <span className="wood-btn__label">{children}</span>
            </>
        );

    if (typeof props.href === 'string') {
        const { href, disabled, onClick, ...linkProps } = rest as Omit<
            WoodButtonAsLink,
            keyof WoodButtonBaseProps
        > & { onClick?: (e: MouseEvent<Element>) => void };

        return (
            <Link
                ref={elRef}
                href={href}
                aria-disabled={disabled || props['aria-disabled'] || undefined}
                tabIndex={disabled ? -1 : undefined}
                className={frameClass}
                style={mergedStyle}
                onClick={(e) => {
                    if (props['aria-disabled']) {
                        e.preventDefault();
                        triggerBump();
                        return;
                    }
                    onClick?.(e);
                }}
                {...linkProps}
            >
                {content}
            </Link>
        );
    }

    const { type = 'button', disabled, onClick, ...buttonProps } = rest as Omit<
        WoodButtonAsButton,
        keyof WoodButtonBaseProps
    >;

    return (
        <button
            ref={elRef}
            type={type}
            disabled={disabled}
            className={frameClass}
            style={mergedStyle}
            onClick={(e) => {
                if (props['aria-disabled']) {
                    e.preventDefault();
                    triggerBump();
                    return;
                }
                onClick?.(e);
            }}
            {...buttonProps}
        >
            {content}
        </button>
    );
}
