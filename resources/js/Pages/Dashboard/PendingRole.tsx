import { useState } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { Clock3 } from 'lucide-react';
import { DashboardLayout } from '@/Layouts/DashboardLayout';
import type { SharedPageProps, UiMode } from '@/types/auth';

export default function PendingRole() {
    const { auth } = usePage<SharedPageProps>().props;
    const [mode, setMode] = useState<UiMode>('rpg');
    const user = auth.user;

    const roleName = user
        ? mode === 'rpg'
            ? user.role_label_rpg
            : user.role_label_normal
        : '-';

    return (
        <>
            <Head title="Dashboard Peran" />

            <DashboardLayout
                title={mode === 'rpg' ? 'Ruang Peran Tavern' : 'Dashboard Pengguna'}
                mode={mode}
                onToggleMode={() => setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'))}
            >
                <div className="rounded-[4px] border border-[#2E2830] bg-[#181519] p-6 max-w-xl">
                    <div className="flex items-center gap-3">
                        <div className="rounded-[4px] border border-[#443927] bg-[#221C14] p-2.5 text-[#D9A85A]">
                            <Clock3 className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="font-cinzel text-base font-bold text-[#F5EFE6]">
                                Selamat datang, {user?.name}
                            </h2>
                            <p className="text-xs text-[#A89E96]">
                                Peran aktif: <span className="text-[#F6E3B0] font-semibold">{roleName}</span>
                            </p>
                        </div>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-[#B5ABA3]">
                        Autentikasi berhasil. Modul dashboard khusus untuk peran ini akan dibangun
                        pada tahap berikutnya setelah modul utama Super Admin (Game Master) selesai.
                    </p>
                </div>
            </DashboardLayout>
        </>
    );
}
