import { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ArrowRight, X } from 'lucide-react';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { SceneLayout } from '@/Layouts/SceneLayout';
import type { LandingLang, LandingMode } from '@/Pages/Landing/landingContent';

type FocusedZone = 'login' | 'register' | null;

export default function Enter() {
    const [mode, setMode] = useState<LandingMode>('rpg');
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [focusedZone, setFocusedZone] = useState<FocusedZone>(null);
    const [hoveredZone, setHoveredZone] = useState<FocusedZone>(null);
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        if (!focusedZone) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setFocusedZone(null);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [focusedZone]);

    const toggleMode = () => {
        setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'));
    };

    const proceedTo = (url: string) => {
        setExiting(true);
        window.setTimeout(() => {
            router.visit(url);
        }, 180);
    };

    const isRpg = mode === 'rpg';
    const isEn = lang === 'en';
    const activeHighlight = focusedZone ?? hoveredZone;

    const spotlightStyle =
        activeHighlight === 'login'
            ? {
                  background: focusedZone
                      ? 'radial-gradient(ellipse 36% 48% at 18% 58%, rgba(255, 206, 128, 0.14) 0%, rgba(14, 8, 5, 0.56) 44%, rgba(8, 4, 3, 0.88) 82%)'
                      : 'radial-gradient(ellipse 34% 46% at 18% 58%, rgba(255, 214, 138, 0.14) 0%, rgba(16, 9, 5, 0.24) 48%, rgba(8, 4, 3, 0.56) 86%)',
              }
            : activeHighlight === 'register'
              ? {
                    background: focusedZone
                        ? 'radial-gradient(ellipse 38% 48% at 75.5% 58%, rgba(255, 206, 128, 0.14) 0%, rgba(14, 8, 5, 0.56) 44%, rgba(8, 4, 3, 0.88) 82%)'
                        : 'radial-gradient(ellipse 36% 46% at 75.5% 58%, rgba(255, 214, 138, 0.14) 0%, rgba(16, 9, 5, 0.24) 48%, rgba(8, 4, 3, 0.56) 86%)',
                }
              : undefined;

    const isLoginHovered = !focusedZone && hoveredZone === 'login';
    const isRegisterHovered = !focusedZone && hoveredZone === 'register';

    return (
        <>
            <Head
                title={
                    isEn
                        ? isRpg
                            ? 'CyberTavern Hall'
                            : 'Choose Access — CyberTavern'
                        : isRpg
                          ? 'Aula CyberTavern'
                          : 'Pilih Akses CyberTavern'
                }
            />

            <SceneLayout
                mode={mode}
                lang={lang}
                onChangeLang={setLang}
                onToggleMode={toggleMode}
                exiting={exiting}
                fullStage
            >
                <h1 className="sr-only">
                    {isEn
                        ? isRpg
                            ? 'Choose Login Table or Register Bar Counter'
                            : 'Choose Login or Register'
                        : isRpg
                          ? 'Pilih Meja Masuk atau Meja Bar Daftar'
                          : 'Pilih Masuk atau Daftar'}
                </h1>

                {/* Dynamic Spotlight Overlay: soft preview on hover, dramatic focus on click */}
                <div
                    onClick={() => {
                        if (focusedZone) setFocusedZone(null);
                    }}
                    aria-hidden={!focusedZone}
                    className={`fixed inset-0 z-20 transition-all duration-400 ${
                        focusedZone
                            ? 'opacity-100 pointer-events-auto cursor-pointer'
                            : hoveredZone
                              ? 'opacity-100 pointer-events-none'
                              : 'opacity-0 pointer-events-none'
                    }`}
                    style={spotlightStyle}
                />

                {/* =================================================================
                    LEFT DIEGETIC BUTTON — TAVERN SEATING AREA (LOGIN / MASUK)
                   ================================================================= */}
                <div
                    onMouseEnter={() => {
                        if (!focusedZone) setHoveredZone('login');
                    }}
                    onMouseLeave={() => setHoveredZone((prev) => (prev === 'login' ? null : prev))}
                    className={`fixed left-[19%] sm:left-[18%] top-[58%] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                        focusedZone === 'login'
                            ? 'z-30 scale-105'
                            : focusedZone === 'register'
                              ? 'z-10 opacity-30 pointer-events-none scale-95'
                              : isLoginHovered
                                ? 'z-30 -translate-y-[56%] scale-[1.06]'
                                : isRegisterHovered
                                  ? 'z-30 opacity-55 scale-[0.97]'
                                  : 'z-30'
                    }`}
                >
                    <div className="relative flex items-center justify-center">
                        {/* Unclipped soft golden aura centered behind the button */}
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                                isLoginHovered || focusedZone === 'login'
                                    ? 'w-[380px] h-[220px] opacity-100'
                                    : 'w-[280px] h-[160px] opacity-65'
                            }`}
                            style={{
                                background:
                                    isLoginHovered || focusedZone === 'login'
                                        ? 'radial-gradient(closest-side, rgba(255, 224, 150, 0.48) 0%, rgba(212, 152, 68, 0.18) 52%, transparent 100%)'
                                        : 'radial-gradient(closest-side, rgba(246, 212, 134, 0.26) 0%, transparent 100%)',
                                mixBlendMode: 'screen',
                            }}
                        />

                        <WoodButton
                            variant="primary"
                            pulse={!focusedZone}
                            onFocus={() => {
                                if (!focusedZone) setHoveredZone('login');
                            }}
                            onBlur={() => setHoveredZone((prev) => (prev === 'login' ? null : prev))}
                            onClick={() => setFocusedZone('login')}
                        >
                            {isEn ? (isRpg ? 'Enter' : 'Login') : isRpg ? 'Masuk' : 'Login'}
                        </WoodButton>

                        {/* Hover preview micro-caption ("mau dipilih") — positioned outside button box so it never shifts alignment */}
                        <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute top-full left-1/2 -translate-x-1/2 pt-3 flex flex-col items-center transition-all duration-250 ${
                                isLoginHovered
                                    ? 'opacity-100 translate-y-0'
                                    : 'opacity-0 -translate-y-1'
                            }`}
                        >
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0] shadow-[0_0_8px_rgba(255,224,140,0.9)] mb-1" />
                            <span className="whitespace-nowrap font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#F6E3B0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                {isEn
                                    ? isRpg
                                        ? 'Returning Adventurer Table'
                                        : 'Sign In to Account'
                                    : isRpg
                                      ? 'Meja Penghuni Lama'
                                      : 'Masuk ke Akun'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* =================================================================
                    RIGHT DIEGETIC BUTTON — TAVERN BAR COUNTER (REGISTER / DAFTAR)
                   ================================================================= */}
                <div
                    onMouseEnter={() => {
                        if (!focusedZone) setHoveredZone('register');
                    }}
                    onMouseLeave={() =>
                        setHoveredZone((prev) => (prev === 'register' ? null : prev))
                    }
                    className={`fixed left-[77%] sm:left-[75.5%] top-[58%] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                        focusedZone === 'register'
                            ? 'z-30 scale-105'
                            : focusedZone === 'login'
                              ? 'z-10 opacity-30 pointer-events-none scale-95'
                              : isRegisterHovered
                                ? 'z-30 -translate-y-[56%] scale-[1.06]'
                                : isLoginHovered
                                  ? 'z-30 opacity-55 scale-[0.97]'
                                  : 'z-30'
                    }`}
                >
                    <div className="relative flex items-center justify-center">
                        {/* Unclipped soft golden aura centered behind the button */}
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                                isRegisterHovered || focusedZone === 'register'
                                    ? 'w-[380px] h-[220px] opacity-100'
                                    : 'w-[280px] h-[160px] opacity-65'
                            }`}
                            style={{
                                background:
                                    isRegisterHovered || focusedZone === 'register'
                                        ? 'radial-gradient(closest-side, rgba(255, 224, 150, 0.48) 0%, rgba(212, 152, 68, 0.18) 52%, transparent 100%)'
                                        : 'radial-gradient(closest-side, rgba(246, 212, 134, 0.26) 0%, transparent 100%)',
                                mixBlendMode: 'screen',
                            }}
                        />

                        <WoodButton
                            variant="primary"
                            pulse={!focusedZone}
                            onFocus={() => {
                                if (!focusedZone) setHoveredZone('register');
                            }}
                            onBlur={() =>
                                setHoveredZone((prev) => (prev === 'register' ? null : prev))
                            }
                            onClick={() => setFocusedZone('register')}
                        >
                            {isEn ? 'Register' : isRpg ? 'Daftar' : 'Register'}
                        </WoodButton>

                        {/* Hover preview micro-caption ("mau dipilih") — positioned outside button box so it never shifts alignment */}
                        <div
                            aria-hidden="true"
                            className={`pointer-events-none absolute top-full left-1/2 -translate-x-1/2 pt-3 flex flex-col items-center transition-all duration-250 ${
                                isRegisterHovered
                                    ? 'opacity-100 translate-y-0'
                                    : 'opacity-0 -translate-y-1'
                            }`}
                        >
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0] shadow-[0_0_8px_rgba(255,224,140,0.9)] mb-1" />
                            <span className="whitespace-nowrap font-cinzel text-[10px] font-bold uppercase tracking-[0.18em] text-[#F6E3B0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                                {isEn
                                    ? isRpg
                                        ? 'Invite Seal Bar Counter'
                                        : 'Create New Account'
                                    : isRpg
                                      ? 'Meja Bar Segel Undangan'
                                      : 'Daftar Akun Baru'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* =================================================================
                    SPOTLIGHT EXPLANATION CALLOUT (NO HEAVY BOX — CLEAN RPG NARRATION)
                   ================================================================= */}
                {focusedZone && (
                    <div
                        role="dialog"
                        aria-modal="true"
                        className={`fixed z-40 top-1/2 -translate-y-1/2 max-w-[380px] px-5 sm:px-0 desk-paper-enter ${
                            focusedZone === 'login'
                                ? 'left-1/2 -translate-x-1/2 md:left-auto md:translate-x-0 md:right-[10%] text-center md:text-left'
                                : 'left-1/2 -translate-x-1/2 md:translate-x-0 md:left-[10%] text-center md:text-left'
                        }`}
                    >
                        <p className="font-cinzel text-[11px] font-bold uppercase tracking-[0.22em] text-[#D9A85A] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                            {focusedZone === 'login'
                                ? isEn
                                    ? isRpg
                                        ? 'Tavern Member Table'
                                        : 'Registered User Access'
                                    : isRpg
                                      ? 'Meja Penghuni Tavern'
                                      : 'Akses Pengguna Terdaftar'
                                : isEn
                                  ? isRpg
                                      ? 'Registration Bar Counter'
                                      : 'New Account Registration'
                                  : isRpg
                                    ? 'Meja Bar Pendaftaran'
                                    : 'Pendaftaran Pengguna Baru'}
                        </p>

                        <h2 className="mt-2 font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.1em] text-[#FFF8F1] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
                            {focusedZone === 'login'
                                ? isEn
                                    ? isRpg
                                        ? 'Return to Adventure'
                                        : 'Sign In to Account'
                                    : isRpg
                                      ? 'Kembali ke Petualangan'
                                      : 'Masuk ke Akun'
                                : isEn
                                  ? isRpg
                                      ? 'Claim Your First Card'
                                      : 'Register with Token'
                                  : isRpg
                                    ? 'Lantik Kartu Pertamamu'
                                    : 'Daftar dengan Token'}
                        </h2>

                        <div className="my-3.5 flex items-center justify-center md:justify-start gap-3">
                            <span className="h-[1px] w-16 bg-[#D4A15A]/70" />
                            <span className="h-1.5 w-1.5 rotate-45 bg-[#F6E3B0]" />
                            <span className="h-[1px] w-10 bg-[#D4A15A]/35" />
                        </div>

                        <p className="font-sans text-sm leading-relaxed text-[#F5EFE6]/92 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                            {focusedZone === 'login'
                                ? isEn
                                    ? isRpg
                                        ? 'Take your seat again. Use your verified email and password to continue your Quests, monitor your Guild, or manage CyberTavern.'
                                        : 'Sign in with your registered email and password to open your role-based dashboard.'
                                    : isRpg
                                      ? 'Duduk kembali di mejamu. Gunakan email dan kata sandi yang telah disahkan untuk melanjutkan Quest, memantau Guild, atau mengelola CyberTavern.'
                                      : 'Masuk menggunakan email dan kata sandi akun yang sudah terdaftar untuk membuka dashboard sesuai peranmu.'
                                : isEn
                                  ? isRpg
                                      ? 'Step up to the bar counter with your Invite Seal Code (CTV-XXXX-XXXX) from your Guild Leader or Game Master to register as a new member.'
                                      : 'Prepare the Invite Token Code from your supervisor to create a new account automatically linked to your school and internship period.'
                                  : isRpg
                                    ? 'Hampiri meja bar dengan membawa Kode Segel Undangan (CTV-XXXX-XXXX) dari Guild Leader atau Game Master untuk mendaftarkan dirimu sebagai penghuni baru.'
                                    : 'Siapkan Kode Token Undangan dari pembina untuk membuat akun baru yang langsung terhubung ke sekolah dan periode PKL-mu.'}
                        </p>

                        <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
                            <WoodButton
                                variant="secondary"
                                onClick={() =>
                                    proceedTo(focusedZone === 'login' ? '/login' : '/register')
                                }
                            >
                                <span className="inline-flex items-center gap-1.5">
                                    <span>
                                        {focusedZone === 'login'
                                            ? isEn
                                                ? isRpg
                                                    ? 'Continue to Enter'
                                                    : 'Go to Login'
                                                : isRpg
                                                  ? 'Lanjut Masuk'
                                                  : 'Ke Halaman Login'
                                            : isEn
                                              ? isRpg
                                                  ? 'Continue to Register'
                                                  : 'Go to Register'
                                              : isRpg
                                                ? 'Lanjut Daftar'
                                                : 'Ke Halaman Daftar'}
                                    </span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </span>
                            </WoodButton>

                            <button
                                type="button"
                                onClick={() => setFocusedZone(null)}
                                className="inline-flex items-center gap-1 px-3 py-2 font-cinzel text-[10px] font-bold uppercase tracking-[0.16em] text-[#E8DDD1]/80 hover:text-[#F6E3B0] transition-colors cursor-pointer"
                            >
                                <X className="h-3.5 w-3.5" />
                                <span>{isEn ? 'Back' : 'Kembali'}</span>
                            </button>
                        </div>
                    </div>
                )}
            </SceneLayout>
        </>
    );
}
