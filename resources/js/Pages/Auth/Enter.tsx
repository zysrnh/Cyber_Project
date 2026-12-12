import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { KeyRound, LogIn } from 'lucide-react';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { SceneLayout } from '@/Layouts/SceneLayout';
import type { LandingMode } from '@/Pages/Landing/landingContent';

export default function Enter() {
    const [mode, setMode] = useState<LandingMode>('rpg');
    const [exiting, setExiting] = useState(false);

    const toggleMode = () => {
        setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'));
    };

    const navigateTo = (url: string) => {
        setExiting(true);
        window.setTimeout(() => {
            router.visit(url);
        }, 180);
    };

    const isRpg = mode === 'rpg';

    return (
        <>
            <Head title={isRpg ? 'Gerbang CyberTavern' : 'Pilih Akses CyberTavern'} />

            <SceneLayout mode={mode} onToggleMode={toggleMode} exiting={exiting}>
                <section
                    aria-label="Pilihan Masuk atau Daftar CyberTavern"
                    className="scene-card-enter w-full max-w-[430px] p-8 rounded-[8px] border border-[#D4A15A]/35 shadow-[0_24px_60px_rgba(14,8,5,0.68)] backdrop-blur-[8px] text-center"
                    style={{ backgroundColor: 'rgba(26, 16, 12, 0.88)' }}
                >
                    <p className="font-cinzel text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9A85A]">
                        {isRpg ? 'Selamat Datang di Aula Tavern' : 'Portal Akses Sistem'}
                    </p>

                    <h1 className="mt-2 font-cinzel text-2xl sm:text-[26px] font-bold uppercase tracking-[0.12em] text-[#FFF8F1]">
                        CyberTavern
                    </h1>

                    <div className="my-4 flex items-center justify-center gap-3 w-full" role="separator">
                        <span className="h-px flex-1 bg-[#D4A15A]/35" />
                        <span
                            className="h-2 w-2 rotate-45 border border-[#D4A15A] bg-[#2B170D] shrink-0"
                            aria-hidden="true"
                        />
                        <span className="h-px flex-1 bg-[#D4A15A]/35" />
                    </div>

                    <p className="font-sans text-[13.5px] leading-relaxed text-[#E8DDD1]">
                        {isRpg
                            ? 'Apakah kamu penghuni lama yang hendak kembali ke meja, atau pengelana baru yang membawa Segel Undangan?'
                            : 'Apakah kamu sudah memiliki akun terdaftar, atau ingin mendaftar baru menggunakan kode undangan?'}
                    </p>

                    <div className="mt-7 space-y-3.5">
                        <div className="flex flex-col items-center">
                            <WoodButton
                                variant="primary"
                                pulse
                                onClick={() => navigateTo('/login')}
                                className="w-full"
                            >
                                {isRpg ? 'Masuk ke Tavern' : 'Masuk (Login)'}
                            </WoodButton>
                            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#C8B8A6]">
                                <LogIn className="h-3 w-3 text-[#D9A85A]" />
                                {isRpg
                                    ? 'Sudah punya akun & kartu penghuni'
                                    : 'Masuk dengan email dan kata sandi'}
                            </p>
                        </div>

                        <div className="flex items-center gap-3 py-1">
                            <span className="h-px flex-1 bg-white/15" />
                            <span className="font-cinzel text-[10px] uppercase tracking-[0.18em] text-[#C8B8A6]/70">
                                atau
                            </span>
                            <span className="h-px flex-1 bg-white/15" />
                        </div>

                        <div className="flex flex-col items-center">
                            <WoodButton
                                variant="secondary"
                                onClick={() => navigateTo('/register')}
                                className="w-full"
                            >
                                {isRpg ? 'Daftar dengan Segel' : 'Daftar Akun Baru'}
                            </WoodButton>
                            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-[#C8B8A6]">
                                <KeyRound className="h-3 w-3 text-[#D9A85A]" />
                                {isRpg
                                    ? 'Bawa kode Segel Undangan dari Guild Leader'
                                    : 'Daftar baru menggunakan kode token undangan'}
                            </p>
                        </div>
                    </div>
                </section>
            </SceneLayout>
        </>
    );
}
