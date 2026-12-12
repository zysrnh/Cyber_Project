import { useEffect, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ArrowRight, X } from 'lucide-react';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { SceneLayout } from '@/Layouts/SceneLayout';
import type { LandingMode } from '@/Pages/Landing/landingContent';

type FocusedZone = 'login' | 'register' | null;

export default function Enter() {
    const [mode, setMode] = useState<LandingMode>('rpg');
    const [focusedZone, setFocusedZone] = useState<FocusedZone>(null);
    const [exiting, setExiting] = useState(false);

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

    const spotlightStyle =
        focusedZone === 'login'
            ? {
                  background:
                      'radial-gradient(ellipse 36% 48% at 20% 74%, rgba(255, 206, 128, 0.12) 0%, rgba(14, 8, 5, 0.56) 44%, rgba(8, 4, 3, 0.88) 82%)',
              }
            : focusedZone === 'register'
              ? {
                    background:
                        'radial-gradient(ellipse 38% 48% at 76% 68%, rgba(255, 206, 128, 0.12) 0%, rgba(14, 8, 5, 0.56) 44%, rgba(8, 4, 3, 0.88) 82%)',
                }
              : undefined;

    return (
        <>
            <Head title={isRpg ? 'Aula CyberTavern' : 'Pilih Akses CyberTavern'} />

            <SceneLayout mode={mode} onToggleMode={toggleMode} exiting={exiting} fullStage>
                <h1 className="sr-only">
                    {isRpg ? 'Pilih Meja Masuk atau Meja Bar Daftar' : 'Pilih Masuk atau Daftar'}
                </h1>

                {/* Subtle spotlight dim overlay when user clicks Login (left seating) or Register (right bar) */}
                <div
                    onClick={() => setFocusedZone(null)}
                    aria-hidden={!focusedZone}
                    className={`fixed inset-0 z-20 transition-opacity duration-500 ${
                        focusedZone
                            ? 'opacity-100 pointer-events-auto cursor-pointer'
                            : 'opacity-0 pointer-events-none'
                    }`}
                    style={spotlightStyle}
                />

                {/* =================================================================
                    LEFT DIEGETIC BUTTON — TAVERN SEATING AREA (LOGIN / MASUK)
                   ================================================================= */}
                <div
                    className={`fixed left-[18%] sm:left-[17%] top-[72%] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                        focusedZone === 'login'
                            ? 'z-30 scale-105'
                            : focusedZone === 'register'
                              ? 'z-10 opacity-35 pointer-events-none'
                              : 'z-30'
                    }`}
                >
                    <div className="relative flex flex-col items-center">
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-6 rounded-full"
                            style={{
                                background:
                                    'radial-gradient(circle, rgba(246, 212, 134, 0.34) 0%, transparent 70%)',
                                mixBlendMode: 'screen',
                            }}
                        />
                        <WoodButton
                            variant="primary"
                            pulse={!focusedZone}
                            onClick={() => setFocusedZone('login')}
                        >
                            {isRpg ? 'Masuk' : 'Login'}
                        </WoodButton>
                    </div>
                </div>

                {/* =================================================================
                    RIGHT DIEGETIC BUTTON — TAVERN BAR COUNTER (REGISTER / DAFTAR)
                   ================================================================= */}
                <div
                    className={`fixed left-[78%] sm:left-[76%] top-[67%] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
                        focusedZone === 'register'
                            ? 'z-30 scale-105'
                            : focusedZone === 'login'
                              ? 'z-10 opacity-35 pointer-events-none'
                              : 'z-30'
                    }`}
                >
                    <div className="relative flex flex-col items-center">
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-6 rounded-full"
                            style={{
                                background:
                                    'radial-gradient(circle, rgba(246, 212, 134, 0.34) 0%, transparent 70%)',
                                mixBlendMode: 'screen',
                            }}
                        />
                        <WoodButton
                            variant="primary"
                            pulse={!focusedZone}
                            onClick={() => setFocusedZone('register')}
                        >
                            {isRpg ? 'Daftar' : 'Register'}
                        </WoodButton>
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
                                ? isRpg
                                    ? 'Meja Penghuni Tavern'
                                    : 'Akses Pengguna Terdaftar'
                                : isRpg
                                  ? 'Meja Bar Pendaftaran'
                                  : 'Pendaftaran Pengguna Baru'}
                        </p>

                        <h2 className="mt-2 font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.1em] text-[#FFF8F1] drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
                            {focusedZone === 'login'
                                ? isRpg
                                    ? 'Kembali ke Petualangan'
                                    : 'Masuk ke Akun'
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
                                ? isRpg
                                    ? 'Duduk kembali di mejamu. Gunakan email dan kata sandi yang telah disahkan untuk melanjutkan Quest, memantau Guild, atau mengelola CyberTavern.'
                                    : 'Masuk menggunakan email dan kata sandi akun yang sudah terdaftar untuk membuka dashboard sesuai peranmu.'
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
                                            ? isRpg
                                                ? 'Lanjut Masuk'
                                                : 'Ke Halaman Login'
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
                                <span>Kembali</span>
                            </button>
                        </div>
                    </div>
                )}
            </SceneLayout>
        </>
    );
}
