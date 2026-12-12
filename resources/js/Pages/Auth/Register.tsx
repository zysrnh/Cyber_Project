import React, { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2, ShieldAlert, UserPlus } from 'lucide-react';
import { SceneLayout } from '@/Layouts/SceneLayout';
import type { LandingLang, LandingMode } from '@/Pages/Landing/landingContent';

interface RegisterPageProps {
    prefillCode?: string;
}

interface RegisterFormData {
    invite_code: string;
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

interface TokenPreview {
    code: string;
    label: string;
    roleRpg: string;
    roleNormal: string;
    guildName: string | null;
    periodName: string | null;
    remainingUses: number;
}

export default function Register({ prefillCode = '' }: RegisterPageProps) {
    const [mode, setMode] = useState<LandingMode>('rpg');
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [showPassword, setShowPassword] = useState(false);
    const [shake, setShake] = useState(false);
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    const [checkingToken, setCheckingToken] = useState(false);
    const [tokenPreview, setTokenPreview] = useState<TokenPreview | null>(null);
    const [tokenCheckError, setTokenCheckError] = useState<string | null>(null);

    const { data, setData, post, processing, errors } = useForm<RegisterFormData>({
        invite_code: prefillCode,
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const toggleMode = () => {
        setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'));
    };

    const triggerShake = () => {
        setShake(false);
        window.requestAnimationFrame(() => setShake(true));
        window.setTimeout(() => setShake(false), 320);
    };

    const verifyTokenCode = async (rawCode: string) => {
        const cleaned = rawCode.trim().toUpperCase();
        if (!cleaned) {
            setTokenPreview(null);
            setTokenCheckError(null);
            return;
        }

        setCheckingToken(true);
        setTokenCheckError(null);

        try {
            const response = await fetch(
                `/register/check-token?code=${encodeURIComponent(cleaned)}`,
                {
                    headers: { Accept: 'application/json' },
                },
            );
            const payload = await response.json();

            if (response.ok && payload.valid && payload.token) {
                setTokenPreview(payload.token as TokenPreview);
                setTokenCheckError(null);
            } else {
                setTokenPreview(null);
                setTokenCheckError(payload.message ?? 'Kode segel tidak valid.');
            }
        } catch {
            setTokenPreview(null);
            setTokenCheckError('Gagal memeriksa kode segel. Coba lagi.');
        } finally {
            setCheckingToken(false);
        }
    };

    useEffect(() => {
        if (prefillCode) {
            verifyTokenCode(prefillCode);
        }
    }, [prefillCode]);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/register', {
            onError: () => {
                triggerShake();
            },
            onSuccess: () => {
                setExiting(true);
            },
        });
    };

    const isRpg = mode === 'rpg';
    const isEn = lang === 'en';

    return (
        <>
            <Head
                title={
                    isEn
                        ? isRpg
                            ? 'Register with Invite Seal'
                            : 'Register CyberTavern Account'
                        : isRpg
                          ? 'Daftar dengan Segel Undangan'
                          : 'Daftar Akun CyberTavern'
                }
            />

            <SceneLayout
                mode={mode}
                lang={lang}
                onChangeLang={setLang}
                onToggleMode={toggleMode}
                exiting={exiting}
            >
                <section
                    aria-label="Formulir Pendaftaran CyberTavern"
                    className={`w-full max-w-[440px] p-7 sm:p-8 rounded-[8px] border border-white/[0.14] shadow-[0_20px_50px_rgba(27,20,48,0.38)] backdrop-blur-[8px] ${
                        shake ? 'scene-card-shake' : 'scene-card-enter'
                    }`}
                    style={{ backgroundColor: 'rgba(27, 20, 48, 0.84)' }}
                >
                    {/* Header */}
                    <header className="text-center space-y-2.5 mb-6">
                        <div className="relative inline-flex items-center justify-center px-4 py-1">
                            <svg
                                viewBox="0 0 280 70"
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 w-full h-full -rotate-6 opacity-50"
                            >
                                <polygon
                                    points="10,8 272,4 276,62 6,66"
                                    fill="var(--l-stamp)"
                                />
                            </svg>
                            <h1
                                className="relative font-cinzel font-bold uppercase text-white tracking-[0.12em] text-[26px] leading-none"
                                style={{ textShadow: '0 4px 18px rgba(27, 20, 48, 0.45)' }}
                            >
                                {isEn
                                    ? isRpg
                                        ? 'Registration Seal'
                                        : 'Create Account'
                                    : isRpg
                                      ? 'Segel Pendaftaran'
                                      : 'Daftar Akun'}
                            </h1>
                        </div>

                        <div className="flex items-center justify-center gap-3 w-full" role="separator">
                            <span className="h-px flex-1 bg-white/35" />
                            <span
                                className="h-2 w-2 rotate-45 border border-white/50 bg-[var(--l-night)] shrink-0"
                                aria-hidden="true"
                            />
                            <span className="h-px flex-1 bg-white/35" />
                        </div>

                        <p className="font-sans text-[12.5px] text-[var(--l-text-dim)]">
                            {isEn
                                ? isRpg
                                    ? 'Enter the Invite Seal Code from your Guild Leader or Game Master to inaugurate your account.'
                                    : 'Use the registration invite code provided by your supervisor to create an account.'
                                : isRpg
                                  ? 'Masukkan Kode Segel Undangan dari Guild Leader atau Game Master untuk melantik akunmu.'
                                  : 'Gunakan kode undangan pendaftaran yang diberikan oleh pembina untuk membuat akun.'}
                        </p>
                    </header>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Invite Token Code Field with Live Check */}
                        <div className="scene-stagger space-y-1.5" style={{ animationDelay: '60ms' }}>
                            <label
                                htmlFor="reg-code"
                                className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--l-text-dim)]"
                            >
                                {isEn
                                    ? isRpg
                                        ? 'Invite Seal Code'
                                        : 'Invite Token Code'
                                    : isRpg
                                      ? 'Kode Segel Undangan'
                                      : 'Kode Token Undangan'}
                            </label>
                            <div className="flex gap-2">
                                <div className="relative flex-1">
                                    <KeyRound className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/45" />
                                    <input
                                        id="reg-code"
                                        name="invite_code"
                                        type="text"
                                        required
                                        autoFocus
                                        value={data.invite_code}
                                        onChange={(e) => {
                                            setData('invite_code', e.target.value.toUpperCase());
                                            setTokenPreview(null);
                                            setTokenCheckError(null);
                                        }}
                                        onBlur={() => verifyTokenCode(data.invite_code)}
                                        placeholder="CTV-XXXX-XXXX"
                                        className={`scene-input w-full h-11 pl-9 pr-3 rounded-[4px] bg-white/[0.06] font-cinzel text-[13px] tracking-[0.12em] uppercase text-white placeholder:text-white/35 border transition-colors focus:outline-none focus:border-[var(--l-magenta-hover)] focus:ring-2 focus:ring-[rgba(164,85,123,0.35)] ${
                                            errors.invite_code || tokenCheckError
                                                ? 'border-[var(--l-stamp)]'
                                                : tokenPreview
                                                  ? 'border-emerald-400/70'
                                                  : 'border-white/[0.18]'
                                        }`}
                                    />
                                </div>
                                <button
                                    type="button"
                                    disabled={checkingToken || !data.invite_code.trim()}
                                    onClick={() => verifyTokenCode(data.invite_code)}
                                    className="h-11 px-3.5 rounded-[4px] border border-[#D4A15A]/55 bg-[#2A1911]/85 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#F6E3B0] hover:bg-[#3A2217] disabled:opacity-50 cursor-pointer shrink-0 transition-colors"
                                >
                                    {checkingToken ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : isEn ? (
                                        'Check'
                                    ) : (
                                        'Cek'
                                    )}
                                </button>
                            </div>

                            {tokenPreview && (
                                <div className="flex items-start gap-2 rounded-[4px] border border-emerald-400/40 bg-emerald-950/55 px-3 py-2 text-[11.5px] text-emerald-100">
                                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                                    <div className="leading-snug">
                                        <p className="font-semibold">
                                            Segel Sah ·{' '}
                                            {isRpg ? tokenPreview.roleRpg : tokenPreview.roleNormal}
                                        </p>
                                        <p className="text-emerald-200/80 text-[11px]">
                                            {tokenPreview.guildName
                                                ? `${tokenPreview.guildName}${tokenPreview.periodName ? ` · ${tokenPreview.periodName}` : ''}`
                                                : tokenPreview.label}{' '}
                                            · Sisa kuota {tokenPreview.remainingUses}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {(errors.invite_code || tokenCheckError) && (
                                <p
                                    className="flex items-center gap-1.5 font-sans text-[12px] text-[#F2B5B0]"
                                    role="alert"
                                >
                                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                                    <span>{errors.invite_code ?? tokenCheckError}</span>
                                </p>
                            )}
                        </div>

                        {/* Full Name */}
                        <div className="scene-stagger space-y-1.5" style={{ animationDelay: '110ms' }}>
                            <label
                                htmlFor="reg-name"
                                className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--l-text-dim)]"
                            >
                                {isEn
                                    ? isRpg
                                        ? 'Adventurer Name'
                                        : 'Full Name'
                                    : isRpg
                                      ? 'Nama Pengelana'
                                      : 'Nama Lengkap'}
                            </label>
                            <input
                                id="reg-name"
                                name="name"
                                type="text"
                                autoComplete="name"
                                required
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder={isEn ? 'Your full name' : 'Nama lengkap kamu'}
                                className={`scene-input w-full h-11 px-3.5 rounded-[4px] bg-white/[0.06] font-sans text-[14px] text-white placeholder:text-white/40 border transition-colors focus:outline-none focus:border-[var(--l-magenta-hover)] focus:ring-2 focus:ring-[rgba(164,85,123,0.35)] ${
                                    errors.name ? 'border-[var(--l-stamp)]' : 'border-white/[0.18]'
                                }`}
                            />
                            {errors.name && (
                                <p className="font-sans text-[12px] text-[#F2B5B0]" role="alert">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div className="scene-stagger space-y-1.5" style={{ animationDelay: '160ms' }}>
                            <label
                                htmlFor="reg-email"
                                className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--l-text-dim)]"
                            >
                                {isEn ? 'Email Address' : 'Alamat Email'}
                            </label>
                            <input
                                id="reg-email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@email.com"
                                className={`scene-input w-full h-11 px-3.5 rounded-[4px] bg-white/[0.06] font-sans text-[14px] text-white placeholder:text-white/40 border transition-colors focus:outline-none focus:border-[var(--l-magenta-hover)] focus:ring-2 focus:ring-[rgba(164,85,123,0.35)] ${
                                    errors.email ? 'border-[var(--l-stamp)]' : 'border-white/[0.18]'
                                }`}
                            />
                            {errors.email && (
                                <p className="font-sans text-[12px] text-[#F2B5B0]" role="alert">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Password & Confirm */}
                        <div
                            className="scene-stagger grid grid-cols-1 sm:grid-cols-2 gap-3"
                            style={{ animationDelay: '210ms' }}
                        >
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="reg-password"
                                    className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--l-text-dim)]"
                                >
                                    {isEn ? 'Password' : 'Kata Sandi'}
                                </label>
                                <div className="relative">
                                    <input
                                        id="reg-password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        minLength={6}
                                        required
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                        placeholder={isEn ? 'Min. 6 characters' : 'Min. 6 karakter'}
                                        className={`scene-input w-full h-11 pl-3.5 pr-9 rounded-[4px] bg-white/[0.06] font-sans text-[14px] text-white placeholder:text-white/40 border transition-colors focus:outline-none focus:border-[var(--l-magenta-hover)] ${
                                            errors.password
                                                ? 'border-[var(--l-stamp)]'
                                                : 'border-white/[0.18]'
                                        }`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={
                                            showPassword
                                                ? 'Sembunyikan kata sandi'
                                                : 'Tampilkan kata sandi'
                                        }
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/55 hover:text-white cursor-pointer"
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="reg-password-confirm"
                                    className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--l-text-dim)]"
                                >
                                    {isEn ? 'Confirm Password' : 'Ulangi Sandi'}
                                </label>
                                <input
                                    id="reg-password-confirm"
                                    name="password_confirmation"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="new-password"
                                    minLength={6}
                                    required
                                    value={data.password_confirmation}
                                    onChange={(e) =>
                                        setData('password_confirmation', e.target.value)
                                    }
                                    placeholder={isEn ? 'Repeat password' : 'Ulangi sandi'}
                                    className="scene-input w-full h-11 px-3.5 rounded-[4px] bg-white/[0.06] font-sans text-[14px] text-white placeholder:text-white/40 border border-white/[0.18] transition-colors focus:outline-none focus:border-[var(--l-magenta-hover)]"
                                />
                            </div>
                        </div>

                        {errors.password && (
                            <p className="font-sans text-[12px] text-[#F2B5B0]" role="alert">
                                {errors.password}
                            </p>
                        )}

                        {/* Submit */}
                        <div className="scene-stagger pt-1" style={{ animationDelay: '260ms' }}>
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full h-12 rounded-[8px] bg-white text-[var(--l-night)] font-sans text-[12px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(27,20,48,0.28)] transition-all duration-150 hover:bg-[#F2F6F8] hover:-translate-y-[1px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                                        <span>{isEn ? 'Registering...' : 'Mendaftarkan...'}</span>
                                    </>
                                ) : (
                                    <>
                                        <UserPlus className="h-4 w-4" aria-hidden="true" />
                                        <span>
                                            {isEn
                                                ? isRpg
                                                    ? 'Confirm Registration'
                                                    : 'Register Now'
                                                : isRpg
                                                  ? 'Sahkan Pendaftaran'
                                                  : 'Daftar Sekarang'}
                                        </span>
                                    </>
                                )}
                            </button>
                        </div>

                        <p className="pt-1 text-center font-sans text-[12px] text-[var(--l-text-dim)]">
                            {isEn ? 'Already have an account?' : 'Sudah punya akun?'}{' '}
                            <Link
                                href="/login"
                                className="font-semibold text-[#F6E3B0] hover:underline"
                            >
                                {isEn ? 'Enter the Tavern' : 'Masuk ke Tavern'}
                            </Link>
                        </p>
                    </form>
                </section>
            </SceneLayout>
        </>
    );
}
