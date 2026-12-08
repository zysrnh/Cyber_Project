export interface ProgressBarProps {
    value: number;
    max?: number;
    label?: string;
    tone?: 'secondary' | 'accent' | 'deep-accent';
    className?: string;
}

const toneClasses: Record<NonNullable<ProgressBarProps['tone']>, string> = {
    secondary: 'bg-secondary',
    accent: 'bg-accent',
    'deep-accent': 'bg-deep-accent',
};

export function ProgressBar({
    value,
    max = 100,
    label,
    tone = 'secondary',
    className = '',
}: ProgressBarProps) {
    const safeMax = max > 0 ? max : 100;
    const percent = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

    return (
        <div className={`w-full space-y-1.5 ${className}`}>
            {label && (
                <div className="flex items-center justify-between text-xs text-text-muted">
                    <span>{label}</span>
                    <span className="font-cormorant text-sm font-semibold text-ink-strong">
                        {percent}%
                    </span>
                </div>
            )}
            <div
                className="h-1.5 w-full overflow-hidden rounded-sm bg-mist-alt border border-muted/35"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className={`h-full transition-all duration-300 ${toneClasses[tone]}`}
                    style={{ width: `${percent}%` }}
                />
            </div>
        </div>
    );
}
