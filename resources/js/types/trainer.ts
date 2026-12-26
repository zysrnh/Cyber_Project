export interface TrainerQuestLogItem {
    id: number;
    student_name?: string;
    division_label?: string | null;
    quest_title: string;
    frequency?: string;
    xp_earned: number;
    notes: string | null;
    proof_ref: string | null;
    proof_image_url: string | null;
    completed_at: string | null;
}

export interface TrainerReportItem {
    id: number;
    student_name?: string;
    report_date: string | null;
    type: string;
    title: string;
    content: string;
    image_url?: string | null;
}

export interface TrainerFeedbackItem {
    id: number;
    trainer_name: string;
    message: string;
    created_at: string | null;
}

export interface TrainerStudent {
    id: number;
    name: string;
    email: string;
    division: string | null;
    division_label: string | null;
    guild_name: string | null;
    class_name: string | null;
    project_theme_id: number | null;
    project_theme_name: string | null;
    main_quest_title: string | null;
    total_xp: number;
    quests_done: number;
    quests_total: number;
    feedbacks_count: number;
    recent_logs: TrainerQuestLogItem[];
    recent_reports: TrainerReportItem[];
    feedbacks: TrainerFeedbackItem[];
}

export interface TrainerThemeItem {
    id: number;
    name_rpg: string;
    name_normal: string;
    students_count: number;
}

export interface MentorScopeSummary {
    all_guilds: boolean;
    guild_ids: number[];
    all_divisions: boolean;
    divisions: string[];
    school_labels: string[];
    division_labels: string[];
    summary_label: string;
}

export interface TrainerDashboardProps {
    assignmentScope: MentorScopeSummary;
    students: TrainerStudent[];
    themes: TrainerThemeItem[];
    recentLogs: TrainerQuestLogItem[];
    recentReports: TrainerReportItem[];
    summary: {
        totalStudents: number;
        withMainQuest: number;
        totalCompletedQuests: number;
        totalXpEarned: number;
        totalFeedbacks: number;
        dkvCount: number;
        dmCount: number;
        progCount: number;
    };
}
