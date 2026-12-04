import React, { useLayoutEffect, useRef, useState } from 'react';
import { AlertCircle, Sparkles, Zap } from 'lucide-react';
import { Lang } from '../data/storeData';
import { SafeImage } from './SafeImage';
import { BidiAutoText, BidiLtr } from './BidiText';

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

type RevealState = 'visible' | 'armed' | 'revealed';

const CARD_DELAYS_MS = [180, 280, 380] as const;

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
}) => {
  const isProtein = variant === 'protein';
  const Icon = isProtein ? Sparkles : Zap;

  const sectionRef = useRef<HTMLElement | null>(null);
  const [revealState, setRevealState] = useState<RevealState>('visible');

  useLayoutEffect(() => {
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setRevealState('visible');
      return;
    }

    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    setRevealState('armed');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealState('revealed');
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [reducedMotion]);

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

  return (
    <section
      ref={sectionRef}
      id={id}
      data-reveal={revealState}
      className={`edu-reveal-section scroll-mt-20 relative overflow-hidden bg-[#050D20] text-white ${
        isProtein
          ? 'pt-0 pb-14 sm:pb-16 lg:pt-28 lg:pb-24'
          : 'pt-6 pb-14 sm:pt-10 sm:pb-16 lg:pt-24 lg:pb-24'
      }`}
    >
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
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #F5F7FA 0%, rgba(255,255,255,0.90) 4%, rgba(234,243,255,0.74) 11%, rgba(187,216,255,0.46) 20%, rgba(101,152,216,0.28) 30%, rgba(23,63,120,0.44) 40%, rgba(11,27,58,0.68) 49%, rgba(5,13,32,0.74) 68%, rgba(5,13,32,0.92) 86%, #050D20 100%)',
            }}
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #050D20 0%, rgba(5,13,32,0.16) 12%, rgba(5,13,32,0.14) 42%, rgba(5,13,32,0.46) 64%, rgba(5,13,32,0.78) 84%, #050D20 100%)',
            }}
          />
        )}
      </div>

      <div
        aria-hidden="true"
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
      </div>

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
          <div className={`lg:col-span-7 space-y-5 sm:space-y-6 ${isProtein ? '' : 'lg:col-start-6'}`}>
            <div className="space-y-3">
              <div className="edu-reveal-heading space-y-3">
                <div className="flex items-center gap-3" dir="ltr">
                  <BidiLtr
                    className={`font-display text-xs font-bold tracking-[0.24em] uppercase ${accentTextClass}`}
                  >
                    {indexLabel}
                  </BidiLtr>
                  <span
                    aria-hidden="true"
                    style={{
                      background: `linear-gradient(90deg, ${accentColor} 0%, transparent 100%)`,
                    }}
                    className="edu-reveal-line h-[2px] w-16 opacity-90"
                  />
                </div>

                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight [text-wrap:balance] drop-shadow-[0_2px_10px_rgba(5,13,32,0.75)]">
                  {title}
                </h2>
              </div>

              <p className="edu-reveal-lead text-sm sm:text-base text-white/85 leading-relaxed max-w-xl drop-shadow-[0_1px_6px_rgba(5,13,32,0.85)]">
                {lead}
              </p>
            </div>

            <div className="divide-y divide-white/10 rounded-3xl border border-white/15 bg-[#050D20]/60 backdrop-blur-md">
              {points.map((pt, idx) => {
                const delayMs = CARD_DELAYS_MS[idx] ?? 180 + idx * 100;
                return (
                  <div
                    key={idx}
                    style={{ '--card-delay': `${delayMs}ms` } as React.CSSProperties}
                    className="edu-reveal-card p-4 sm:p-5 flex items-start gap-3.5"
                  >
                    <span
                      className={`edu-reveal-icon inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accentIconBoxClass}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                        {pt.title}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm text-white/80 leading-relaxed">
                        <BidiAutoText text={pt.desc} />
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="edu-reveal-disclaimer flex items-start gap-2 text-[11px] text-white/70 leading-relaxed pt-1">
              <AlertCircle
                className={`h-4 w-4 shrink-0 mt-0.5 ${accentTextClass}`}
                aria-hidden="true"
              />
              <span>{disclaimer}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
