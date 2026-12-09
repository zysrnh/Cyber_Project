import { Link } from '@inertiajs/react';
import { LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface FooterProps {
    mode: LandingMode;
    onNavigate: (sectionId: string) => void;
}

export function Footer({ mode, onNavigate }: FooterProps) {
    return (
        <footer
            className="w-full py-6 px-6 md:px-12 border-t border-white/10"
            style={{ backgroundColor: 'var(--l-night)' }}
        >
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/60">
                <p>{landingContent.footer.copyright}</p>

                <nav className="flex items-center gap-6" aria-label="Tautan bawah">
                    {landingContent.nav.links.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onNavigate(item.id)}
                            className="hover:text-white transition-colors uppercase tracking-[0.12em] cursor-pointer"
                        >
                            {pickText(item.label, mode)}
                        </button>
                    ))}
                    <Link
                        href="/login"
                        className="hover:text-white transition-colors uppercase tracking-[0.12em]"
                    >
                        {pickText(landingContent.nav.login, mode)}
                    </Link>
                </nav>
            </div>
        </footer>
    );
}
