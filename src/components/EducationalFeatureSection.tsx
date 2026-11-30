import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Sparkles, Zap } from 'lucide-react';
import { Lang } from '../data/storeData';
import {
  EASE_EDITORIAL,
  EASE_MICRO,
  MOTION_TIMING,
  MOTION_TRANSITIONS,
} from '../motion/MotionPresets';
import { SafeImage } from './SafeImage';

interface EducationalFeatureSectionProps {
  id: string;
  lang: Lang;
  variant: 'protein' | 'creatine';
  indexLabel: string;
  title: string;
  lead: string;
  points: readonly { readonly title: string; readonly desc: string }[];
  disclaimer: string;
  imageSrc: string;
  reducedMotion: boolean;
  isMobile: boolean;
}

export const EducationalFeatureSection: React.FC<EducationalFeatureSectionProps> = ({
  id,
  lang,
  variant,
  indexLabel,
  title,
  lead,
  points,
  disclaimer,
  imageSrc,
  reducedMotion,
  isMobile,
}) => {
  const isProtein = variant === 'protein';
  const Icon = isProtein ? Sparkles : Zap;
  const disableDesktopVisualMotion = reducedMotion || isMobile;

  const baseHex = '#050D20';
  const accentColor = isProtein ? '#EF4444' : '#38BDF8';
  const accentTextClass = isProtein ? 'text-red-300' : 'text-sky-300';
  const accentIconBoxClass = isProtein
    ? 'bg-red-500/15 text-red-300 border border-red-400/20'
    : 'bg-sky-400/15 text-sky-300 border border-sky-400/20';
  const photoGradeClass = isProtein ? 'edu-grade-protein' : 'edu-grade-creatine';

  const desktopFadeAngle = isProtein
    ? lang === 'ar'
      ? '90deg'
      : '270deg'
    : lang === 'ar'
      ? '270deg'
      : '90deg';

  const desktopBackdropInitial = disableDesktopVisualMotion
    ? false
    : isProtein
      ? { opacity: 0.72, clipPath: 'inset(6% 0% 0% 0%)' }
      : { opacity: 0.74, scale: 1.03 };

  const desktopBackdropAnimate = isProtein
    ? { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }
    : { opacity: 1, scale: 1 };

  const desktopBackdropTransition = disableDesktopVisualMotion
    ? MOTION_TRANSITIONS.instant
    : isProtein
      ? { duration: MOTION_TIMING.sectionReveal, ease: EASE_EDITORIAL }
      : { duration: 0.48, ease: EASE_MICRO };

  const contentInitial = reducedMotion
    ? false
    : isProtein
      ? { opacity: 0, y: isMobile ? 8 : 14 }
      : { opacity: 0, scale: isMobile ? 1 : 0.985 };

  const contentAnimate = isProtein ? { opacity: 1, y: 0 } : { opacity: 1, scale: 1 };

  const contentTransition = reducedMotion
    ? MOTION_TRANSITIONS.instant
    : isProtein
      ? MOTION_TRANSITIONS.section
      : { duration: 0.48, ease: EASE_MICRO };

  return (
    <section
      id={id}
      className={`scroll-mt-20 relative overflow-hidden bg-[#050D20] text-white ${
        isProtein
          ? 'pt-0 pb-14 sm:pb-16 lg:pt-28 lg:pb-24'
          : 'pt-6 pb-14 sm:pt-10 sm:pb-16 lg:pt-24 lg:pb-24'
      }`}
    >
      {/* Desktop Top Cinematic Gradient Band for Protein (seamless entry from Off-White Catalog) */}
      {isProtein && (
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute inset-x-0 top-0 h-56 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, #F5F7FA 0%, #FFFFFF 10%, #EAF3FF 22%, #BBD8FF 38%, #6598D8 56%, #173F78 74%, #0B1B3A 88%, rgba(5,13,32,0) 100%)',
          }}
        />
      )}

      {/* Subtle ambient texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20"
      />
      {!isProtein && (
        <div
          aria-hidden="true"
          className="hidden lg:block pointer-events-none absolute inset-y-0 end-0 w-[46%] stage-grid-pattern opacity-25"
        />
      )}

      {/* Mobile Full-Height Continuous Athlete Backdrop — Lower half continues cleanly behind text */}
      <div
        aria-hidden="true"
        className="lg:hidden pointer-events-none absolute inset-x-0 top-0 h-[820px] sm:h-[900px] overflow-hidden"
      >
        <SafeImage
          src={imageSrc}
          alt=""
          ariaHidden
          width={667}
          height={1000}
          loading="lazy"
          decoding="async"
          hideSkeleton
          darkSkeleton
          containerClassName="h-full w-full"
          className={`h-full w-full object-cover ${
            isProtein ? 'object-[50%_6%] opacity-90' : 'object-[50%_8%] opacity-95'
          } ${photoGradeClass}`}
        />

        {isProtein ? (
          /* Protein Mobile Overlay:
             Upper cinematic white->ice->royal->navy gradient up to red line (~44%),
             then translucent navy veil so lower body stays subtly visible behind readable text */
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #F5F7FA 0%, rgba(255,255,255,0.90) 4%, rgba(234,243,255,0.74) 11%, rgba(187,216,255,0.46) 20%, rgba(101,152,216,0.28) 30%, rgba(23,63,120,0.44) 40%, rgba(11,27,58,0.68) 49%, rgba(5,13,32,0.74) 68%, rgba(5,13,32,0.92) 86%, #050D20 100%)',
            }}
          />
        ) : (
          /* Creatine Mobile Overlay:
             Leverages natural black studio background so full silhouette & lower half shine cleanly behind text */
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #050D20 0%, rgba(5,13,32,0.16) 12%, rgba(5,13,32,0.14) 42%, rgba(5,13,32,0.46) 64%, rgba(5,13,32,0.78) 84%, #050D20 100%)',
            }}
          />
        )}
      </div>

      {/* Desktop Atmospheric Campaign Scene */}
      <motion.div
        aria-hidden="true"
        initial={desktopBackdropInitial}
        whileInView={desktopBackdropAnimate}
        viewport={{ once: true, amount: 0.22 }}
        transition={desktopBackdropTransition}
        className={`hidden lg:block pointer-events-none absolute inset-y-0 w-[54%] ${
          isProtein ? 'end-0' : 'start-0'
        }`}
      >
        <SafeImage
          src={imageSrc}
          alt=""
          ariaHidden
          width={667}
          height={1000}
          loading="lazy"
          decoding="async"
          darkSkeleton
          containerClassName="h-full w-full"
          className={`h-full w-full object-cover object-top ${photoGradeClass}`}
        />

        <div
          className="absolute inset-0"
          style={{
            background: isProtein
              ? 'radial-gradient(ellipse 75% 70% at 50% 35%, rgba(23, 63, 120, 0.28) 0%, rgba(11, 27, 58, 0.48) 68%, #050D20 100%)'
              : 'radial-gradient(ellipse 75% 70% at 50% 38%, rgba(56, 189, 248, 0.22) 0%, rgba(5, 13, 32, 0.36) 66%, #050D20 100%)',
          }}
        />

        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(${desktopFadeAngle}, rgba(5,13,32,0.06) 0%, rgba(11,27,58,0.46) 52%, ${baseHex} 94%)`,
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-32"
          style={{
            background: `linear-gradient(180deg, transparent 0%, ${baseHex} 100%)`,
          }}
        />
      </motion.div>

      <div
        className={`relative z-10 mx-auto max-w-6xl px-4 sm:px-6 ${
          isProtein ? 'pt-[340px] sm:pt-[400px] lg:pt-0' : 'pt-[300px] sm:pt-[360px] lg:pt-0'
        }`}
      >
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 ${
            isProtein ? '' : 'lg:justify-items-end'
          }`}
        >
          {/* L2 Section Content Reveal */}
          <motion.div
            initial={contentInitial}
            whileInView={contentAnimate}
            viewport={{ once: true, amount: 0.2 }}
            transition={contentTransition}
            className={`lg:col-span-7 space-y-5 sm:space-y-6 ${isProtein ? '' : 'lg:col-start-6'}`}
          >
            <div className="space-y-3">
              {/* Index & Red/Sky Line Anchor (visible on both mobile & desktop right above headline) */}
              <div className="flex items-center gap-3" dir="ltr">
                <span
                  className={`font-display text-xs font-bold tracking-[0.24em] uppercase ${accentTextClass}`}
                >
                  {indexLabel}
                </span>
                <motion.span
                  initial={reducedMotion ? false : { scaleX: 0 }}
                  whileInView={isProtein ? { scaleX: 1 } : { scaleX: [0, 1.14, 1] }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={
                    reducedMotion
                      ? MOTION_TRANSITIONS.instant
                      : isProtein
                        ? MOTION_TRANSITIONS.section
                        : { duration: 0.5, times: [0, 0.65, 1], ease: EASE_MICRO }
                  }
                  style={{
                    transformOrigin: 'left',
                    background: `linear-gradient(90deg, ${accentColor} 0%, transparent 100%)`,
                  }}
                  className="h-[2px] w-16 opacity-90"
                />
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight [text-wrap:balance] drop-shadow-[0_2px_10px_rgba(5,13,32,0.75)]">
                {title}
              </h2>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl drop-shadow-[0_1px_6px_rgba(5,13,32,0.85)]">
                {lead}
              </p>
            </div>

            <div className="divide-y divide-white/10 rounded-3xl border border-white/15 bg-[#050D20]/60 backdrop-blur-md">
              {points.map((pt, idx) => (
                <motion.div
                  key={idx}
                  initial={
                    reducedMotion || isMobile
                      ? false
                      : isProtein
                        ? { opacity: 0, y: 10 }
                        : { opacity: 0, x: lang === 'ar' ? 10 : -10 }
                  }
                  whileInView={{ opacity: 1, y: 0, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={
                    reducedMotion || isMobile
                      ? MOTION_TRANSITIONS.instant
                      : {
                          duration: isProtein ? 0.46 : 0.36,
                          delay: idx * 0.07,
                          ease: isProtein ? EASE_EDITORIAL : EASE_MICRO,
                        }
                  }
                  className="p-4 sm:p-5 flex items-start gap-3.5"
                >
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accentIconBoxClass}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                      {pt.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-white/80 leading-relaxed">
                      {pt.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <p className="flex items-start gap-2 text-[11px] text-white/70 leading-relaxed pt-1">
              <AlertCircle
                className={`h-4 w-4 shrink-0 mt-0.5 ${accentTextClass}`}
                aria-hidden="true"
              />
              <span>{disclaimer}</span>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
