export type BossDecision = 'class_upgrade' | 'regular_pass' | 'golden_ticket';
export type BossStage = 'basic' | 'advance' | 'expert';
export type ClassRank = 'C' | 'B' | 'A' | 'S';

export interface BossMentorFeedback {
    id: number;
    trainer_name: string;
    message: string;
    created_at: string | null;
}

export interface BossEvaluationItem {
    id: number;
    stage: BossStage;
    stage_label: string;
    evaluator_name: string;
    score_project: number;
    score_uiux: number;
    score_presentation: number;
    total_score: number;
    decision: BossDecision;
    decision_label: string;
    notes: string | null;
    evaluated_at: string | null;
}

export interface BossStudentItem {
    id: number;
    name: string;
    email: string;
    guild_name: string | null;
    period_name: string | null;
    division: string | null;
    division_label: string | null;
    class_rank: ClassRank;
    class_name: string | null;
    next_class_rank: ClassRank | null;
    next_class_name: string | null;
    current_stage: BossStage;
    current_stage_label: string;
    is_finalized: boolean;
    can_evaluate: boolean;
    project_theme_name: string | null;
    main_quest_title: string | null;
    quests_done: number;
    quests_total: number;
    total_xp: number;
    reports_count: number;
    mentor_feedbacks: BossMentorFeedback[];
    evaluation: BossEvaluationItem | null;
    evaluations: BossEvaluationItem[];
}

export interface BossGuildBreakdownItem {
    guild_name: string;
    total_students: number;
    evaluated_count: number;
    golden_count: number;
}

export interface MainBossDashboardProps {
    students: BossStudentItem[];
    goldenWinners: BossStudentItem[];
    guildBreakdown: BossGuildBreakdownItem[];
    summary: {
        totalStudents: number;
        pendingCount: number;
        evaluatedCount: number;
        goldenTicketCount: number;
        regularPassCount: number;
        classUpgradeCount: number;
        averageScore: number;
        dkvCount: number;
        dmCount: number;
        progCount: number;
    };
}
