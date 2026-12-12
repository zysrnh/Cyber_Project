export type UserRoleValue =
    | 'super_admin'
    | 'guild_leader'
    | 'quest_master'
    | 'trainer'
    | 'main_boss'
    | 'traveler';

export type UiMode = 'rpg' | 'normal';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRoleValue;
    role_label_rpg: string;
    role_label_normal: string;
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
