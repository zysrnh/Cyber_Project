export interface QuestMasterReportItem {
    id: number;
    user_id?: number;
    student_name?: string;
    guild_name?: string | null;
    division?: string | null;
    report_date: string | null;
    type: string;
    title: string;
    content: string;
    image_url?: string | null;
    status: string;
}

export interface QuestMasterStudent {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    division: string | null;
    division_label: string | null;
    guild_name: string | null;
    period_id: number | null;
    period_name: string | null;
    class_name: string | null;
    project_title: string | null;
    quests_done: number;
    quests_total: number;
    reports_count: number;
    latest_report_date: string | null;
    recent_reports: QuestMasterReportItem[];
}

export interface QuestMasterQuest {
    id: number;
    code: string;
    frequency: 'daily' | 'weekly';
    division: string | null;
    title: string;
    category: string;
    description: string | null;
    xp_reward: number;
    is_active: boolean;
}

export interface QuestMasterGuild {
    id: number;
    name: string;
    code: string;
    city: string | null;
}

export interface QuestMasterPeriod {
    id: number;
    guild_id: number | null;
    name: string;
    starts_at: string | null;
    ends_at: string | null;
    is_active: boolean;
}

export interface QuestMasterTheme {
    id: number;
    name_rpg: string;
    name_normal: string;
    description_rpg: string | null;
    description_normal: string | null;
    is_active: boolean;
}

export interface QuestMasterToken {
    id: number;
    code: string;
    label: string;
    target_role: 'traveler' | 'guild_leader';
    target_role_label: string;
    guild_id: number | null;
    guild_name: string | null;
    period_id: number | null;
    period_name: string | null;
    max_uses: number;
    used_count: number;
    is_active: boolean;
}

import type { MentorScopeSummary } from '@/types/trainer';

export interface QuestMasterMentorItem {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    scope: MentorScopeSummary;
}

export interface QuestMasterDashboardProps {
    students: QuestMasterStudent[];
    recentReports: QuestMasterReportItem[];
    quests: QuestMasterQuest[];
    guilds: QuestMasterGuild[];
    periods: QuestMasterPeriod[];
    themes: QuestMasterTheme[];
    tokens: QuestMasterToken[];
    mentors: QuestMasterMentorItem[];
    summary: {
        totalStudents: number;
        activeQuests: number;
        totalReports: number;
        todayReports: number;
        activeTokens: number;
        dkvCount: number;
        dmCount: number;
        progCount: number;
    };
}

export function buildCyberWarriorInviteLetter(
    token: QuestMasterToken,
    origin: string,
    lang: 'id' | 'en',
): string {
    const link = `${origin}/register?code=${encodeURIComponent(token.code)}`;
    const school = token.guild_name ?? (lang === 'en' ? 'Cyberlabs Partner School' : 'Sekolah Mitra Cyberlabs');
    const period = token.period_name ? ` (${token.period_name})` : '';
    const roleLabel =
        token.target_role === 'guild_leader'
            ? lang === 'en'
                ? 'School Supervisor (Guild Leader)'
                : 'Pembina Sekolah (Guild Leader)'
            : lang === 'en'
              ? 'PKL Cyber Warrior (Traveler)'
              : 'Peserta PKL · Cyber Warrior';

    if (lang === 'en') {
        return [
            '══════════════════════════════════',
            '   OFFICIAL CYBER WARRIOR INVITATION',
            '══════════════════════════════════',
            `Greetings, ${roleLabel}!`,
            '',
            `You are officially invited to join CyberTavern — Cyberlabs PKL Portal representing ${school}${period}.`,
            '',
            `• Invitation Seal Code : ${token.code}`,
            `• Direct Registration Link : ${link}`,
            `• Quota : ${token.used_count}/${token.max_uses} uses`,
            '',
            'How to Activate:',
            '1. Open the registration link above (or visit /register and enter the Seal Code).',
            '2. Complete your name, email, and password.',
            '3. Enter the CyberTavern Hall to begin your mission!',
            '══════════════════════════════════',
        ].join('\n');
    }

    return [
        '══════════════════════════════════',
        '   SURAT UNDANGAN CYBER WARRIOR',
        '══════════════════════════════════',
        `Salam hangat untuk ${roleLabel}!`,
        '',
        `Kamu resmi diundang bergabung ke Portal PKL CyberTavern — Cyberlabs mewakili ${school}${period}.`,
        '',
        `• Kode Segel Undangan : ${token.code}`,
        `• Link Pendaftaran Langsung : ${link}`,
        `• Kuota Pemakaian : ${token.used_count}/${token.max_uses} kali`,
        '',
        'Cara Menggunakan:',
        '1. Klik link pendaftaran di atas (atau buka halaman Daftar lalu masukkan Kode Segel).',
        '2. Lengkapi nama, email, dan kata sandi akunmu.',
        '3. Masuk ke Aula CyberTavern untuk memulai perjalananmu sebagai Cyber Warrior!',
        '══════════════════════════════════',
    ].join('\n');
}
