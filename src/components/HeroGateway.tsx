import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Globe, Menu, Sparkles } from 'lucide-react';
import { COPY, Lang } from '../data/storeData';
import { CoreLogo } from './BrandAssets';

interface HeroGatewayProps {
  lang: Lang;
  reducedMotion: boolean;
  menuOpen: boolean;
  onEnterStore: () => void;
  onOpenMenu: () => void;
  onToggleLang: () => void;
  onNavigateCoach?: () => void;
  onNavigateSection?: (section: 'catalog' | 'why-protein' | 'why-creatine') => void;
  onNavigateTrust?: () => void;
}

type FeatureKey = 'quality' | 'performance' | 'results';

const SHAKER_CLIP_PATH =
  'M 0.308,0.513 L 0.456,0.513 L 0.486,0.530 L 0.506,0.556 L 0.498,0.576 L 0.505,0.735 L 0.312,0.735 L 0.292,0.576 L 0.282,0.554 L 0.295,0.530 Z';

const TUB_CLIP_PATH =
  'M 0.584,0.452 L 0.858,0.452 L 0.862,0.488 L 0.896,0.515 L 0.914,0.558 L 0.912,0.768 L 0.892,0.784 L 0.530,0.784 L 0.506,0.758 L 0.504,0.556 L 0.526,0.514 L 0.580,0.488 Z';

const GatewayFeatureIcon: React.FC<{ featureKey: FeatureKey }> = ({ featureKey }) => {
  if (featureKey === 'quality') {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6 sm:h-7 sm:w-7 shrink-0 text-white"
        aria-hidden="true"
      >
        <path
          pathLength={100}
          className="hero-gw-icon-stroke hero-gw-icon-stroke--leaf-inner"
          d="M5.5 26.5L18.5 13.5M11.5 20.5H17.2M14.2 17.8V12.6M16.5 15.5H20.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          pathLength={100}
          className="hero-gw-icon-stroke hero-gw-icon-stroke--leaf-outer"
          d="M6.5 25.5C6.5 14.5 13 6.5 25.5 6.5C25.5 19 17.5 25.5 6.5 25.5Z"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (featureKey === 'performance') {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6 sm:h-7 sm:w-7 shrink-0 text-white"
        aria-hidden="true"
      >
        <path
          pathLength={100}
          className="hero-gw-icon-stroke hero-gw-icon-stroke--flask-body"
          d="M12.2 5.5H19.8M13.6 5.5V12.2L7.2 22.8C6.4 24.1 7.3 25.8 8.9 25.8H23.1C24.7 25.8 25.6 24.1 24.8 22.8L18.4 12.2V5.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          pathLength={100}
          className="hero-gw-icon-stroke hero-gw-icon-stroke--flask-detail"
          d="M10.2 19.2H21.8"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <circle
          cx="13.2"
          cy="22.4"
          r="1.1"
          pathLength={100}
          className="hero-gw-icon-stroke hero-gw-icon-stroke--flask-detail"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <circle
          cx="18.2"
          cy="22.8"
          r="1.0"
          pathLength={100}
          className="hero-gw-icon-stroke hero-gw-icon-stroke--flask-detail"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <circle
          cx="16.0"
          cy="16.2"
          r="0.9"
          pathLength={100}
          className="hero-gw-icon-stroke hero-gw-icon-stroke--flask-detail"
          stroke="currentColor"
          strokeWidth="1.35"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-6 w-6 sm:h-7 sm:w-7 shrink-0 text-white"
      aria-hidden="true"
    >
      <path
        pathLength={100}
        className="hero-gw-icon-stroke hero-gw-icon-stroke--arm-fist"
        d="M11.2 10.2C12.6 9.1 15 9.4 15.9 11C16.5 12 16 13.3 14.8 13.8L13.3 14.3C12.4 14.6 11.9 15.5 12.2 16.4L13.1 19.4"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        pathLength={100}
        className="hero-gw-icon-stroke hero-gw-icon-stroke--arm-bicep"
        d="M13.1 19.4C14.7 17.5 17.5 16.6 20.1 17.4C23.1 18.3 24.8 21.3 24.1 24.2C23.6 26.2 21.6 27.4 19.1 27.4H10.6C8.2 27.4 6.5 25.6 6.5 23.2V17.4C6.5 14.1 8.3 11.7 11.2 10.2M17.2 22.2C18.5 21 20.4 21.2 21.3 22.4"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const HeroGateway: React.FC<HeroGatewayProps> = ({
  lang,
  reducedMotion,
  menuOpen,
  onEnterStore,
  onOpenMenu,
  onToggleLang,
  onNavigateCoach,
  onNavigateSection,
  onNavigateTrust,
}) => {
  const t = COPY[lang];
  const g = t.gateway;
  const isRtl = lang === 'ar';
  const DesktopCtaArrow = isRtl ? ArrowLeft : ArrowRight;

  const [isExiting, setIsExiting] = useState(false);
  const exitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  const triggerExitAndGo = (action: () => void) => {
    if (isExiting) return;
    if (reducedMotion) {
      action();
      return;
    }
    setIsExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      action();
    }, 220);
  };

  const handleExploreClick = () => triggerExitAndGo(onEnterStore);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      aria-label={g.ariaLabel}
      className={`hero-gw-root core-desktop-view-enter relative h-[100dvh] w-full overflow-hidden bg-[#020713] text-white focus:outline-none ${
        reducedMotion ? 'hero-gw-root--reduced' : ''
      } ${isExiting ? 'hero-gw-root--exiting' : ''}`}
    >
      {/* Extended Deep Midnight-Navy Backdrop + Subtle Ambient Beam */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 72% at 50% 48%, rgba(11, 31, 64, 0.58) 0%, rgba(3, 10, 24, 0.96) 62%, #020611 100%)',
          }}
        />
        <div className="hidden lg:block hero-gw-ambient-beam" />
      </div>

      {/* =====================================================================
          MOBILE & TABLET (< 1024px): 100% UNTOUCHED ORIGINAL 9:16 GATEWAY STAGE
          ===================================================================== */}
      <div className="lg:hidden relative mx-auto h-full w-full sm:max-w-[520px] overflow-hidden">
        <div aria-hidden="true" className="hero-gw-camera pointer-events-none absolute inset-0 overflow-hidden">
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs>
              <mask id="core-hero-beam-mask" maskContentUnits="objectBoundingBox">
                <rect x="0" y="0" width="1" height="1" fill="white" />
                <path d={SHAKER_CLIP_PATH} fill="black" />
                <path d={TUB_CLIP_PATH} fill="black" />
              </mask>

              <clipPath id="core-hero-shaker-clip" clipPathUnits="objectBoundingBox">
                <path d={SHAKER_CLIP_PATH} />
              </clipPath>
              <clipPath id="core-hero-tub-clip" clipPathUnits="objectBoundingBox">
                <path d={TUB_CLIP_PATH} />
              </clipPath>
            </defs>
          </svg>

          <img
            src="/images/hero-gateway.webp"
            alt=""
            aria-hidden="true"
            width={941}
            height={1672}
            loading="eager"
            decoding="sync"
            className="h-full w-full object-cover object-center"
          />

          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              mask: 'url(#core-hero-beam-mask)',
              WebkitMask: 'url(#core-hero-beam-mask)',
            }}
          >
            <div className="hero-gw-atmosphere" />
            <div className="hero-gw-beam" />
          </div>

          <div
            style={{
              clipPath: 'url(#core-hero-shaker-clip)',
              WebkitClipPath: 'url(#core-hero-shaker-clip)',
            }}
            className="absolute inset-0"
          >
            <div className="hero-gw-shaker-sheen" />
            <div className="hero-gw-shaker-rim" />
          </div>

          <div
            style={{
              clipPath: 'url(#core-hero-tub-clip)',
              WebkitClipPath: 'url(#core-hero-tub-clip)',
            }}
            className="absolute inset-0"
          >
            <div className="hero-gw-tub-sheen" />
            <div className="hero-gw-tub-rim" />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(2, 8, 20, 0.78) 0%, rgba(3, 11, 27, 0.50) 24%, rgba(3, 11, 27, 0.10) 44%, rgba(3, 11, 27, 0.0) 58%, rgba(2, 8, 20, 0.14) 76%, rgba(2, 7, 17, 0.84) 88%, rgba(2, 6, 15, 0.96) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 72% 40% at 22% 26%, rgba(2, 8, 20, 0.36) 0%, rgba(2, 8, 20, 0.10) 56%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 w-10"
          style={{
            background: 'linear-gradient(90deg, rgba(2, 7, 19, 0.88) 0%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 w-10"
          style={{
            background: 'linear-gradient(270deg, rgba(2, 7, 19, 0.88) 0%, transparent 100%)',
          }}
        />

        <div aria-hidden="true" className="hero-gw-dark-veil pointer-events-none absolute inset-0" />

        <div className="relative z-10 h-full w-full flex flex-col justify-between px-[6.4%] pt-[max(0.95rem,env(safe-area-inset-top))] pb-[max(4.75rem,calc(env(safe-area-inset-bottom)+8.8dvh))]">
          <div>
            <header dir="ltr" className="hero-gw-topbar flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenMenu}
                  aria-label={t.nav.openMenu}
                  aria-expanded={menuOpen}
                  aria-controls="mobile-navigation-drawer"
                  className="md:hidden inline-flex h-11 w-11 -ml-2 items-center justify-center rounded-full text-white/95 hover:text-[#57C8FD] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#57C8FD]"
                >
                  <Menu className="h-6 w-6" strokeWidth={2.1} aria-hidden="true" />
                </button>

                <span aria-hidden="true" className="md:hidden h-5 w-px bg-white/30" />

                <button
                  type="button"
                  onClick={onToggleLang}
                  aria-label={t.nav.switchLang}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-2 rounded-full px-1.5 text-[13px] sm:text-sm font-bold tracking-wide text-white/95 hover:text-[#57C8FD] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#57C8FD]"
                >
                  <span>{lang === 'ar' ? 'FR' : 'عربي'}</span>
                  <Globe className="h-[19px] w-[19px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
                </button>
              </div>

              <div className="inline-flex items-center min-h-[44px]">
                <CoreLogo className="h-[22px] sm:h-[26px]" color="white" ariaLabel="CORE" />
              </div>
            </header>

            <div
              dir="ltr"
              className="hero-gw-editorial mt-[4.2dvh] flex items-center gap-2 sm:gap-3 text-[8.5px] min-[380px]:text-[9.5px] sm:text-[10.5px] font-bold tracking-[0.09em] sm:tracking-[0.12em] uppercase"
            >
              <span className="text-[#56D7F8] whitespace-nowrap shrink-0">{g.brandTag}</span>
              <span
                aria-hidden="true"
                className="hero-gw-editorial-line h-px min-w-[14px] flex-1 bg-gradient-to-r from-[#56D7F8]/90 via-[#56D7F8]/45 to-white/15"
              />
              <span className="text-white/75 whitespace-nowrap shrink-0 font-semibold">{g.indexTag}</span>
            </div>

            <div dir="ltr" className="mt-[2.4dvh] flex flex-col items-start">
              <h1
                dir={isRtl ? 'rtl' : 'ltr'}
                className="w-full text-left text-[clamp(1.85rem,8.8vw,2.65rem)] font-extrabold leading-[1.12] tracking-tight"
              >
                <span className="hero-gw-feather-line hero-gw-line1 block pb-0.5">
                  <span className="hero-gw-sheen-white">{g.titleLine1}</span>
                </span>
                <span className="hero-gw-feather-line hero-gw-line2 block pt-0.5 pb-1">
                  <span className="hero-gw-sheen-cyan">{g.titleLine2}</span>
                </span>
              </h1>

              <p
                dir={isRtl ? 'rtl' : 'ltr'}
                className="hero-gw-desc mt-[1.8dvh] text-left text-[13.5px] min-[380px]:text-[14.5px] sm:text-[15px] text-white/85 leading-[1.52] max-w-[198px] min-[380px]:max-w-[214px] sm:max-w-[235px]"
              >
                {g.description}
              </p>

              <div className="mt-[2.4dvh] flex flex-col items-start space-y-2.5">
                <div className="hero-gw-cta">
                  <button
                    type="button"
                    onClick={handleExploreClick}
                    dir="ltr"
                    className="hero-gw-cta-btn group relative overflow-hidden min-h-[44px] sm:min-h-[46px] inline-flex items-center justify-center gap-2.5 rounded-full bg-[#57C7FD] px-6 sm:px-7 py-2 text-[14.5px] sm:text-[15.5px] font-extrabold text-[#020C16] shadow-[0_8px_22px_rgba(87,199,253,0.24)] hover:bg-[#72D2FE] active:scale-[0.98] transition-[background-color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#040B1A]"
                  >
                    <span dir={isRtl ? 'rtl' : 'ltr'}>{g.cta}</span>
                    <ArrowRight
                      className="h-[17px] w-[17px] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                      strokeWidth={2.3}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div
                  dir="ltr"
                  className="hero-gw-cats inline-flex items-center gap-2.5 whitespace-nowrap text-[8px] min-[380px]:text-[9px] sm:text-[10px] font-semibold tracking-[0.12em] sm:tracking-[0.15em] text-white/75 uppercase"
                >
                  <span aria-hidden="true" className="h-px w-7 sm:w-8 bg-white/50 shrink-0" />
                  <span>{g.categoriesLine}</span>
                </div>
              </div>
            </div>
          </div>

          <div
            dir="ltr"
            aria-label="CORE Quality Standards"
            className="flex items-center justify-between gap-1.5 sm:gap-2.5"
          >
            {g.features.map((feat, idx) => (
              <React.Fragment key={feat.key}>
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className={`hero-gw-feat-divider hero-gw-feat-divider--${idx} h-7 sm:h-8 w-px shrink-0 bg-white/25`}
                  />
                )}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <GatewayFeatureIcon featureKey={feat.key} />
                  <span
                    className={`hero-gw-feat-text hero-gw-feat-text--${idx} text-[8px] min-[380px]:text-[8.5px] sm:text-[9.5px] font-bold leading-[1.28] tracking-[0.04em] sm:tracking-[0.06em] text-white/95 uppercase`}
                  >
                    <span className="block">{feat.line1}</span>
                    <span className="block">{feat.line2}</span>
                  </span>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* =====================================================================
          DESKTOP (>= 1024px): FLAGSHIP WIDESCREEN EDITORIAL SPLIT-SCREEN STAGE
          ===================================================================== */}
      <div className="hidden lg:flex relative z-10 h-full w-full flex-col justify-between max-w-7xl mx-auto px-10 xl:px-12 py-7">
        {/* Desktop Flagship Navigation Bar */}
        <header className="flex items-center justify-between gap-6">
          <div className="inline-flex items-center min-h-[44px]">
            <CoreLogo className="h-7" color="white" ariaLabel="CORE" />
          </div>

          <nav aria-label={t.nav.ariaLabel} className="flex items-center gap-8 text-xs font-bold text-white/80">
            <button
              type="button"
              onClick={handleExploreClick}
              className="min-h-[40px] hover:text-white transition-colors"
            >
              {t.nav.catalog}
            </button>
            {onNavigateCoach ? (
              <button
                type="button"
                onClick={() => triggerExitAndGo(onNavigateCoach)}
                className="min-h-[40px] inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.nav.coach}</span>
              </button>
            ) : null}
            {onNavigateSection ? (
              <>
                <button
                  type="button"
                  onClick={() => triggerExitAndGo(() => onNavigateSection('why-protein'))}
                  className="min-h-[40px] hover:text-white transition-colors"
                >
                  {t.nav.whyProtein}
                </button>
                <button
                  type="button"
                  onClick={() => triggerExitAndGo(() => onNavigateSection('why-creatine'))}
                  className="min-h-[40px] hover:text-white transition-colors"
                >
                  {t.nav.whyCreatine}
                </button>
              </>
            ) : null}
            {onNavigateTrust ? (
              <button
                type="button"
                onClick={() => triggerExitAndGo(onNavigateTrust)}
                className="min-h-[40px] hover:text-white transition-colors"
              >
                {t.nav.delivery}
              </button>
            ) : null}
          </nav>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.nav.switchLang}
            className="min-h-[40px] inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-4 text-xs font-bold text-white hover:bg-white hover:text-[#040B1A] transition-colors"
          >
            <Globe className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{lang === 'ar' ? 'FR' : 'عربي'}</span>
          </button>
        </header>

        {/* Widescreen 12-Column Split-Screen Content */}
        <div className="grid grid-cols-12 items-center gap-10 xl:gap-14 my-auto">
          {/* Editorial Copy & Dual Action Column (7 cols) */}
          <div className="col-span-7 space-y-6">
            <div
              dir="ltr"
              className="core-desktop-hero-stagger-1 flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] uppercase max-w-md"
            >
              <span className="text-[#56D7F8] whitespace-nowrap">{g.brandTag}</span>
              <span
                aria-hidden="true"
                className="h-px flex-1 bg-gradient-to-r from-[#56D7F8]/80 via-[#56D7F8]/30 to-transparent"
              />
              <span className="text-white/65 whitespace-nowrap">{g.indexTag}</span>
            </div>

            <div className="core-desktop-hero-stagger-1 space-y-3">
              <h1 className="text-5xl xl:text-[3.75rem] font-extrabold leading-[1.1] tracking-tight text-white">
                <span className="block">{g.titleLine1}</span>
                <span className="block text-[#57C7FD] mt-1">{g.titleLine2}</span>
              </h1>
              <p className="text-base xl:text-lg text-slate-300 leading-relaxed max-w-xl">
                {g.description}
              </p>
            </div>

            <div className="core-desktop-hero-stagger-2 flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={handleExploreClick}
                className="group min-h-[52px] inline-flex items-center justify-center gap-2.5 rounded-full bg-[#57C7FD] px-8 py-3 text-base font-extrabold text-[#020C16] shadow-[0_14px_34px_rgba(87,199,253,0.32)] hover:bg-[#7AD3FE] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>{g.cta}</span>
                <DesktopCtaArrow
                  className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={2.3}
                  aria-hidden="true"
                />
              </button>

              {onNavigateCoach ? (
                <button
                  type="button"
                  onClick={() => triggerExitAndGo(onNavigateCoach)}
                  className="min-h-[52px] inline-flex items-center justify-center gap-2 rounded-full border border-sky-300/35 bg-white/[0.06] px-7 py-3 text-sm font-extrabold text-white hover:bg-sky-400/15 hover:border-sky-300/60 hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#57C7FD]"
                >
                  <Sparkles className="h-4 w-4 text-sky-300 shrink-0" aria-hidden="true" />
                  <span>{t.nav.coach}</span>
                </button>
              ) : null}
            </div>

            <div
              dir="ltr"
              className="core-desktop-hero-stagger-3 inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.18em] text-white/60 uppercase pt-1"
            >
              <span aria-hidden="true" className="h-px w-10 bg-white/35" />
              <span>{g.categoriesLine}</span>
            </div>

            {/* Quality Pillars Row */}
            <div
              dir="ltr"
              className="core-desktop-hero-stagger-3 pt-5 border-t border-white/10 grid grid-cols-3 gap-5 max-w-xl"
            >
              {g.features.map((feat) => (
                <div key={feat.key} className="flex items-center gap-2.5">
                  <GatewayFeatureIcon featureKey={feat.key} />
                  <span className="text-[10.5px] font-bold leading-snug tracking-[0.06em] text-white/90 uppercase">
                    <span className="block">{feat.line1}</span>
                    <span className="block text-slate-300">{feat.line2}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right/End Cinematic Framed Product Showcase (5 cols) */}
          <div className="col-span-5 flex items-center justify-center">
            <div className="core-desktop-card core-desktop-stage-float relative w-full max-w-[430px] aspect-[4/5] max-h-[76dvh] rounded-[32px] overflow-hidden border border-white/15 bg-[#040B1A] shadow-[0_30px_90px_rgba(2,8,24,0.85)]">
              <img
                src="/images/hero-gateway.webp"
                alt={g.ariaLabel}
                width={941}
                height={1672}
                loading="eager"
                decoding="async"
                className="core-desktop-media h-full w-full object-cover object-[50%_72%]"
              />
              {/* Top & Bottom subtle studio vignette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(2,8,20,0.45) 0%, rgba(2,8,20,0) 28%, rgba(2,8,20,0) 68%, rgba(2,8,20,0.86) 100%)',
                }}
              />
              <div
                dir="ltr"
                className="absolute top-4 inset-x-4 flex items-center justify-between text-[10px] font-bold tracking-[0.14em] uppercase"
              >
                <span className="rounded-full bg-[#040B1A]/75 border border-white/15 px-3 py-1 text-sky-200 backdrop-blur-md">
                  CORE STUDIO
                </span>
                <span className="rounded-full bg-[#040B1A]/75 border border-white/15 px-3 py-1 text-white/80 backdrop-blur-md">
                  01 / 2026
                </span>
              </div>
              <div className="absolute bottom-5 inset-x-5 flex items-center justify-between gap-2 text-xs font-bold text-white/90">
                <span>{isRtl ? 'مكملات أصلية · توصيل سريع في نواكشوط' : 'Originaux · Livraison rapide Nouakchott'}</span>
                <span className="h-2 w-2 rounded-full bg-[#57C7FD] shadow-[0_0_12px_#57C7FD]" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        {/* Minimal Desktop Footer Line */}
        <div
          dir="ltr"
          className="flex items-center justify-between text-[10.5px] font-semibold tracking-[0.14em] text-white/45 uppercase"
        >
          <span>CORE | BUILD A STRONGER YOU</span>
          <span>NOUAKCHOTT · MAURITANIA</span>
        </div>
      </div>
    </main>
  );
};
