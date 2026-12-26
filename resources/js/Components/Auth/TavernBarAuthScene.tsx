import React, { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Head, useForm } from '@inertiajs/react';
import { runInkViewTransition } from '@/lib/inkTransition';
import {
    Check,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    ShieldAlert,
} from 'lucide-react';
import { NormalAuthView } from '@/Components/Auth/NormalAuthView';
import { WoodButton } from '@/Components/Landing/WoodButton';
import { SceneLayout } from '@/Layouts/SceneLayout';
import {
    LandingLang,
    LandingMode,
    landingContent,
    pickText,
} from '@/Pages/Landing/landingContent';

export interface TavernBarAuthSceneProps {
    initialTab: 'login' | 'register';
    prefillCode?: string;
}

interface LoginFormData {
    email: string;
    password: string;
    remember: boolean;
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

export function TavernBarAuthScene({ initialTab, prefillCode = '' }: TavernBarAuthSceneProps) {
    const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);
    const [mode, setMode] = useState<LandingMode>(() => {
        if (typeof window === 'undefined') return 'rpg';
        return window.localStorage.getItem('landing_mode') === 'normal' ? 'normal' : 'rpg';
    });
    const [lang, setLang] = useState<LandingLang>(() => {
        if (typeof window === 'undefined') return 'id';
        return window.localStorage.getItem('lang') === 'en' ? 'en' : 'id';
    });
    const [showPassword, setShowPassword] = useState(false);
    const [shake, setShake] = useState(false);
    const [exiting, setExiting] = useState(false);

    const [checkingToken, setCheckingToken] = useState(false);
    const [tokenPreview, setTokenPreview] = useState<TokenPreview | null>(null);
    const [tokenCheckError, setTokenCheckError] = useState<string | null>(null);

    const loginForm = useForm<LoginFormData>({
        email: '',
        password: '',
        remember: false,
    });

    const registerForm = useForm<RegisterFormData>({
        invite_code: prefillCode,
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        document.documentElement.lang = lang;
        window.localStorage.setItem('lang', lang);
    }, [lang]);

    useEffect(() => {
        window.localStorage.setItem('landing_mode', mode);
    }, [mode]);

    const switchTab = (next: 'login' | 'register') => {
        if (next === activeTab) return;
        setActiveTab(next);
        if (typeof window !== 'undefined') {
            const targetPath = next === 'login' ? '/login' : '/register';
            if (window.location.pathname !== targetPath) {
                window.history.replaceState(null, '', targetPath);
            }
        }
    };

    const toggleMode = (event?: React.MouseEvent<HTMLButtonElement>) => {
        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        void runInkViewTransition(
            event,
            () => {
                flushSync(() => {
                    setMode((prev) => (prev === 'rpg' ? 'normal' : 'rpg'));
                });
            },
            1550,
            'ink',
            reducedMotion,
        );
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
                setTokenCheckError(
                    payload.message ??
                        (lang === 'en' ? 'Invalid invite seal code.' : 'Kode segel tidak valid.'),
                );
            }
        } catch {
            setTokenPreview(null);
            setTokenCheckError(
                lang === 'en'
                    ? 'Failed to verify invite code. Please try again.'
                    : 'Gagal memeriksa kode segel. Coba lagi.',
            );
        } finally {
            setCheckingToken(false);
        }
    };

    useEffect(() => {
        if (prefillCode) {
            verifyTokenCode(prefillCode);
        }
    }, [prefillCode]);

    const handleLoginSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        loginForm.post('/login', {
            onError: () => triggerShake(),
            onSuccess: () => setExiting(true),
        });
    };

    const handleRegisterSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        registerForm.post('/register', {
            onError: () => triggerShake(),
            onSuccess: () => setExiting(true),
        });
    };

    const isEn = lang === 'en';
    const isRpg = mode === 'rpg';
    const isLogin = activeTab === 'login';
    const generalLoginError = (loginForm.errors as Record<string, string | undefined>).general;

    const inputClass =
        'w-full h-10 bg-transparent border-b-2 border-[#6B3E21]/55 font-sans text-[16px] sm:text-[14px] font-medium text-[#1C0E07] placeholder:text-[#6B4326]/65 transition-colors focus:outline-none focus:border-[#8B2C16]';

    const pageTitle = isLogin
        ? pickText(landingContent.login.submit, mode, lang)
        : isEn
          ? isRpg
              ? 'Register with Invite Seal'
              : 'Register CyberTavern Account'
          : isRpg
            ? 'Daftar dengan Segel Undangan'
            : 'Daftar Akun CyberTavern';

    if (mode === 'normal') {
        return (
            <>
                <Head title={isLogin ? (isEn ? 'Sign In — Cyberlabs' : 'Masuk — Cyberlabs') : isEn ? 'Register — Cyberlabs' : 'Daftar — Cyberlabs'} />
                <NormalAuthView
                    activeTab={activeTab}
                    onSwitchTab={switchTab}
                    lang={lang}
                    onChangeLang={setLang}
                    onToggleMode={toggleMode}
                    showPassword={showPassword}
                    onToggleShowPassword={() => setShowPassword((prev) => !prev)}
                    checkingToken={checkingToken}
                    tokenPreview={tokenPreview}
                    tokenCheckError={tokenCheckError}
                    onVerifyToken={verifyTokenCode}
                    loginData={loginForm.data}
                    loginErrors={loginForm.errors as Record<string, string | undefined>}
                    loginProcessing={loginForm.processing}
                    onChangeLogin={(field, value) =>
                        loginForm.setData({ ...loginForm.data, [field]: value })
                    }
                    onSubmitLogin={handleLoginSubmit}
                    registerData={registerForm.data}
                    registerErrors={registerForm.errors as Record<string, string | undefined>}
                    registerProcessing={registerForm.processing}
                    onChangeRegister={(field, value) =>
                        registerForm.setData({ ...registerForm.data, [field]: value })
                    }
                    onSubmitRegister={handleRegisterSubmit}
                />
            </>
        );
    }

    return (
        <>
            <Head title={pageTitle} />

            <SceneLayout
                mode={mode}
                lang={lang}
                onChangeLang={setLang}
                onToggleMode={toggleMode}
                exiting={exiting}
                backgroundSrc="/landing/login/register-bar-bg.webp"
                fullStage
            >
                <div className="min-h-[100dvh] w-full flex items-center lg:items-end justify-center lg:justify-end px-3 sm:px-6 lg:pr-[3.5%] pt-[74px] sm:pt-[84px] pb-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:pb-7">
                    {/* Single persistent Aged Parchment Sheet — instant tab swap with zero reload */}
                    <section
                        aria-label={pageTitle}
                        className={`relative w-full transition-[max-width] duration-300 ${
                            isLogin ? 'max-w-[520px]' : 'max-w-[600px]'
                        } ${shake ? 'scene-card-shake' : 'desk-paper-enter'}`}
                    >
                        <img
                            src="/landing/login/register-parchment.webp"
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="pointer-events-none select-none absolute inset-0 h-full w-full object-fill drop-shadow-[0_24px_48px_rgba(8,4,2,0.82)]"
                        />

                        <div className="manuscript-ink relative z-10 px-5 sm:px-11 py-5 sm:py-7">
                            {/* Reload-free Masuk | Daftar Switcher */}
                            <div
                                role="tablist"
                                className="mb-4 flex items-center justify-center gap-7 border-b border-[#6B3E21]/30 pb-2"
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={isLogin}
                                    onClick={() => switchTab('login')}
                                    className={`font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] pb-1 -mb-[9px] cursor-pointer transition-colors ${
                                        isLogin
                                            ? 'text-[#7A2A14] border-b-2 border-[#7A2A14]'
                                            : 'text-[#5A341C]/65 hover:text-[#241108] border-b-2 border-transparent'
                                    }`}
                                >
                                    {isEn ? 'Login' : 'Masuk'}
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={!isLogin}
                                    onClick={() => switchTab('register')}
                                    className={`font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] pb-1 -mb-[9px] cursor-pointer transition-colors ${
                                        !isLogin
                                            ? 'text-[#7A2A14] border-b-2 border-[#7A2A14]'
                                            : 'text-[#5A341C]/65 hover:text-[#241108] border-b-2 border-transparent'
                                    }`}
                                >
                                    {isEn ? 'Register' : 'Daftar'}
                                </button>
                            </div>

                            {isLogin ? (
                                <div key="tab-login" className="scene-fade-in">
                                    <header className="text-center mb-4">
                                        <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#7A3415]">
                                            {isEn
                                                ? isRpg
                                                    ? 'Tavern Keeper Bar · Returning Member'
                                                    : 'CyberTavern Sign In'
                                                : isRpg
                                                  ? 'Meja Bar Tavern Keeper · Penghuni Lama'
                                                  : 'Masuk Akun CyberTavern'}
                                        </p>

                                        <h1 className="mt-0.5 font-cinzel text-xl sm:text-[24px] font-bold uppercase tracking-[0.1em] text-[#241108]">
                                            {isEn
                                                ? isRpg
                                                    ? 'Enter CyberTavern'
                                                    : 'Sign In'
                                                : isRpg
                                                  ? 'Masuk CyberTavern'
                                                  : 'Masuk Akun'}
                                        </h1>

                                        <div
                                            className="mt-2 flex items-center justify-center gap-3"
                                            role="separator"
                                        >
                                            <span className="h-[1px] w-16 bg-[#6B3E21]/45" />
                                            <span
                                                className="h-1.5 w-1.5 rotate-45 bg-[#8B2C16]"
                                                aria-hidden="true"
                                            />
                                            <span className="h-[1px] w-16 bg-[#6B3E21]/45" />
                                        </div>
                                    </header>

                                    <form onSubmit={handleLoginSubmit} className="space-y-4">
                                        <div className="space-y-1">
                                            <label
                                                htmlFor="login-email"
                                                className="block font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A2510]"
                                            >
                                                {pickText(
                                                    landingContent.login.emailLabel,
                                                    mode,
                                                    lang,
                                                )}
                                            </label>
                                            <input
                                                id="login-email"
                                                name="email"
                                                type="email"
                                                autoComplete="email"
                                                autoFocus
                                                required
                                                value={loginForm.data.email}
                                                onChange={(e) =>
                                                    loginForm.setData('email', e.target.value)
                                                }
                                                placeholder={landingContent.login.emailPlaceholder}
                                                className={`${inputClass} ${
                                                    loginForm.errors.email ? 'border-[#A61E1E]' : ''
                                                }`}
                                            />
                                            {loginForm.errors.email && (
                                                <p
                                                    className="font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                                    role="alert"
                                                >
                                                    {loginForm.errors.email}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-1">
                                            <label
                                                htmlFor="login-password"
                                                className="block font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A2510]"
                                            >
                                                {pickText(
                                                    landingContent.login.passwordLabel,
                                                    mode,
                                                    lang,
                                                )}
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="login-password"
                                                    name="password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    autoComplete="current-password"
                                                    required
                                                    value={loginForm.data.password}
                                                    onChange={(e) =>
                                                        loginForm.setData(
                                                            'password',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder={
                                                        landingContent.login.passwordPlaceholder
                                                    }
                                                    className={`${inputClass} pr-8 ${
                                                        loginForm.errors.password
                                                            ? 'border-[#A61E1E]'
                                                            : ''
                                                    }`}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowPassword((prev) => !prev)
                                                    }
                                                    aria-label={
                                                        showPassword
                                                            ? landingContent.login.hidePassword
                                                            : landingContent.login.showPassword
                                                    }
                                                    className="absolute right-1 top-1/2 -translate-y-1/2 text-[#5A3219]/75 hover:text-[#241108] cursor-pointer"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff className="h-4 w-4" />
                                                    ) : (
                                                        <Eye className="h-4 w-4" />
                                                    )}
                                                </button>
                                            </div>
                                            {loginForm.errors.password && (
                                                <p
                                                    className="font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                                    role="alert"
                                                >
                                                    {loginForm.errors.password}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center pt-0.5">
                                            <label
                                                htmlFor="login-remember"
                                                className="inline-flex items-center gap-2 cursor-pointer select-none"
                                            >
                                                <input
                                                    id="login-remember"
                                                    name="remember"
                                                    type="checkbox"
                                                    checked={loginForm.data.remember}
                                                    onChange={(e) =>
                                                        loginForm.setData(
                                                            'remember',
                                                            e.target.checked,
                                                        )
                                                    }
                                                    className="peer sr-only"
                                                />
                                                <span
                                                    aria-hidden="true"
                                                    className={`h-4 w-4 rounded-[2px] border inline-flex items-center justify-center transition-colors ${
                                                        loginForm.data.remember
                                                            ? 'bg-[#7A2A14] border-[#5A1D0C]'
                                                            : 'bg-transparent border-[#6B3E21]/65'
                                                    }`}
                                                >
                                                    {loginForm.data.remember && (
                                                        <Check
                                                            className="h-3 w-3 text-[#FFF3DC]"
                                                            strokeWidth={3}
                                                        />
                                                    )}
                                                </span>
                                                <span className="font-sans text-[12.5px] font-medium text-[#3F2312]">
                                                    {pickText(
                                                        landingContent.login.remember,
                                                        mode,
                                                        lang,
                                                    )}
                                                </span>
                                            </label>
                                        </div>

                                        {generalLoginError && (
                                            <p
                                                className="font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                                role="alert"
                                            >
                                                {generalLoginError}
                                            </p>
                                        )}

                                        <div className="pt-1 flex flex-col items-center gap-2.5">
                                            <WoodButton
                                                variant="secondary"
                                                type="submit"
                                                disabled={loginForm.processing}
                                            >
                                                {loginForm.processing
                                                    ? pickText(
                                                          landingContent.login.processing,
                                                          mode,
                                                          lang,
                                                      )
                                                    : pickText(
                                                          landingContent.login.submit,
                                                          mode,
                                                          lang,
                                                      )}
                                            </WoodButton>

                                            <p className="text-center font-sans text-[12px] font-medium text-[#3F2312]">
                                                {isEn
                                                    ? isRpg
                                                        ? 'Carrying an Invite Seal?'
                                                        : 'Have an invite code?'
                                                    : isRpg
                                                      ? 'Membawa Segel Undangan?'
                                                      : 'Punya kode undangan?'}{' '}
                                                <button
                                                    type="button"
                                                    onClick={() => switchTab('register')}
                                                    className="font-bold text-[#7A2A14] underline-offset-2 hover:underline cursor-pointer"
                                                >
                                                    {isEn ? 'Register here' : 'Daftar di sini'}
                                                </button>
                                            </p>
                                        </div>
                                    </form>
                                </div>
                            ) : (
                                <div key="tab-register" className="scene-fade-in">
                                    <header className="text-center mb-3.5">
                                        <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#7A3415]">
                                            {isEn
                                                ? isRpg
                                                    ? 'Tavern Keeper Bar · New Adventurer Charter'
                                                    : 'CyberTavern Registration'
                                                : isRpg
                                                  ? 'Meja Bar Tavern Keeper · Piagam Penghuni Baru'
                                                  : 'Pendaftaran Akun CyberTavern'}
                                        </p>

                                        <h1 className="mt-0.5 font-cinzel text-xl sm:text-[24px] font-bold uppercase tracking-[0.1em] text-[#241108]">
                                            {isEn
                                                ? isRpg
                                                    ? 'Registration Seal'
                                                    : 'Create Account'
                                                : isRpg
                                                  ? 'Segel Pendaftaran'
                                                  : 'Daftar Akun'}
                                        </h1>

                                        <div
                                            className="mt-2 flex items-center justify-center gap-3"
                                            role="separator"
                                        >
                                            <span className="h-[1px] w-16 bg-[#6B3E21]/45" />
                                            <span
                                                className="h-1.5 w-1.5 rotate-45 bg-[#8B2C16]"
                                                aria-hidden="true"
                                            />
                                            <span className="h-[1px] w-16 bg-[#6B3E21]/45" />
                                        </div>
                                    </header>

                                    {prefillCode && tokenPreview && (
                                        <div className="mb-3 rounded-[3px] border border-[#7A351E]/45 bg-[#5A3218]/[0.07] px-3.5 py-2 text-center scene-fade-in">
                                            <p className="font-cinzel text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7A2A14]">
                                                {isEn
                                                    ? '✦ Official Cyber Warrior Invitation ✦'
                                                    : '✦ Surat Undangan Resmi Cyber Warrior ✦'}
                                            </p>
                                            <p className="mt-0.5 text-[11.5px] font-medium text-[#2A1409]">
                                                {isEn
                                                    ? `You are invited as ${tokenPreview.roleRpg}${tokenPreview.guildName ? ` representing ${tokenPreview.guildName}` : ''}.`
                                                    : `Kamu diundang bergabung sebagai ${tokenPreview.roleRpg}${tokenPreview.guildName ? ` mewakili ${tokenPreview.guildName}` : ''}.`}
                                            </p>
                                        </div>
                                    )}

                                    <form onSubmit={handleRegisterSubmit}>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3.5">
                                            {/* LEFT COLUMN */}
                                            <div className="space-y-3.5">
                                                <div className="space-y-1">
                                                    <label
                                                        htmlFor="reg-code"
                                                        className="block font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A2510]"
                                                    >
                                                        {isEn
                                                            ? isRpg
                                                                ? 'Invite Seal Code'
                                                                : 'Invite Token Code'
                                                            : isRpg
                                                              ? 'Kode Segel Undangan'
                                                              : 'Kode Token Undangan'}
                                                    </label>
                                                    <div className="flex items-end gap-2">
                                                        <div className="relative flex-1">
                                                            <KeyRound className="pointer-events-none absolute left-0.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7A3415]/80" />
                                                            <input
                                                                id="reg-code"
                                                                name="invite_code"
                                                                type="text"
                                                                required
                                                                autoFocus
                                                                value={registerForm.data.invite_code}
                                                                onChange={(e) => {
                                                                    registerForm.setData(
                                                                        'invite_code',
                                                                        e.target.value.toUpperCase(),
                                                                    );
                                                                    setTokenPreview(null);
                                                                    setTokenCheckError(null);
                                                                }}
                                                                onBlur={() =>
                                                                    verifyTokenCode(
                                                                        registerForm.data
                                                                            .invite_code,
                                                                    )
                                                                }
                                                                placeholder="CTV-XXXX-XXXX"
                                                                className={`${inputClass} pl-7 font-cinzel text-[12.5px] font-bold tracking-[0.1em] uppercase ${
                                                                    registerForm.errors
                                                                        .invite_code ||
                                                                    tokenCheckError
                                                                        ? 'border-[#A61E1E]'
                                                                        : tokenPreview
                                                                          ? 'border-[#1E6B3A]'
                                                                          : ''
                                                                }`}
                                                            />
                                                        </div>
                                                        <button
                                                            type="button"
                                                            disabled={
                                                                checkingToken ||
                                                                !registerForm.data.invite_code.trim()
                                                            }
                                                            onClick={() =>
                                                                verifyTokenCode(
                                                                    registerForm.data.invite_code,
                                                                )
                                                            }
                                                            className="tavern-frame-btn !min-h-[36px] !px-3.5 !text-[10px]"
                                                        >
                                                            {checkingToken ? (
                                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                            ) : isEn ? (
                                                                'Check'
                                                            ) : (
                                                                'Cek'
                                                            )}
                                                        </button>
                                                    </div>

                                                    {tokenPreview && (
                                                        <div className="mt-1.5 flex items-start gap-2 rounded-[3px] border border-[#1E6B3A]/55 bg-[#1E6B3A]/12 px-2.5 py-1.5 text-[11.5px] text-[#144726]">
                                                            <CheckCircle2 className="h-4 w-4 text-[#1E6B3A] shrink-0 mt-0.5" />
                                                            <div className="leading-snug">
                                                                <p className="font-bold">
                                                                    {isEn
                                                                        ? 'Valid Seal'
                                                                        : 'Segel Sah'}{' '}
                                                                    ·{' '}
                                                                    {isRpg
                                                                        ? tokenPreview.roleRpg
                                                                        : tokenPreview.roleNormal}
                                                                </p>
                                                                <p className="text-[11px] font-medium">
                                                                    {tokenPreview.guildName
                                                                        ? `${tokenPreview.guildName}${tokenPreview.periodName ? ` · ${tokenPreview.periodName}` : ''}`
                                                                        : tokenPreview.label}{' '}
                                                                    · {isEn ? 'Quota' : 'Sisa'}{' '}
                                                                    {tokenPreview.remainingUses}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {(registerForm.errors.invite_code ||
                                                        tokenCheckError) && (
                                                        <p
                                                            className="mt-1 flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                                            role="alert"
                                                        >
                                                            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                                                            <span>
                                                                {registerForm.errors.invite_code ??
                                                                    tokenCheckError}
                                                            </span>
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-1">
                                                    <label
                                                        htmlFor="reg-name"
                                                        className="block font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A2510]"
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
                                                        value={registerForm.data.name}
                                                        onChange={(e) =>
                                                            registerForm.setData(
                                                                'name',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder={
                                                            isEn
                                                                ? 'Your full name'
                                                                : 'Nama lengkap kamu'
                                                        }
                                                        className={`${inputClass} ${
                                                            registerForm.errors.name
                                                                ? 'border-[#A61E1E]'
                                                                : ''
                                                        }`}
                                                    />
                                                    {registerForm.errors.name && (
                                                        <p
                                                            className="font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                                            role="alert"
                                                        >
                                                            {registerForm.errors.name}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="space-y-1">
                                                    <label
                                                        htmlFor="reg-email"
                                                        className="block font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A2510]"
                                                    >
                                                        {isEn ? 'Email Address' : 'Alamat Email'}
                                                    </label>
                                                    <input
                                                        id="reg-email"
                                                        name="email"
                                                        type="email"
                                                        autoComplete="email"
                                                        required
                                                        value={registerForm.data.email}
                                                        onChange={(e) =>
                                                            registerForm.setData(
                                                                'email',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="nama@email.com"
                                                        className={`${inputClass} ${
                                                            registerForm.errors.email
                                                                ? 'border-[#A61E1E]'
                                                                : ''
                                                        }`}
                                                    />
                                                    {registerForm.errors.email && (
                                                        <p
                                                            className="font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                                            role="alert"
                                                        >
                                                            {registerForm.errors.email}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* RIGHT COLUMN */}
                                            <div className="flex flex-col justify-between space-y-3.5">
                                                <div className="space-y-3.5">
                                                    <div className="space-y-1">
                                                        <label
                                                            htmlFor="reg-password"
                                                            className="block font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A2510]"
                                                        >
                                                            {isEn ? 'Password' : 'Kata Sandi'}
                                                        </label>
                                                        <div className="relative">
                                                            <input
                                                                id="reg-password"
                                                                name="password"
                                                                type={
                                                                    showPassword
                                                                        ? 'text'
                                                                        : 'password'
                                                                }
                                                                autoComplete="new-password"
                                                                minLength={6}
                                                                required
                                                                value={registerForm.data.password}
                                                                onChange={(e) =>
                                                                    registerForm.setData(
                                                                        'password',
                                                                        e.target.value,
                                                                    )
                                                                }
                                                                placeholder={
                                                                    isEn
                                                                        ? 'Min. 6 characters'
                                                                        : 'Min. 6 karakter'
                                                                }
                                                                className={`${inputClass} pr-8 ${
                                                                    registerForm.errors.password
                                                                        ? 'border-[#A61E1E]'
                                                                        : ''
                                                                }`}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setShowPassword((prev) => !prev)
                                                                }
                                                                aria-label={
                                                                    showPassword
                                                                        ? 'Sembunyikan kata sandi'
                                                                        : 'Tampilkan kata sandi'
                                                                }
                                                                className="absolute right-1 top-1/2 -translate-y-1/2 text-[#5A3219]/75 hover:text-[#241108] cursor-pointer"
                                                            >
                                                                {showPassword ? (
                                                                    <EyeOff className="h-4 w-4" />
                                                                ) : (
                                                                    <Eye className="h-4 w-4" />
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1">
                                                        <label
                                                            htmlFor="reg-password-confirm"
                                                            className="block font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A2510]"
                                                        >
                                                            {isEn
                                                                ? 'Confirm Password'
                                                                : 'Ulangi Sandi'}
                                                        </label>
                                                        <input
                                                            id="reg-password-confirm"
                                                            name="password_confirmation"
                                                            type={
                                                                showPassword ? 'text' : 'password'
                                                            }
                                                            autoComplete="new-password"
                                                            minLength={6}
                                                            required
                                                            value={
                                                                registerForm.data
                                                                    .password_confirmation
                                                            }
                                                            onChange={(e) =>
                                                                registerForm.setData(
                                                                    'password_confirmation',
                                                                    e.target.value,
                                                                )
                                                            }
                                                            placeholder={
                                                                isEn
                                                                    ? 'Repeat password'
                                                                    : 'Ulangi sandi'
                                                            }
                                                            className={inputClass}
                                                        />
                                                    </div>

                                                    {registerForm.errors.password && (
                                                        <p
                                                            className="font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                                            role="alert"
                                                        >
                                                            {registerForm.errors.password}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="pt-1 flex flex-col items-center gap-2.5">
                                                    <WoodButton
                                                        variant="secondary"
                                                        type="submit"
                                                        disabled={registerForm.processing}
                                                    >
                                                        {registerForm.processing
                                                            ? isEn
                                                                ? 'Registering...'
                                                                : 'Mendaftarkan...'
                                                            : isEn
                                                              ? isRpg
                                                                  ? 'Confirm Seal'
                                                                  : 'Register Now'
                                                              : isRpg
                                                                ? 'Sahkan Segel'
                                                                : 'Daftar Sekarang'}
                                                    </WoodButton>

                                                    <p className="text-center font-sans text-[12px] font-medium text-[#3F2312]">
                                                        {isEn
                                                            ? 'Already have an account?'
                                                            : 'Sudah punya akun?'}{' '}
                                                        <button
                                                            type="button"
                                                            onClick={() => switchTab('login')}
                                                            className="font-bold text-[#7A2A14] underline-offset-2 hover:underline cursor-pointer"
                                                        >
                                                            {isEn
                                                                ? 'Enter the Tavern'
                                                                : 'Masuk ke Tavern'}
                                                        </button>
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </SceneLayout>
        </>
    );
}
