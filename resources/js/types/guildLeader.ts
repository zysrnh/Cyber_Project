export interface GuildLeaderReportItem {
    id: number;
    user_id?: number;
    student_name?: string;
    division?: string | null;
    report_date: string | null;
    type: string;
    title: string;
    content: string;
    image_url?: string | null;
    status: string;
}

export interface GuildLeaderBossEvaluationSummary {
    stage_label: string;
    total_score: number;
    decision: 'class_upgrade' | 'regular_pass' | 'golden_ticket';
    decision_label: string;
}

export interface GuildLeaderStudent {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    division: string | null;
    division_label: string | null;
    guild_name: string | null;
    period_id: number | null;
    period_name: string | null;
    class_rank: string;
    class_name: string | null;
    project_title: string | null;
    quests_done: number;
    quests_total: number;
    reports_count: number;
    latest_report_date: string | null;
    boss_evaluation: GuildLeaderBossEvaluationSummary | null;
    recent_reports: GuildLeaderReportItem[];
}

export interface GuildLeaderPeriod {
    id: number;
    name: string;
    starts_at: string | null;
    ends_at: string | null;
    is_active: boolean;
}

export interface GuildLeaderDashboardProps {
    guild: {
        id: number;
        name: string;
        code: string;
        city: string | null;
    } | null;
    periods: GuildLeaderPeriod[];
    students: GuildLeaderStudent[];
    recentReports: GuildLeaderReportItem[];
    summary: {
        totalStudents: number;
        activeStudents: number;
        onboardedStudents: number;
        totalReports: number;
        todayReports: number;
        evaluatedCount: number;
        goldenTicketCount: number;
    };
}
