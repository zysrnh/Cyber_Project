export interface DividerProps {
    className?: string;
}

export function Divider({ className = '' }: DividerProps) {
    return (
        <div
            className={`flex items-center justify-center gap-3 w-full ${className}`}
            role="separator"
        >
            <span className="h-px flex-1 bg-muted/50" />
            <span
                className="h-2 w-2 rotate-45 border border-muted bg-mist-surface shrink-0"
                aria-hidden="true"
            />
            <span className="h-px flex-1 bg-muted/50" />
        </div>
    );
}
