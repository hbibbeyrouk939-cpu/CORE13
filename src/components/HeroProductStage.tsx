import React from 'react';
import { motion } from 'framer-motion';
import { COPY, Lang, Product } from '../data/storeData';
import {
  MOTION_TIMING,
  MOTION_TRANSITIONS,
  fadeClip,
  revealUp,
  staggerChildren,
} from '../motion/MotionPresets';
import { SafeImage } from './SafeImage';

interface HeroProductStageProps {
  product: Product;
  lang: Lang;
  reducedMotion: boolean;
}

const HERO_BASE_HEX = '#081120';

/** High-precision editorial vector icons matching the 3 core performance pillars */
const HeroBenefitIcon: React.FC<{ iconKey: 'muscle' | 'recovery' | 'taste' }> = ({ iconKey }) => {
  if (iconKey === 'muscle') {
    return (
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-11 w-11 sm:h-12 sm:w-12"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.25" />
        <path
          d="M19.8 14.8C21.7 13.7 24.4 14.2 25.4 16.1C26.1 17.4 25.4 18.8 24 19.2L22.3 19.7C21.5 20 21 20.8 21.2 21.7L21.9 24.7C23.5 22.9 26.2 22.1 28.7 22.9C31.7 23.8 33.4 26.8 32.8 29.9C32.3 32.3 30.3 34 27.6 34H18.4C16.2 34 14.6 32.3 14.6 30.1V23.4C14.6 19.7 16.6 16.6 19.8 14.8Z"
          fill="currentColor"
        />
        <path
          d="M25.6 28.4C26.8 27.2 28.8 27.3 29.8 28.6"
          stroke="#081120"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (iconKey === 'recovery') {
    return (
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-11 w-11 sm:h-12 sm:w-12"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.25" />
        <path
          d="M24 13.5L32.8 16.9V24.1C32.8 29.5 29 33.8 24 35.6C19 33.8 15.2 29.5 15.2 24.1V16.9L24 13.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M24 19.6V28.4M19.6 24H28.4"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-11 w-11 sm:h-12 sm:w-12"
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeOpacity="0.42" strokeWidth="1.25" />
      <path
        d="M24.2 24.8L33.5 15.5C34.2 14.8 35.3 14.8 36 15.5C36.7 16.2 36.7 17.3 36 18L26.7 27.3"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.4 25.1L22.9 32.6C24.1 33.8 26.1 33.8 27.3 32.6L29.1 30.8C30.3 29.6 30.3 27.6 29.1 26.4L21.6 18.9L15.4 25.1Z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <path
        d="M15.4 25.1C14.1 23.8 14.1 21.7 15.4 20.4L16.9 18.9C18.2 17.6 20.3 17.6 21.6 18.9"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <path
        d="M18.6 23.6L24.4 29.4"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const HeroProductStage: React.FC<HeroProductStageProps> = ({
  product,
  lang,
  reducedMotion,
}) => {
  const t = COPY[lang];
  const desktopFadeAngle = lang === 'ar' ? '90deg' : '270deg';

  const heroCampaignTint =
    'radial-gradient(ellipse 76% 70% at 50% 46%, rgba(8, 17, 32, 0.14) 0%, rgba(8, 17, 32, 0.56) 66%, #081120 100%)';

  return (
    <section
      id="top"
      className="relative lg:overflow-hidden bg-[#060D1A] lg:bg-[#081120] text-white pt-0 pb-6 lg:pt-28 lg:pb-[44px]"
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
          } 46%, rgba(56,189,248,0.16) 0%, rgba(29,78,216,0.12) 38%, rgba(8,17,32,0) 74%)`,
        }}
      />

      {/* Desktop Atmospheric Gym-Bag Hero Visual — Melts Seamlessly into Midnight Navy (#081120) */}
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

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8,17,32,0.55) 0%, rgba(14,32,68,0.20) 44%, rgba(8,17,32,0.52) 100%)',
          }}
        />
        <div className="absolute inset-0" style={{ background: heroCampaignTint }} />

        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(${desktopFadeAngle}, rgba(8,17,32,0.04) 0%, rgba(8,17,32,0.44) 50%, ${HERO_BASE_HEX} 93%)`,
          }}
        />
        <div
          className="absolute inset-x-0 top-0 h-32"
          style={{
            background:
              'linear-gradient(180deg, #081120 0%, rgba(11,27,58,0.68) 45%, transparent 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28"
          style={{
            background: `linear-gradient(180deg, transparent 0%, ${HERO_BASE_HEX} 100%)`,
          }}
        />
      </motion.div>

      <div className="relative z-[2] mx-auto max-w-6xl px-4 sm:px-6">
        {/* Mobile Full-Bleed Seamless Hero Visual — Top Color Gradient beneath Glass Header + Bottom Melt */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.heroProduct}
          className="lg:hidden relative -mx-4 sm:-mx-6 -mb-6 h-[350px] sm:h-[420px] overflow-hidden hero-bag-mobile-mask"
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
          {/* Top-to-Bottom Deep Atmospheric Color Gradient over the Bag */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #060D1A 0%, rgba(11,27,58,0.70) 18%, rgba(23,63,120,0.20) 38%, rgba(11,27,58,0.16) 56%, rgba(6,13,26,0.78) 84%, #060D1A 100%)',
            }}
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Editorial Copy Column — Centered on Mobile, Start-Aligned on Desktop */}
          <div className="lg:col-span-6 space-y-5 sm:space-y-6 text-center lg:text-start">
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={reducedMotion ? MOTION_TRANSITIONS.instant : MOTION_TRANSITIONS.heroBg}
              className="inline-flex items-center justify-center lg:justify-start gap-2.5 text-xs font-bold tracking-[0.12em] text-sky-300"
            >
              <span
                aria-hidden="true"
                className="h-px w-6"
                style={{ backgroundColor: product.artDirection.accentLineHex }}
              />
              <span>{t.hero.eyebrow}</span>
              <span
                aria-hidden="true"
                className="lg:hidden h-px w-6"
                style={{ backgroundColor: product.artDirection.accentLineHex }}
              />
            </motion.p>

            {/* L1 Headline Clip Reveal — Stretched Arabic Kashida & No Periods */}
            <motion.h1
              variants={fadeClip(reducedMotion, 0.14)}
              initial={reducedMotion ? false : 'hidden'}
              animate="visible"
              className="text-[2.15rem] min-[390px]:text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.2] text-white [text-wrap:balance]"
            >
              <span className="block">{t.hero.titleLine1}</span>
              <span className="block text-sky-300 mt-1.5">{t.hero.titleLine2}</span>
            </motion.h1>

            <motion.p
              variants={revealUp(reducedMotion, 0.22, 12)}
              initial={reducedMotion ? false : 'hidden'}
              animate="visible"
              className="text-sm sm:text-base text-white/80 leading-relaxed max-w-lg mx-auto lg:mx-0"
            >
              {t.hero.subtitle}
            </motion.p>

            {/* Horizontal Centered Row of 3 Crisp Precision SVG Benefit Emblems */}
            <motion.div
              variants={staggerChildren(reducedMotion, MOTION_TIMING.heroMetricStagger, 0.26)}
              initial={reducedMotion ? false : 'hidden'}
              animate="visible"
              className="grid grid-cols-3 gap-2 sm:gap-5 pt-3 max-w-md sm:max-w-lg mx-auto lg:mx-0"
            >
              {t.hero.benefits.map((item) => (
                <motion.div
                  key={item.key}
                  variants={revealUp(reducedMotion, 0, 10)}
                  className="flex flex-col items-center text-center gap-2.5 px-1"
                >
                  <div className="text-white/95 drop-shadow-[0_4px_14px_rgba(56,189,248,0.18)]">
                    <HeroBenefitIcon iconKey={item.key} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[11px] sm:text-xs font-extrabold text-white leading-snug">
                      {item.title}
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-white/65 leading-tight">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
