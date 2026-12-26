import type React from 'react';
import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    Menu,
    ShieldAlert,
    Swords,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { landingContent, pickText, type LandingLang } from '@/Pages/Landing/landingContent';

export interface NormalAuthTokenPreview {
    code: string;
    label: string;
    roleRpg: string;
    roleNormal: string;
    guildName: string | null;
    periodName: string | null;
    remainingUses: number;
}

export interface NormalAuthViewProps {
    activeTab: 'login' | 'register';
    onSwitchTab: (tab: 'login' | 'register') => void;
    lang: LandingLang;
    onChangeLang: (lang: LandingLang) => void;
    onToggleMode: (event?: React.MouseEvent<HTMLButtonElement>) => void;
    showPassword: boolean;
    onToggleShowPassword: () => void;
    checkingToken: boolean;
    tokenPreview: NormalAuthTokenPreview | null;
    tokenCheckError: string | null;
    onVerifyToken: (rawCode: string) => void;
    loginData: { email: string; password: string; remember: boolean };
    loginErrors: Record<string, string | undefined>;
    loginProcessing: boolean;
    onChangeLogin: <K extends 'email' | 'password' | 'remember'>(
        field: K,
        value: { email: string; password: string; remember: boolean }[K],
    ) => void;
    onSubmitLogin: (event: React.FormEvent<HTMLFormElement>) => void;
    registerData: {
        invite_code: string;
        name: string;
        email: string;
        password: string;
        password_confirmation: string;
    };
    registerErrors: Record<string, string | undefined>;
    registerProcessing: boolean;
    onChangeRegister: <
        K extends 'invite_code' | 'name' | 'email' | 'password' | 'password_confirmation',
    >(
        field: K,
        value: string,
    ) => void;
    onSubmitRegister: (event: React.FormEvent<HTMLFormElement>) => void;
}

const WASH_BG = 'linear-gradient(108deg, #fce1fd, #ffede0)';
const PANEL_WASH_BG =
    'linear-gradient(148deg, #f4f3f1 6%, #e8e5e6 46%, #fae1f5 73%, #ffebde)';

const INPUT_CLASS =
    'w-full h-11 rounded-xl border border-[#19151b]/18 bg-white px-3.5 font-sans text-sm text-[#19151b] placeholder:text-[#19151b]/35 transition-colors focus:outline-none focus:border-[#19151b] focus:ring-2 focus:ring-[#19151b]/10';

const LABEL_CLASS =
    'block font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-[#19151b]/60';

export function NormalAuthView({
    activeTab,
    onSwitchTab,
    lang,
    onChangeLang,
    onToggleMode,
    showPassword,
    onToggleShowPassword,
    checkingToken,
    tokenPreview,
    tokenCheckError,
    onVerifyToken,
    loginData,
    loginErrors,
    loginProcessing,
    onChangeLogin,
    onSubmitLogin,
    registerData,
    registerErrors,
    registerProcessing,
    onChangeRegister,
    onSubmitRegister,
}: NormalAuthViewProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const isEn = lang === 'en';
    const isLogin = activeTab === 'login';
    const mode = 'normal' as const;

    return (
        <div
            className="min-h-screen w-full bg-white text-[#19151b] font-sans antialiased flex flex-col relative overflow-x-clip"
            style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >
            {/* Subtle pastel atmospheric wash mirroring NormalLandingView */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed -top-32 -right-28 h-[420px] w-[420px] rounded-full opacity-55 blur-3xl z-0"
                style={{ background: WASH_BG }}
            />
            <div
                aria-hidden="true"
                className="pointer-events-none fixed bottom-0 -left-32 h-[360px] w-[360px] rounded-full opacity-40 blur-3xl z-0"
                style={{ background: WASH_BG }}
            />

            {/* Minimal Folio Top Navbar */}
            <header className="sticky top-0 z-30 h-[72px] border-b border-[#19151b]/12 bg-white/85 backdrop-blur-md">
                <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
                    <Link
                        href="/"
                        aria-label="CyberTavern"
                        className="inline-flex items-center hover:opacity-75 transition-opacity shrink-0"
                    >
                        <BrandLogo variant="normal" theme="light" className="h-7 w-auto" />
                    </Link>

                    <div className="hidden md:flex items-center gap-2.5">
                        <div
                            role="group"
                            aria-label={pickText(landingContent.nav.langGroupLabel, mode, lang)}
                            className="inline-flex h-10 items-center rounded-full border border-[#19151b]/20 bg-white p-1"
                        >
                            {(['id', 'en'] as const).map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => onChangeLang(code)}
                                    className={`h-8 w-9 rounded-full font-sans text-[11px] font-semibold uppercase cursor-pointer transition-colors ${
                                        lang === code
                                            ? 'bg-[#19151b] text-white'
                                            : 'text-[#19151b]/50 hover:text-[#19151b]'
                                    }`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={onToggleMode}
                            title={pickText(landingContent.nav.modeToggle, mode, lang)}
                            aria-label={pickText(landingContent.nav.modeToggle, mode, lang)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#19151b]/20 bg-white text-[#19151b] hover:opacity-65 cursor-pointer transition-opacity"
                        >
                            <Swords className="h-4 w-4" />
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                        className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#19151b]/20 text-[#19151b]"
                    >
                        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                    </button>
                </div>

                {mobileOpen && (
                    <div className="md:hidden border-b border-[#19151b]/12 bg-white px-5 py-4 space-y-3 shadow-sm">
                        <div className="flex flex-wrap gap-2">
                            <Link
                                href="/"
                                className="px-3.5 py-2 font-sans text-xs font-semibold rounded-full border border-[#19151b]/15 bg-white text-[#19151b]"
                            >
                                {isEn ? 'Home' : 'Beranda'}
                            </Link>
                            <button
                                type="button"
                                onClick={() => {
                                    onSwitchTab('login');
                                    setMobileOpen(false);
                                }}
                                className={`px-3.5 py-2 font-sans text-xs font-semibold rounded-full border ${
                                    isLogin
                                        ? 'border-[#19151b] bg-[#19151b] text-white'
                                        : 'border-[#19151b]/15 bg-white text-[#19151b]'
                                }`}
                            >
                                {isEn ? 'Sign In' : 'Masuk'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    onSwitchTab('register');
                                    setMobileOpen(false);
                                }}
                                className={`px-3.5 py-2 font-sans text-xs font-semibold rounded-full border ${
                                    !isLogin
                                        ? 'border-[#19151b] bg-[#19151b] text-white'
                                        : 'border-[#19151b]/15 bg-white text-[#19151b]'
                                }`}
                            >
                                {isEn ? 'Register' : 'Daftar'}
                            </button>
                        </div>
                        <div className="pt-2 border-t border-[#19151b]/10 flex flex-wrap items-center gap-2">
                            <div className="inline-flex h-9 items-center rounded-full border border-[#19151b]/20 bg-white p-0.5">
                                {(['id', 'en'] as const).map((code) => (
                                    <button
                                        key={code}
                                        type="button"
                                        onClick={() => onChangeLang(code)}
                                        className={`h-7 w-8 rounded-full font-sans text-[11px] font-semibold uppercase ${
                                            lang === code
                                                ? 'bg-[#19151b] text-white'
                                                : 'text-[#19151b]/55'
                                        }`}
                                    >
                                        {code}
                                    </button>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={(e) => {
                                    setMobileOpen(false);
                                    onToggleMode(e);
                                }}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#19151b]/20 px-4 font-sans text-xs font-semibold text-[#19151b]"
                            >
                                <Swords className="h-3.5 w-3.5" />
                                <span>{pickText(landingContent.nav.modeToggle, mode, lang)}</span>
                            </button>
                        </div>
                    </div>
                )}
            </header>

            {/* Main Auth Area */}
            <main className="relative z-10 flex-1 flex flex-col justify-center mx-auto w-full max-w-5xl px-5 sm:px-8 py-8 sm:py-12">
                <div className="mb-5">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#19151b]/60 hover:text-[#19151b] transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>{isEn ? 'Back to Home' : 'Kembali ke Beranda'}</span>
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-[#19151b]/12 bg-white overflow-hidden shadow-[0_12px_40px_rgba(25,21,27,0.04)]">
                    {/* Left Info Panel */}
                    <aside
                        className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#19151b]/10 p-6 sm:p-10 flex flex-col justify-center gap-6"
                        style={{ background: PANEL_WASH_BG }}
                    >
                        <div className="space-y-3">
                            <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-[#19151b]/60">
                                {isEn ? 'CyberTavern PKL Portal' : 'Portal PKL CyberTavern'}
                            </p>
                            <h1
                                className="font-sans text-3xl sm:text-4xl font-black tracking-[-0.04em] text-[#19151b] leading-[1.08] normal-case"
                                style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
                            >
                                {isLogin
                                    ? isEn
                                        ? 'Welcome Back'
                                        : 'Selamat Datang Kembali'
                                    : isEn
                                      ? 'Create Your Account'
                                      : 'Daftar Akun Baru'}
                            </h1>
                            <p className="text-xs sm:text-sm text-[#19151b]/65 leading-relaxed">
                                {isLogin
                                    ? isEn
                                        ? 'Sign in to submit daily reports, track project milestones, and review mentor feedback.'
                                        : 'Masuk untuk mengisi laporan harian, memantau progres milestone, dan melihat evaluasi mentor.'
                                    : isEn
                                      ? 'New internship students can register using the active invite token provided by their school advisor.'
                                      : 'Siswa PKL baru dapat mendaftar menggunakan token undangan aktif dari pembina sekolah.'}
                            </p>
                        </div>

                        <ul className="space-y-2.5 text-xs text-[#19151b]/80">
                            {[
                                isEn
                                    ? 'Centralized daily attendance & progress log'
                                    : 'Presensi & jurnal harian terpusat',
                                isEn
                                    ? 'Real-time monitoring for advisors & mentors'
                                    : 'Pemantauan real-time oleh pembina & mentor',
                                isEn
                                    ? 'Switch to RPG Mode anytime from the navbar'
                                    : 'Bisa beralih ke Mode RPG kapan saja di navbar',
                            ].map((item) => (
                                <li key={item} className="flex items-start gap-2">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#19151b] mt-0.5" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </aside>

                    {/* Right Form Panel */}
                    <section className="lg:col-span-7 p-6 sm:p-10 bg-white">
                        <div
                            role="tablist"
                            className="mb-6 flex items-center gap-6 border-b border-[#19151b]/12"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={isLogin}
                                onClick={() => onSwitchTab('login')}
                                className={`pb-2.5 font-sans text-[13px] font-semibold border-b-[1.5px] -mb-[1px] cursor-pointer transition-colors ${
                                    isLogin
                                        ? 'border-[#19151b] text-[#19151b]'
                                        : 'border-transparent text-[#19151b]/50 hover:text-[#19151b]'
                                }`}
                            >
                                {isEn ? 'Sign In' : 'Masuk'}
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={!isLogin}
                                onClick={() => onSwitchTab('register')}
                                className={`pb-2.5 font-sans text-[13px] font-semibold border-b-[1.5px] -mb-[1px] cursor-pointer transition-colors ${
                                    !isLogin
                                        ? 'border-[#19151b] text-[#19151b]'
                                        : 'border-transparent text-[#19151b]/50 hover:text-[#19151b]'
                                }`}
                            >
                                {isEn ? 'Register' : 'Daftar'}
                            </button>
                        </div>

                        {isLogin ? (
                            <form onSubmit={onSubmitLogin} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label htmlFor="normal-login-email" className={LABEL_CLASS}>
                                        {pickText(landingContent.login.emailLabel, mode, lang)}
                                    </label>
                                    <input
                                        id="normal-login-email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        autoFocus
                                        required
                                        value={loginData.email}
                                        onChange={(e) => onChangeLogin('email', e.target.value)}
                                        placeholder={landingContent.login.emailPlaceholder}
                                        className={`${INPUT_CLASS} ${
                                            loginErrors.email ? 'border-red-500' : ''
                                        }`}
                                    />
                                    {loginErrors.email && (
                                        <p className="text-xs font-medium text-red-600" role="alert">
                                            {loginErrors.email}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label htmlFor="normal-login-password" className={LABEL_CLASS}>
                                        {pickText(landingContent.login.passwordLabel, mode, lang)}
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="normal-login-password"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            autoComplete="current-password"
                                            required
                                            value={loginData.password}
                                            onChange={(e) =>
                                                onChangeLogin('password', e.target.value)
                                            }
                                            placeholder={landingContent.login.passwordPlaceholder}
                                            className={`${INPUT_CLASS} pr-10 ${
                                                loginErrors.password ? 'border-red-500' : ''
                                            }`}
                                        />
                                        <button
                                            type="button"
                                            onClick={onToggleShowPassword}
                                            aria-label={
                                                showPassword
                                                    ? isEn
                                                        ? 'Hide password'
                                                        : 'Sembunyikan kata sandi'
                                                    : isEn
                                                      ? 'Show password'
                                                      : 'Lihat kata sandi'
                                            }
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#19151b]/45 hover:text-[#19151b] cursor-pointer"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {loginErrors.password && (
                                        <p className="text-xs font-medium text-red-600" role="alert">
                                            {loginErrors.password}
                                        </p>
                                    )}
                                </div>

                                <label className="inline-flex items-center gap-2 text-xs text-[#19151b]/65 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={loginData.remember}
                                        onChange={(e) =>
                                            onChangeLogin('remember', e.target.checked)
                                        }
                                        className="h-4 w-4 rounded border-[#19151b]/25 accent-[#19151b]"
                                    />
                                    <span>{isEn ? 'Remember session' : 'Ingat sesi masuk'}</span>
                                </label>

                                {loginErrors.general && (
                                    <div
                                        role="alert"
                                        className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
                                    >
                                        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                                        <span>{loginErrors.general}</span>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loginProcessing}
                                    className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-full bg-[#19151b] font-sans text-xs font-semibold uppercase tracking-[0.1em] text-white hover:opacity-85 disabled:opacity-55 cursor-pointer transition-opacity"
                                >
                                    {loginProcessing && (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    )}
                                    <span>{isEn ? 'Sign In' : 'Masuk'}</span>
                                </button>

                                <p className="pt-2 text-center text-xs text-[#19151b]/60">
                                    {isEn ? 'Have an invite token? ' : 'Punya token undangan? '}
                                    <button
                                        type="button"
                                        onClick={() => onSwitchTab('register')}
                                        className="font-semibold text-[#19151b] hover:underline cursor-pointer"
                                    >
                                        {isEn ? 'Register here' : 'Daftar di sini'}
                                    </button>
                                </p>
                            </form>
                        ) : (
                            <form onSubmit={onSubmitRegister} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label htmlFor="normal-reg-token" className={LABEL_CLASS}>
                                        {isEn ? 'Invite Token Code' : 'Kode Token Undangan'}
                                    </label>
                                    <div className="flex gap-2">
                                        <div className="relative flex-1">
                                            <KeyRound className="h-4 w-4 text-[#19151b]/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <input
                                                id="normal-reg-token"
                                                name="invite_code"
                                                type="text"
                                                required
                                                value={registerData.invite_code}
                                                onChange={(e) =>
                                                    onChangeRegister(
                                                        'invite_code',
                                                        e.target.value.toUpperCase(),
                                                    )
                                                }
                                                placeholder="CTV-XXXX-XXXX"
                                                className={`${INPUT_CLASS} pl-9 uppercase tracking-[0.06em]`}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            disabled={checkingToken}
                                            onClick={() => onVerifyToken(registerData.invite_code)}
                                            className="px-5 h-11 shrink-0 inline-flex items-center gap-1.5 rounded-full border border-[#19151b] bg-white font-sans text-xs font-semibold text-[#19151b] hover:bg-[#19151b] hover:text-white disabled:opacity-55 cursor-pointer transition-colors"
                                        >
                                            {checkingToken && (
                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            )}
                                            <span>{isEn ? 'Check' : 'Cek'}</span>
                                        </button>
                                    </div>
                                    {registerErrors.invite_code && (
                                        <p className="text-xs font-medium text-red-600" role="alert">
                                            {registerErrors.invite_code}
                                        </p>
                                    )}
                                    {tokenCheckError && (
                                        <p className="text-xs font-medium text-red-600" role="alert">
                                            {tokenCheckError}
                                        </p>
                                    )}
                                    {tokenPreview && (
                                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 space-y-0.5">
                                            <p className="font-semibold">
                                                {tokenPreview.roleNormal}
                                                {tokenPreview.guildName
                                                    ? ` · ${tokenPreview.guildName}`
                                                    : ''}
                                            </p>
                                            <p className="text-[11px] opacity-85">
                                                {tokenPreview.periodName ?? tokenPreview.label} ·{' '}
                                                {isEn ? 'Remaining uses:' : 'Sisa kuota:'}{' '}
                                                {tokenPreview.remainingUses}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label htmlFor="normal-reg-name" className={LABEL_CLASS}>
                                            {isEn ? 'Full Name' : 'Nama Lengkap'}
                                        </label>
                                        <input
                                            id="normal-reg-name"
                                            name="name"
                                            type="text"
                                            required
                                            value={registerData.name}
                                            onChange={(e) =>
                                                onChangeRegister('name', e.target.value)
                                            }
                                            placeholder={isEn ? 'Your full name' : 'Nama lengkap Anda'}
                                            className={INPUT_CLASS}
                                        />
                                        {registerErrors.name && (
                                            <p className="text-xs font-medium text-red-600" role="alert">
                                                {registerErrors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label htmlFor="normal-reg-email" className={LABEL_CLASS}>
                                            Email
                                        </label>
                                        <input
                                            id="normal-reg-email"
                                            name="email"
                                            type="email"
                                            required
                                            value={registerData.email}
                                            onChange={(e) =>
                                                onChangeRegister('email', e.target.value)
                                            }
                                            placeholder="nama@sekolah.sch.id"
                                            className={INPUT_CLASS}
                                        />
                                        {registerErrors.email && (
                                            <p className="text-xs font-medium text-red-600" role="alert">
                                                {registerErrors.email}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="normal-reg-password"
                                            className={LABEL_CLASS}
                                        >
                                            {isEn ? 'Password' : 'Kata Sandi'}
                                        </label>
                                        <div className="relative">
                                            <input
                                                id="normal-reg-password"
                                                name="password"
                                                type={showPassword ? 'text' : 'password'}
                                                required
                                                value={registerData.password}
                                                onChange={(e) =>
                                                    onChangeRegister('password', e.target.value)
                                                }
                                                placeholder="••••••••"
                                                className={`${INPUT_CLASS} pr-10`}
                                            />
                                            <button
                                                type="button"
                                                onClick={onToggleShowPassword}
                                                aria-label={
                                                    showPassword
                                                        ? isEn
                                                            ? 'Hide password'
                                                            : 'Sembunyikan kata sandi'
                                                        : isEn
                                                          ? 'Show password'
                                                          : 'Lihat kata sandi'
                                                }
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#19151b]/45 hover:text-[#19151b] cursor-pointer"
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                        {registerErrors.password && (
                                            <p className="text-xs font-medium text-red-600" role="alert">
                                                {registerErrors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="normal-reg-password-confirm"
                                            className={LABEL_CLASS}
                                        >
                                            {isEn ? 'Confirm Password' : 'Konfirmasi Sandi'}
                                        </label>
                                        <input
                                            id="normal-reg-password-confirm"
                                            name="password_confirmation"
                                            type={showPassword ? 'text' : 'password'}
                                            required
                                            value={registerData.password_confirmation}
                                            onChange={(e) =>
                                                onChangeRegister(
                                                    'password_confirmation',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="••••••••"
                                            className={INPUT_CLASS}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={registerProcessing}
                                    className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-full bg-[#19151b] font-sans text-xs font-semibold uppercase tracking-[0.1em] text-white hover:opacity-85 disabled:opacity-55 cursor-pointer transition-opacity"
                                >
                                    {registerProcessing && (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    )}
                                    <span>{isEn ? 'Create Account' : 'Daftar Akun'}</span>
                                </button>

                                <p className="pt-2 text-center text-xs text-[#19151b]/60">
                                    {isEn ? 'Already have an account? ' : 'Sudah punya akun? '}
                                    <button
                                        type="button"
                                        onClick={() => onSwitchTab('login')}
                                        className="font-semibold text-[#19151b] hover:underline cursor-pointer"
                                    >
                                        {isEn ? 'Sign in here' : 'Masuk di sini'}
                                    </button>
                                </p>
                            </form>
                        )}
                    </section>
                </div>
            </main>

            <footer className="relative z-10 border-t border-[#19151b]/10 bg-white/80 px-5 sm:px-8 lg:px-12 py-4">
                <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#19151b]/55">
                    <span className="font-semibold text-[#19151b]">CyberTavern</span>
                    <span>
                        {isEn
                            ? 'Integrated Internship Management System'
                            : 'Sistem Manajemen PKL Terpadu'}
                    </span>
                </div>
            </footer>
        </div>
    );
}
