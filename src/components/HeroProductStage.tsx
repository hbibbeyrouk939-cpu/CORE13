import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  COPY,
  Lang,
  Product,
  buildWhatsAppOrderUrl,
  formatPriceMru,
} from '../data/storeData';
import {
  MOTION_TIMING,
  MOTION_TRANSITIONS,
  fadeClip,
  revealUp,
  staggerChildren,
} from '../motion/MotionPresets';
import { WhatsAppIcon } from './BrandAssets';
import { SafeImage } from './SafeImage';
import { CountUpMetric } from './CountUpMetric';

interface HeroProductStageProps {
  product: Product;
  lang: Lang;
  reducedMotion: boolean;
  onInspect: (product: Product) => void;
}

export const HeroProductStage: React.FC<HeroProductStageProps> = ({
  product,
  lang,
  reducedMotion,
  onInspect,
}) => {
  const t = COPY[lang];

  const isHeroQualityReady =
    product.assetConstraints.eligibility === 'hero-eligible' &&
    product.assetConstraints.naturalWidth >= 500;

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#060D1F] text-white pt-6 pb-20 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28"
    >
      {/* L1 Background Reveal (280ms, once only) */}
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.heroBg}
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 56% 52% at ${
            lang === 'ar' ? '26%' : '74%'
          } 42%, ${product.accentHex}34 0%, rgba(18,35,74,0.34) 40%, rgba(6,13,31,0) 74%)`,
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-6 space-y-6 order-2 lg:order-1">
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.heroBg}
              className="inline-flex items-center gap-2.5 text-xs font-bold tracking-[0.12em] text-sky-300"
            >
              <span
                aria-hidden="true"
                className="h-px w-6"
                style={{ backgroundColor: product.artDirection.accentLineHex }}
              />
              <span>{t.hero.eyebrow}</span>
            </motion.p>

            {/* L1 Headline Clip Reveal */}
            <motion.h1
              variants={fadeClip(reducedMotion, 0.14)}
              initial={reducedMotion ? false : 'hidden'}
              animate="visible"
              className="text-4xl sm:text-5xl lg:text-[3.6rem] font-extrabold tracking-tight leading-[1.15] text-white [text-wrap:balance]"
            >
              <span className="block">{t.hero.titleLine1}</span>
              <span className="block text-sky-300 mt-1.5">{t.hero.titleLine2}</span>
            </motion.h1>

            <motion.p
              variants={revealUp(reducedMotion, 0.22, 12)}
              initial={reducedMotion ? false : 'hidden'}
              animate="visible"
              className="text-sm sm:text-base text-white/80 leading-relaxed max-w-lg"
            >
              {t.hero.subtitle}
            </motion.p>

            {/* Strictly 3 Product-Grounded Metrics with CountUp from 0 -> target */}
            <motion.div
              variants={staggerChildren(reducedMotion, MOTION_TIMING.heroMetricStagger, 0.26)}
              initial={reducedMotion ? false : 'hidden'}
              animate="visible"
              className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-1 max-w-md"
            >
              {t.hero.metrics.map((m, idx) => (
                <motion.div
                  key={idx}
                  variants={revealUp(reducedMotion, 0, 10)}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3 text-center"
                >
                  <div
                    dir="ltr"
                    className="font-display text-xl sm:text-2xl font-bold text-white tabular-nums leading-none"
                  >
                    <CountUpMetric value={m.value} reducedMotion={reducedMotion} />
                  </div>
                  <div className="mt-1.5 text-[11px] font-semibold text-white/75 leading-tight">
                    {m.label}
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Primary WhatsApp CTA + Single Secondary Catalog Link */}
            <motion.div
              variants={revealUp(reducedMotion, 0.42, 10)}
              initial={reducedMotion ? false : 'hidden'}
              animate="visible"
              className="space-y-4 pt-2"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <a
                  href={buildWhatsAppOrderUrl(product, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-[#060D1F] hover:bg-emerald-400 active:scale-[0.985] transition-transform duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F]"
                >
                  <WhatsAppIcon className="h-5 w-5 shrink-0" />
                  <span>{t.hero.orderWhatsapp}</span>
                </a>

                <a
                  href="#catalog"
                  className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 active:scale-[0.985] transition touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F]"
                >
                  <span>{t.hero.exploreCatalog}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>

              {/* Quiet Product Spec & Price Line (Price stays static — never count-up) */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/70">
                <span className="font-bold text-white/90">{product.name[lang]}</span>
                <span aria-hidden="true" className="text-white/25">
                  •
                </span>
                <span dir="ltr" className="font-display font-bold text-sky-300 tabular-nums">
                  {formatPriceMru(product.priceMru, lang)}
                </span>
              </div>
            </motion.div>
          </div>

          {/* Clean Product Launch Stage — Zero Unnecessary Frame, Zero Pre-Appear Shadow Flash */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex items-center justify-center">
            <div className="relative w-full max-w-[300px] sm:max-w-[390px] lg:max-w-[430px] flex items-center justify-center">
              <motion.button
                type="button"
                onClick={() => onInspect(product)}
                aria-label={`${t.hero.inspectFeatured}: ${product.name[lang]}`}
                initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.heroProduct}
                className="group relative w-full py-2 sm:py-4 flex flex-col items-center justify-center cursor-pointer active:scale-[0.99] transition-transform duration-150 touch-manipulation rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-4 focus-visible:ring-offset-[#060D1F]"
              >
                <div className="relative z-10 w-full flex items-center justify-center">
                  <SafeImage
                    src={product.image}
                    alt={product.name[lang]}
                    width={product.assetConstraints.naturalWidth}
                    height={product.assetConstraints.naturalHeight}
                    maxDisplayWidth={product.assetConstraints.maxDisplayWidth}
                    maxDisplayHeight={product.assetConstraints.maxDisplayHeight}
                    loading={isHeroQualityReady ? 'eager' : 'lazy'}
                    decoding={isHeroQualityReady ? 'sync' : 'async'}
                    highPriority={isHeroQualityReady}
                    hideSkeleton
                    darkSkeleton
                    fallbackLabel={product.name[lang]}
                    containerClassName="w-full h-[270px] sm:h-[360px] lg:h-[410px] flex items-center justify-center"
                    className="h-full max-h-full max-w-full w-auto object-contain hero-tub-hover"
                  />
                </div>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* Seamless Bottom Melt: Navy (#060D1F) dissolving softly into Warm Canvas (#F7F6F2) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:h-24"
        style={{
          background:
            'linear-gradient(180deg, rgba(6,13,31,0) 0%, rgba(16,28,54,0.45) 38%, rgba(247,246,242,0.88) 82%, #F7F6F2 100%)',
        }}
      />
    </section>
  );
};
