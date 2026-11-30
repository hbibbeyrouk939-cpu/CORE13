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

  // PERF-03 / ASSET-15: Grant eager LCP priority only when the hero image meets quality eligibility
  const isHeroQualityReady =
    product.assetConstraints.eligibility === 'hero-eligible' &&
    product.assetConstraints.naturalWidth >= 500;

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#060D1F] text-white pt-8 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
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
          } 46%, ${product.accentHex}38 0%, rgba(18,35,74,0.34) 40%, rgba(6,13,31,0) 74%)`,
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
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

            {/* L1 Headline Clip Reveal (500ms, zero tatweels) */}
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

            {/* Strictly 3 Product-Grounded Metrics (Stagger: 90ms) */}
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
                    {m.value}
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

              {/* Quiet Product Spec & Price Line */}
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

          {/* Clean Product Launch Stage — One-Shot Entrance (620ms), then Completely Static */}
          <div className="lg:col-span-6 order-1 lg:order-2 flex items-center justify-center">
            <div className="relative w-full max-w-[300px] sm:max-w-[390px] lg:max-w-[420px] flex items-center justify-center">
              {/* Single Precision Geometric Element */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-4 left-1/2 -translate-x-1/2 w-[72%] rounded-[2rem] border border-white/[0.08]"
              >
                <div
                  className="absolute top-0 inset-x-10 h-[2px]"
                  style={{
                    background: `linear-gradient(90deg, transparent 0%, ${product.artDirection.accentLineHex} 50%, transparent 100%)`,
                  }}
                />
              </div>

              <motion.button
                type="button"
                onClick={() => onInspect(product)}
                aria-label={`${t.hero.inspectFeatured}: ${product.name[lang]}`}
                initial={reducedMotion ? false : { opacity: 0, y: 34, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.heroProduct}
                className="group relative w-full py-6 sm:py-8 flex flex-col items-center justify-center cursor-pointer active:scale-[0.99] transition-transform duration-150 touch-manipulation rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-4 focus-visible:ring-offset-[#060D1F]"
              >
                {/* Independent Grounded CSS Contact Shadow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 h-7 w-48 sm:w-60 rounded-full product-contact-shadow-dark"
                />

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
                    darkSkeleton
                    fallbackLabel={product.name[lang]}
                    containerClassName="w-full h-[270px] sm:h-[360px] lg:h-[400px] flex items-center justify-center"
                    className="h-full w-auto object-contain hero-tub-hover"
                  />
                </div>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
