import type React from 'react';
import { flushSync } from 'react-dom';
import { Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    Moon,
    ShieldAlert,
    Sun,
    Swords,
} from 'lucide-react';
import { BrandLogo } from '@/Components/Shared/BrandLogo';
import { runInkViewTransition } from '@/lib/inkTransition';
import { useIndonesiaNormalDark } from '@/lib/timeOfDay';
import { landingContent, pickText, type LandingLang } from '@/Pages/Landing/landingContent';
import './NormalAuthView.css';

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

const STAR_D = 'M 0 -24 Q 2.4 -2.4 24 0 Q 2.4 2.4 0 24 Q -2.4 2.4 -24 0 Q -2.4 -2.4 0 -24 Z';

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
    const [dark, toggleDark] = useIndonesiaNormalDark();
    const isEn = lang === 'en';
    const isLogin = activeTab === 'login';
    const mode = 'normal' as const;

    const handleToggleDark = (event: React.MouseEvent<HTMLButtonElement>) => {
        const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        void runInkViewTransition(
            event,
            () => {
                flushSync(() => toggleDark());
            },
            850,
            'circle',
            reducedMotion,
        );
    };

    return (
        <div className="nav-auth-root" data-theme={dark ? 'dark' : 'light'}>
            {/* Background editorial dashed curves & ambient CyberLabs accents */}
            <svg
                className="nav-auth-bg-svg"
                viewBox="0 0 1440 900"
                preserveAspectRatio="none"
                aria-hidden="true"
            >
                <path
                    d="M -20 176 Q 350 96, 720 176 T 1460 132"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeDasharray="4 9"
                />
                <circle cx="350" cy="136" r="3" fill="currentColor" />
                <circle cx="1110" cy="154" r="3" fill="currentColor" />
                <path
                    d="M -20 778 Q 410 842, 830 758 T 1460 804"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeDasharray="4 9"
                    opacity="0.72"
                />
            </svg>

            <div className="nav-auth-ambient" aria-hidden="true">
                <span className="nav-auth-reticle" />
                <span className="nav-auth-dots nav-auth-dots--tl" />
                <span className="nav-auth-dots nav-auth-dots--br" />
                <div className="nav-auth-ruler">
                    <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
                </div>
            </div>

            {/* Top Navbar matching Normal Mode Landing & /enter */}
            <header className="nav-auth-header">
                <button
                    type="button"
                    className="nav-auth-brand"
                    onClick={() => router.visit('/')}
                    aria-label={isEn ? 'Back to Home' : 'Kembali ke Beranda'}
                    title={isEn ? 'Back to Home' : 'Kembali ke Beranda'}
                >
                    <BrandLogo
                        variant="normal"
                        theme={dark ? 'dark' : 'light'}
                        className="h-9 w-auto"
                    />
                </button>

                <div className="nav-auth-actions">
                    <div
                        role="group"
                        aria-label={pickText(landingContent.nav.langGroupLabel, mode, lang)}
                        className="nav-auth-lang"
                    >
                        {(['id', 'en'] as const).map((code) => (
                            <button
                                key={code}
                                type="button"
                                aria-pressed={lang === code}
                                onClick={() => onChangeLang(code)}
                            >
                                {code.toUpperCase()}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        className="nav-auth-icon-btn"
                        onClick={handleToggleDark}
                        aria-label={
                            dark
                                ? isEn
                                    ? 'Light mode'
                                    : 'Mode terang'
                                : isEn
                                  ? 'Dark mode'
                                  : 'Mode gelap'
                        }
                        title={
                            dark
                                ? isEn
                                    ? 'Light mode'
                                    : 'Mode terang'
                                : isEn
                                  ? 'Dark mode'
                                  : 'Mode gelap'
                        }
                    >
                        {dark ? <Sun size={18} /> : <Moon size={18} />}
                    </button>

                    <button
                        type="button"
                        className="nav-auth-icon-btn"
                        onClick={onToggleMode}
                        title={pickText(landingContent.nav.modeToggle, mode, lang)}
                        aria-label={pickText(landingContent.nav.modeToggle, mode, lang)}
                    >
                        <Swords size={18} />
                    </button>
                </div>
            </header>

            {/* Main Split Auth Card */}
            <main className="nav-auth-main">
                <div className="nav-auth-wrap">
                    <div className="nav-auth-crumbs">
                        <Link href="/enter" className="nav-auth-back">
                            <ArrowLeft size={14} />
                            <span>{isEn ? 'Division Lobby' : 'Lobi Divisi'}</span>
                        </Link>
                    </div>

                    <div className="nav-auth-card">
                        {/* Left Visual Showcase Panel */}
                        <aside className="nav-auth-visual">
                            <div className="nav-auth-visual-grid" aria-hidden="true" />
                            <div className="nav-auth-visual-holo" aria-hidden="true" />

                            <div className="nav-auth-visual-top">
                                <span className="nav-auth-kicker">
                                    {isEn ? 'CYBERTAVERN PKL PORTAL' : 'PORTAL PKL CYBERTAVERN'}
                                </span>

                                {/* Luminous CyberLabs orbital emblem */}
                                <div className="nav-auth-emblem" aria-hidden="true">
                                    <svg viewBox="0 0 180 180" fill="none" className="nav-auth-emblem-svg">
                                        <circle
                                            cx="90"
                                            cy="90"
                                            r="72"
                                            stroke="currentColor"
                                            strokeOpacity="0.28"
                                            strokeWidth="1.1"
                                        />
                                        <g className="nav-auth-emblem-orbit">
                                            <circle
                                                cx="90"
                                                cy="90"
                                                r="56"
                                                stroke="currentColor"
                                                strokeOpacity="0.58"
                                                strokeWidth="1.2"
                                                strokeDasharray="3 6"
                                            />
                                            <ellipse
                                                cx="90"
                                                cy="90"
                                                rx="78"
                                                ry="28"
                                                stroke="currentColor"
                                                strokeOpacity="0.56"
                                                strokeWidth="1.1"
                                                transform={
                                                    isLogin
                                                        ? 'rotate(-26 90 90)'
                                                        : 'rotate(24 90 90)'
                                                }
                                            />
                                        </g>
                                        <g className="nav-auth-emblem-star" transform="translate(90, 90)">
                                            <path d={STAR_D} fill="currentColor" />
                                        </g>
                                    </svg>
                                </div>

                                <h1>
                                    {isLogin
                                        ? isEn
                                            ? 'Welcome Back'
                                            : 'Selamat Datang Kembali'
                                        : isEn
                                          ? 'Create Your Account'
                                          : 'Daftar Akun Baru'}
                                </h1>
                                <p className="nav-auth-lead">
                                    {isLogin
                                        ? isEn
                                            ? 'Sign in to submit daily reports, track project milestones, and review mentor feedback.'
                                            : 'Masuk untuk mengisi laporan harian, memantau progres milestone, dan melihat evaluasi mentor.'
                                        : isEn
                                          ? 'New internship students can register using the active invite token provided by their school advisor.'
                                          : 'Siswa PKL baru dapat mendaftar menggunakan token undangan aktif dari pembina sekolah.'}
                                </p>
                            </div>

                            <ul className="nav-auth-points">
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
                                    <li key={item}>
                                        <CheckCircle2 size={15} className="nav-auth-point-icon" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </aside>

                        {/* Right Interactive Form Panel */}
                        <section className="nav-auth-form-pane">
                            <div
                                role="tablist"
                                className="nav-auth-tabs"
                                aria-label={isEn ? 'Authentication mode' : 'Mode autentikasi'}
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={isLogin}
                                    onClick={() => onSwitchTab('login')}
                                    className={`nav-auth-tab ${isLogin ? 'is-active' : ''}`}
                                >
                                    {isEn ? 'Sign In' : 'Masuk'}
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={!isLogin}
                                    onClick={() => onSwitchTab('register')}
                                    className={`nav-auth-tab ${!isLogin ? 'is-active' : ''}`}
                                >
                                    {isEn ? 'Register' : 'Daftar'}
                                </button>
                            </div>

                            {isLogin ? (
                                <form onSubmit={onSubmitLogin} className="nav-auth-form">
                                    <div className="nav-auth-field">
                                        <label htmlFor="normal-login-email" className="nav-auth-label">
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
                                            className={`nav-auth-input ${
                                                loginErrors.email ? 'is-error' : ''
                                            }`}
                                        />
                                        {loginErrors.email && (
                                            <p className="nav-auth-error" role="alert">
                                                {loginErrors.email}
                                            </p>
                                        )}
                                    </div>

                                    <div className="nav-auth-field">
                                        <label htmlFor="normal-login-password" className="nav-auth-label">
                                            {pickText(landingContent.login.passwordLabel, mode, lang)}
                                        </label>
                                        <div className="nav-auth-input-wrap">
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
                                                className={`nav-auth-input nav-auth-input--pr ${
                                                    loginErrors.password ? 'is-error' : ''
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
                                                className="nav-auth-eye"
                                            >
                                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                        {loginErrors.password && (
                                            <p className="nav-auth-error" role="alert">
                                                {loginErrors.password}
                                            </p>
                                        )}
                                    </div>

                                    <label className="nav-auth-remember">
                                        <input
                                            type="checkbox"
                                            checked={loginData.remember}
                                            onChange={(e) =>
                                                onChangeLogin('remember', e.target.checked)
                                            }
                                        />
                                        <span>{isEn ? 'Remember session' : 'Ingat sesi masuk'}</span>
                                    </label>

                                    {loginErrors.general && (
                                        <div role="alert" className="nav-auth-alert">
                                            <ShieldAlert size={16} className="shrink-0 mt-0.5" />
                                            <span>{loginErrors.general}</span>
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loginProcessing}
                                        className="nav-auth-submit"
                                    >
                                        {loginProcessing ? (
                                            <Loader2 size={16} className="animate-spin" />
                                        ) : null}
                                        <span>{isEn ? 'Sign In' : 'Masuk'}</span>
                                        {!loginProcessing && <ArrowRight size={16} />}
                                    </button>

                                    <p className="nav-auth-switch-hint">
                                        {isEn ? 'Have an invite token? ' : 'Punya token undangan? '}
                                        <button
                                            type="button"
                                            onClick={() => onSwitchTab('register')}
                                        >
                                            {isEn ? 'Register here' : 'Daftar di sini'}
                                        </button>
                                    </p>
                                </form>
                            ) : (
                                <form onSubmit={onSubmitRegister} className="nav-auth-form">
                                    <div className="nav-auth-field">
                                        <label htmlFor="normal-reg-token" className="nav-auth-label">
                                            {isEn ? 'Invite Token Code' : 'Kode Token Undangan'}
                                        </label>
                                        <div className="nav-auth-token-row">
                                            <div className="nav-auth-input-wrap flex-1">
                                                <KeyRound size={15} className="nav-auth-input-icon" />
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
                                                    className={`nav-auth-input nav-auth-input--pl uppercase tracking-[0.06em] ${
                                                        registerErrors.invite_code || tokenCheckError
                                                            ? 'is-error'
                                                            : ''
                                                    }`}
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                disabled={checkingToken}
                                                onClick={() => onVerifyToken(registerData.invite_code)}
                                                className="nav-auth-check-btn"
                                            >
                                                {checkingToken && (
                                                    <Loader2 size={14} className="animate-spin" />
                                                )}
                                                <span>{isEn ? 'Check' : 'Cek'}</span>
                                            </button>
                                        </div>
                                        {registerErrors.invite_code && (
                                            <p className="nav-auth-error" role="alert">
                                                {registerErrors.invite_code}
                                            </p>
                                        )}
                                        {tokenCheckError && (
                                            <p className="nav-auth-error" role="alert">
                                                {tokenCheckError}
                                            </p>
                                        )}
                                        {tokenPreview && (
                                            <div className="nav-auth-token-ok">
                                                <p className="nav-auth-token-ok-title">
                                                    {tokenPreview.roleNormal}
                                                    {tokenPreview.guildName
                                                        ? ` · ${tokenPreview.guildName}`
                                                        : ''}
                                                </p>
                                                <p className="nav-auth-token-ok-meta">
                                                    {tokenPreview.periodName ?? tokenPreview.label} ·{' '}
                                                    {isEn ? 'Remaining uses:' : 'Sisa kuota:'}{' '}
                                                    {tokenPreview.remainingUses}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="nav-auth-grid-2">
                                        <div className="nav-auth-field">
                                            <label htmlFor="normal-reg-name" className="nav-auth-label">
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
                                                placeholder={
                                                    isEn ? 'Your full name' : 'Nama lengkap Anda'
                                                }
                                                className={`nav-auth-input ${
                                                    registerErrors.name ? 'is-error' : ''
                                                }`}
                                            />
                                            {registerErrors.name && (
                                                <p className="nav-auth-error" role="alert">
                                                    {registerErrors.name}
                                                </p>
                                            )}
                                        </div>

                                        <div className="nav-auth-field">
                                            <label htmlFor="normal-reg-email" className="nav-auth-label">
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
                                                className={`nav-auth-input ${
                                                    registerErrors.email ? 'is-error' : ''
                                                }`}
                                            />
                                            {registerErrors.email && (
                                                <p className="nav-auth-error" role="alert">
                                                    {registerErrors.email}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="nav-auth-grid-2">
                                        <div className="nav-auth-field">
                                            <label
                                                htmlFor="normal-reg-password"
                                                className="nav-auth-label"
                                            >
                                                {isEn ? 'Password' : 'Kata Sandi'}
                                            </label>
                                            <div className="nav-auth-input-wrap">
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
                                                    className={`nav-auth-input nav-auth-input--pr ${
                                                        registerErrors.password ? 'is-error' : ''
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
                                                    className="nav-auth-eye"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff size={16} />
                                                    ) : (
                                                        <Eye size={16} />
                                                    )}
                                                </button>
                                            </div>
                                            {registerErrors.password && (
                                                <p className="nav-auth-error" role="alert">
                                                    {registerErrors.password}
                                                </p>
                                            )}
                                        </div>

                                        <div className="nav-auth-field">
                                            <label
                                                htmlFor="normal-reg-password-confirm"
                                                className="nav-auth-label"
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
                                                className="nav-auth-input"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={registerProcessing}
                                        className="nav-auth-submit"
                                    >
                                        {registerProcessing && (
                                            <Loader2 size={16} className="animate-spin" />
                                        )}
                                        <span>{isEn ? 'Create Account' : 'Daftar Akun'}</span>
                                        {!registerProcessing && <ArrowRight size={16} />}
                                    </button>

                                    <p className="nav-auth-switch-hint">
                                        {isEn
                                            ? 'Already have an account? '
                                            : 'Sudah punya akun? '}
                                        <button
                                            type="button"
                                            onClick={() => onSwitchTab('login')}
                                        >
                                            {isEn ? 'Sign in here' : 'Masuk di sini'}
                                        </button>
                                    </p>
                                </form>
                            )}
                        </section>
                    </div>
                </div>
            </main>

            <footer className="nav-auth-footer">
                <strong>CyberTavern</strong>
                <span>
                    {isEn
                        ? 'Integrated Internship Management System'
                        : 'Sistem Manajemen PKL Terpadu'}
                </span>
            </footer>
        </div>
    );
}
