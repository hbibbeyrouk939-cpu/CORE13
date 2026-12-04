import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Globe, Menu } from 'lucide-react';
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
      className={`hero-gw-root relative h-[100dvh] w-full overflow-hidden bg-[#020713] text-white focus:outline-none ${
        reducedMotion ? 'hero-gw-root--reduced' : ''
      } ${isExiting ? 'hero-gw-root--exiting' : ''}`}
    >
      {/* Extended Deep Midnight-Navy Desktop Backdrop + Slow Continuous Electric-Blue Beam */}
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

      {/* Locked 9:16 Vertical Cinematic Stage (Exact 941x1672 Aspect Ratio) */}
      <div className="relative mx-auto h-full w-full sm:max-w-[520px] lg:w-[min(100%,calc(100dvh*0.5628))] lg:max-w-[560px] overflow-hidden">
        {/* High-Resolution Native 941x1672 Gym & Products Photography (Locked Center Alignment) */}
        <img
          src="/images/hero-gateway.webp"
          alt=""
          aria-hidden="true"
          width={941}
          height={1672}
          loading="eager"
          decoding="sync"
          className="hero-gw-bg-img pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Scene 1 & 5: Narrow Diagonal Electric-Blue Light Beam + Subtle Atmospheric Depth */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="hero-gw-atmosphere" />
          <div className="hero-gw-beam" />
        </div>

        {/* Controlled Readability Vignettes (Top Typography Zone + Bottom Strip; Products Untouched) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(2, 8, 20, 0.82) 0%, rgba(3, 11, 27, 0.56) 24%, rgba(3, 11, 27, 0.14) 44%, rgba(3, 11, 27, 0.0) 58%, rgba(2, 8, 20, 0.18) 78%, rgba(2, 7, 17, 0.88) 89%, rgba(2, 6, 15, 0.97) 100%)',
          }}
        />
        {/* Subtle Left-Side Dark Contrast Cushion Behind Left-Aligned Headline & CTA */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 42% at 22% 26%, rgba(2, 8, 20, 0.42) 0%, rgba(2, 8, 20, 0.14) 55%, transparent 100%)',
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

        {/* Scene 3 (2.0s–4.0s): Photorealistic Specular Reflections & Electric-Blue Rim Lighting Clipped to Exact Product Contours */}
        <div
          aria-hidden="true"
          className="hero-gw-product-lighting pointer-events-none absolute inset-0 overflow-hidden"
        >
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs>
              {/* Pixel-traced silhouette of the black CORE shaker on native 941x1672 hero-gateway.webp */}
              <clipPath id="core-hero-shaker-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.308,0.513 L 0.456,0.513 L 0.486,0.530 L 0.506,0.556 L 0.498,0.576 L 0.505,0.735 L 0.312,0.735 L 0.292,0.576 L 0.282,0.554 L 0.295,0.530 Z" />
              </clipPath>
              {/* Pixel-traced silhouette of the white High Nutrition 2KG Whey Protein tub on native 941x1672 hero-gateway.webp */}
              <clipPath id="core-hero-tub-clip" clipPathUnits="objectBoundingBox">
                <path d="M 0.584,0.452 L 0.858,0.452 L 0.862,0.488 L 0.896,0.515 L 0.914,0.558 L 0.912,0.768 L 0.892,0.784 L 0.530,0.784 L 0.506,0.758 L 0.504,0.556 L 0.526,0.514 L 0.580,0.488 Z" />
              </clipPath>
            </defs>
          </svg>

          {/* 1. Black CORE Shaker: Studio Specular Highlight Sweep + Delicate Electric-Blue Rim Light */}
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

          {/* 2. White Protein Container: Realistic Studio Reflection Sweep + Subtle Cyan Shoulder Rim */}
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

        {/* Scene 1 (0.0s–1.5s): Cinematic Darkness Fade-In Veil */}
        <div aria-hidden="true" className="hero-gw-dark-veil pointer-events-none absolute inset-0" />

        {/* Foreground Interface Layer (100% Reference Composition — Zero Bottom Scroll Arrow) */}
        <div className="relative z-10 h-full w-full flex flex-col justify-between px-6 sm:px-7 pt-[max(1.1rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          {/* Top Block: Locked Header + Editorial Tag + Left-Anchored Typography & CTA */}
          <div className="space-y-4 sm:space-y-5">
            {/* Topbar (Locked LTR: Menu | FR 🌐 on Left, CORE Logo on Right — Exact Reference Match) */}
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

                <span aria-hidden="true" className="md:hidden h-6 w-px bg-white/30" />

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
                <CoreLogo className="h-[23px] sm:h-[27px]" color="white" ariaLabel="CORE" />
              </div>
            </header>

            {/* Editorial Eyebrow Row */}
            <div
              dir="ltr"
              className="hero-gw-editorial flex items-center gap-3 pt-1 text-[10.5px] min-[380px]:text-[11.5px] font-bold tracking-[0.15em] uppercase"
            >
              <span className="text-[#56D7F8] shrink-0">{g.brandTag}</span>
              <span
                aria-hidden="true"
                className="hero-gw-editorial-line h-px flex-1 bg-gradient-to-r from-[#56D7F8]/90 via-[#56D7F8]/45 to-white/15"
              />
              <span className="text-white/75 shrink-0 font-semibold">{g.indexTag}</span>
            </div>

            {/* Hero Copy & CTA Block (Anchored to Left Negative Space — Exact Reference Match) */}
            <div dir="ltr" className="flex flex-col items-start space-y-3.5 sm:space-y-4">
              <h1
                dir={isRtl ? 'rtl' : 'ltr'}
                className="w-full text-left text-[2.55rem] min-[380px]:text-[2.95rem] sm:text-[3.3rem] font-extrabold leading-[1.08] tracking-tight"
              >
                <span className="block overflow-hidden pb-0.5">
                  <span className="hero-gw-line1 block text-white">{g.titleLine1}</span>
                </span>
                <span className="block overflow-hidden pt-0.5 pb-1">
                  <span className="hero-gw-line2 block text-[#57C8FD]">{g.titleLine2}</span>
                </span>
              </h1>

              <p
                dir={isRtl ? 'rtl' : 'ltr'}
                className="hero-gw-desc text-left text-[14.5px] min-[380px]:text-[16px] text-white/85 leading-[1.55] max-w-[275px] sm:max-w-[310px]"
              >
                {g.description}
              </p>

              <div className="pt-1.5 space-y-3 flex flex-col items-start">
                <div className="hero-gw-cta">
                  <button
                    type="button"
                    onClick={handleExploreClick}
                    dir="ltr"
                    className="group min-h-[48px] inline-flex items-center justify-center gap-3 rounded-full bg-[#57C7FD] px-7 sm:px-8 py-2.5 text-[15px] sm:text-[16px] font-extrabold text-[#050C1C] shadow-[0_12px_30px_rgba(87,199,253,0.32)] hover:bg-[#72D2FE] active:scale-[0.98] transition-[background-color,transform] duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#040B1A]"
                  >
                    <span dir={isRtl ? 'rtl' : 'ltr'}>{g.cta}</span>
                    <ArrowRight
                      className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                      strokeWidth={2.25}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                <div
                  dir="ltr"
                  className="hero-gw-cats inline-flex items-center gap-3 text-[9.5px] min-[380px]:text-[10.5px] font-semibold tracking-[0.18em] text-white/75 uppercase"
                >
                  <span aria-hidden="true" className="h-px w-9 bg-white/50 shrink-0" />
                  <span>{g.categoriesLine}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Scene 4 (4.0s–5.5s): Sequential Line-Drawing Brand Feature Strip (No Bottom Scroll Arrow) */}
          <div
            dir="ltr"
            aria-label="CORE Quality Standards"
            className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 sm:gap-3 pt-3 pb-1"
          >
            {g.features.map((feat, idx) => (
              <React.Fragment key={feat.key}>
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className={`hero-gw-feat-divider hero-gw-feat-divider--${idx} h-8 w-px bg-white/25`}
                  />
                )}
                <div className="flex items-center justify-center gap-2.5 min-w-0">
                  <GatewayFeatureIcon featureKey={feat.key} index={idx} />
                  <span
                    className={`hero-gw-feat-text hero-gw-feat-text--${idx} text-[8.5px] min-[380px]:text-[9.5px] sm:text-[10.5px] font-bold leading-[1.3] tracking-[0.07em] text-white/95 uppercase`}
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
