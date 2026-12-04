import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Globe, Menu } from 'lucide-react';
import { COPY, Lang } from '../data/storeData';
import { CoreLogo } from './BrandAssets';

interface HeroGatewayProps {
  lang: Lang;
  reducedMotion: boolean;
  menuOpen: boolean;
  onEnterStore: () => void;
  onOpenMenu: () => void;
  onToggleLang: () => void;
}

type FeatureKey = 'quality' | 'performance' | 'results';

const GatewayFeatureIcon: React.FC<{ featureKey: FeatureKey; index: number }> = ({
  featureKey,
  index,
}) => {
  const strokeClass = `hero-gw-icon-stroke hero-gw-icon-stroke--${index}`;

  if (featureKey === 'quality') {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 text-white"
        aria-hidden="true"
      >
        <path
          pathLength={100}
          className={strokeClass}
          d="M6.5 25.5C6.5 14.5 13 6.5 25.5 6.5C25.5 19 17.5 25.5 6.5 25.5Z"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          pathLength={100}
          className={strokeClass}
          d="M5.5 26.5L17.5 14.5M12.5 19.5H18.5M14.5 17.5V12.5"
          stroke="currentColor"
          strokeWidth="1.45"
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
        className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 text-white"
        aria-hidden="true"
      >
        <path
          pathLength={100}
          className={strokeClass}
          d="M12.5 5.5H19.5M13.8 5.5V12.2L7.4 22.8C6.6 24.1 7.5 25.8 9.1 25.8H22.9C24.5 25.8 25.4 24.1 24.6 22.8L18.2 12.2V5.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          pathLength={100}
          className={strokeClass}
          d="M10.4 19.2H21.6M13.2 22.2H13.3M17.8 22.6H17.9M15.8 16.2H15.9"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 text-white"
      aria-hidden="true"
    >
      <path
        pathLength={100}
        className={strokeClass}
        d="M11.2 10.2C12.6 9.1 15 9.4 15.9 11C16.5 12 16 13.3 14.8 13.8L13.3 14.3C12.4 14.6 11.9 15.5 12.2 16.4L13.1 19.4C14.7 17.5 17.5 16.6 20.1 17.4C23.1 18.3 24.8 21.3 24.1 24.2C23.6 26.2 21.6 27.4 19.1 27.4H10.6C8.2 27.4 6.5 25.6 6.5 23.2V17.4C6.5 14.1 8.3 11.7 11.2 10.2Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        pathLength={100}
        className={strokeClass}
        d="M17.2 22.2C18.5 21 20.4 21.2 21.3 22.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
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
}) => {
  const t = COPY[lang];
  const g = t.gateway;
  const isRtl = lang === 'ar';
  const CtaArrow = isRtl ? ArrowLeft : ArrowRight;

  const [isExiting, setIsExiting] = useState(false);
  const exitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  const handleExploreClick = () => {
    if (isExiting) return;
    if (reducedMotion) {
      onEnterStore();
      return;
    }
    setIsExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      onEnterStore();
    }, 220);
  };

  return (
    <main
      id="main-content"
      tabIndex={-1}
      aria-label={g.ariaLabel}
      className={`hero-gw-root relative h-[100dvh] w-full overflow-hidden bg-[#030A18] text-white focus:outline-none ${
        reducedMotion ? 'hero-gw-root--reduced' : ''
      } ${isExiting ? 'hero-gw-root--exiting' : ''}`}
    >
      {/* Extended Deep Navy Desktop Backdrop + Slow Continuous Diagonal Electric-Blue Beam */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 72% at 50% 48%, rgba(12, 34, 68, 0.56) 0%, rgba(4, 11, 26, 0.96) 62%, #020713 100%)',
          }}
        />
        <div className="hidden lg:block hero-gw-ambient-beam" />
      </div>

      {/* Locked 9:16 Vertical Cinematic Stage (Exact 941x1672 Aspect Ratio) */}
      <div className="relative mx-auto h-full w-full sm:max-w-[520px] lg:w-[min(100%,calc(100dvh*0.5628))] lg:max-w-[560px] overflow-hidden">
        {/* High-Resolution Native 941x1672 Gym & Products Photography */}
        <img
          src="/images/hero-gateway.webp"
          alt=""
          aria-hidden="true"
          width={941}
          height={1672}
          loading="eager"
          decoding="sync"
          className="hero-gw-bg-img pointer-events-none absolute inset-0 h-full w-full object-cover object-[66%_52%] sm:object-center"
        />

        {/* Scene 1: Narrow Diagonal Electric-Blue Background Light Beam */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="hero-gw-beam" />
        </div>

        {/* Controlled Readability Vignettes (Top Typography Zone + Bottom Strip; Products Untouched) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(3, 10, 24, 0.84) 0%, rgba(4, 13, 30, 0.54) 22%, rgba(4, 13, 30, 0.10) 43%, rgba(4, 13, 30, 0.0) 58%, rgba(3, 10, 24, 0.22) 77%, rgba(2, 8, 19, 0.88) 90%, rgba(2, 7, 17, 0.97) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 start-0 w-10"
          style={{
            background: 'linear-gradient(90deg, rgba(3, 10, 24, 0.85) 0%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 end-0 w-10"
          style={{
            background: 'linear-gradient(270deg, rgba(3, 10, 24, 0.85) 0%, transparent 100%)',
          }}
        />

        {/* Scene 3 (1.95s–3.85s): Clean Studio Specular Glint Clipped Strictly to Shaker & Protein Tub Silhouettes */}
        <div
          aria-hidden="true"
          className="hero-gw-product-lighting pointer-events-none absolute inset-0 overflow-hidden"
        >
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs>
              <clipPath id="core-hero-shaker-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.305,0.514 L 0.468,0.514 L 0.494,0.534 L 0.502,0.562 L 0.492,0.728 L 0.304,0.728 L 0.278,0.562 L 0.288,0.534 Z" />
              </clipPath>
              <clipPath id="core-hero-tub-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.568,0.453 L 0.846,0.453 L 0.852,0.492 L 0.916,0.520 L 0.946,0.565 L 0.946,0.785 L 0.914,0.816 L 0.524,0.816 L 0.484,0.778 L 0.484,0.558 L 0.514,0.516 L 0.564,0.492 Z" />
              </clipPath>
            </defs>
          </svg>

          {/* 1. Clean Specular Glint Sweeping Across the Black CORE Shaker (1.95s–2.95s) */}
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

          {/* 2. Clean Studio Specular Glint Sweeping Across the White Protein Tub (2.35s–3.85s) */}
          <div
            style={{
              clipPath: 'url(#core-hero-tub-clip)',
              WebkitClipPath: 'url(#core-hero-tub-clip)',
            }}
            className="absolute inset-0"
          >
            <div className="hero-gw-tub-sheen" />
          </div>
        </div>

        {/* Scene 1 (0.0s–1.1s): Cinematic Darkness Fade-In Veil */}
        <div aria-hidden="true" className="hero-gw-dark-veil pointer-events-none absolute inset-0" />

        {/* Foreground Interface Layer (Matches 1001714941_2.png Composition — Zero Scroll Arrow) */}
        <div className="relative z-10 h-full w-full flex flex-col justify-between px-5 sm:px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {/* Top Block: Header + Editorial Tag + Typography + CTA */}
          <div className="space-y-3.5 sm:space-y-4">
            <header className="hero-gw-topbar flex items-center justify-between gap-3">
              <div className="inline-flex items-center min-h-[44px]">
                <CoreLogo className="h-[22px] sm:h-[26px]" color="white" ariaLabel="CORE" />
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onToggleLang}
                  aria-label={t.nav.switchLang}
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center gap-1.5 rounded-full px-2 text-xs sm:text-[13px] font-bold tracking-wide text-white/95 hover:text-sky-300 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <span>{lang === 'ar' ? 'FR' : 'عربي'}</span>
                  <Globe className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                </button>

                <span aria-hidden="true" className="md:hidden h-5 w-px bg-white/25" />

                <button
                  type="button"
                  onClick={onOpenMenu}
                  aria-label={t.nav.openMenu}
                  aria-expanded={menuOpen}
                  aria-controls="mobile-navigation-drawer"
                  className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full text-white/95 hover:text-sky-300 transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
                >
                  <Menu className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
            </header>

            <div
              dir="ltr"
              className="hero-gw-editorial flex items-center gap-3 pt-0.5 text-[10px] min-[380px]:text-[11px] font-bold tracking-[0.16em] uppercase"
            >
              <span className="text-[#38BDF8] shrink-0">{g.brandTag}</span>
              <span
                aria-hidden="true"
                className="hero-gw-editorial-line h-px flex-1 bg-gradient-to-r from-[#38BDF8]/85 via-[#38BDF8]/40 to-white/15"
              />
              <span className="text-white/70 shrink-0">{g.indexTag}</span>
            </div>

            <div className="space-y-3 sm:space-y-3.5 text-start">
              <h1 className="text-[2.45rem] min-[380px]:text-[2.85rem] sm:text-[3.15rem] font-extrabold leading-[1.09] tracking-tight">
                <span className="hero-gw-line1 block text-white">{g.titleLine1}</span>
                <span className="hero-gw-line2 block text-[#38BDF8] mt-1">{g.titleLine2}</span>
              </h1>

              <p className="hero-gw-desc text-[14px] min-[380px]:text-[15.5px] text-white/85 leading-[1.55] max-w-[295px] sm:max-w-[320px]">
                {g.description}
              </p>

              <div className="pt-1 space-y-2.5 flex flex-col items-start">
                <div className="hero-gw-cta">
                  <button
                    type="button"
                    onClick={handleExploreClick}
                    className="group min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full bg-[#38BDF8] px-6 sm:px-7 py-2.5 text-[14.5px] sm:text-[15.5px] font-extrabold text-[#040B1A] shadow-[0_10px_28px_rgba(56,189,248,0.28)] hover:bg-[#56CCF9] active:scale-[0.98] transition-[background-color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#040B1A]"
                  >
                    <span>{g.cta}</span>
                    <CtaArrow
                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                        isRtl ? 'group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div
                  dir="ltr"
                  className="hero-gw-cats inline-flex items-center gap-2.5 text-[9.5px] min-[380px]:text-[10.5px] font-semibold tracking-[0.18em] text-white/75 uppercase"
                >
                  <span aria-hidden="true" className="h-px w-8 bg-white/45 shrink-0" />
                  <span>{g.categoriesLine}</span>
                </div>
              </div>
            </div>
          </div>

          <div
            dir="ltr"
            aria-label="CORE Quality Standards"
            className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 sm:gap-2.5 pt-2"
          >
            {g.features.map((feat, idx) => (
              <React.Fragment key={feat.key}>
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className={`hero-gw-feat-divider hero-gw-feat-divider--${idx} h-7 w-px bg-white/25`}
                  />
                )}
                <div className="flex items-center justify-center gap-2 min-w-0">
                  <GatewayFeatureIcon featureKey={feat.key} index={idx} />
                  <span
                    className={`hero-gw-feat-text hero-gw-feat-text--${idx} text-[8.5px] min-[380px]:text-[9.5px] sm:text-[10px] font-bold leading-[1.3] tracking-[0.08em] text-white/95 uppercase`}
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
    </main>
  );
};
