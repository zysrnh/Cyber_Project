import React, { useEffect, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    ShieldAlert,
    UserPlus,
} from 'lucide-react';
import { WoodButton } from '@/Components/Landing/WoodButton';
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

    const inputClass =
        'w-full h-10 bg-transparent border-b-2 border-[#6B3E21]/55 font-sans text-[14px] font-medium text-[#1C0E07] placeholder:text-[#6B4326]/65 transition-colors focus:outline-none focus:border-[#8B2C16]';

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
                backgroundSrc="/landing/login/register-bar-bg.webp"
                fullStage
            >
                <div className="min-h-screen w-full flex items-end justify-center lg:justify-end px-4 sm:px-6 lg:pr-[3.5%] pt-[84px] pb-5 lg:pb-7">
                    {/* Aged Worn Parchment Sheet Container — tucked neatly at lower-right so Tavern Keeper stays prominent */}
                    <section
                        aria-label={
                            isEn
                                ? 'CyberTavern Registration Form'
                                : 'Formulir Pendaftaran CyberTavern'
                        }
                        className={`relative w-full max-w-[600px] ${
                            shake ? 'scene-card-shake' : 'desk-paper-enter'
                        }`}
                    >
                        {/* Transparent Aged Parchment Background */}
                        <img
                            src="/landing/login/register-parchment.webp"
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="pointer-events-none select-none absolute inset-0 h-full w-full object-fill drop-shadow-[0_24px_48px_rgba(8,4,2,0.82)]"
                        />

                        {/* Manuscript Content Layer */}
                        <div className="manuscript-ink relative z-10 px-8 sm:px-11 py-6 sm:py-7">
                            {/* Masuk | Daftar Tabs on top of the Parchment */}
                            <div className="mb-3.5 flex items-center justify-center gap-6 border-b border-[#6B3E21]/30 pb-2">
                                <Link
                                    href="/login"
                                    className="font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] text-[#5A341C]/70 hover:text-[#241108] pb-1 transition-colors"
                                >
                                    {isEn ? 'Login' : 'Masuk'}
                                </Link>
                                <span className="font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] text-[#7A2A14] border-b-2 border-[#7A2A14] pb-1 -mb-[9px]">
                                    {isEn ? 'Register' : 'Daftar'}
                                </span>
                            </div>

                            {/* Header */}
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

                            <form onSubmit={handleSubmit}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3.5">
                                    {/* LEFT COLUMN: Invite Seal, Name, Email */}
                                    <div className="space-y-4">
                                        {/* Invite Token Code Field with Live Check */}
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
                                                        value={data.invite_code}
                                                        onChange={(e) => {
                                                            setData(
                                                                'invite_code',
                                                                e.target.value.toUpperCase(),
                                                            );
                                                            setTokenPreview(null);
                                                            setTokenCheckError(null);
                                                        }}
                                                        onBlur={() =>
                                                            verifyTokenCode(data.invite_code)
                                                        }
                                                        placeholder="CTV-XXXX-XXXX"
                                                        className={`${inputClass} pl-7 font-cinzel text-[12.5px] font-bold tracking-[0.1em] uppercase ${
                                                            errors.invite_code || tokenCheckError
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
                                                        checkingToken || !data.invite_code.trim()
                                                    }
                                                    onClick={() =>
                                                        verifyTokenCode(data.invite_code)
                                                    }
                                                    className="h-9 px-3 rounded-[3px] border border-[#5A2D14] bg-[#7A2A14] font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-[#FFF3DC] hover:bg-[#8F3319] disabled:opacity-50 cursor-pointer shrink-0 transition-colors"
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
                                                            {isEn ? 'Valid Seal' : 'Segel Sah'} ·{' '}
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

                                            {(errors.invite_code || tokenCheckError) && (
                                                <p
                                                    className="mt-1 flex items-center gap-1.5 font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                                    role="alert"
                                                >
                                                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                                                    <span>
                                                        {errors.invite_code ?? tokenCheckError}
                                                    </span>
                                                </p>
                                            )}
                                        </div>

                                        {/* Full Name */}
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
                                                value={data.name}
                                                onChange={(e) => setData('name', e.target.value)}
                                                placeholder={
                                                    isEn ? 'Your full name' : 'Nama lengkap kamu'
                                                }
                                                className={`${inputClass} ${
                                                    errors.name ? 'border-[#A61E1E]' : ''
                                                }`}
                                            />
                                            {errors.name && (
                                                <p
                                                    className="font-sans text-[11.5px] font-semibold text-[#9E1B1B]"
                                                    role="alert"
                                                >
                                                    {errors.name}
                                                </p>
                                            )}
                                        </div>

                                        {/* Email */}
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
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                placeholder="nama@email.com"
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
                                    </div>

                                    {/* RIGHT COLUMN: Password, Confirm Password, Submit */}
                                    <div className="flex flex-col justify-between space-y-4">
                                        <div className="space-y-4">
                                            {/* Password */}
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
                                                        type={showPassword ? 'text' : 'password'}
                                                        autoComplete="new-password"
                                                        minLength={6}
                                                        required
                                                        value={data.password}
                                                        onChange={(e) =>
                                                            setData('password', e.target.value)
                                                        }
                                                        placeholder={
                                                            isEn
                                                                ? 'Min. 6 characters'
                                                                : 'Min. 6 karakter'
                                                        }
                                                        className={`${inputClass} pr-8 ${
                                                            errors.password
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

                                            {/* Confirm Password */}
                                            <div className="space-y-1">
                                                <label
                                                    htmlFor="reg-password-confirm"
                                                    className="block font-cinzel text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#4A2510]"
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
                                                        setData(
                                                            'password_confirmation',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder={
                                                        isEn ? 'Repeat password' : 'Ulangi sandi'
                                                    }
                                                    className={inputClass}
                                                />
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

                                        {/* Submit WoodButton + Login Link */}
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
                                                                {isEn
                                                                    ? 'Registering...'
                                                                    : 'Mendaftarkan...'}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <UserPlus
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                            <span>
                                                                {isEn
                                                                    ? isRpg
                                                                        ? 'Confirm Seal'
                                                                        : 'Register Now'
                                                                    : isRpg
                                                                      ? 'Sahkan Segel'
                                                                      : 'Daftar Sekarang'}
                                                            </span>
                                                        </>
                                                    )}
                                                </span>
                                            </WoodButton>

                                            <p className="text-center font-sans text-[12px] font-medium text-[#3F2312]">
                                                {isEn
                                                    ? 'Already have an account?'
                                                    : 'Sudah punya akun?'}{' '}
                                                <Link
                                                    href="/login"
                                                    className="font-bold text-[#7A2A14] underline-offset-2 hover:underline"
                                                >
                                                    {isEn ? 'Enter the Tavern' : 'Masuk ke Tavern'}
                                                </Link>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </section>
                </div>
            </SceneLayout>
        </>
    );
}
