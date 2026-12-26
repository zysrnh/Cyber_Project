import { useEffect, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { Clock3 } from 'lucide-react';
import { TavernFlashNotice } from '@/Components/ui/TavernFlashNotice';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import type { LandingLang } from '@/Pages/Landing/landingContent';
import type { SharedPageProps, UiMode } from '@/types/auth';

export default function PendingRole() {
    const { auth, flash } = usePage<SharedPageProps>().props;
    const [mode, setMode] = useState<UiMode>('rpg');
    const [exiting, setExiting] = useState(false);
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    const user = auth.user;
    const isEn = lang === 'en';
    const roleName = user
        ? mode === 'rpg'
            ? user.role_label_rpg
            : user.role_label_normal
        : '-';

    const handleLogout = () => {
        if (exiting) return;
        setExiting(true);
        window.setTimeout(() => router.post('/logout'), 180);
    };

    const navigateToGate = (event: React.MouseEvent) => {
        event.preventDefault();
        if (exiting) return;
        setExiting(true);
        window.setTimeout(() => router.visit('/'), 180);
    };

    return (
        <>
            <Head title={isEn ? 'Role Waiting Hall — CyberTavern' : 'Ruang Peran — CyberTavern'} />

            <div className="landing-theme relative min-h-screen w-full overflow-x-clip bg-[#160e0b] text-[#F5EFE6] font-sans flex flex-col">
                <TavernFlashNotice
                    success={flash.success}
                    error={flash.error}
                    mode={mode}
                    lang={lang}
                />
                <div
                    aria-hidden="true"
                    className={`pointer-events-none fixed inset-0 z-[70] bg-[#160e0b] transition-opacity duration-[200ms] ${
                        exiting ? 'opacity-100' : 'opacity-0'
                    }`}
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none select-none fixed inset-0 z-0"
                    style={{
                        backgroundImage: "url('/landing/board/wall.webp')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                    }}
                >
                    <div className="absolute inset-0 bg-[#120A07]/60" />
                </div>

                <header className="sticky top-0 z-40 h-[64px] sm:h-[72px] border-b border-[#462918]/85 bg-[#1B100B]/88 px-3 sm:px-8 md:px-12 flex items-center justify-between gap-2">
                    <a
                        href="/"
                        onClick={navigateToGate}
                        aria-label="CyberTavern"
                        className="inline-flex items-center hover:opacity-85 transition-opacity shrink-0"
                    >
                        <BrandLogo variant="rpg" className="h-7 sm:h-9 w-auto" />
                    </a>

                    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                        <div className="nav-thin-lang h-8 sm:h-10" role="group" aria-label="Bahasa">
                            <img
                                src={isEn ? '/landing/ui/nav-lang-en.webp' : '/landing/ui/nav-lang-id.webp'}
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none select-none"
                            />
                            <button
                                type="button"
                                aria-label="Bahasa Indonesia"
                                onClick={() => setLang('id')}
                                className="nav-thin-lang__btn nav-thin-lang__btn--id"
                            />
                            <button
                                type="button"
                                aria-label="English"
                                onClick={() => setLang('en')}
                                className="nav-thin-lang__btn nav-thin-lang__btn--en"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() => setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'))}
                            aria-label={mode === 'rpg' ? 'Mode Normal' : 'Mode RPG'}
                            className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                        >
                            <img
                                src={
                                    mode === 'rpg'
                                        ? '/landing/ui/nav-mode-rpg.webp'
                                        : '/landing/ui/nav-mode-normal.webp'
                                }
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none select-none"
                            />
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            aria-label={isEn ? 'Sign Out' : 'Keluar'}
                            className="nav-thin-btn h-9 w-9 sm:h-10 sm:w-10"
                        >
                            <img
                                src="/landing/ui/nav-logout.webp"
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                className="h-full w-full object-contain pointer-events-none select-none"
                            />
                        </button>
                    </div>
                </header>

                <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
                    <div
                        className="desk-paper-enter mx-auto w-full max-w-xl px-7 sm:px-9 py-7 text-[#261710] drop-shadow-[0_14px_28px_rgba(8,4,2,0.78)]"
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
                                <h1 className="font-cinzel text-base font-bold text-[#1F120C]">
                                    {isEn ? 'Welcome' : 'Selamat datang'}, {user?.name}
                                </h1>
                                <p className="text-xs text-[#5C3D28]">
                                    {isEn ? 'Active role' : 'Peran aktif'}:{' '}
                                    <span className="text-[#2A1810] font-bold">{roleName}</span>
                                </p>
                            </div>
                        </div>

                        <p className="mt-4 text-xs leading-relaxed text-[#4A3122]">
                            {isEn
                                ? 'Authentication succeeded. Dedicated modules for this role (Guild Leader, Quest Master, Trainer, and Main Boss) will be built in the next stage.'
                                : 'Autentikasi berhasil. Modul dashboard khusus untuk peran ini (Pembina Sekolah, Quest Master, Trainer, dan Main Boss) akan dibangun pada tahap berikutnya.'}
                        </p>
                    </div>
                </main>
            </div>
        </>
    );
}
