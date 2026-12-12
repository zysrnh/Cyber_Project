import React, { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Check, Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { SceneLayout } from '@/Layouts/SceneLayout';
import {
    LandingLang,
    LandingMode,
    landingContent,
    pickText,
} from '@/Pages/Landing/landingContent';

interface LoginFormData {
    email: string;
    password: string;
    remember: boolean;
}

export default function Login() {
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

    const { data, setData, post, processing, errors } = useForm<LoginFormData>({
        email: '',
        password: '',
        remember: false,
    });

    const toggleMode = () => {
        setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'));
    };

    const triggerShake = () => {
        setShake(false);
        window.requestAnimationFrame(() => setShake(true));
        window.setTimeout(() => setShake(false), 320);
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/login', {
            onError: () => {
                triggerShake();
            },
            onSuccess: () => {
                setExiting(true);
            },
        });
    };

    const generalError = (errors as Record<string, string | undefined>).general;
    const isEn = lang === 'en';

    return (
        <>
            <Head title={pickText(landingContent.login.submit, mode, lang)} />

            <SceneLayout
                mode={mode}
                lang={lang}
                onChangeLang={setLang}
                onToggleMode={toggleMode}
                exiting={exiting}
            >
                <section
                    aria-label={pickText(landingContent.login.submit, mode, lang)}
                    className={`w-full max-w-[400px] p-8 rounded-[8px] border border-white/[0.14] shadow-[0_20px_50px_rgba(27,20,48,0.35)] backdrop-blur-[8px] ${
                        shake ? 'scene-card-shake' : 'scene-card-enter'
                    }`}
                    style={{ backgroundColor: 'rgba(27, 20, 48, 0.82)' }}
                >
                    {/* Header: Stamp + CYBER_PROJECT + Diamond Divider + Subtitle */}
                    <header className="text-center space-y-3 mb-7">
                        <div className="relative inline-flex items-center justify-center px-4 py-1.5">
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
                                className="relative font-cinzel font-bold uppercase text-white tracking-[0.12em] text-[30px] leading-none"
                                style={{ textShadow: '0 4px 18px rgba(27, 20, 48, 0.45)' }}
                            >
                                {landingContent.login.title}
                            </h1>
                        </div>

                        {/* Diamond Divider */}
                        <div className="flex items-center justify-center gap-3 w-full" role="separator">
                            <span className="h-px flex-1 bg-white/35" />
                            <span
                                className="h-2 w-2 rotate-45 border border-white/50 bg-[var(--l-night)] shrink-0"
                                aria-hidden="true"
                            />
                            <span className="h-px flex-1 bg-white/35" />
                        </div>

                        <p className="font-sans text-[13px] text-[var(--l-text-dim)]">
                            {pickText(landingContent.login.subtitle, mode, lang)}
                        </p>
                    </header>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email Field */}
                        <div
                            className="scene-stagger space-y-1.5"
                            style={{ animationDelay: '80ms' }}
                        >
                            <label
                                htmlFor="login-email"
                                className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--l-text-dim)]"
                            >
                                {pickText(landingContent.login.emailLabel, mode, lang)}
                            </label>
                            <input
                                id="login-email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                autoFocus
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder={landingContent.login.emailPlaceholder}
                                className={`scene-input w-full h-12 px-3.5 rounded-[4px] bg-white/[0.06] font-sans text-[14px] text-white placeholder:text-white/40 border transition-colors focus:outline-none focus:border-[var(--l-magenta-hover)] focus:ring-2 focus:ring-[rgba(164,85,123,0.35)] ${
                                    errors.email ? 'border-[var(--l-stamp)]' : 'border-white/[0.18]'
                                }`}
                            />
                            {errors.email && (
                                <p className="font-sans text-[12px] text-[#F2B5B0]">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Password Field */}
                        <div
                            className="scene-stagger space-y-1.5"
                            style={{ animationDelay: '160ms' }}
                        >
                            <label
                                htmlFor="login-password"
                                className="block font-sans text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--l-text-dim)]"
                            >
                                {pickText(landingContent.login.passwordLabel, mode, lang)}
                            </label>
                            <div className="relative">
                                <input
                                    id="login-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder={landingContent.login.passwordPlaceholder}
                                    className={`scene-input w-full h-12 pl-3.5 pr-11 rounded-[4px] bg-white/[0.06] font-sans text-[14px] text-white placeholder:text-white/40 border transition-colors focus:outline-none focus:border-[var(--l-magenta-hover)] focus:ring-2 focus:ring-[rgba(164,85,123,0.35)] ${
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
                                            ? landingContent.login.hidePassword
                                            : landingContent.login.showPassword
                                    }
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/60 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(164,85,123,0.5)] rounded-[4px]"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                                    ) : (
                                        <Eye className="h-4 w-4" aria-hidden="true" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="font-sans text-[12px] text-[#F2B5B0]">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Custom Remember Checkbox */}
                        <div
                            className="scene-stagger flex items-center"
                            style={{ animationDelay: '240ms' }}
                        >
                            <label
                                htmlFor="login-remember"
                                className="inline-flex items-center gap-2.5 cursor-pointer select-none"
                            >
                                <input
                                    id="login-remember"
                                    name="remember"
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="peer sr-only"
                                />
                                <span
                                    aria-hidden="true"
                                    className={`h-4 w-4 rounded-[3px] border inline-flex items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[rgba(164,85,123,0.5)] ${
                                        data.remember
                                            ? 'bg-[var(--l-magenta)] border-[var(--l-magenta)]'
                                            : 'bg-transparent border-white/35'
                                    }`}
                                >
                                    {data.remember && (
                                        <Check className="h-3 w-3 text-white" strokeWidth={3} />
                                    )}
                                </span>
                                <span className="font-sans text-[13px] text-[var(--l-text-dim)]">
                                    {pickText(landingContent.login.remember, mode, lang)}
                                </span>
                            </label>
                        </div>

                        {/* General Error Line */}
                        {generalError && (
                            <p className="font-sans text-[12px] text-[#F2B5B0]" role="alert">
                                {generalError}
                            </p>
                        )}

                        {/* Submit Button */}
                        <div className="scene-stagger pt-1" style={{ animationDelay: '320ms' }}>
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full h-12 rounded-[8px] bg-white text-[var(--l-night)] font-sans text-[12px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(27,20,48,0.28)] transition-all duration-150 hover:bg-[#F2F6F8] hover:-translate-y-[1px] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                            >
                                {processing ? (
                                    <>
                                        <Loader2
                                            className="h-4 w-4 animate-spin"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {pickText(landingContent.login.processing, mode, lang)}
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <LogIn className="h-4 w-4" aria-hidden="true" />
                                        <span>
                                            {pickText(landingContent.login.submit, mode, lang)}
                                        </span>
                                    </>
                                )}
                            </button>
                        </div>

                        <p className="pt-1 text-center font-sans text-[12px] text-[var(--l-text-dim)]">
                            {isEn
                                ? mode === 'rpg'
                                    ? 'Carrying an Invite Seal?'
                                    : 'Have a registration invite code?'
                                : mode === 'rpg'
                                  ? 'Membawa Segel Undangan?'
                                  : 'Punya kode undangan pendaftaran?'}{' '}
                            <Link
                                href="/register"
                                className="font-semibold text-[#F6E3B0] hover:underline"
                            >
                                {isEn ? 'Register here' : 'Daftar di sini'}
                            </Link>
                        </p>
                    </form>
                </section>
            </SceneLayout>
        </>
    );
}
