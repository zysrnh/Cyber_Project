import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export interface ModalProps {
    open: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    maxWidth?: 'sm' | 'md' | 'lg';
}

const maxWidthClasses: Record<NonNullable<ModalProps['maxWidth']>, string> = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
};

export function Modal({
    open,
    onClose,
    title,
    children,
    footer,
    maxWidth = 'md',
}: ModalProps) {
    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-strong/40 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
        >
            <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
            <div
                className={`relative z-10 w-full ${maxWidthClasses[maxWidth]} bg-mist-surface border border-muted/50 rounded-lg shadow-mist-lg`}
            >
                <header className="flex items-center justify-between px-6 py-4 border-b border-muted/35">
                    <h3
                        id="modal-title"
                        className="font-cinzel text-sm font-semibold uppercase tracking-[0.08em] text-ink-strong"
                    >
                        {title}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup dialog"
                        className="p-1 text-text-muted hover:text-ink-strong rounded-sm transition-colors cursor-pointer"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </header>
                <div className="p-6 text-sm text-ink">{children}</div>
                {footer && (
                    <footer className="flex items-center justify-end gap-2 px-6 py-4 border-t border-muted/35 bg-mist-alt/40 rounded-b-lg">
                        {footer}
                    </footer>
                )}
            </div>
        </div>
    );
}
