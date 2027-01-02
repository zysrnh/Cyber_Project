import { useEffect, useMemo, useState } from 'react';
import { Bell, CheckCheck, ChevronRight } from 'lucide-react';
import type { LandingLang } from '@/Pages/Landing/landingContent';

export interface ReportInboxItem {
    id: number;
    student_name?: string;
    guild_name?: string | null;
    report_date: string | null;
    type: string;
    title: string;
    content: string;
}

interface ReportInboxPanelProps<T extends ReportInboxItem> {
    reports: T[];
    storageKey: string;
    lang: LandingLang;
    onOpenReport: (report: T) => void;
    onViewAll?: () => void;
}

/**
 * Latest student-report notification inbox for supervisors & mentors with
 * per-item check-off checkboxes persisted in localStorage.
 */
export function ReportInboxPanel<T extends ReportInboxItem>({
    reports,
    storageKey,
    lang,
    onOpenReport,
    onViewAll,
}: ReportInboxPanelProps<T>) {
    const isEn = lang === 'en';
    const [seenMap, setSeenMap] = useState<Record<number, boolean>>(() => {
        if (typeof window === 'undefined') return {};
        try {
            const raw = window.localStorage.getItem(storageKey);
            return raw ? (JSON.parse(raw) as Record<number, boolean>) : {};
        } catch {
            return {};
        }
    });
    const [filterMode, setFilterMode] = useState<'all' | 'unread'>('all');

    useEffect(() => {
        if (typeof window === 'undefined') return;
        try {
            window.localStorage.setItem(storageKey, JSON.stringify(seenMap));
        } catch {
            // Ignore storage quota errors
        }
    }, [seenMap, storageKey]);

    const latestReports = useMemo(() => reports.slice(0, 12), [reports]);

    const unreadCount = useMemo(
        () => latestReports.filter((r) => !seenMap[r.id]).length,
        [latestReports, seenMap],
    );

    const visibleReports = useMemo(() => {
        const list =
            filterMode === 'unread'
                ? latestReports.filter((r) => !seenMap[r.id])
                : latestReports;
        return list.slice(0, 6);
    }, [filterMode, latestReports, seenMap]);

    const toggleSeen = (id: number, checked: boolean) => {
        setSeenMap((prev) => ({
            ...prev,
            [id]: checked,
        }));
    };

    const markAllRead = () => {
        const next: Record<number, boolean> = { ...seenMap };
        latestReports.forEach((r) => {
            next[r.id] = true;
        });
        setSeenMap(next);
    };

    return (
        <section className="nd-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--nd-border)] bg-[var(--nd-sky)] text-[var(--nd-accent)] shrink-0">
                        <Bell size={16} />
                    </span>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="nd-card-title">
                                {isEn ? 'Latest Student Reports' : 'Notif Laporan Masuk Terbaru'}
                            </h3>
                            <span
                                className={`inline-flex items-center rounded px-2 py-0.5 text-[10.5px] font-bold ${
                                    unreadCount > 0
                                        ? 'bg-[var(--nd-accent)] text-white'
                                        : 'border border-[var(--nd-border)] bg-[var(--nd-soft)] text-[var(--nd-muted)]'
                                }`}
                            >
                                {unreadCount > 0
                                    ? isEn
                                        ? `${unreadCount} Unchecked`
                                        : `${unreadCount} Belum Dicek`
                                    : isEn
                                      ? 'All Checked'
                                      : 'Semua Sudah Dicek'}
                            </span>
                        </div>
                        <p className="nd-card-sub">
                            {isEn
                                ? 'Check off each student report once you have reviewed it.'
                                : 'Centang checkbox laporan setelah kamu periksa agar mudah memantau yang baru masuk.'}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="nd-segmented">
                        <button
                            type="button"
                            data-active={filterMode === 'all' ? 'true' : 'false'}
                            onClick={() => setFilterMode('all')}
                        >
                            {isEn ? 'All' : 'Semua'}
                        </button>
                        <button
                            type="button"
                            data-active={filterMode === 'unread' ? 'true' : 'false'}
                            onClick={() => setFilterMode('unread')}
                        >
                            {isEn ? `Unchecked (${unreadCount})` : `Belum Dicek (${unreadCount})`}
                        </button>
                    </div>

                    {unreadCount > 0 && (
                        <button
                            type="button"
                            onClick={markAllRead}
                            className="nd-btn-ghost"
                        >
                            <CheckCheck size={14} />
                            <span>{isEn ? 'Check All' : 'Tandai Semua'}</span>
                        </button>
                    )}

                    {onViewAll && (
                        <button
                            type="button"
                            onClick={onViewAll}
                            className="nd-btn-ghost"
                        >
                            <span>{isEn ? 'All Reports' : 'Lihat Semua'}</span>
                            <ChevronRight size={14} />
                        </button>
                    )}
                </div>
            </div>

            {visibleReports.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--nd-border)] py-8 text-center text-xs text-[var(--nd-muted)]">
                    {latestReports.length === 0
                        ? isEn
                            ? 'No student reports submitted yet.'
                            : 'Belum ada laporan siswa yang masuk.'
                        : isEn
                          ? 'All recent reports have been checked.'
                          : 'Semua laporan terbaru sudah ditandai selesai dicek.'}
                </div>
            ) : (
                <div className="space-y-2">
                    {visibleReports.map((rep) => {
                        const isChecked = !!seenMap[rep.id];
                        return (
                            <div
                                key={rep.id}
                                className={`flex items-start gap-3 rounded-lg border px-3.5 py-2.5 transition-colors ${
                                    isChecked
                                        ? 'border-[var(--nd-border)] bg-[var(--nd-soft)] opacity-75'
                                        : 'border-[var(--nd-accent)]/45 bg-[var(--nd-sky)]/55'
                                }`}
                            >
                                <label
                                    className="mt-0.5 flex items-center gap-1.5 cursor-pointer shrink-0"
                                    title={
                                        isEn
                                            ? 'Mark report notification as checked'
                                            : 'Tandai notif laporan sudah dicek'
                                    }
                                >
                                    <input
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={(e) => toggleSeen(rep.id, e.target.checked)}
                                        aria-label={
                                            isEn
                                                ? `Check report ${rep.title}`
                                                : `Tandai laporan ${rep.title}`
                                        }
                                        className="h-4 w-4 accent-[var(--nd-accent)] cursor-pointer rounded"
                                    />
                                </label>

                                <button
                                    type="button"
                                    onClick={() => {
                                        toggleSeen(rep.id, true);
                                        onOpenReport(rep);
                                    }}
                                    className="min-w-0 flex-1 text-left cursor-pointer group"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                            {!isChecked && (
                                                <span className="rounded bg-[var(--nd-accent)] px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-white shrink-0">
                                                    {isEn ? 'NEW' : 'BARU'}
                                                </span>
                                            )}
                                            <span className="text-xs font-bold text-[var(--nd-ink)] truncate">
                                                {rep.student_name ?? 'Siswa'}
                                            </span>
                                            {rep.guild_name && (
                                                <span className="text-[11px] text-[var(--nd-subtle)] truncate hidden sm:inline">
                                                    · {rep.guild_name}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0 text-[11px]">
                                            <span className="nd-badge nd-badge--accent uppercase">
                                                {rep.type}
                                            </span>
                                            <span className="text-[var(--nd-muted)]">
                                                {rep.report_date ?? '-'}
                                            </span>
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs font-bold text-[var(--nd-ink)] group-hover:underline truncate">
                                        {rep.title}
                                    </p>
                                    <p className="mt-0.5 text-[11.5px] text-[var(--nd-muted)] line-clamp-1">
                                        {rep.content}
                                    </p>
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
