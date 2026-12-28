import type React from 'react';
import { Suspense, lazy, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head } from '@inertiajs/react';
import type { AccountRowItem } from '@/Components/Admin/AccountScrollPanel';
import type {
    ProjectThemeItem,
    RpgClassLineItem,
} from '@/Components/Admin/GrimoireDatasetBook';
import type { InviteTokenItem } from '@/Components/Admin/GrimoireInviteTokenBook';
import type {
    GuildItem,
    PklPeriodItem,
} from '@/Components/Admin/GuildScrollPanel';
import type { AdminTabKey } from '@/Layouts/DashboardLayout';
import { runInkViewTransition } from '@/lib/inkTransition';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { UiMode, UserRoleValue } from '@/types/auth';

const loadNormalAdminDashboard = () =>
    import('@/Components/Admin/NormalAdminDashboard').then((m) => ({
        default: m.NormalAdminDashboard,
    }));
const loadRpgAdminDashboard = () => import('@/Components/Admin/RpgAdminDashboard');

const NormalAdminDashboard = lazy(loadNormalAdminDashboard);
const RpgAdminDashboard = lazy(loadRpgAdminDashboard);

export interface RoleBreakdownItem {
    role: UserRoleValue;
    rpgLabel: string;
    normalLabel: string;
    count: number;
}

export interface RecentUserItem {
    id: number;
    name: string;
    email: string;
    role: UserRoleValue;
    rpgLabel: string;
    normalLabel: string;
    isActive: boolean;
    createdAt: string;
}

export interface AdminDashboardProps {
    stats: {
        totalUsers: number;
        activeUsers: number;
        inactiveUsers: number;
        managersCount: number;
        travelersCount: number;
    };
    roleBreakdown: RoleBreakdownItem[];
    recentUsers: RecentUserItem[];
    classLines: RpgClassLineItem[];
    projectThemes: ProjectThemeItem[];
    inviteTokens: InviteTokenItem[];
    guilds: GuildItem[];
    pklPeriods: PklPeriodItem[];
    accounts: AccountRowItem[];
}

export default function AdminDashboard({
    stats,
    roleBreakdown,
    recentUsers,
    classLines,
    projectThemes,
    inviteTokens,
    guilds,
    pklPeriods,
    accounts,
}: AdminDashboardProps) {
    const [activeTab, setActiveTab] = useState<AdminTabKey>('overview');
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [mode, setMode] = useState<UiMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        const saved =
            window.localStorage.getItem('landing_mode') ??
            window.localStorage.getItem('cybertavern_ui_mode');
        return saved === 'normal' ? 'normal' : 'rpg';
    });

    useEffect(() => {
        window.localStorage.setItem('cybertavern_ui_mode', mode);
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

    useEffect(() => {
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    const toggleMode = async (event?: React.MouseEvent<HTMLButtonElement>) => {
        const next: UiMode = mode === 'rpg' ? 'normal' : 'rpg';
        const buttonEl = event?.currentTarget ?? null;
        const rect = buttonEl?.getBoundingClientRect?.();
        const syntheticEvent = rect
            ? ({
                  currentTarget: { getBoundingClientRect: () => rect },
                  clientX: rect.left + rect.width / 2,
                  clientY: rect.top + rect.height / 2,
              } as unknown as React.MouseEvent<HTMLButtonElement>)
            : undefined;

        await (next === 'rpg' ? loadRpgAdminDashboard() : loadNormalAdminDashboard());

        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reducedMotion) {
            void runInkViewTransition(
                syntheticEvent,
                () => {
                    flushSync(() => setMode(next));
                },
                1550,
                'ink',
                reducedMotion,
            );
            return;
        }
        setMode(next);
    };

    const pageTitle = mode === 'rpg' ? 'Dashboard Game Master' : 'Dashboard Super Admin';

    return (
        <>
            <Head
                title={
                    mode === 'normal'
                        ? 'Dashboard Super Admin — Cyberlabs'
                        : pageTitle
                }
            />
            <Suspense fallback={null}>
                {mode === 'normal' ? (
                    <NormalAdminDashboard
                        activeTab={activeTab}
                        onSelectTab={setActiveTab}
                        lang={lang}
                        onChangeLang={setLang}
                        onToggleMode={toggleMode}
                        stats={stats}
                        roleBreakdown={roleBreakdown}
                        recentUsers={recentUsers}
                        classLines={classLines}
                        projectThemes={projectThemes}
                        inviteTokens={inviteTokens}
                        guilds={guilds}
                        pklPeriods={pklPeriods}
                        accounts={accounts}
                    />
                ) : (
                    <RpgAdminDashboard
                        title={pageTitle}
                        mode={mode}
                        activeTab={activeTab}
                        onSelectTab={setActiveTab}
                        onToggleMode={toggleMode}
                        stats={stats}
                        roleBreakdown={roleBreakdown}
                        recentUsers={recentUsers}
                        classLines={classLines}
                        projectThemes={projectThemes}
                        inviteTokens={inviteTokens}
                        guilds={guilds}
                        pklPeriods={pklPeriods}
                        accounts={accounts}
                    />
                )}
            </Suspense>
        </>
    );
}
