import type React from 'react';
import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface NdSelectOption {
    value: string;
    label: string;
}

export interface NdSelectProps {
    id?: string;
    value: string;
    onChange: (value: string) => void;
    options: NdSelectOption[];
    placeholder?: string;
    disabled?: boolean;
    compact?: boolean;
    className?: string;
    ariaLabel?: string;
}

export function NdSelect({
    id,
    value,
    onChange,
    options,
    placeholder = '—',
    disabled = false,
    compact = false,
    className = '',
    ariaLabel,
}: NdSelectProps) {
    const [open, setOpen] = useState(false);
    const [dropUp, setDropUp] = useState(false);
    const [highlightIdx, setHighlightIdx] = useState<number>(() =>
        Math.max(0, options.findIndex((o) => o.value === value)),
    );
    const rootRef = useRef<HTMLDivElement>(null);
    const listId = useId();

    const selected = options.find((o) => o.value === value);

    useEffect(() => {
        if (!open) return;
        const onOutside = (e: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onOutside);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onOutside);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
        if (disabled) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            if (!open) {
                setOpen(true);
                setHighlightIdx(Math.max(0, options.findIndex((o) => o.value === value)));
                return;
            }
            setHighlightIdx((prev) => {
                if (options.length === 0) return 0;
                const delta = e.key === 'ArrowDown' ? 1 : -1;
                return (prev + delta + options.length) % options.length;
            });
        } else if (e.key === 'Enter' || e.key === ' ') {
            if (open && options[highlightIdx]) {
                e.preventDefault();
                onChange(options[highlightIdx].value);
                setOpen(false);
            }
        }
    };

    const toggleOpen = () => {
        if (disabled) return;
        setOpen((prev) => {
            const next = !prev;
            if (next) {
                setHighlightIdx(Math.max(0, options.findIndex((o) => o.value === value)));
                if (rootRef.current && typeof window !== 'undefined') {
                    const rect = rootRef.current.getBoundingClientRect();
                    setDropUp(window.innerHeight - rect.bottom < 220 && rect.top > 220);
                }
            }
            return next;
        });
    };

    return (
        <div
            ref={rootRef}
            className={`nd-dd ${compact ? 'nd-dd--compact' : ''} ${className}`}
            data-open={open ? 'true' : 'false'}
            data-dropup={dropUp ? 'true' : 'false'}
        >
            <button
                id={id}
                type="button"
                role="combobox"
                aria-expanded={open}
                aria-controls={listId}
                aria-label={ariaLabel}
                disabled={disabled}
                onClick={toggleOpen}
                onKeyDown={handleTriggerKeyDown}
                className="nd-dd-trigger"
            >
                <span className="nd-dd-label">{selected?.label ?? placeholder}</span>
                <ChevronDown size={compact ? 13 : 15} className="nd-dd-chevron" />
            </button>

            {open && (
                <ul id={listId} role="listbox" className="nd-dd-menu">
                    {options.length === 0 ? (
                        <li className="nd-dd-empty">—</li>
                    ) : (
                        options.map((opt, idx) => {
                            const isSelected = opt.value === value;
                            const isHighlighted = idx === highlightIdx;
                            return (
                                <li
                                    key={opt.value}
                                    role="option"
                                    aria-selected={isSelected}
                                    data-selected={isSelected ? 'true' : 'false'}
                                    data-highlighted={isHighlighted ? 'true' : 'false'}
                                    onMouseEnter={() => setHighlightIdx(idx)}
                                    onClick={() => {
                                        onChange(opt.value);
                                        setOpen(false);
                                    }}
                                    className="nd-dd-option"
                                >
                                    <span className="truncate">{opt.label}</span>
                                    {isSelected && <Check size={13} className="nd-dd-check" />}
                                </li>
                            );
                        })
                    )}
                </ul>
            )}
        </div>
    );
}
