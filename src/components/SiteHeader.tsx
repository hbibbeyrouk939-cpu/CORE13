import React from 'react';
import { Globe, Menu, Sparkles } from 'lucide-react';
import { BRAND_LINKS, COPY, Lang } from '../data/storeData';
import { CoreLogo, WhatsAppIcon } from './BrandAssets';
import { NavTarget } from './MobileMenu';

export type HeaderActiveTarget =
  | 'catalog'
  | 'coach'
  | 'why-protein'
  | 'why-creatine'
  | 'trust-delivery';

interface SiteHeaderProps {
  lang: Lang;
  activeTarget: HeaderActiveTarget;
  position?: 'fixed' | 'sticky';
  scrolled?: boolean;
  isLight?: boolean;
  menuOpen?: boolean;
  onNavigateHero: () => void;
  onNavigateTarget: (target: NavTarget) => void;
  onToggleLang: () => void;
  onOpenMenu: () => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  lang,
  activeTarget,
  position = 'sticky',
  scrolled = false,
  isLight = false,
  menuOpen = false,
  onNavigateHero,
  onNavigateTarget,
  onToggleLang,
  onOpenMenu,
}) => {
  const t = COPY[lang];

  const navItems: {
    target: HeaderActiveTarget;
    href: string;
    label: string;
    highlight?: boolean;
  }[] = [
    { target: 'catalog', href: '#catalog', label: t.nav.catalog },
    { target: 'coach', href: '#coach', label: t.nav.coach, highlight: true },
    { target: 'why-protein', href: '#why-protein', label: t.nav.whyProtein },
    { target: 'why-creatine', href: '#why-creatine', label: t.nav.whyCreatine },
    { target: 'trust-delivery', href: '#trust-delivery', label: t.nav.delivery },
  ];

  const positionClass =
    position === 'fixed' ? 'fixed top-0 inset-x-0 z-40' : 'sticky top-0 z-40';

  const surfaceClass = isLight
    ? 'core-sticky-header--light'
    : scrolled
      ? 'bg-[#060B16]/75 backdrop-blur-md border-white/10'
      : 'bg-[#060B16]/85 backdrop-blur-md border-white/15';

  return (
    <header className={`${positionClass} border-b core-sticky-header ${surfaceClass}`}>
      <div
        className={`mx-auto max-w-6xl px-3 min-[360px]:px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3 transition-all duration-300 ${
          scrolled ? 'h-14' : 'h-16'
        }`}
      >
        {/* Brand Logo (Consistent Start Slot Across All Views) */}
        <button
          type="button"
          onClick={onNavigateHero}
          aria-label={t.nav.homeLabel}
          className={`inline-flex items-center min-h-[44px] shrink-0 touch-manipulation rounded-lg core-logo-adaptive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 ${
            isLight
              ? 'core-logo-adaptive--dark focus-visible:ring-offset-[#F8FAFC]'
              : 'drop-shadow-[0_2px_8px_rgba(6,11,22,0.55)] focus-visible:ring-offset-[#060B16]'
          }`}
        >
          <CoreLogo className="h-5 min-[360px]:h-6 sm:h-7" color="white" decorative />
        </button>

        {/* Desktop Flagship Navigation Bar (Consistent 5-Link Structure on md+) */}
        <nav
          aria-label={t.nav.ariaLabel}
          className={`hidden md:flex items-center gap-5 lg:gap-7 text-xs font-bold transition-colors duration-300 ${
            isLight ? 'text-[#081120]/80' : 'text-white/80'
          }`}
        >
          {navItems.map((item) => {
            const isActive = activeTarget === item.target;
            if (item.highlight) {
              return (
                <a
                  key={item.target}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateTarget(item.target);
                  }}
                  className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-full px-3.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                    isActive
                      ? 'bg-sky-400/20 border border-sky-300/45 text-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.18)]'
                      : isLight
                        ? 'bg-[#061A3A]/[0.06] border border-[#0284C7]/25 text-[#0369A1] hover:bg-[#061A3A] hover:text-white'
                        : 'bg-sky-400/10 border border-sky-300/25 text-sky-300 hover:bg-sky-400/20 hover:text-white'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </a>
              );
            }

            return (
              <a
                key={item.target}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateTarget(item.target);
                }}
                className={`min-h-[44px] inline-flex items-center relative transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] rounded-md px-1 ${
                  isActive
                    ? isLight
                      ? 'text-[#06142B] font-extrabold'
                      : 'text-white font-extrabold'
                    : isLight
                      ? 'hover:text-[#06142B]'
                      : 'hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                {isActive ? (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-1 bottom-2 h-0.5 rounded-full ${
                      isLight ? 'bg-[#0284C7]' : 'bg-[#38BDF8]'
                    }`}
                  />
                ) : null}
              </a>
            );
          })}
        </nav>

        {/* Right/End Controls: Language Toggle + Desktop WhatsApp + Mobile Menu Drawer Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.nav.switchLang}
            className={`min-h-[40px] min-w-[44px] shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full border px-2.5 min-[360px]:px-3.5 text-xs font-bold transition-colors duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 ${
              isLight
                ? 'border-[#081120]/20 bg-[#081120]/[0.05] text-[#081120] hover:bg-[#081120] hover:text-white focus-visible:ring-offset-[#F8FAFC]'
                : 'border-white/25 bg-white/[0.06] text-white hover:bg-white hover:text-[#060B16] focus-visible:ring-offset-[#060B16]'
            }`}
          >
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{lang === 'ar' ? 'FR' : 'عربي'}</span>
          </button>

          <a
            href={BRAND_LINKS.whatsappBase}
            target="_blank"
            rel="noopener noreferrer"
            className={`hidden sm:inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full bg-emerald-500 px-4 text-xs font-extrabold text-[#060B16] hover:bg-emerald-400 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 ${
              isLight
                ? 'focus-visible:ring-offset-[#F8FAFC]'
                : 'focus-visible:ring-offset-[#060B16]'
            }`}
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>{t.nav.whatsapp}</span>
          </a>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label={t.nav.openMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation-drawer"
            className={`md:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 ${
              isLight
                ? 'border-[#081120]/20 bg-[#081120]/[0.05] text-[#081120] hover:bg-[#081120]/10 focus-visible:ring-offset-[#F8FAFC]'
                : 'border-white/25 bg-white/[0.08] text-white hover:bg-white/15 focus-visible:ring-offset-[#060B16]'
            }`}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
