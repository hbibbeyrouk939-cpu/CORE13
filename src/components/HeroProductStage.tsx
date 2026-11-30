import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  COPY,
  Lang,
  Product,
  buildWhatsAppOrderUrl,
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
}

const HERO_BASE_HEX = '#080F26';

export const HeroProductStage: React.FC<HeroProductStageProps> = ({
  product,
  lang,
  reducedMotion,
}) => {
  const t = COPY[lang];

  // Directional seamless blend angle matching RTL/LTR reading flow (identical craft to EducationalFeatureSection)
  const desktopFadeAngle = lang === 'ar' ? '90deg' : '270deg';

  const heroCampaignTint =
    'radial-gradient(ellipse 76% 70% at 50% 46%, rgba(8, 15, 38, 0.14) 0%, rgba(8, 15, 38, 0.56) 66%, #080F26 100%)';

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#080F26] text-white pt-6 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-24"
    >
      {/* L1 Ambient Navy/Blue Radial Lighting */}
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.heroBg}
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 56% 52% at ${
            lang === 'ar' ? '26%' : '74%'
          } 46%, rgba(56,189,248,0.16) 0%, rgba(29,78,216,0.12) 38%, rgba(8,15,38,0) 74%)`,
        }}
      />

      {/* Desktop Atmospheric Gym-Bag Hero Visual — Melts Seamlessly into Midnight Navy (#080F26) */}
      <motion.div
        aria-hidden="true"
        initial={reducedMotion ? false : { opacity: 0, scale: 1.03 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.heroProduct}
        className="hidden lg:block pointer-events-none absolute inset-y-0 end-0 w-[56%]"
      >
        <SafeImage
          src="/images/hero-gym-bag.webp"
          alt=""
          ariaHidden
          width={1200}
          height={1200}
          loading="eager"
          decoding="sync"
          highPriority
          hideSkeleton
          darkSkeleton
          containerClassName="h-full w-full"
          className="h-full w-full object-cover object-center hero-bag-grade"
        />

        {/* Subtle Navy Campaign Color Integration */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8,15,38,0.34) 0%, rgba(14,32,68,0.22) 48%, rgba(8,15,38,0.5) 100%)',
          }}
        />
        <div className="absolute inset-0" style={{ background: heroCampaignTint }} />

        {/* Directional Edge Melt into Text Column + Top/Bottom Seamless Melt */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(${desktopFadeAngle}, rgba(8,15,38,0.04) 0%, rgba(8,15,38,0.44) 50%, ${HERO_BASE_HEX} 93%)`,
          }}
        />
        <div
          className="absolute inset-x-0 top-0 h-24"
          style={{
            background: `linear-gradient(180deg, ${HERO_BASE_HEX} 0%, transparent 100%)`,
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28"
          style={{
            background: `linear-gradient(180deg, transparent 0%, ${HERO_BASE_HEX} 100%)`,
          }}
        />
      </motion.div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        {/* Mobile Full-Bleed Seamless Hero Visual (Melts directly into #080F26 on top & bottom, zero box) */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.heroProduct}
          className="lg:hidden relative -mx-4 sm:-mx-6 -mt-6 mb-4 h-[300px] sm:h-[380px] overflow-hidden"
        >
          <SafeImage
            src="/images/hero-gym-bag.webp"
            alt={t.hero.titleLine1}
            width={1200}
            height={1200}
            loading="eager"
            decoding="sync"
            highPriority
            hideSkeleton
            darkSkeleton
            containerClassName="h-full w-full"
            className="h-full w-full object-cover object-center hero-bag-grade"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,15,38,0.28) 0%, rgba(14,32,68,0.18) 50%, rgba(8,15,38,0.4) 100%)',
            }}
          />
          <div className="absolute inset-0" style={{ background: heroCampaignTint }} />
          <div
            className="absolute inset-x-0 top-0 h-16"
            style={{
              background: `linear-gradient(180deg, ${HERO_BASE_HEX} 0%, transparent 100%)`,
            }}
          />
          <div
            className="absolute inset-x-0 bottom-0 h-28"
            style={{
              background: `linear-gradient(180deg, transparent 0%, rgba(8,15,38,0.72) 55%, ${HERO_BASE_HEX} 100%)`,
            }}
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-6 space-y-6">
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
                  className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm px-3 py-3 text-center"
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
              className="pt-2"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <a
                  href={buildWhatsAppOrderUrl(product, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-[#060D1F] hover:bg-emerald-400 active:scale-[0.985] transition-transform duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080F26]"
                >
                  <WhatsAppIcon className="h-5 w-5 shrink-0" />
                  <span>{t.hero.orderWhatsapp}</span>
                </a>

                <a
                  href="#catalog"
                  className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 active:scale-[0.985] transition touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080F26]"
                >
                  <span>{t.hero.exploreCatalog}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
