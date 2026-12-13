import { useEffect, useState } from 'react';
import { ShieldAlert, Sparkles, X } from 'lucide-react';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { UiMode } from '@/types/auth';

interface TavernFlashNoticeProps {
    success?: string | null;
    error?: string | null;
    mode?: UiMode;
    lang?: LandingLang;
}

/**
 * Floating CyberTavern-styled notification herald (replaces plain SaaS alert banners).
 */
export function TavernFlashNotice({
    success,
    error,
    mode = 'rpg',
    lang = 'id',
}: TavernFlashNoticeProps) {
    const [dismissedSuccess, setDismissedSuccess] = useState<string | null>(null);
    const [dismissedError, setDismissedError] = useState<string | null>(null);

    const activeSuccess = success && success !== dismissedSuccess ? success : null;
    const activeError = error && error !== dismissedError ? error : null;

    useEffect(() => {
        if (!success) {
            setDismissedSuccess(null);
            return;
        }
        const timer = window.setTimeout(() => {
            setDismissedSuccess(success);
        }, 5500);
        return () => window.clearTimeout(timer);
    }, [success]);

    useEffect(() => {
        if (!error) {
            setDismissedError(null);
            return;
        }
        const timer = window.setTimeout(() => {
            setDismissedError(error);
        }, 7000);
        return () => window.clearTimeout(timer);
    }, [error]);

    if (!activeSuccess && !activeError) {
        return null;
    }

    const isEn = lang === 'en';
    const isRpg = mode === 'rpg';

    const renderNotice = (kind: 'success' | 'error', message: string) => {
        const isError = kind === 'error';
        const title = isError
            ? isEn
                ? isRpg
                    ? 'Seal Alert'
                    : 'Notice'
                : isRpg
                  ? 'Peringatan Segel'
                  : 'Peringatan'
            : isEn
              ? isRpg
                  ? 'Tavern Herald'
                  : 'Notification'
              : isRpg
                ? 'Warta Tavern'
                : 'Notifikasi';

        return (
            <div
                key={`${kind}-${message}`}
                role={isError ? 'alert' : 'status'}
                className={`pointer-events-auto relative w-full rounded-[3px] border-2 p-1 shadow-[0_18px_42px_rgba(0,0,0,0.9)] desk-paper-enter ${
                    isError
                        ? 'border-[#A63D2B]/90 bg-[#1B0D0A]/96'
                        : 'border-[#C89448]/90 bg-[#150C08]/96'
                }`}
            >
                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-1 -left-1 h-2 w-2 rotate-45 border ${
                        isError
                            ? 'border-[#F29C8E] bg-[#7A2316]'
                            : 'border-[#F0BE6E] bg-[#6E2511]'
                    }`}
                />
                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-1 -right-1 h-2 w-2 rotate-45 border ${
                        isError
                            ? 'border-[#F29C8E] bg-[#7A2316]'
                            : 'border-[#F0BE6E] bg-[#6E2511]'
                    }`}
                />
                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-1 -left-1 h-2 w-2 rotate-45 border ${
                        isError
                            ? 'border-[#F29C8E] bg-[#7A2316]'
                            : 'border-[#F0BE6E] bg-[#6E2511]'
                    }`}
                />
                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-1 -right-1 h-2 w-2 rotate-45 border ${
                        isError
                            ? 'border-[#F29C8E] bg-[#7A2316]'
                            : 'border-[#F0BE6E] bg-[#6E2511]'
                    }`}
                />

                <div
                    className={`flex items-start gap-3 border px-3.5 py-2.5 ${
                        isError
                            ? 'border-[#7A2D20]/80 bg-[#23100D]'
                            : 'border-[#6E4427]/80 bg-[#1B100A]'
                    }`}
                >
                    <div
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border ${
                            isError
                                ? 'border-[#C44D38]/75 bg-[#5E1A11] text-[#FAD2CC]'
                                : 'border-[#D4A15A]/75 bg-[#5C2512] text-[#F6E3B0]'
                        }`}
                    >
                        {isError ? (
                            <ShieldAlert className="h-4 w-4" />
                        ) : (
                            <Sparkles className="h-4 w-4" />
                        )}
                    </div>

                    <div className="flex-1 min-w-0">
                        <p
                            className={`font-cinzel text-[9.5px] font-bold uppercase tracking-[0.18em] ${
                                isError ? 'text-[#F29C8E]' : 'text-[#F0BE6E]'
                            }`}
                        >
                            {title}
                        </p>
                        <p className="mt-0.5 font-sans text-xs sm:text-[12.5px] leading-snug text-[#FAF2E6]">
                            {message}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            isError ? setDismissedError(message) : setDismissedSuccess(message)
                        }
                        aria-label={isEn ? 'Dismiss notice' : 'Tutup notifikasi'}
                        className="shrink-0 rounded-[2px] border border-[#6E4427]/60 bg-[#26160D] p-1 text-[#D9C7B0]/80 hover:border-[#D4A15A] hover:text-[#FFF8F1] cursor-pointer transition-colors"
                    >
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="pointer-events-none fixed top-[82px] right-4 sm:right-8 z-[65] flex w-[min(92vw,410px)] flex-col gap-2.5">
            {activeError && renderNotice('error', activeError)}
            {activeSuccess && renderNotice('success', activeSuccess)}
        </div>
    );
}
