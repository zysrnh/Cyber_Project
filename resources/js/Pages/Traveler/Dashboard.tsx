import type React from 'react';
import { Suspense, lazy, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head, usePage } from '@inertiajs/react';
import type {
    NormalProjectThemeSummary,
    NormalQuestItem,
    NormalTravelerBossEvaluationItem,
    NormalTravelerClassLine,
    NormalTravelerMentorFeedbackItem,
    NormalTravelerProfile,
    NormalTravelerProgression,
} from '@/Components/Traveler/NormalTravelerDashboard';
import type { TravelerReportItem } from '@/Components/Traveler/TravelerQuartersBook';
import { TavernFlashNotice } from '@/Components/ui/TavernFlashNotice';
import '@/Layouts/NormalDashboardShell.css';
import { runInkViewTransition } from '@/lib/inkTransition';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { SharedPageProps, UiMode } from '@/types/auth';

const loadNormalTravelerDashboard = () =>
    import('@/Components/Traveler/NormalTravelerDashboard').then((m) => ({
        default: m.NormalTravelerDashboard,
    }));
const loadRpgTravelerDashboard = () =>
    import('@/Components/Traveler/RpgTravelerDashboard');

const NormalTravelerDashboard = lazy(loadNormalTravelerDashboard);
const RpgTravelerDashboard = lazy(loadRpgTravelerDashboard);

interface TravelerDashboardProps {
    profile: NormalTravelerProfile;
    classLine: NormalTravelerClassLine | null;
    projectThemes: NormalProjectThemeSummary[];
    mainQuestId?: number | null;
    mainQuestTitle?: string | null;
    reports?: TravelerReportItem[];
    quests?: NormalQuestItem[];
    questPeriods?: {
        dailyLabel: string;
        weeklyLabel: string;
    };
    progression?: NormalTravelerProgression;
    mentorFeedbacks?: NormalTravelerMentorFeedbackItem[];
    bossEvaluations?: NormalTravelerBossEvaluationItem[];
}

export default function TravelerDashboard(props: TravelerDashboardProps) {
    const {
        profile,
        classLine,
        projectThemes,
        mainQuestId = null,
        mainQuestTitle = null,
        reports = [],
        quests = [],
        progression = {
            totalXp: 0,
            level: 1,
            currentLevelXp: 0,
            nextLevelXp: 100,
            progressPercent: 0,
            currentRank: 'C',
            totalCompletedQuests: 0,
            totalReports: 0,
        },
        mentorFeedbacks = [],
        bossEvaluations = [],
    } = props;

    const { flash } = usePage<SharedPageProps>().props;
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
    const [syncedTab, setSyncedTab] = useState<'status' | 'class' | 'profile' | 'quests'>('status');

    const rpgToNormalTab: Record<
        'status' | 'class' | 'profile' | 'quests',
        'overview' | 'tasks' | 'reports' | 'track'
    > = {
        status: 'overview',
        class: 'track',
        profile: 'reports',
        quests: 'tasks',
    };

    const normalToRpgTab: Record<
        'overview' | 'tasks' | 'reports' | 'track',
        'status' | 'class' | 'profile' | 'quests'
    > = {
        overview: 'status',
        track: 'class',
        reports: 'profile',
        tasks: 'quests',
    };

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('cybertavern_ui_mode', mode);
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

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

        await (next === 'rpg'
            ? loadRpgTravelerDashboard()
            : loadNormalTravelerDashboard());

        // Let any newly injected lazy stylesheet settle before capturing ViewTransition snapshots
        await new Promise<void>((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        });

        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reducedMotion && typeof document.startViewTransition === 'function') {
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

    const isEn = lang === 'en';

    return (
        <Suspense fallback={null}>
            {mode === 'normal' ? (
                <>
                    <Head
                        title={
                            isEn
                                ? 'Intern Dashboard — Cyberlabs'
                                : 'Dashboard Siswa PKL — Cyberlabs'
                        }
                    />
                    <TavernFlashNotice
                        success={flash.success}
                        error={flash.error}
                        mode={mode}
                        lang={lang}
                    />
                    <NormalTravelerDashboard
                        profile={profile}
                        classLine={classLine}
                        projectThemes={projectThemes}
                        mainQuestId={mainQuestId}
                        mainQuestTitle={mainQuestTitle}
                        reports={reports}
                        quests={quests}
                        progression={progression}
                        mentorFeedbacks={mentorFeedbacks}
                        bossEvaluations={bossEvaluations}
                        lang={lang}
                        initialTab={rpgToNormalTab[syncedTab]}
                        onTabChange={(tab) => setSyncedTab(normalToRpgTab[tab])}
                        onChangeLang={setLang}
                        onToggleMode={toggleMode}
                    />
                </>
            ) : (
                <RpgTravelerDashboard
                    {...props}
                    initialTab={syncedTab}
                    onTabChange={setSyncedTab}
                    onToggleMode={toggleMode}
                />
            )}
        </Suspense>
    );
}
