import type React from 'react';
import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Eye,
    EyeOff,
    Loader2,
    Moon,
    ShieldAlert,
    Sun,
    Swords,
} from 'lucide-react';
import { PanelVisual } from '@/Components/Auth/PanelVisual';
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

function inviteErrorText(message: string | null | undefined, lang: LandingLang) {
    const isEn = lang === 'en';
    switch (message) {
        case 'Masukkan kode segel undangan terlebih dahulu.':
            return isEn ? 'Enter your invitation code.' : 'Masukkan kode undangan.';
        case 'Kode segel tidak ditemukan di kitab Tavern.':
        case 'Kode segel undangan tidak ditemukan.':
            return isEn ? 'Invitation code not found.' : 'Kode undangan tidak ditemukan.';
        case 'Segel undangan ini telah dicabut oleh Game Master.':
        case 'Segel undangan ini telah dicabut.':
            return isEn ? 'This invitation was revoked.' : 'Undangan ini sudah dicabut.';
        case 'Masa berlaku segel undangan ini telah habis.':
        case 'Masa berlaku segel undangan ini telah berakhir.':
            return isEn ? 'This invitation has expired.' : 'Undangan ini sudah kedaluwarsa.';
        case 'Kuota pemakaian segel undangan ini sudah penuh.':
            return isEn ? 'This invitation has reached its limit.' : 'Kuota undangan sudah habis.';
        case 'Kode segel tidak valid.':
        case 'Invalid invite seal code.':
            return isEn ? 'Invalid invitation code.' : 'Kode undangan tidak valid.';
        case 'Gagal memeriksa kode segel. Coba lagi.':
        case 'Failed to verify invite code. Please try again.':
            return isEn ? 'Could not verify the code. Try again.' : 'Kode belum bisa diperiksa. Coba lagi.';
        default:
            return message ?? undefined;
    }
}

type AuthFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
    id: string;
    label: string;
    error?: string;
};

function AuthField({ id, label, error, children, ...input }: AuthFieldProps) {
    return (
        <div className="nav-auth-field">
            <div className="nav-auth-control">
                <input
                    placeholder=" "
                    {...input}
                    id={id}
                    required
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-error` : undefined}
                />
                <label htmlFor={id}>{label}</label>
                {children}
            </div>
            {error && <p id={`${id}-error`} className="nav-auth-error" role="alert">{error}</p>}
        </div>
    );
}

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
    const visualRef = useRef<HTMLElement>(null);
    const finePointerRef = useRef(false);
    const reducedMotionRef = useRef(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const pMq = window.matchMedia('(hover: hover) and (pointer: fine)');
        const mMq = window.matchMedia('(prefers-reduced-motion: reduce)');
        const sync = () => {
            finePointerRef.current = pMq.matches;
            reducedMotionRef.current = mMq.matches;
        };
        sync();
        pMq.addEventListener('change', sync);
        mMq.addEventListener('change', sync);
        return () => {
            pMq.removeEventListener('change', sync);
            mMq.removeEventListener('change', sync);
        };
    }, []);

    const handleVisualMove = (event: React.MouseEvent<HTMLElement>) => {
        if (!finePointerRef.current || reducedMotionRef.current) return;
        const el = visualRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
        el.style.setProperty('--na-px', `${((px - 0.5) * 18).toFixed(1)}px`);
        el.style.setProperty('--na-py', `${((py - 0.5) * 14).toFixed(1)}px`);
        el.style.setProperty('--na-gx', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--na-gy', `${(py * 100).toFixed(1)}%`);
    };

    const handleVisualLeave = () => {
        const el = visualRef.current;
        if (!el) return;
        el.style.setProperty('--na-px', '0px');
        el.style.setProperty('--na-py', '0px');
        el.style.setProperty('--na-gx', '50%');
        el.style.setProperty('--na-gy', '36%');
    };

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

    const signIn = isEn ? 'Sign in' : 'Masuk';
    const signUp = isEn ? 'Sign up' : 'Daftar';
    const passwordLabel = pickText(landingContent.login.passwordLabel, mode, lang);
    const passwordToggle = (
        <button
            type="button"
            onClick={onToggleShowPassword}
            aria-label={showPassword
                ? (isEn ? 'Hide password' : 'Sembunyikan kata sandi')
                : (isEn ? 'Show password' : 'Lihat kata sandi')}
            className="nav-auth-eye"
        >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
    );
    const processing = isLogin ? loginProcessing : registerProcessing;
    const generalError = isLogin ? loginErrors.general : registerErrors.general;

    return (
        <div className="nav-auth-root" data-theme={dark ? 'dark' : 'light'} data-tab={activeTab}>
            <header className="nav-auth-header">
                <div className="nav-auth-home">
                    <button
                        type="button"
                        className="nav-auth-brand"
                        onClick={() => router.visit('/')}
                        aria-label={isEn ? 'Back to Home' : 'Kembali ke Beranda'}
                    >
                        <BrandLogo variant="normal" theme={dark ? 'dark' : 'light'} />
                    </button>
                </div>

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

            <main className="nav-auth-main">
                <section className="nav-auth-form-pane">
                    <div className="nav-auth-pane-decor" aria-hidden="true">
                        <span className="nav-auth-reticle" />
                        <div className="nav-auth-ruler">
                            <i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i />
                        </div>
                    </div>

                    <form
                        key={activeTab}
                        className="nav-auth-form"
                        onSubmit={isLogin ? onSubmitLogin : onSubmitRegister}
                        aria-labelledby="nav-auth-title"
                    >
                        <div className="nav-auth-head">
                            <span className="nav-auth-kicker">
                                {isEn ? 'CYBERTAVERN PKL PORTAL' : 'PORTAL PKL CYBERTAVERN'}
                            </span>
                            <h1 id="nav-auth-title">{isLogin ? signIn : (isEn ? 'Create account' : 'Buat akun')}</h1>
                            <p className="nav-auth-sub">
                                {isLogin
                                    ? (isEn
                                        ? 'Sign in to log daily progress and track mentor reviews.'
                                        : 'Masuk untuk mengisi laporan harian dan pantau ulasan mentor.')
                                    : (isEn
                                        ? 'Activate your internship account with your advisor invite code.'
                                        : 'Aktifkan akun PKL menggunakan kode undangan dari pembina.')}
                            </p>
                        </div>
                        {isLogin ? (
                            <>
                                <AuthField
                                    id="normal-login-email"
                                    type="email"
                                    name="email"
                                    autoComplete="email"
                                    autoFocus
                                    label={pickText(landingContent.login.emailLabel, mode, lang)}
                                    value={loginData.email}
                                    error={loginErrors.email}
                                    onChange={(e) => onChangeLogin('email', e.target.value)}
                                />
                                <AuthField
                                    id="normal-login-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    label={passwordLabel}
                                    value={loginData.password}
                                    error={loginErrors.password}
                                    onChange={(e) => onChangeLogin('password', e.target.value)}
                                >
                                    {passwordToggle}
                                </AuthField>
                                <label className="nav-auth-remember">
                                    <input
                                        type="checkbox"
                                        checked={loginData.remember}
                                        onChange={(e) => onChangeLogin('remember', e.target.checked)}
                                    />
                                    {isEn ? 'Remember me' : 'Ingat saya'}
                                </label>
                            </>
                        ) : (
                            <>
                                <div className="nav-auth-token-row">
                                    <AuthField
                                        id="normal-reg-token"
                                        name="invite_code"
                                        type="text"
                                        label={isEn ? 'Invitation code' : 'Kode undangan'}
                                        placeholder="CTV-XXXX-XXXX"
                                        autoCapitalize="characters"
                                        value={registerData.invite_code}
                                        error={inviteErrorText(registerErrors.invite_code || tokenCheckError, lang)}
                                        onChange={(e) => onChangeRegister('invite_code', e.target.value.toUpperCase())}
                                    />
                                    <button
                                        type="button"
                                        disabled={checkingToken}
                                        onClick={() => onVerifyToken(registerData.invite_code)}
                                        className="nav-auth-check-btn"
                                    >
                                        {checkingToken && <Loader2 size={14} className="animate-spin" />}
                                        {isEn ? 'Check' : 'Cek'}
                                    </button>
                                </div>
                                {tokenPreview && (
                                    <div className="nav-auth-token-ok" role="status">
                                        <p className="nav-auth-token-ok-title">
                                            {tokenPreview.roleNormal}
                                            {tokenPreview.guildName ? ` · ${tokenPreview.guildName}` : ''}
                                        </p>
                                        <p className="nav-auth-token-ok-meta">
                                            {tokenPreview.periodName ?? tokenPreview.label} ·{' '}
                                            {isEn ? 'Remaining uses:' : 'Sisa kuota:'} {tokenPreview.remainingUses}
                                        </p>
                                    </div>
                                )}
                                <AuthField
                                    id="normal-reg-name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    label={isEn ? 'Full name' : 'Nama lengkap'}
                                    value={registerData.name}
                                    error={registerErrors.name}
                                    onChange={(e) => onChangeRegister('name', e.target.value)}
                                />
                                <AuthField
                                    id="normal-reg-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    label="Email"
                                    value={registerData.email}
                                    error={registerErrors.email}
                                    onChange={(e) => onChangeRegister('email', e.target.value)}
                                />
                                <div className="nav-auth-passwords">
                                    <AuthField
                                        id="normal-reg-password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        label={passwordLabel}
                                        value={registerData.password}
                                        error={registerErrors.password}
                                        onChange={(e) => onChangeRegister('password', e.target.value)}
                                    >
                                        {passwordToggle}
                                    </AuthField>
                                    <AuthField
                                        id="normal-reg-password-confirm"
                                        name="password_confirmation"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        label={isEn ? 'Confirm password' : 'Konfirmasi sandi'}
                                        value={registerData.password_confirmation}
                                        error={registerErrors.password_confirmation}
                                        onChange={(e) => onChangeRegister('password_confirmation', e.target.value)}
                                    />
                                </div>
                            </>
                        )}
                        {generalError && (
                            <div role="alert" className="nav-auth-alert">
                                <ShieldAlert size={16} className="shrink-0" />
                                <span>{generalError}</span>
                            </div>
                        )}
                        <button type="submit" disabled={processing} className="nav-auth-submit">
                            {isLogin ? signIn : signUp}
                            {processing ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} />}
                        </button>
                        <Link href="/enter" className="nav-auth-back">
                            <ArrowLeft size={14} />
                            {isEn ? 'Back to Division Lobby' : 'Kembali ke Lobi Divisi'}
                        </Link>
                    </form>
                </section>

                <aside
                    ref={visualRef}
                    className="nav-auth-visual"
                    onMouseMove={handleVisualMove}
                    onMouseLeave={handleVisualLeave}
                >
                    <div className="nav-auth-visual-glow" aria-hidden="true" />
                    <div className="nav-auth-portal" aria-hidden="true">
                        <PanelVisual id="account" />
                    </div>
                    <div className="nav-auth-prompt">
                        <h2 key={activeTab}>
                            {isLogin
                                ? (isEn ? 'Have an invite?' : 'Punya undangan?')
                                : (isEn ? 'Already registered?' : 'Sudah punya akun?')}
                        </h2>
                        <p className="nav-auth-prompt-sub">
                            {isLogin
                                ? (isEn
                                    ? 'Register with your school advisor token to join your track.'
                                    : 'Daftar pakai token pembina sekolah untuk mulai jalur PKL-mu.')
                                : (isEn
                                    ? 'Sign back in to continue your project milestones.'
                                    : 'Masuk kembali untuk melanjutkan progres proyek harianmu.')}
                        </p>
                        <button
                            type="button"
                            className="nav-auth-switch"
                            onClick={() => onSwitchTab(isLogin ? 'register' : 'login')}
                        >
                            {isLogin ? signUp : signIn}
                        </button>
                    </div>
                </aside>
            </main>
        </div>
    );
}
