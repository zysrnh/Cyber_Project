import { useEffect, useRef, useState } from 'react';
import type { LandingTime } from '@/Pages/Landing/landingContent';

const INDONESIA_ZONES = new Set([
    'Asia/Jakarta',
    'Asia/Pontianak',
    'Asia/Makassar',
    'Asia/Jayapura',
]);

const RPG_STORAGE_KEY = 'landing_time';
const RPG_OVERRIDE_KEY = 'landing_time_override';
const NORMAL_STORAGE_KEY = 'normal_theme';
const NORMAL_OVERRIDE_KEY = 'normal_theme_override';

interface PeriodOverride<T extends string> {
    value: T;
    periodKey: string;
}

interface IndonesiaPeriodInfo {
    isNight: boolean;
    periodKey: string;
}

function resolveIndonesiaTimeZone(): string {
    try {
        const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (localZone && INDONESIA_ZONES.has(localZone)) {
            return localZone;
        }
    } catch {
        // Fallback to WIB when Intl timezone detection is unavailable
    }
    return 'Asia/Jakarta';
}

/**
 * Menghitung apakah waktu Indonesia saat ini sudah masuk mode malam (18:00 - 05:59)
 * beserta periodKey unik per siklus siang/malam.
 */
export function getIndonesiaPeriodInfo(date: Date = new Date()): IndonesiaPeriodInfo {
    const timeZone = resolveIndonesiaTimeZone();
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        hour12: false,
    }).formatToParts(date);

    const map: Record<string, string> = {};
    for (const part of parts) {
        if (part.type !== 'literal') {
            map[part.type] = part.value;
        }
    }

    const year = Number(map.year ?? date.getFullYear());
    const month = Number(map.month ?? date.getMonth() + 1);
    const day = Number(map.day ?? date.getDate());
    const rawHour = Number(map.hour ?? date.getHours());
    const hour = rawHour === 24 ? 0 : rawHour;

    const isNight = hour >= 18 || hour < 6;

    if (!isNight) {
        const dayStr = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        return { isNight: false, periodKey: `${dayStr}-day` };
    }

    const anchorUtc = new Date(Date.UTC(year, month - 1, day));
    if (hour < 6) {
        anchorUtc.setUTCDate(anchorUtc.getUTCDate() - 1);
    }
    const nightStr = `${anchorUtc.getUTCFullYear()}-${String(anchorUtc.getUTCMonth() + 1).padStart(2, '0')}-${String(anchorUtc.getUTCDate()).padStart(2, '0')}`;
    return { isNight: true, periodKey: `${nightStr}-night` };
}

function readPeriodOverride<T extends string>(overrideKey: string, currentPeriodKey: string): T | null {
    if (typeof window === 'undefined') return null;
    try {
        const raw = window.localStorage.getItem(overrideKey);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as Partial<PeriodOverride<T>>;
        if (parsed.periodKey === currentPeriodKey && typeof parsed.value === 'string') {
            return parsed.value as T;
        }
        window.localStorage.removeItem(overrideKey);
    } catch {
        window.localStorage.removeItem(overrideKey);
    }
    return null;
}

function writePeriodOverride<T extends string>(
    storageKey: string,
    overrideKey: string,
    value: T,
    periodKey: string,
): void {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(storageKey, value);
    window.localStorage.setItem(overrideKey, JSON.stringify({ value, periodKey }));
}

export function resolveIndonesiaTimeMode(): LandingTime {
    const { isNight, periodKey } = getIndonesiaPeriodInfo();
    const override = readPeriodOverride<LandingTime>(RPG_OVERRIDE_KEY, periodKey);
    return override ?? (isNight ? 'night' : 'sunset');
}

export function resolveIndonesiaNormalDark(): boolean {
    const { isNight, periodKey } = getIndonesiaPeriodInfo();
    const override = readPeriodOverride<'dark' | 'light'>(NORMAL_OVERRIDE_KEY, periodKey);
    return override ? override === 'dark' : isNight;
}

/**
 * State mode waktu RPG (`sunset` / `night`) yang otomatis masuk `night` jam 18:00-05:59 waktu Indonesia,
 * tetap menghormati klik toggle manual di siklus siang/malam berjalan.
 */
export function useIndonesiaTimeMode(): [LandingTime, () => void] {
    const [timeMode, setTimeMode] = useState<LandingTime>(() => resolveIndonesiaTimeMode());
    const lastPeriodRef = useRef<string>(getIndonesiaPeriodInfo().periodKey);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        window.localStorage.setItem(RPG_STORAGE_KEY, timeMode);
    }, [timeMode]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const timer = window.setInterval(() => {
            const { isNight, periodKey } = getIndonesiaPeriodInfo();
            if (periodKey !== lastPeriodRef.current) {
                lastPeriodRef.current = periodKey;
                window.localStorage.removeItem(RPG_OVERRIDE_KEY);
                setTimeMode(isNight ? 'night' : 'sunset');
            }
        }, 30000);
        return () => window.clearInterval(timer);
    }, []);

    const toggleTimeMode = () => {
        const { periodKey } = getIndonesiaPeriodInfo();
        lastPeriodRef.current = periodKey;
        setTimeMode((prev) => {
            const next: LandingTime = prev === 'sunset' ? 'night' : 'sunset';
            writePeriodOverride(RPG_STORAGE_KEY, RPG_OVERRIDE_KEY, next, periodKey);
            return next;
        });
    };

    return [timeMode, toggleTimeMode];
}

/**
 * State tema Mode Normal (`light` / `dark`) yang otomatis masuk `dark` jam 18:00-05:59 waktu Indonesia,
 * tetap menghormati klik toggle manual di siklus siang/malam berjalan.
 */
export function useIndonesiaNormalDark(): [boolean, () => void] {
    const [dark, setDark] = useState<boolean>(() => resolveIndonesiaNormalDark());
    const lastPeriodRef = useRef<string>(getIndonesiaPeriodInfo().periodKey);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        window.localStorage.setItem(NORMAL_STORAGE_KEY, dark ? 'dark' : 'light');
    }, [dark]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const timer = window.setInterval(() => {
            const { isNight, periodKey } = getIndonesiaPeriodInfo();
            if (periodKey !== lastPeriodRef.current) {
                lastPeriodRef.current = periodKey;
                window.localStorage.removeItem(NORMAL_OVERRIDE_KEY);
                setDark(isNight);
            }
        }, 30000);
        return () => window.clearInterval(timer);
    }, []);

    const toggleDark = () => {
        const { periodKey } = getIndonesiaPeriodInfo();
        lastPeriodRef.current = periodKey;
        setDark((prev) => {
            const next = !prev;
            writePeriodOverride(NORMAL_STORAGE_KEY, NORMAL_OVERRIDE_KEY, next ? 'dark' : 'light', periodKey);
            return next;
        });
    };

    return [dark, toggleDark];
}
