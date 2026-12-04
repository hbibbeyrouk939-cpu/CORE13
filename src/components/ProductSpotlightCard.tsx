import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  COPY,
  Lang,
  Product,
  buildWhatsAppOrderUrl,
  formatPriceMru,
} from '../data/storeData';
import { MOTION_TRANSITIONS, productFloat } from '../motion/MotionPresets';
import { WhatsAppIcon } from './BrandAssets';
import { SafeImage } from './SafeImage';
import { BidiAutoText, BidiNum } from './BidiText';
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
  const isSkyCrimson = art.surfaceTone === 'sky-crimson';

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
        return 'bg-[#0B132B] text-white border-white/[0.12]';
      case 'sky-crimson':
        return 'bg-gradient-to-br from-[#F0F9FF] via-[#FFFFFF] to-[#FFF5F5] text-[#0B132B] border-[#0284C7]/25';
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

  const hoverPriceColor = (() => {
    switch (art.surfaceTone) {
      case 'dark-flagship':
        return '#FCA5A5';
      case 'sky-crimson':
        return '#DC2626';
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
    ? 'h-[245px] sm:h-[300px] md:col-span-6 md:h-full md:min-h-[340px]'
    : 'h-[168px] sm:h-[280px] w-full';

  const imageHeightClass = featured
    ? 'max-h-[205px] sm:max-h-[245px] md:max-h-[285px]'
    : 'max-h-[132px] sm:max-h-[225px]';

  const sharedLayoutId =
    !reducedMotion && !isMobile && !isInspected ? `product-stage-${product.id}` : undefined;

  return (
    <motion.article
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={
        reducedMotion
          ? MOTION_TRANSITIONS.instant
          : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
      }
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative rounded-2xl sm:rounded-3xl border overflow-hidden transition-colors duration-200 flex flex-col ${
        featured ? 'col-span-2 md:col-span-2 lg:col-span-3 md:grid md:grid-cols-12' : ''
      } ${cardSurfaceClass}`}
      style={{
        borderColor: isInteractiveHover ? `${art.accentLineHex}80` : undefined,
      }}
    >
      {/* Product Stage */}
      <button
        type="button"
        onClick={() => onInspect(product)}
        aria-label={`${t.catalog.inspectBtn}: ${product.name[lang]}`}
        style={{ background: art.stageBackground }}
        className={`relative overflow-hidden text-start cursor-pointer touch-manipulation active:scale-[0.99] transition-transform duration-150 flex items-center justify-center ${
          featured ? 'px-5 pt-11 pb-7' : 'px-2.5 pt-9 pb-4 sm:px-5 sm:pt-11 sm:pb-8'
        } ${stageHeightClass} ${focusRingClass}`}
      >
        {/* Subtle top studio sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px transition-opacity duration-200"
          style={{
            opacity: isInteractiveHover ? 0.85 : 0.4,
            background: `linear-gradient(90deg, transparent 0%, ${art.accentLineHex}99 50%, transparent 100%)`,
          }}
        />

        {/* Category-Driven Lighting Layer */}
        {art.glowType === 'beam' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-200"
            style={{
              opacity: isInteractiveHover ? 0.95 : 0.78,
              background: isSkyCrimson
                ? `linear-gradient(${
                    lang === 'ar' ? '130deg' : '230deg'
                  }, rgba(220,38,38,0.22) 0%, rgba(56,189,248,0.20) 46%, transparent 74%)`
                : `linear-gradient(${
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

        {/* Architectural Elements */}
        {art.decorativeElement === 'beam' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-0 w-1.5"
            style={{
              background: isSkyCrimson
                ? 'linear-gradient(180deg, #FDE047 0%, #F59E0B 45%, #B45309 100%)'
                : art.accentLineHex,
            }}
          />
        )}

        {art.decorativeElement === 'beam' && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 bottom-0 end-7 w-px ${
              isSkyCrimson ? 'bg-[#0284C7]/20' : 'bg-white/10'
            }`}
          />
        )}

        {art.decorativeElement === 'grid' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 sm:inset-x-6 bottom-8 sm:bottom-12 h-px bg-sky-400/25"
          />
        )}

        {art.decorativeElement === 'measure' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-5 sm:inset-y-7 end-3 sm:end-5 w-4 sm:w-5 stage-measure-ticks opacity-75"
          />
        )}

        {/* Large Architectural Numeric Reference */}
        <span
          aria-hidden="true"
          dir="ltr"
          className={`pointer-events-none select-none absolute bottom-2 sm:bottom-3 start-3 sm:start-5 font-display font-bold leading-none tabular-nums ${
            featured ? 'text-6xl sm:text-8xl' : 'text-4xl sm:text-6xl'
          } ${
            isDarkSurface
              ? 'text-white/[0.065]'
              : isSkyCrimson
                ? 'text-[#0284C7]/[0.14]'
                : art.surfaceTone === 'light-sky'
                  ? 'text-[#0284C7]/[0.11]'
                  : art.surfaceTone === 'cobalt-measure'
                    ? 'text-[#1D4ED8]/[0.08]'
                    : art.surfaceTone === 'warm-biscuit'
                      ? 'text-[#9A3412]/[0.075]'
                      : 'text-[#0B132B]/[0.065]'
          }`}
        >
          <CountUpMetric value={product.stageMetric} reducedMotion={reducedMotion} />
        </span>

        {/* Single-Shot Desktop-Only Light Sweep */}
        {!reducedMotion && canHover && hasSwept && (
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 left-0 z-[5] w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent ${
              lang === 'ar' ? 'light-sweep-run-rtl' : 'light-sweep-run'
            }`}
          />
        )}

        {/* Top Stage Metadata */}
        <div
          className={`pointer-events-none absolute top-2.5 sm:top-3.5 inset-x-2.5 sm:inset-x-4 z-10 flex items-center justify-between gap-1.5`}
        >
          <span
            className={`rounded-full font-bold truncate ${
              featured ? 'px-3 py-1 text-[11px]' : 'px-2 py-0.5 text-[10px] sm:px-3 sm:py-1 sm:text-[11px]'
            } ${
              isDarkSurface
                ? 'bg-white/[0.12] text-white border border-white/15 backdrop-blur-sm'
                : isSkyCrimson
                  ? 'bg-gradient-to-r from-[#B45309] via-[#D97706] to-[#F59E0B] text-white shadow-sm shadow-amber-600/25 ring-1 ring-amber-300/40'
                  : art.surfaceTone === 'light-sky'
                    ? 'bg-[#0284C7] text-white'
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
            className={`${featured ? 'inline' : 'hidden sm:inline'} text-[11px] font-bold tracking-wide ${
              isDarkSurface
                ? 'text-white/75'
                : isSkyCrimson
                  ? 'text-[#0369A1]'
                  : art.surfaceTone === 'light-sky'
                    ? 'text-[#0369A1]'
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
            className={`pointer-events-none absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 h-4 sm:h-5 transition-transform duration-200 ${
              isInteractiveHover && !reducedMotion ? 'scale-95 opacity-80' : 'scale-100'
            } ${
              featured ? 'w-44' : art.shadowStyle === 'soft' ? 'w-24 sm:w-32' : 'w-28 sm:w-44'
            } rounded-full ${floorShadowClass}`}
          />
        )}

        {/* Product Image — Slow Weightless Float (lifts & tilts cleanly on desktop hover) */}
        <motion.div
          layoutId={sharedLayoutId}
          animate={
            reducedMotion || isInspected
              ? { y: 0, rotate: 0 }
              : isInteractiveHover
                ? {
                    y: -11,
                    rotate: lang === 'ar' ? -1.2 : 1.2,
                    transition: MOTION_TRANSITIONS.cardHover,
                  }
                : {
                    ...productFloat(reducedMotion),
                    rotate: 0,
                  }
          }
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

      {/* Accent Line Bridge */}
      <div
        aria-hidden="true"
        className={
          featured
            ? 'relative h-[3px] w-full overflow-hidden md:hidden'
            : 'relative h-[3px] w-full shrink-0 overflow-hidden'
        }
        style={{
          background: isSkyCrimson
            ? `linear-gradient(${lang === 'ar' ? '270deg' : '90deg'}, #D97706 0%, #F59E0B 48%, #38BDF8 85%, transparent 100%)`
            : `linear-gradient(${lang === 'ar' ? '270deg' : '90deg'}, ${art.accentLineHex} 0%, ${art.accentLineHex}33 62%, transparent 100%)`,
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

      {/* Info & Conversion Column */}
      <div
        className={`relative flex flex-1 flex-col justify-between min-w-0 ${
          featured
            ? 'gap-4 md:col-span-6 p-5 sm:p-7 md:p-8 md:border-s md:border-[#0284C7]/15'
            : 'gap-2.5 sm:gap-4 p-3 sm:p-5'
        }`}
        style={{
          backgroundImage: isDarkSurface
            ? `linear-gradient(180deg, ${art.accentLineHex}14 0%, transparent 72px)`
            : isSkyCrimson
              ? 'linear-gradient(180deg, rgba(56,189,248,0.12) 0%, transparent 72px)'
              : `linear-gradient(180deg, ${art.accentLineHex}0F 0%, transparent 64px)`,
        }}
      >
        {featured && (
          <div
            aria-hidden="true"
            className="hidden md:block pointer-events-none absolute top-7 bottom-7 start-0 w-[3px] rounded-full transition-transform duration-200 motion-reduce:transition-none"
            style={{
              background: isSkyCrimson
                ? 'linear-gradient(180deg, #F59E0B 0%, #D97706 55%, #38BDF8 100%)'
                : `linear-gradient(180deg, ${art.accentLineHex} 0%, ${art.accentLineHex}22 100%)`,
              transformOrigin: 'top',
              transform: isInteractiveHover ? 'scaleY(1.04)' : 'scaleY(0.92)',
            }}
          />
        )}

        <div className={featured ? 'space-y-2.5 min-w-0' : 'space-y-1.5 sm:space-y-2.5 min-w-0'}>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] sm:text-xs font-semibold">
            <span
              className={`truncate transition-colors duration-200 ${
                isDarkSurface
                  ? 'text-white/80'
                  : isSkyCrimson
                    ? 'text-[#0369A1]'
                    : art.surfaceTone === 'light-sky'
                      ? 'text-[#0369A1]'
                      : art.surfaceTone === 'warm-biscuit'
                        ? 'text-[#7C2D12]'
                        : art.surfaceTone === 'cobalt-measure'
                          ? 'text-[#1E40AF]'
                          : 'text-[#57554F]'
              }`}
            >
              <BidiAutoText text={product.flavor[lang]} /> •{' '}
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
                <BidiNum>{product.weight}</BidiNum>
              </span>
            </span>
            <span
              className={`${featured ? 'inline-flex' : 'hidden sm:inline-flex'} items-center gap-1.5 text-[11px] font-bold ${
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
            <div className="flex items-start justify-between gap-1.5 sm:gap-2">
              <h3
                className={`${
                  featured
                    ? 'text-lg sm:text-2xl'
                    : 'text-[13px] sm:text-[1.15rem]'
                } font-extrabold leading-snug line-clamp-2 [text-wrap:balance] transition-colors ${
                  isDarkSurface
                    ? 'text-white group-hover/title:text-sky-300'
                    : 'text-[#0B132B] group-hover/title:text-[#1D4ED8]'
                }`}
              >
                <BidiAutoText text={product.name[lang]} />
              </h3>

            </div>
          </button>

          <p
            className={`${featured ? 'block' : 'hidden sm:block'} text-sm leading-relaxed line-clamp-2 ${
              isDarkSurface ? 'text-white/75' : 'text-[#57554F]'
            }`}
          >
            <BidiAutoText text={product.cardSummary[lang]} />
          </p>

          <div
            className={`flex flex-wrap items-center gap-x-2 sm:gap-x-3 gap-y-0.5 pt-0.5 sm:pt-1 text-[11px] sm:text-xs font-bold ${
              isDarkSurface ? 'text-white/90' : 'text-[#0B132B]'
            }`}
          >
            <span><BidiAutoText text={product.proteinOrDose[lang]} /></span>
            <span aria-hidden="true" className={isDarkSurface ? 'text-white/25' : 'text-black/20'}>
              |
            </span>
            <span><BidiAutoText text={product.servings[lang]} /></span>
          </div>
        </div>

        {/* Anchored Price + Real Working Details Button + WhatsApp CTA */}
        <div
          className={`${featured ? 'pt-4 gap-3' : 'pt-2.5 sm:pt-4 gap-2 sm:gap-3'} border-t ${
            isDarkSurface ? 'border-white/[0.12]' : 'border-black/10'
          } flex flex-col`}
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
            <div dir="ltr" className="font-display">
              <span
                style={isInteractiveHover ? { color: hoverPriceColor } : undefined}
                className={`${
                  featured ? 'text-2xl' : 'text-base sm:text-2xl'
                } font-extrabold tabular-nums transition-colors duration-200 ${
                  isDarkSurface ? 'text-white' : 'text-[#0B132B]'
                }`}
              >
                <BidiNum>{formatPriceMru(product.priceMru, lang)}</BidiNum>
              </span>
            </div>

            <button
              type="button"
              onClick={() => onInspect(product)}
              className={`inline-flex items-center gap-1 rounded-md py-1 text-[10px] sm:text-[11px] font-bold underline-offset-4 hover:underline cursor-pointer touch-manipulation transition-colors ${focusRingClass} ${
                isDarkSurface
                  ? 'text-sky-300 hover:text-white'
                  : isSkyCrimson
                    ? 'text-[#0369A1] hover:text-[#DC2626]'
                    : 'text-[#1D4ED8] hover:text-[#0B132B]'
              }`}
            >
              <span>{t.catalog.inspectBtn}</span>
            </button>
          </div>

          <a
            href={buildWhatsAppOrderUrl(product, lang)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${
              featured
                ? 'min-h-[46px] px-5 py-2.5 text-sm gap-2'
                : 'min-h-[40px] sm:min-h-[46px] px-2.5 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-sm gap-1.5 sm:gap-2'
            } w-full inline-flex items-center justify-center rounded-full font-bold touch-manipulation transition-colors duration-150 active:scale-[0.985] ${focusRingClass} ${
              isDarkSurface
                ? 'bg-emerald-500 text-[#060D1F] hover:bg-emerald-400'
                : isSkyCrimson
                  ? 'bg-[#0B132B] text-white hover:bg-[#DC2626]'
                  : 'bg-[#0B132B] text-white hover:bg-[#12234A]'
            }`}
          >
            <WhatsAppIcon className={`${featured ? 'h-4 w-4' : 'h-3.5 w-3.5 sm:h-4 sm:w-4'} shrink-0`} />
            <span className="truncate">{t.catalog.orderBtn}</span>
          </a>
        </div>
      </div>
    </motion.article>
  );
};
