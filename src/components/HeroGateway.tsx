import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
          d="M5.5 26.5L18.5 13.5M11.5 20.5H17.2M14.2 17.8V12.6M16.5 15.5H20.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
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
          d="M12.2 5.5H19.8M13.6 5.5V12.2L7.2 22.8C6.4 24.1 7.3 25.8 8.9 25.8H23.1C24.7 25.8 25.6 24.1 24.8 22.8L18.4 12.2V5.5"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10.2 19.2H21.8"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        />
        <circle cx="13.2" cy="22.4" r="1.1" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="18.2" cy="22.8" r="1.0" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="16.0" cy="16.2" r="0.9" stroke="currentColor" strokeWidth="1.35" />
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
        d="M11.2 10.2C12.6 9.1 15 9.4 15.9 11C16.5 12 16 13.3 14.8 13.8L13.3 14.3C12.4 14.6 11.9 15.5 12.2 16.4L13.1 19.4"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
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
}) => {
  const t = COPY[lang];
  const g = t.gateway;
  const isRtl = lang === 'ar';

  const [isExiting, setIsExiting] = useState(false);
  const exitTimerRef = useRef<number | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);

  useLayoutEffect(() => {
    heroImgRef.current?.setAttribute('fetchpriority', 'high');
  }, []);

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

  const headlineDirClass = isRtl ? 'hero-gw-wipe-rtl' : 'hero-gw-wipe-ltr';

  return (
    <main
      id="main-content"
      tabIndex={-1}
      aria-label={g.ariaLabel}
      className={`hero-gw-root relative h-[100dvh] w-full overflow-hidden bg-[#020713] text-white focus:outline-none ${
        reducedMotion ? 'hero-gw-root--reduced' : ''
      } ${isExiting ? 'hero-gw-root--exiting' : ''}`}
    >
      {/* Extended Deep Midnight-Navy Desktop Backdrop + Subtle Ambient Beam */}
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

      {/* Full-Bleed Mobile / Locked 9:16 Desktop Stage (container-type: size for 0px mask alignment) */}
      <div className="hero-gw-stage relative mx-auto h-full w-full sm:max-w-[520px] lg:w-[min(100%,calc(100dvh*0.5628))] lg:max-w-[560px] overflow-hidden">
        {/* Aspect-Locked 941:1672 Cover Frame: Background Photo + Beam Mask + Product Masks Share Exact 1:1 Coordinates */}
        <div aria-hidden="true" className="hero-gw-cover-frame pointer-events-none overflow-hidden">
          {/* Static Locked Hero Background Photography (Responsive Mobile 600w / Desktop 941w, Zero Photo Motion) */}
          <img
            ref={heroImgRef}
            src="/images/hero-gateway-mobile.webp"
            srcSet="/images/hero-gateway-mobile.webp 600w, /images/hero-gateway.webp 941w"
            sizes="(max-width: 640px) 100vw, 560px"
            alt=""
            aria-hidden="true"
            width={941}
            height={1672}
            loading="eager"
            decoding="async"
            className="absolute inset-0 z-[1] h-full w-full object-fill"
          />

          {/* Stage A: Two-Layer Diagonal Electric-Blue Beam Masked Strictly Behind Both Products */}
          <div className="hero-gw-beam-layer absolute inset-0 z-[2] overflow-hidden">
            <div className="hero-gw-beam-outer" />
            <div className="hero-gw-beam-inner" />
          </div>

          {/* Stage B: Protein Container Independent Specular Reflection (Pixel-Exact Alpha Mask) */}
          <div className="hero-gw-tub-layer absolute inset-0 z-[3] overflow-hidden">
            <div className="hero-gw-tub-specular" />
          </div>

          {/* Stage C: CORE Shaker Independent Glossy Plastic Reflection (Pixel-Exact Alpha Mask) */}
          <div className="hero-gw-shaker-layer absolute inset-0 z-[3] overflow-hidden">
            <div className="hero-gw-shaker-specular" />
          </div>
        </div>

        {/* Restrained Readability Vignettes (Preserves Beam Luminance & Crisp Headline Contrast) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4]"
          style={{
            background:
              'linear-gradient(180deg, rgba(2, 8, 20, 0.64) 0%, rgba(3, 11, 27, 0.34) 22%, rgba(3, 11, 27, 0.04) 44%, rgba(3, 11, 27, 0.0) 60%, rgba(2, 8, 20, 0.14) 76%, rgba(2, 7, 17, 0.84) 89%, rgba(2, 6, 15, 0.96) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4]"
          style={{
            background:
              'radial-gradient(ellipse 68% 36% at 24% 26%, rgba(2, 8, 20, 0.24) 0%, rgba(2, 8, 20, 0.06) 56%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 left-0 z-[4] w-10"
          style={{
            background: 'linear-gradient(90deg, rgba(2, 7, 19, 0.88) 0%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute inset-y-0 right-0 z-[4] w-10"
          style={{
            background: 'linear-gradient(270deg, rgba(2, 7, 19, 0.88) 0%, transparent 100%)',
          }}
        />

        {/* Foreground Interface Layer (Immediate Paint — Zero Dark Flash Veil, Zero Scroll Chevron) */}
        <div className="relative z-10 h-full w-full flex flex-col justify-between px-[6.4%] pt-[max(0.95rem,env(safe-area-inset-top))] pb-[max(4.75rem,calc(env(safe-area-inset-bottom)+8.8dvh))]">
          <div>
            {/* Topbar (Locked LTR: Menu | FR Globe on Left, CORE Logo on Right) */}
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

            {/* Editorial Metadata Row */}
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

            {/* Stage D — Independent Right-to-Left Horizontal Headline Reveal */}
            <div dir="ltr" className="mt-[2.4dvh] flex flex-col items-start">
              <h1
                dir={isRtl ? 'rtl' : 'ltr'}
                className="w-full text-left text-[clamp(2.25rem,11vw,3.2rem)] font-extrabold leading-[1.06] tracking-tight"
              >
                <span className="block overflow-hidden pb-0.5">
                  <span
                    className={`hero-gw-headline-line hero-gw-line1 ${headlineDirClass} inline-block text-white`}
                  >
                    {g.titleLine1}
                  </span>
                </span>
                <span className="block overflow-hidden pt-0.5 pb-1">
                  <span
                    className={`hero-gw-headline-line hero-gw-line2 ${headlineDirClass} inline-block text-[#57C8FD]`}
                  >
                    {g.titleLine2}
                  </span>
                </span>
              </h1>

              <p
                dir={isRtl ? 'rtl' : 'ltr'}
                className="hero-gw-desc mt-[1.8dvh] text-left text-[13.5px] min-[380px]:text-[14.5px] sm:text-[15px] text-white/85 leading-[1.52] max-w-[198px] min-[380px]:max-w-[214px] sm:max-w-[235px]"
              >
                {g.description}
              </p>

              {/* Stage E — Gradual CTA Expansion (2.0s–3.5s, Always Accessible) + Subsequent Category Caption */}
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
                  <span aria-hidden="true" className="hero-gw-cats-line h-px w-7 sm:w-8 bg-white/50 shrink-0" />
                  <span>{g.categoriesLine}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stage F — Sequential Feature-Strip Entrance (Opacity + Transform Only) */}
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
                <div className={`hero-gw-feat-item hero-gw-feat-item--${idx} flex items-center gap-1.5 sm:gap-2 shrink-0`}>
                  <GatewayFeatureIcon featureKey={feat.key} />
                  <span className="text-[8px] min-[380px]:text-[8.5px] sm:text-[9.5px] font-bold leading-[1.28] tracking-[0.04em] sm:tracking-[0.06em] text-white/95 uppercase">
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
