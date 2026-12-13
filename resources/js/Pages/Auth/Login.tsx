import React, { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Check, Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import { WoodButton } from '@/Components/Landing/WoodButton';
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
    const isRpg = mode === 'rpg';

    const inputClass =
        'w-full h-10 bg-transparent border-b-2 border-[#6B3E21]/55 font-sans text-[14px] font-medium text-[#1C0E07] placeholder:text-[#6B4326]/65 transition-colors focus:outline-none focus:border-[#8B2C16]';

    return (
        <>
            <Head title={pickText(landingContent.login.submit, mode, lang)} />

            <SceneLayout
                mode={mode}
                lang={lang}
                onChangeLang={setLang}
                onToggleMode={toggleMode}
                exiting={exiting}
                backgroundSrc="/landing/login/register-bar-bg.webp"
                fullStage
            >
                <div className="min-h-screen w-full flex items-end justify-center lg:justify-end px-4 sm:px-6 lg:pr-[4%] pt-[84px] pb-6 lg:pb-8">
                    {/* Aged Worn Parchment Sheet Container — unified with /register, only text & fields differ */}
                    <section
                        aria-label={pickText(landingContent.login.submit, mode, lang)}
                        className={`relative w-full max-w-[520px] ${
                            shake ? 'scene-card-shake' : 'desk-paper-enter'
                        }`}
                    >
                        <img
                            src="/landing/login/register-parchment.webp"
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="pointer-events-none select-none absolute inset-0 h-full w-full object-fill drop-shadow-[0_24px_48px_rgba(8,4,2,0.82)]"
                        />

                        <div className="manuscript-ink relative z-10 px-9 sm:px-12 py-7 sm:py-8">
                            {/* Masuk | Daftar Tabs on top of the Parchment */}
                            <div className="mb-4 flex items-center justify-center gap-6 border-b border-[#6B3E21]/30 pb-2">
                                <span className="font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] text-[#7A2A14] border-b-2 border-[#7A2A14] pb-1 -mb-[9px]">
                                    {isEn ? 'Login' : 'Masuk'}
                                </span>
                                <Link
                                    href="/register"
                                    className="font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] text-[#5A341C]/70 hover:text-[#241108] pb-1 transition-colors"
                                >
                                    {isEn ? 'Register' : 'Daftar'}
                                </Link>
                            </div>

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

                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Email */}
                                <div className="space-y-1">
                                    <label
                                        htmlFor="login-email"
                                        className="block font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A2510]"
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
                                        className={`${inputClass} ${
                                            errors.email ? 'border-[#A61E1E]' : ''
                                        }`}
                                    />
                                    {errors.email && (
                                        <p
                                            className="font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                            role="alert"
                                        >
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                {/* Password */}
                                <div className="space-y-1">
                                    <label
                                        htmlFor="login-password"
                                        className="block font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A2510]"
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
                                            className={`${inputClass} pr-8 ${
                                                errors.password ? 'border-[#A61E1E]' : ''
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
                                            className="absolute right-1 top-1/2 -translate-y-1/2 text-[#5A3219]/75 hover:text-[#241108] cursor-pointer"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" aria-hidden="true" />
                                            ) : (
                                                <Eye className="h-4 w-4" aria-hidden="true" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p
                                            className="font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                            role="alert"
                                        >
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                {/* Remember Checkbox */}
                                <div className="flex items-center pt-0.5">
                                    <label
                                        htmlFor="login-remember"
                                        className="inline-flex items-center gap-2 cursor-pointer select-none"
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
                                            className={`h-4 w-4 rounded-[2px] border inline-flex items-center justify-center transition-colors ${
                                                data.remember
                                                    ? 'bg-[#7A2A14] border-[#5A1D0C]'
                                                    : 'bg-transparent border-[#6B3E21]/65'
                                            }`}
                                        >
                                            {data.remember && (
                                                <Check
                                                    className="h-3 w-3 text-[#FFF3DC]"
                                                    strokeWidth={3}
                                                />
                                            )}
                                        </span>
                                        <span className="font-sans text-[12.5px] font-medium text-[#3F2312]">
                                            {pickText(landingContent.login.remember, mode, lang)}
                                        </span>
                                    </label>
                                </div>

                                {generalError && (
                                    <p
                                        className="font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                        role="alert"
                                    >
                                        {generalError}
                                    </p>
                                )}

                                {/* Submit WoodButton + Register Switch */}
                                <div className="pt-2 flex flex-col items-center gap-2.5">
                                    <WoodButton
                                        variant="secondary"
                                        type="submit"
                                        disabled={processing}
                                    >
                                        <span className="inline-flex items-center gap-1.5">
                                            {processing ? (
                                                <>
                                                    <Loader2
                                                        className="h-3.5 w-3.5 animate-spin"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {pickText(
                                                            landingContent.login.processing,
                                                            mode,
                                                            lang,
                                                        )}
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <LogIn
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {pickText(
                                                            landingContent.login.submit,
                                                            mode,
                                                            lang,
                                                        )}
                                                    </span>
                                                </>
                                            )}
                                        </span>
                                    </WoodButton>

                                    <p className="text-center font-sans text-[12px] font-medium text-[#3F2312]">
                                        {isEn
                                            ? isRpg
                                                ? 'Carrying an Invite Seal?'
                                                : 'Have a registration invite code?'
                                            : isRpg
                                              ? 'Membawa Segel Undangan?'
                                              : 'Punya kode undangan pendaftaran?'}{' '}
                                        <Link
                                            href="/register"
                                            className="font-bold text-[#7A2A14] underline-offset-2 hover:underline"
                                        >
                                            {isEn ? 'Register here' : 'Daftar di sini'}
                                        </Link>
                                    </p>
                                </div>
                            </form>
                        </div>
                    </section>
                </div>
            </SceneLayout>
        </>
    );
}
