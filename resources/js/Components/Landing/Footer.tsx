import { Link } from '@inertiajs/react';
import { LandingLang, LandingMode, landingContent, pickText } from '@/Pages/Landing/landingContent';

export interface FooterProps {
    mode: LandingMode;
    lang?: LandingLang;
    onNavigate: (sectionId: string) => void;
}

export function Footer({ mode, lang = 'id', onNavigate }: FooterProps) {
    return (
        <footer
            className="footer-wood relative w-full overflow-hidden py-5 px-6 md:px-12 border-t border-[#4A2D18]/80 shadow-[inset_0_8px_18px_rgba(10,5,3,0.65)]"
            style={{
                backgroundColor: 'var(--l-seam-table-door)',
                backgroundImage: "url('/landing/door/footer-plank.webp')",
                backgroundSize: 'cover',
                backgroundPosition: 'center',
            }}
        >
            {/* Subtle dark wood vignette for crisp text contrast */}
            <div
                aria-hidden="true"
                className="footer-wood-vignette pointer-events-none absolute inset-0"
                style={{
                    background:
                        'linear-gradient(180deg, rgba(16, 9, 6, 0.56) 0%, rgba(16, 9, 6, 0.36) 50%, rgba(12, 6, 4, 0.62) 100%)',
                }}
            />

            <div className="relative z-10 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#F3E3C3]/80">
                <p className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                    {landingContent.footer.copyright}
                </p>

                <nav className="flex items-center gap-6" aria-label={pickText(landingContent.footer.navLabel, mode, lang)}>
                    {landingContent.nav.links.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onNavigate(item.id)}
                            className="hover:text-[var(--l-gold)] transition-colors uppercase tracking-[0.12em] cursor-pointer drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
                        >
                            {pickText(item.label, mode, lang)}
                        </button>
                    ))}
                    <Link
                        href="/login"
                        className="hover:text-[var(--l-gold)] transition-colors uppercase tracking-[0.12em] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
                    >
                        {pickText(landingContent.nav.login, mode, lang)}
                    </Link>
                </nav>
            </div>
        </footer>
    );
}
