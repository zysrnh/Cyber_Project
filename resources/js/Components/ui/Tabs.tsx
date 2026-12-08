export interface TabItem {
    id: string;
    label: string;
}

export interface TabsProps {
    tabs: TabItem[];
    activeTab: string;
    onChange: (id: string) => void;
    className?: string;
}

export function Tabs({ tabs, activeTab, onChange, className = '' }: TabsProps) {
    return (
        <div
            className={`flex items-center gap-6 border-b border-muted/45 ${className}`}
            role="tablist"
        >
            {tabs.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange(tab.id)}
                        className={`pb-3 text-xs font-medium uppercase tracking-wider border-b-2 transition-colors duration-150 cursor-pointer -mb-px ${
                            isActive
                                ? 'border-primary text-primary'
                                : 'border-transparent text-text-muted hover:text-ink-strong'
                        }`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}
