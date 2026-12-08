import React from 'react';

export interface CardProps {
    title?: string;
    subtitle?: string;
    action?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    padded?: boolean;
}

export function Card({
    title,
    subtitle,
    action,
    children,
    className = '',
    padded = true,
}: CardProps) {
    const hasHeader = Boolean(title || subtitle || action);

    return (
        <section
            className={`bg-mist-surface border border-muted/45 rounded-lg shadow-mist ${className}`}
        >
            {hasHeader && (
                <header className="flex items-start justify-between gap-4 px-6 py-4 border-b border-muted/35">
                    <div className="space-y-0.5">
                        {title && (
                            <h2 className="font-cinzel text-sm font-semibold uppercase tracking-[0.08em] text-ink-strong">
                                {title}
                            </h2>
                        )}
                        {subtitle && <p className="text-xs text-text-muted">{subtitle}</p>}
                    </div>
                    {action && <div className="shrink-0">{action}</div>}
                </header>
            )}
            <div className={padded ? 'p-6' : ''}>{children}</div>
        </section>
    );
}
