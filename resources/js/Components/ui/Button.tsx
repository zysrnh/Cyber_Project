import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'accent';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
    primary:
        'bg-primary text-mist-surface border border-primary hover:bg-secondary hover:border-secondary focus-visible:ring-primary/30',
    secondary:
        'bg-mist-surface text-ink-strong border border-muted/60 hover:bg-mist-alt hover:border-primary/60 focus-visible:ring-secondary/30',
    ghost:
        'bg-transparent text-ink border border-transparent hover:bg-mist-alt/80 hover:text-primary focus-visible:ring-muted/30',
    accent:
        'bg-accent text-mist-surface border border-accent hover:opacity-90 focus-visible:ring-accent/30',
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: 'h-8 px-3 text-xs gap-1.5 rounded-sm',
    md: 'h-10 px-4 text-sm gap-2 rounded',
    lg: 'h-11 px-6 text-sm gap-2 rounded',
};

export function Button({
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled,
    className = '',
    children,
    type = 'button',
    ...props
}: ButtonProps) {
    const isDisabled = disabled || loading;

    return (
        <button
            type={type}
            disabled={isDisabled}
            className={`inline-flex items-center justify-center font-medium tracking-wide transition-colors duration-150 focus:outline-none focus-visible:ring-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
            {...props}
        >
            {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
            {children}
        </button>
    );
}
