import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  COPY,
  Lang,
  Product,
  buildWhatsAppOrderUrl,
  formatPriceMru,
} from '../data/storeData';
import { MOTION_TRANSITIONS } from '../motion/MotionPresets';
import { WhatsAppIcon } from './BrandAssets';
import { SafeImage } from './SafeImage';
import { CountUpMetric } from './CountUpMetric';

interface ProductSpotlightCardProps {
  product: Product;
  lang: Lang;
  onInspect: (product: Product) => void;
  accentHex?: string;
  reducedMotion: boolean;
  isMobile: boolean;
  isInspected?: boolean;
  featured?: boolean;
}

export const ProductSpotlightCard: React.FC<ProductSpotlightCardProps> = ({
  product,
  lang,
  onInspect,
  accentHex,
  reducedMotion,
  isMobile,
  isInspected = false,
  featured = false,
}) => {
  const t = COPY[lang];
  const art = product.artDirection;
  const resolvedAccent = accentHex ?? product.accentHex;
  const isDarkSurface =
    art.surfaceTone === 'dark-flagship' || art.surfaceTone === 'dark-grid';

  const [canHover, setCanHover] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [hasSwept, setHasSwept] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setCanHover(mq.matches);
    const onChange = (e: MediaQueryListEvent) => {
      setCanHover(e.matches);
      if (!e.matches) setHovered(false);
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const handleMouseEnter = () => {
    if (!canHover) return;
    setHovered(true);
    if (!reducedMotion && !hasSwept) {
      setHasSwept(true);
    }
  };

  const handleMouseLeave = () => {
    if (!canHover) return;
    setHovered(false);
  };

  const isInteractiveHover = canHover && hovered && !isInspected;

  const cardSurfaceClass = (() => {
    switch (art.surfaceTone) {
      case 'dark-flagship':
        return 'bg-[#0B132B] text-white border-white/12';
      case 'dark-grid':
        return 'bg-[#060D1F] text-white border-sky-400/20';
      case 'light-sky':
        return 'bg-gradient-to-b from-[#F5FAFF] to-[#FFFFFF] text-[#0B132B] border-[#0284C7]/20';
      case 'warm-biscuit':
        return 'bg-[#FFFDF9] text-[#0B132B] border-[#9A3412]/15';
      case 'cobalt-measure':
        return 'bg-[#FFFFFF] text-[#0B132B] border-[#1D4ED8]/15';
      default:
        return 'bg-[#FFFFFF] text-[#0B132B] border-black/[0.08]';
    }
  })();

  // MOTION-09: WCAG AA contrast-safe accent color for price shift on desktop hover
  const hoverPriceColor = (() => {
    switch (art.surfaceTone) {
      case 'dark-flagship':
        return '#FCA5A5';
      case 'dark-grid':
        return '#7DD3FC';
      case 'light-sky':
        return '#0369A1';
      case 'warm-biscuit':
        return '#9A3412';
      case 'cobalt-measure':
        return '#1D4ED8';
      default:
        return '#991B1B';
    }
  })();

  const floorShadowClass = (() => {
    if (art.shadowStyle === 'none') return '';
    if (art.shadowStyle === 'soft') {
      return isDarkSurface ? 'product-contact-shadow-dark opacity-70' : 'product-contact-shadow-soft';
    }
    return isDarkSurface ? 'product-contact-shadow-dark' : 'product-contact-shadow';
  })();

  const focusRingClass = isDarkSurface
    ? 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B132B]'
    : 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 focus-visible:ring-offset-white';

  const stageHeightClass = featured
    ? 'h-[275px] sm:h-[300px] md:col-span-6 md:h-full md:min-h-[340px]'
    : 'h-[268px] sm:h-[288px] w-full';

  const imageHeightClass = featured
    ? 'max-h-[220px] sm:max-h-[245px] md:max-h-[285px]'
    : 'max-h-[212px] sm:max-h-[232px]';

  // MOTION-04: Guarantee at most ONE visible element holds layoutId at any moment, desktop only, off in reduced-motion
  const sharedLayoutId =
    !reducedMotion && !isMobile && !isInspected ? `product-stage-${product.id}` : undefined;

  return (
    <article
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative rounded-3xl border overflow-hidden transition-colors duration-200 flex flex-col ${
        featured ? 'md:col-span-2 lg:col-span-3 md:grid md:grid-cols-12' : ''
      } ${cardSurfaceClass}`}
      style={{
        borderColor: isInteractiveHover ? `${art.accentLineHex}80` : undefined,
      }}
    >
      {/* Product Stage — Primary Focus, Category-Specific Art Direction */}
      <button
        type="button"
        onClick={() => onInspect(product)}
        aria-label={`${t.catalog.inspectBtn}: ${product.name[lang]}`}
        style={{ background: art.stageBackground }}
        className={`relative overflow-hidden text-start cursor-pointer touch-manipulation active:scale-[0.99] transition-transform duration-150 flex items-center justify-center px-5 pt-11 pb-8 ${stageHeightClass} ${focusRingClass}`}
      >
        {/* ART-16: Restrained secondary top studio sheen (never obscures packaging or hides halos) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px transition-opacity duration-200"
          style={{
            opacity: isInteractiveHover ? 0.85 : 0.35,
            background: `linear-gradient(90deg, transparent 0%, ${art.accentLineHex}99 50%, transparent 100%)`,
          }}
        />

        {/* Category-Driven Lighting Layer */}
        {art.glowType === 'beam' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            style={{
              opacity: isInteractiveHover ? 0.96 : 0.78,
              background: `linear-gradient(${
                lang === 'ar' ? '125deg' : '235deg'
              }, ${resolvedAccent}42 0%, ${resolvedAccent}14 38%, transparent 66%)`,
            }}
          />
        )}

        {art.glowType === 'radial' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            style={{
              opacity: isInteractiveHover ? 0.82 : 0.55,
              background:
                art.surfaceTone === 'warm-biscuit'
                  ? `radial-gradient(ellipse 68% 58% at 50% 56%, ${resolvedAccent}1F 0%, transparent 72%)`
                  : `radial-gradient(ellipse 56% 52% at 50% 52%, ${resolvedAccent}18 0%, transparent 70%)`,
            }}
          />
        )}

        {art.glowType === 'grid' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 stage-grid-pattern opacity-80"
          />
        )}

        {/* Category-Driven Architectural Element */}
        {art.decorativeElement === 'beam' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-0 w-1.5"
            style={{ backgroundColor: art.accentLineHex }}
          />
        )}

        {art.decorativeElement === 'beam' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 end-7 w-px bg-white/10"
          />
        )}

        {art.decorativeElement === 'grid' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 bottom-12 h-px bg-sky-400/25"
          />
        )}

        {art.decorativeElement === 'measure' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-7 end-5 w-5 stage-measure-ticks opacity-75"
          />
        )}

        {/* Large Architectural Numeric Reference */}
        <span
          aria-hidden="true"
          dir="ltr"
          className={`pointer-events-none select-none absolute bottom-3 start-5 font-display font-bold leading-none tabular-nums ${
            featured ? 'text-7xl sm:text-8xl' : 'text-5xl sm:text-6xl'
          } ${
            isDarkSurface
              ? 'text-white/[0.065]'
              : art.surfaceTone === 'cobalt-measure'
                ? 'text-[#1D4ED8]/[0.08]'
                : art.surfaceTone === 'light-sky'
                  ? 'text-[#0284C7]/[0.11]'
                  : art.surfaceTone === 'warm-biscuit'
                    ? 'text-[#9A3412]/[0.075]'
                    : 'text-[#0B132B]/[0.065]'
          }`}
        >
          <CountUpMetric value={product.stageMetric} reducedMotion={reducedMotion} />
        </span>

        {/* Single-Shot Desktop-Only Light Sweep (600ms, inside Stage only, directional RTL/LTR) */}
        {!reducedMotion && canHover && hasSwept && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 z-[5] w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent ${
              lang === 'ar' ? 'light-sweep-run-rtl' : 'light-sweep-run'
            }`}
          />
        )}

        {/* Top Stage Metadata */}
        <div className="pointer-events-none absolute top-3.5 inset-x-4 z-10 flex items-center justify-between gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-bold ${
              isDarkSurface
                ? 'bg-white/12 text-white border border-white/15 backdrop-blur-sm'
                : art.surfaceTone === 'cobalt-measure'
                  ? 'bg-[#1D4ED8] text-white'
                  : art.surfaceTone === 'warm-biscuit'
                    ? 'bg-[#9A3412] text-white'
                    : 'bg-[#0B132B] text-white'
            }`}
          >
            {t.catalog.badges[product.badgeKey]}
          </span>

          <span
            className={`text-[11px] font-bold tracking-wide ${
              isDarkSurface
                ? 'text-white/75'
                : art.surfaceTone === 'cobalt-measure'
                  ? 'text-[#1D4ED8]'
                  : art.surfaceTone === 'warm-biscuit'
                    ? 'text-[#9A3412]'
                    : 'text-[#57554F]'
            }`}
          >
            {art.stageTag[lang]}
          </span>
        </div>

        {/* Independent CSS Grounded Floor Shadow */}
        {art.shadowStyle !== 'none' && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 h-5 transition-transform duration-200 ${
              isInteractiveHover && !reducedMotion ? 'scale-95 opacity-80' : 'scale-100'
            } ${art.shadowStyle === 'soft' ? 'w-32' : 'w-44'} rounded-full ${floorShadowClass}`}
          />
        )}

        {/* MOTION-08: Desktop Hover Lift (10px) + Subtle Rotation (±1.2deg) within 220ms, Zero Mobile Hover */}
        <motion.div
          layoutId={sharedLayoutId}
          animate={
            !reducedMotion && isInteractiveHover
              ? { y: -10, rotate: lang === 'ar' ? -1.2 : 1.2 }
              : { y: 0, rotate: 0 }
          }
          transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.cardHover}
          className="relative z-10 h-full w-full flex items-center justify-center"
        >
          <SafeImage
            src={product.image}
            alt={product.name[lang]}
            width={product.assetConstraints.naturalWidth}
            height={product.assetConstraints.naturalHeight}
            maxDisplayWidth={product.assetConstraints.maxDisplayWidth}
            maxDisplayHeight={product.assetConstraints.maxDisplayHeight}
            visualScale={art.visualScale}
            visualOffset={art.visualOffset}
            loading="lazy"
            decoding="async"
            darkSkeleton={isDarkSurface}
            fallbackLabel={product.name[lang]}
            containerClassName={`h-full w-full ${imageHeightClass} flex items-center justify-center`}
            className="h-full max-h-full max-w-full w-auto object-contain"
          />
        </motion.div>
      </button>

      {/* MOTION-09: Synchronized Accent Line Bridge (Intensifies on Desktop Hover) */}
      <div
        aria-hidden="true"
        className={featured ? 'relative h-[3px] w-full overflow-hidden md:hidden' : 'relative h-[3px] w-full shrink-0 overflow-hidden'}
        style={{
          background: `linear-gradient(${
            lang === 'ar' ? '270deg' : '90deg'
          }, ${art.accentLineHex} 0%, ${art.accentLineHex}33 62%, transparent 100%)`,
        }}
      >
        <div
          className="h-full w-full transition-transform duration-200 motion-reduce:transition-none"
          style={{
            backgroundColor: art.accentLineHex,
            transformOrigin: lang === 'ar' ? 'right' : 'left',
            transform: isInteractiveHover ? 'scaleX(1)' : 'scaleX(0.32)',
          }}
        />
      </div>

      {/* Concise Conversion Column */}
      <div
        className={`relative flex flex-1 flex-col justify-between gap-4 min-w-0 ${
          featured ? 'md:col-span-6 p-5 sm:p-7 md:p-8 md:border-s md:border-white/10' : 'p-5'
        }`}
        style={{
          backgroundImage: isDarkSurface
            ? `linear-gradient(180deg, ${art.accentLineHex}14 0%, transparent 72px)`
            : `linear-gradient(180deg, ${art.accentLineHex}0F 0%, transparent 64px)`,
        }}
      >
        {featured && (
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute top-7 bottom-7 start-0 w-[3px] rounded-full transition-transform duration-200 motion-reduce:transition-none"
            style={{
              background: `linear-gradient(180deg, ${art.accentLineHex} 0%, ${art.accentLineHex}22 100%)`,
              transformOrigin: 'top',
              transform: isInteractiveHover ? 'scaleY(1.04)' : 'scaleY(0.92)',
            }}
          />
        )}

        <div className="space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs font-semibold">
            <span
              className={`transition-colors duration-200 ${
                isDarkSurface
                  ? 'text-white/80'
                  : art.surfaceTone === 'warm-biscuit'
                    ? 'text-[#7C2D12]'
                    : art.surfaceTone === 'light-sky'
                      ? 'text-[#0369A1]'
                      : art.surfaceTone === 'cobalt-measure'
                        ? 'text-[#1E40AF]'
                      : 'text-[#57554F]'
              }`}
            >
              {product.flavor[lang]} •{' '}
              <span
                dir="ltr"
                className={`inline-block transition-colors duration-200 ${
                  isInteractiveHover
                    ? isDarkSurface
                      ? 'text-white font-bold'
                      : 'text-[#0B132B] font-bold'
                    : ''
                }`}
              >
                {product.weight}
              </span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold ${
                isDarkSurface ? 'text-emerald-300' : 'text-emerald-700'
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>{t.catalog.inStock}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => onInspect(product)}
            aria-label={`${t.catalog.inspectBtn}: ${product.name[lang]}`}
            className={`group/title text-start w-full rounded-lg touch-manipulation ${focusRingClass}`}
          >
            <div className="flex items-start justify-between gap-2">
              <h3
                className={`text-lg ${
                  featured ? 'sm:text-2xl' : 'sm:text-[1.15rem]'
                } font-extrabold leading-snug line-clamp-2 [text-wrap:balance] transition-colors ${
                  isDarkSurface
                    ? 'text-white group-hover/title:text-sky-300'
                    : 'text-[#0B132B] group-hover/title:text-[#1D4ED8]'
                }`}
              >
                {product.name[lang]}
              </h3>
              <ArrowUpRight
                className={`h-4 w-4 shrink-0 mt-1 transition-colors duration-150 ${
                  isDarkSurface
                    ? 'text-white/55 group-hover/title:text-white'
                    : 'text-[#0B132B]/45 group-hover/title:text-[#0B132B]'
                }`}
                aria-hidden="true"
              />
            </div>
          </button>

          <p
            className={`text-sm leading-relaxed line-clamp-2 ${
              isDarkSurface ? 'text-white/75' : 'text-[#57554F]'
            }`}
          >
            {product.cardSummary[lang]}
          </p>

          <div
            className={`flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs font-bold ${
              isDarkSurface ? 'text-white/90' : 'text-[#0B132B]'
            }`}
          >
            <span>{product.proteinOrDose[lang]}</span>
            <span aria-hidden="true" className={isDarkSurface ? 'text-white/25' : 'text-black/20'}>
              |
            </span>
            <span>{product.servings[lang]}</span>
          </div>
        </div>

        {/* Clear Anchored Price (MOTION-09 accent tint on desktop hover) + Single WhatsApp CTA */}
        <div
          className={`pt-4 border-t ${
            isDarkSurface ? 'border-white/12' : 'border-black/10'
          } flex flex-col gap-3`}
        >
          <div className="flex items-baseline justify-between gap-2">
            <div dir="ltr" className="font-display">
              <span
                style={isInteractiveHover ? { color: hoverPriceColor } : undefined}
                className={`text-2xl font-extrabold tabular-nums transition-colors duration-200 ${
                  isDarkSurface ? 'text-white' : 'text-[#0B132B]'
                }`}
              >
                {formatPriceMru(product.priceMru, lang)}
              </span>
            </div>
            <span
              className={`text-[11px] font-semibold ${
                isDarkSurface ? 'text-white/60' : 'text-[#57554F]'
              }`}
            >
              {t.catalog.inspectBtn}
            </span>
          </div>

          <a
            href={buildWhatsAppOrderUrl(product, lang)}
            target="_blank"
            rel="noopener noreferrer"
            className={`min-h-[46px] w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold touch-manipulation transition-colors duration-150 active:scale-[0.985] ${focusRingClass} ${
              isDarkSurface
                ? 'bg-emerald-500 text-[#060D1F] hover:bg-emerald-400'
                : 'bg-[#0B132B] text-white hover:bg-[#12234A]'
            }`}
          >
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            <span>{t.catalog.orderBtn}</span>
          </a>
        </div>
      </div>
    </article>
  );
};
