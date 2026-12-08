import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { LogIn } from 'lucide-react';
import { Button, Card, Divider, Input } from '@/Components/ui';

interface LoginFormData {
    email: string;
    password: string;
    remember: boolean;
}

export default function Login() {
    const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

    const { data, setData, post, processing, errors } = useForm<LoginFormData>({
        email: '',
        password: '',
        remember: false,
    });

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        const { innerWidth, innerHeight } = window;
        const normX = event.clientX / innerWidth - 0.5;
        const normY = event.clientY / innerHeight - 0.5;
        setOffset({ x: normX, y: normY });
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        post('/login');
    };

    return (
        <>
            <Head title="Masuk" />

            <div
                onMouseMove={handleMouseMove}
                className="relative min-h-screen w-full overflow-hidden bg-mist-bg flex items-center justify-center px-4 py-12"
            >
                {/* Parallax Mist Layer 1 (Distant Horizon) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-12 transition-transform duration-500 ease-out"
                    style={{
                        transform: `translate3d(${offset.x * -14}px, ${offset.y * -10}px, 0)`,
                        background:
                            'radial-gradient(ellipse 80% 55% at 25% 20%, rgba(146, 171, 177, 0.36), transparent 70%), radial-gradient(ellipse 70% 50% at 80% 75%, rgba(99, 163, 180, 0.22), transparent 72%)',
                    }}
                />

                {/* Parallax Mist Layer 2 (Mid Mist Veil) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-12 mist-layer-slow transition-transform duration-300 ease-out"
                    style={{
                        transform: `translate3d(${offset.x * 22}px, ${offset.y * 16}px, 0)`,
                        background:
                            'linear-gradient(160deg, rgba(242, 246, 248, 0.75) 0%, rgba(146, 171, 177, 0.24) 50%, rgba(71, 116, 149, 0.14) 100%)',
                    }}
                />

                {/* Parallax Mist Layer 3 (Foreground Subtle Horizon Line) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-48 transition-transform duration-300 ease-out"
                    style={{
                        transform: `translate3d(${offset.x * 30}px, ${offset.y * 12}px, 0)`,
                        background:
                            'linear-gradient(to top, rgba(81, 57, 91, 0.08), transparent)',
                    }}
                />

                {/* Centered Login Container */}
                <main className="relative z-10 w-full max-w-md space-y-6">
                    <header className="text-center space-y-3">
                        <h1 className="font-cinzel text-2xl sm:text-3xl font-bold uppercase tracking-[0.14em] text-ink-strong">
                            Cyber_Project
                        </h1>
                        <Divider className="max-w-xs mx-auto" />
                    </header>

                    <Card className="bg-mist-surface/95">
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <Input
                                label="Email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                error={errors.email}
                                placeholder="nama@email.com"
                            />

                            <Input
                                label="Kata Sandi"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                error={errors.password}
                                placeholder="••••••••"
                            />

                            <label className="flex items-center gap-2 text-xs text-text-muted select-none cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) => setData('remember', e.target.checked)}
                                    className="h-3.5 w-3.5 rounded-sm border-muted text-primary focus:ring-primary/30"
                                />
                                <span>Ingat sesi masuk</span>
                            </label>

                            <Button
                                type="submit"
                                variant="primary"
                                size="lg"
                                loading={processing}
                                className="w-full"
                            >
                                <LogIn className="h-4 w-4" aria-hidden="true" />
                                <span>Masuk</span>
                            </Button>
                        </form>
                    </Card>
                </main>
            </div>
        </>
    );
}
