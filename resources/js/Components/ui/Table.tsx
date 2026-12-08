import React from 'react';

export interface TableColumn<T> {
    key: string;
    header: string;
    align?: 'left' | 'center' | 'right';
    render: (row: T) => React.ReactNode;
}

export interface TableProps<T> {
    columns: TableColumn<T>[];
    data: T[];
    keyExtractor: (row: T) => string | number;
    emptyText?: string;
    className?: string;
}

const alignClasses: Record<'left' | 'center' | 'right', string> = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
};

export function Table<T>({
    columns,
    data,
    keyExtractor,
    emptyText = 'Tidak ada data.',
    className = '',
}: TableProps<T>) {
    return (
        <div
            className={`w-full overflow-x-auto bg-mist-surface border border-muted/45 rounded-lg ${className}`}
        >
            <table className="w-full border-collapse text-sm">
                <thead>
                    <tr className="bg-mist-alt border-b border-muted/45">
                        {columns.map((col) => (
                            <th
                                key={col.key}
                                className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-text-muted ${
                                    alignClasses[col.align ?? 'left']
                                }`}
                            >
                                {col.header}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-muted/30">
                    {data.length === 0 ? (
                        <tr>
                            <td
                                colSpan={columns.length}
                                className="px-4 py-8 text-center text-sm text-text-muted"
                            >
                                {emptyText}
                            </td>
                        </tr>
                    ) : (
                        data.map((row) => (
                            <tr
                                key={keyExtractor(row)}
                                className="hover:bg-mist-alt/50 transition-colors duration-100"
                            >
                                {columns.map((col) => (
                                    <td
                                        key={col.key}
                                        className={`px-4 py-3 text-ink-strong ${
                                            alignClasses[col.align ?? 'left']
                                        }`}
                                    >
                                        {col.render(row)}
                                    </td>
                                ))}
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
