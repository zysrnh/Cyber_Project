import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ label, error, hint, id, className = '', ...props }, ref) => {
        const inputId = id ?? props.name;

        return (
            <div className="w-full space-y-1.5">
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-xs font-medium uppercase tracking-wider text-text-muted"
                    >
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    id={inputId}
                    className={`w-full h-10 px-3 text-sm text-ink-strong bg-mist-surface border rounded-sm placeholder:text-muted focus:outline-none focus:ring-2 transition-colors duration-150 disabled:bg-mist-alt disabled:cursor-not-allowed ${
                        error
                            ? 'border-accent focus:border-accent focus:ring-accent/20'
                            : 'border-muted/60 focus:border-primary focus:ring-primary/20'
                    } ${className}`}
                    {...props}
                />
                {error && <p className="text-xs text-accent">{error}</p>}
                {!error && hint && <p className="text-xs text-text-muted">{hint}</p>}
            </div>
        );
    }
);

Input.displayName = 'Input';
