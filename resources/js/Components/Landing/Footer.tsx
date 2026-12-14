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
            className="footer-wood relative w-full overflow-hidden py-5 sm:py-4 px-4 sm:px-6 md:px-12 border-t border-[#D9A85A]/30 shadow-[inset_0_8px_18px_rgba(10,5,3,0.65)]"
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

            <div className="relative z-10 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
                <p className="inline-flex items-center gap-2 font-cinzel text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F3E3C3]/85 drop-shadow-[0_1px_4px_rgba(12,6,4,0.85)]">
                    <img
                        src="/landing/ui/nav-active-star.webp"
                        alt=""
                        aria-hidden="true"
                        draggable={false}
                        className="h-3.5 w-3.5 object-contain pointer-events-none select-none opacity-90 drop-shadow-[0_0_6px_rgba(246,227,176,0.4)]"
                    />
                    <span>{landingContent.footer.copyright}</span>
                </p>

                <nav
                    className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2.5 sm:gap-x-5"
                    aria-label={pickText(landingContent.footer.navLabel, mode, lang)}
                >
                    {landingContent.nav.links.map((item) => (
                        <span key={item.id} className="inline-flex items-center gap-3 sm:gap-5">
                            <button
                                type="button"
                                onClick={() => onNavigate(item.id)}
                                className="font-cinzel text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#F3E3C3]/80 hover:text-[#F6E3B0] transition-colors cursor-pointer whitespace-nowrap drop-shadow-[0_1px_4px_rgba(12,6,4,0.85)]"
                            >
                                {pickText(item.label, mode, lang)}
                            </button>
                            <span
                                aria-hidden="true"
                                className="h-1 w-1 rotate-45 bg-[#D9A85A]/55 shrink-0"
                            />
                        </span>
                    ))}
                    <Link
                        href="/login"
                        className="group inline-flex items-center gap-2 font-cinzel text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#F6E3B0]/95 hover:text-[#FFF8F1] transition-colors whitespace-nowrap drop-shadow-[0_1px_4px_rgba(12,6,4,0.85)]"
                    >
                        <img
                            src="/landing/ui/nav-login.webp"
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className="h-7 w-7 object-contain pointer-events-none select-none transition-transform duration-200 group-hover:scale-105 drop-shadow-[0_2px_4px_rgba(10,5,3,0.65)]"
                        />
                        <span>{pickText(landingContent.nav.login, mode, lang)}</span>
                    </Link>
                </nav>
            </div>
        </footer>
    );
}
