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
    Sparkles,
    X,
} from 'lucide-react';
import { useState } from 'react';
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
    onToggleMode: () => void;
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

const INPUT_CLASS =
    'w-full h-11 rounded-[2px] border border-[#DED8CC] bg-[#FFFFFF] px-3.5 font-sans text-sm text-[#1C1917] placeholder:text-[#A8A29E] transition-colors focus:outline-none focus:border-[#7A351E] focus:ring-1 focus:ring-[#7A351E]/25';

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
        <div className="min-h-screen w-full bg-[#F6F4EF] text-[#1C1917] font-sans antialiased flex flex-col">
            {/* Editorial Top Navbar */}
            <header className="sticky top-0 z-30 border-b border-[#DED8CC] bg-[#FFFFFF]">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-8">
                    <Link href="/" className="flex items-center gap-2.5 text-left">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] bg-[#1C1917] font-normal-ui text-[11px] font-bold tracking-[0.06em] text-white">
                            CL
                        </span>
                        <span className="font-normal-heading text-base font-extrabold uppercase tracking-[0.08em] text-[#1C1917]">
                            CYBERLABS
                        </span>
                        <span className="hidden sm:inline-block rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] px-2 py-0.5 font-normal-ui text-[10px] font-semibold uppercase tracking-[0.1em] text-[#57534E]">
                            {isEn ? 'Normal Mode' : 'Mode Normal'}
                        </span>
                    </Link>

                    <div className="hidden md:flex items-center gap-2.5">
                        <div
                            role="group"
                            aria-label={pickText(landingContent.nav.langGroupLabel, mode, lang)}
                            className="inline-flex rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] p-0.5"
                        >
                            {(['id', 'en'] as const).map((code) => (
                                <button
                                    key={code}
                                    type="button"
                                    onClick={() => onChangeLang(code)}
                                    className={`px-2.5 py-1 font-normal-ui text-[10.5px] font-semibold uppercase tracking-[0.06em] rounded-[2px] cursor-pointer transition-colors ${
                                        lang === code
                                            ? 'bg-[#1C1917] text-white'
                                            : 'text-[#57534E] hover:text-[#1C1917]'
                                    }`}
                                >
                                    {code}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={onToggleMode}
                            className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#7A351E] bg-[#FFFFFF] px-3 py-1.5 font-normal-ui text-[11.5px] font-semibold text-[#7A351E] hover:bg-[#7A351E] hover:text-white cursor-pointer transition-colors"
                        >
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>{pickText(landingContent.nav.modeToggle, mode, lang)}</span>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                        className="md:hidden inline-flex items-center justify-center rounded-[2px] border border-[#DED8CC] p-2 text-[#1C1917]"
                    >
                        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                    </button>
                </div>

                {mobileOpen && (
                    <div className="md:hidden border-t border-[#DED8CC] bg-[#FFFFFF] px-4 py-3 space-y-3">
                        <div className="flex flex-wrap gap-2">
                            <Link
                                href="/"
                                className="px-3 py-1.5 font-sans text-xs font-semibold uppercase rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] text-[#1C1917]"
                            >
                                {isEn ? 'Home' : 'Beranda'}
                            </Link>
                            <button
                                type="button"
                                onClick={() => {
                                    onSwitchTab('login');
                                    setMobileOpen(false);
                                }}
                                className={`px-3 py-1.5 font-sans text-xs font-semibold uppercase rounded-[2px] border ${
                                    isLogin
                                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                                        : 'border-[#DED8CC] bg-[#F6F4EF] text-[#1C1917]'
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
                                className={`px-3 py-1.5 font-sans text-xs font-semibold uppercase rounded-[2px] border ${
                                    !isLogin
                                        ? 'border-[#1C1917] bg-[#1C1917] text-white'
                                        : 'border-[#DED8CC] bg-[#F6F4EF] text-[#1C1917]'
                                }`}
                            >
                                {isEn ? 'Register' : 'Daftar'}
                            </button>
                        </div>
                        <div className="pt-2 border-t border-[#EAE5DA] flex flex-wrap items-center gap-2">
                            <div className="inline-flex rounded-[2px] border border-[#DED8CC] bg-[#F6F4EF] p-0.5">
                                {(['id', 'en'] as const).map((code) => (
                                    <button
                                        key={code}
                                        type="button"
                                        onClick={() => onChangeLang(code)}
                                        className={`px-2.5 py-1 font-normal-ui text-[11px] font-semibold uppercase rounded-[2px] ${
                                            lang === code
                                                ? 'bg-[#1C1917] text-white'
                                                : 'text-[#57534E]'
                                        }`}
                                    >
                                        {code}
                                    </button>
                                ))}
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setMobileOpen(false);
                                    onToggleMode();
                                }}
                                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#7A351E] px-3 py-1.5 font-normal-ui text-xs font-semibold text-[#7A351E]"
                            >
                                <Sparkles className="h-3.5 w-3.5" />
                                <span>{pickText(landingContent.nav.modeToggle, mode, lang)}</span>
                            </button>
                        </div>
                    </div>
                )}
            </header>

            {/* Main Auth Area */}
            <main className="flex-1 flex flex-col justify-center mx-auto w-full max-w-5xl px-4 sm:px-8 py-8 sm:py-12">
                <div className="mb-5">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 font-normal-ui text-xs font-semibold uppercase tracking-[0.08em] text-[#57534E] hover:text-[#7A351E] transition-colors"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        <span>{isEn ? 'Back to Home' : 'Kembali ke Beranda'}</span>
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[4px] border border-[#DED8CC] bg-[#FFFFFF] overflow-hidden">
                    {/* Left Info Panel */}
                    <aside className="lg:col-span-5 bg-[#EAE5DA] border-b lg:border-b-0 lg:border-r border-[#DED8CC] p-6 sm:p-10 flex flex-col justify-center gap-6">
                        <div className="space-y-3">
                            <p className="font-normal-ui text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#7A351E]">
                                {isEn ? 'Cyberlabs PKL Portal' : 'Portal PKL Cyberlabs'}
                            </p>
                            <h1 className="font-normal-heading text-2xl sm:text-3xl font-extrabold text-[#1C1917] leading-tight normal-case tracking-normal">
                                {isLogin
                                    ? isEn
                                        ? 'Welcome Back'
                                        : 'Selamat Datang Kembali'
                                    : isEn
                                      ? 'Create Your Account'
                                      : 'Daftar Akun Baru'}
                            </h1>
                            <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                                {isLogin
                                    ? isEn
                                        ? 'Sign in to submit daily reports, track project milestones, and review mentor feedback.'
                                        : 'Masuk untuk mengisi laporan harian, memantau progres milestone, dan melihat evaluasi mentor.'
                                    : isEn
                                      ? 'New internship students can register using the active invite token provided by their school advisor.'
                                      : 'Siswa PKL baru dapat mendaftar menggunakan token undangan aktif dari pembina sekolah.'}
                            </p>
                        </div>

                        <ul className="space-y-2.5 text-xs text-[#3A3430]">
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
                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7A351E] mt-0.5" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </aside>

                    {/* Right Form Panel */}
                    <section className="lg:col-span-7 p-6 sm:p-10">
                        <div
                            role="tablist"
                            className="mb-6 flex items-center gap-6 border-b border-[#DED8CC]"
                        >
                            <button
                                type="button"
                                role="tab"
                                aria-selected={isLogin}
                                onClick={() => onSwitchTab('login')}
                                className={`pb-2.5 font-normal-ui text-xs font-semibold uppercase tracking-[0.1em] border-b-2 -mb-[1px] cursor-pointer transition-colors ${
                                    isLogin
                                        ? 'border-[#7A351E] text-[#7A351E]'
                                        : 'border-transparent text-[#78716C] hover:text-[#1C1917]'
                                }`}
                            >
                                {isEn ? 'Sign In' : 'Masuk'}
                            </button>
                            <button
                                type="button"
                                role="tab"
                                aria-selected={!isLogin}
                                onClick={() => onSwitchTab('register')}
                                className={`pb-2.5 font-normal-ui text-xs font-semibold uppercase tracking-[0.1em] border-b-2 -mb-[1px] cursor-pointer transition-colors ${
                                    !isLogin
                                        ? 'border-[#7A351E] text-[#7A351E]'
                                        : 'border-transparent text-[#78716C] hover:text-[#1C1917]'
                                }`}
                            >
                                {isEn ? 'Register' : 'Daftar'}
                            </button>
                        </div>

                        {isLogin ? (
                            <form onSubmit={onSubmitLogin} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="normal-login-email"
                                        className="block font-normal-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#57534E]"
                                    >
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
                                            loginErrors.email ? 'border-[#A61E1E]' : ''
                                        }`}
                                    />
                                    {loginErrors.email && (
                                        <p className="text-xs font-medium text-[#A61E1E]" role="alert">
                                            {loginErrors.email}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="normal-login-password"
                                        className="block font-normal-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#57534E]"
                                    >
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
                                                loginErrors.password ? 'border-[#A61E1E]' : ''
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
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {loginErrors.password && (
                                        <p className="text-xs font-medium text-[#A61E1E]" role="alert">
                                            {loginErrors.password}
                                        </p>
                                    )}
                                </div>

                                <label className="inline-flex items-center gap-2 text-xs text-[#57534E] cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={loginData.remember}
                                        onChange={(e) =>
                                            onChangeLogin('remember', e.target.checked)
                                        }
                                        className="h-4 w-4 rounded-[2px] border-[#DED8CC] accent-[#7A351E]"
                                    />
                                    <span>{isEn ? 'Remember session' : 'Ingat sesi masuk'}</span>
                                </label>

                                {loginErrors.general && (
                                    <div
                                        role="alert"
                                        className="flex items-start gap-2 rounded-[2px] border border-[#A61E1E]/30 bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]"
                                    >
                                        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                                        <span>{loginErrors.general}</span>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loginProcessing}
                                    className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#7A351E] font-normal-ui text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#5E2715] disabled:opacity-60 cursor-pointer transition-colors"
                                >
                                    {loginProcessing && (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    )}
                                    <span>{isEn ? 'Sign In' : 'Masuk'}</span>
                                </button>

                                <p className="pt-2 text-center text-xs text-[#57534E]">
                                    {isEn ? 'Have an invite token? ' : 'Punya token undangan? '}
                                    <button
                                        type="button"
                                        onClick={() => onSwitchTab('register')}
                                        className="font-normal-ui font-semibold text-[#7A351E] hover:underline cursor-pointer"
                                    >
                                        {isEn ? 'Register here' : 'Daftar di sini'}
                                    </button>
                                </p>
                            </form>
                        ) : (
                            <form onSubmit={onSubmitRegister} className="space-y-4">
                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="normal-reg-token"
                                        className="block font-normal-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#57534E]"
                                    >
                                        {isEn ? 'Invite Token Code' : 'Kode Token Undangan'}
                                    </label>
                                    <div className="flex gap-2">
                                        <div className="relative flex-1">
                                            <KeyRound className="h-4 w-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                                            className="px-4 h-11 shrink-0 inline-flex items-center gap-1.5 rounded-[2px] border border-[#1C1917] bg-[#FFFFFF] font-normal-ui text-xs font-semibold text-[#1C1917] hover:bg-[#1C1917] hover:text-white disabled:opacity-60 cursor-pointer transition-colors"
                                        >
                                            {checkingToken && (
                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            )}
                                            <span>{isEn ? 'Check' : 'Cek'}</span>
                                        </button>
                                    </div>
                                    {registerErrors.invite_code && (
                                        <p className="text-xs font-medium text-[#A61E1E]" role="alert">
                                            {registerErrors.invite_code}
                                        </p>
                                    )}
                                    {tokenCheckError && (
                                        <p className="text-xs font-medium text-[#A61E1E]" role="alert">
                                            {tokenCheckError}
                                        </p>
                                    )}
                                    {tokenPreview && (
                                        <div className="rounded-[2px] border border-[#2F6F4E]/30 bg-[#ECFDF5] px-3 py-2 text-xs text-[#166534] space-y-0.5">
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
                                        <label
                                            htmlFor="normal-reg-name"
                                            className="block font-normal-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#57534E]"
                                        >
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
                                            <p className="text-xs font-medium text-[#A61E1E]" role="alert">
                                                {registerErrors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="normal-reg-email"
                                            className="block font-normal-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#57534E]"
                                        >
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
                                            <p className="text-xs font-medium text-[#A61E1E]" role="alert">
                                                {registerErrors.email}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="normal-reg-password"
                                            className="block font-normal-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#57534E]"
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
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                                            >
                                                {showPassword ? (
                                                    <EyeOff className="h-4 w-4" />
                                                ) : (
                                                    <Eye className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>
                                        {registerErrors.password && (
                                            <p className="text-xs font-medium text-[#A61E1E]" role="alert">
                                                {registerErrors.password}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label
                                            htmlFor="normal-reg-password-confirm"
                                            className="block font-normal-ui text-[11px] font-semibold uppercase tracking-[0.08em] text-[#57534E]"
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
                                    className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-[2px] bg-[#7A351E] font-normal-ui text-xs font-semibold uppercase tracking-[0.1em] text-white hover:bg-[#5E2715] disabled:opacity-60 cursor-pointer transition-colors"
                                >
                                    {registerProcessing && (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    )}
                                    <span>{isEn ? 'Create Account' : 'Daftar Akun'}</span>
                                </button>

                                <p className="pt-2 text-center text-xs text-[#57534E]">
                                    {isEn ? 'Already have an account? ' : 'Sudah punya akun? '}
                                    <button
                                        type="button"
                                        onClick={() => onSwitchTab('login')}
                                        className="font-normal-ui font-semibold text-[#7A351E] hover:underline cursor-pointer"
                                    >
                                        {isEn ? 'Sign in here' : 'Masuk di sini'}
                                    </button>
                                </p>
                            </form>
                        )}
                    </section>
                </div>
            </main>

            <footer className="border-t border-[#DED8CC] bg-[#FFFFFF] px-4 sm:px-8 py-4">
                <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#57534E]">
                    <span>© 2026 Cyberlabs</span>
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
