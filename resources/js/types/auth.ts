export type UserRoleValue =
    | 'super_admin'
    | 'guild_leader'
    | 'quest_master'
    | 'trainer'
    | 'main_boss'
    | 'traveler';

export type UiMode = 'rpg' | 'normal';

export type DivisionValue = 'dkv' | 'digital_marketer' | 'programmer';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    avatar_url: string | null;
    role: UserRoleValue;
    role_label_rpg: string;
    role_label_normal: string;
    division: DivisionValue | null;
    rpg_class_line_id: number | null;
    is_active: boolean;
}

export interface SharedPageProps {
    auth: {
        user: AuthUser | null;
    };
    flash: {
        success: string | null;
        error: string | null;
    };
    [key: string]: unknown;
}
