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
                <div
                    className="desk-paper-enter mx-auto max-w-xl px-7 sm:px-9 py-7 text-[#261710] drop-shadow-[0_10px_18px_rgba(8,4,2,0.68)]"
                    style={{
                        backgroundImage: "url('/landing/board/paper-1.webp')",
                        backgroundSize: '100% 100%',
                        backgroundRepeat: 'no-repeat',
                    }}
                >
                    <div className="flex items-center gap-3">
                        <div className="rounded-[4px] border border-[#6E4A2E]/55 bg-[#2A1911] p-2.5 text-[#F6E3B0]">
                            <Clock3 className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="font-cinzel text-base font-bold text-[#1F120C]">
                                Selamat datang, {user?.name}
                            </h2>
                            <p className="text-xs text-[#5C3D28]">
                                Peran aktif: <span className="text-[#2A1810] font-bold">{roleName}</span>
                            </p>
                        </div>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-[#4A3122]">
                        Autentikasi berhasil. Modul dashboard khusus untuk peran ini akan dibangun
                        pada tahap berikutnya setelah modul utama Super Admin (Game Master) selesai.
                    </p>
                </div>
            </DashboardLayout>
        </>
    );
}
