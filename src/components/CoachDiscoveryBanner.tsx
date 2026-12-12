import React from 'react';
import { ArrowLeft, ArrowRight, Calculator, Sparkles, Utensils } from 'lucide-react';
import { Lang } from '../data/storeData';

interface CoachDiscoveryBannerProps {
  lang: Lang;
  onOpenCoach: () => void;
}

export const CoachDiscoveryBanner: React.FC<CoachDiscoveryBannerProps> = ({
  lang,
  onOpenCoach,
}) => {
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <section
      aria-label={isAr ? 'اكتشف كوتش CORE المجاني' : 'Découvrir Coach CORE gratuit'}
      className="relative bg-[#060B16] py-8 sm:py-12 px-3.5 min-[380px]:px-4 sm:px-6"
    >
      <div className="mx-auto max-w-5xl">
        <div className="core-desktop-card relative overflow-hidden rounded-[26px] border border-sky-300/25 bg-[#081225] shadow-[0_22px_56px_rgba(2,8,24,0.62)]">
          {/* Subtle statue ambiance on the end side */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 end-0 w-1/2 sm:w-2/5 opacity-35 overflow-hidden select-none"
          >
            <img
              src="/images/coach-statue-bg.webp"
              alt=""
              width={1080}
              height={1920}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
            <div
              className="absolute inset-0"
              style={{
                background: isAr
                  ? 'linear-gradient(90deg, rgba(8, 18, 37, 0.25) 0%, #081225 96%)'
                  : 'linear-gradient(270deg, rgba(8, 18, 37, 0.25) 0%, #081225 96%)',
              }}
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/55 to-transparent"
          />

          <div className="relative z-10 p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="space-y-2.5 max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-sky-400/15 border border-sky-300/30 px-3 py-1 text-[11px] font-extrabold text-sky-200">
                <Sparkles className="h-3.5 w-3.5 text-sky-300 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'مجاناً · مستشار CORE الذكي' : 'GRATUIT · CONSEILLER CORE'}</span>
              </div>

              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight [text-wrap:balance]">
                {isAr
                  ? 'لست متأكداً أي مكمّل أو خطة تناسب جسمك؟'
                  : 'Pas sûr du complément ou du plan adapté à votre corps ?'}
              </h2>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {isAr
                  ? 'أدخل قياساتك وهدفك في كوتش CORE لتحصل فوراً على سعراتك، الماكروز، وجباتك اليومية، وجدول تمرينك مع ملف PDF مجاني.'
                  : 'Entrez vos mesures dans Coach CORE pour obtenir instantanément vos calories, macros, repas, séance et plan PDF gratuit.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-bold text-sky-200/90">
                <span className="inline-flex items-center gap-1.5">
                  <Calculator className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                  <span>{isAr ? 'حساب السعرات والماكروز' : 'Calories & Macros'}</span>
                </span>
                <span className="text-white/25">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Utensils className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                  <span>{isAr ? 'خطة اقتصادية أو متكاملة' : 'Formule Éco ou Complète'}</span>
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={onOpenCoach}
                className="group min-h-[50px] w-full md:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-l from-[#061A3A] via-[#0B2A54] to-[#0284C7] border border-sky-300/50 px-6 sm:px-7 py-3 text-sm font-extrabold text-white shadow-[0_12px_30px_rgba(2,132,199,0.34)] hover:brightness-110 active:scale-[0.985] transition-all touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
              >
                <span>{isAr ? 'ابدأ خطتك مع كوتش CORE' : 'Lancer Coach CORE'}</span>
                <ArrowIcon
                  className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
