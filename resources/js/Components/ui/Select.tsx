import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
    value: string | number;
    label: string;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    options: SelectOption[];
    placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
    ({ label, error, options, placeholder, id, className = '', ...props }, ref) => {
        const selectId = id ?? props.name;

        return (
            <div className="w-full space-y-1.5">
                {label && (
                    <label
                        htmlFor={selectId}
                        className="block text-xs font-medium uppercase tracking-wider text-text-muted"
                    >
                        {label}
                    </label>
                )}
                <div className="relative">
                    <select
                        ref={ref}
                        id={selectId}
                        className={`w-full h-10 pl-3 pr-9 text-sm text-ink-strong bg-mist-surface border rounded-sm appearance-none focus:outline-none focus:ring-2 transition-colors duration-150 disabled:bg-mist-alt disabled:cursor-not-allowed ${
                            error
                                ? 'border-accent focus:border-accent focus:ring-accent/20'
                                : 'border-muted/60 focus:border-primary focus:ring-primary/20'
                        } ${className}`}
                        {...props}
                    >
                        {placeholder && (
                            <option value="" disabled>
                                {placeholder}
                            </option>
                        )}
                        {options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                    <ChevronDown
                        className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted"
                        aria-hidden="true"
                    />
                </div>
                {error && <p className="text-xs text-accent">{error}</p>}
            </div>
        );
    }
);

Select.displayName = 'Select';
