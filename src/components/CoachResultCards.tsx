import React, { useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  HeartPulse,
  Package,
  ShoppingBasket,
  Utensils,
} from 'lucide-react';
import {
  COPY,
  Lang,
  VISIBLE_PRODUCTS,
  buildWhatsAppOrderUrl,
  formatPriceMru,
} from '../data/storeData';
import { CoachResult } from '../data/coachEngine';
import { WhatsAppIcon } from './BrandAssets';
import { SafeImage } from './SafeImage';
import { BidiAutoText, BidiNum } from './BidiText';

interface CoachResultCardsProps {
  lang: Lang;
  result: CoachResult;
}

export const CoachResultCards: React.FC<CoachResultCardsProps> = ({ lang, result }) => {
  const isAr = lang === 'ar';
  const t = COPY[lang];
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const mealImage =
    result.input.planMode === 'economic'
      ? '/images/coach-meal-economic.webp'
      : '/images/coach-meal-standard.webp';

  const workoutImage =
    result.input.gender === 'female'
      ? '/images/coach-workout-female.webp'
      : '/images/coach-workout-male.webp';

  const primaryProduct =
    result.recommendation.kind === 'products'
      ? VISIBLE_PRODUCTS.find((p) => p.id === result.recommendation.primaryProductId) ?? null
      : null;

  const secondaryProduct =
    result.recommendation.kind === 'products' && result.recommendation.secondaryProductId
      ? VISIBLE_PRODUCTS.find((p) => p.id === result.recommendation.secondaryProductId) ?? null
      : null;

  return (
    <div className="space-y-4">
      {/* 1. Nutrition Card (Pure White + Smoothly Blended Realistic Meal Photo) */}
      <section className="relative overflow-hidden rounded-[24px] bg-white/[0.97] text-[#0B132B] shadow-[0_14px_38px_rgba(0,0,0,0.32)] border border-white">
        <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
          {/* Text Column */}
          <div className="sm:col-span-8 p-4 sm:p-5 space-y-3 order-2 sm:order-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                <Utensils className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#0B132B] leading-snug">
                  {result.input.planMode === 'economic'
                    ? isAr
                      ? 'التغذية اليومية الاقتصادية (بدون سلطة • بدون مكملات)'
                      : 'Nutrition quotidienne économique (sans salade • 0 supplément)'
                    : isAr
                    ? 'التغذية اليومية المقترحة (أطعمة متوفرة)'
                    : 'Nutrition quotidienne suggérée (aliments accessibles)'}
                </h2>
              </div>
            </div>

            <ul className="space-y-2.5">
              {result.meals.map((meal, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#0284C7]"
                  />
                  <div className="min-w-0">
                    <span className="font-extrabold text-[#0B132B]">{meal.slot[lang]}: </span>
                    <span className="text-[#334155] font-medium">
                      <BidiAutoText text={meal.description[lang]} />
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Blended Photo Column */}
          <div className="sm:col-span-4 relative h-40 sm:h-auto min-h-[160px] order-1 sm:order-2 overflow-hidden">
            <img
              src={mealImage}
              alt={isAr ? 'نموذج الوجبة المقترحة' : 'Exemple de repas suggéré'}
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-left"
            />
            {/* Mobile bottom fade into white card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14 sm:hidden"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.97) 100%)',
              }}
            />
            {/* Desktop side fade into white card */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute inset-y-0 start-0 w-16"
              style={{
                background: isAr
                  ? 'linear-gradient(270deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0) 100%)'
                  : 'linear-gradient(90deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0) 100%)',
              }}
            />
          </div>
        </div>
      </section>

      {/* 2. Workout Card (Male / Female Realistic Photo + Expandable Weekly Schedule) */}
      <section className="relative overflow-hidden rounded-[24px] bg-white/[0.97] text-[#0B132B] shadow-[0_14px_38px_rgba(0,0,0,0.32)] border border-white">
        <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
          {/* Text Column */}
          <div className="sm:col-span-8 p-4 sm:p-5 space-y-3 order-2 sm:order-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                <Dumbbell className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-[#0B132B] leading-snug">
                {result.input.gender === 'female'
                  ? isAr
                    ? `برنامجك الأنثوي (${result.input.location === 'gym' ? 'في الجيم' : 'في المنزل'})`
                    : `Votre programme féminin (${result.input.location === 'gym' ? 'En salle' : 'À domicile'})`
                  : isAr
                  ? `مقادير التمرين والأوزان (${result.input.location === 'gym' ? 'في الجيم' : 'في المنزل'})`
                  : `Volume d’entraînement (${result.input.location === 'gym' ? 'En salle' : 'À domicile'})`}
              </h2>
            </div>

            <div className="space-y-2.5 text-xs sm:text-[13px] leading-relaxed">
              <div className="flex items-start gap-2.5">
                <Dumbbell className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]" aria-hidden="true" />
                <div>
                  <span className="font-extrabold text-[#0B132B]">
                    {isAr ? 'المقاومة والأوزان: ' : 'Résistance & charges : '}
                  </span>
                  <span className="text-[#334155] font-medium">
                    <BidiAutoText text={result.workout.resistanceSummary[lang]} />
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <HeartPulse className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]" aria-hidden="true" />
                <div>
                  <span className="font-extrabold text-[#0B132B]">
                    {isAr ? 'الكارديو: ' : 'Cardio : '}
                  </span>
                  <span className="text-[#334155] font-medium">
                    <BidiAutoText text={result.workout.cardioSummary[lang]} />
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Weekly Schedule Toggle */}
            <div className="pt-1">
              <button
                type="button"
                aria-expanded={scheduleOpen}
                onClick={() => setScheduleOpen((prev) => !prev)}
                className="min-h-[42px] w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 flex items-center justify-between text-xs font-extrabold text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] transition-colors touch-manipulation"
              >
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                  <span>
                    {scheduleOpen
                      ? isAr
                        ? 'إخفاء توزيع أيام الأسبوع'
                        : 'Masquer le programme hebdomadaire'
                      : isAr
                      ? 'عرض توزيع أيام الأسبوع (ماذا تستهدف يومياً)'
                      : 'Voir le programme de la semaine (7 jours)'}
                  </span>
                </span>
                {scheduleOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>

              {scheduleOpen ? (
                <div className="mt-3 space-y-2">
                  <div className="grid grid-cols-1 gap-1.5">
                    {result.workout.schedule.map((day, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs border ${
                          day.isRest
                            ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                            : 'bg-[#F0F9FF] border-[#BAE6FD] text-[#0B132B]'
                        }`}
                      >
                        <span className="font-extrabold shrink-0">{day.dayLabel[lang]}</span>
                        <span className="font-bold text-end">
                          <BidiAutoText text={day.focus[lang]} />
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#475569] leading-relaxed pt-0.5">
                    {result.workout.weeklyNote[lang]}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {/* Blended Photo Column */}
          <div className="sm:col-span-4 relative h-44 sm:h-auto min-h-[175px] order-1 sm:order-2 overflow-hidden">
            <img
              src={workoutImage}
              alt={isAr ? 'البرنامج التدريبي المقترح' : 'Programme d’entraînement'}
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-top sm:object-left"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14 sm:hidden"
              style={{
                background:
                  'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.97) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute inset-y-0 start-0 w-16"
              style={{
                background: isAr
                  ? 'linear-gradient(270deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0) 100%)'
                  : 'linear-gradient(90deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0) 100%)',
              }}
            />
          </div>
        </div>
      </section>

      {/* 3. Recommendation Card (CORE Supplement for Standard OR Economic Basket for Economic) */}
      {result.recommendation.kind === 'economic_basket' ? (
        <section className="relative overflow-hidden rounded-[24px] bg-white/[0.97] text-[#0B132B] shadow-[0_14px_38px_rgba(0,0,0,0.32)] border border-white">
          <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-8 p-4 sm:p-5 space-y-3 order-2 sm:order-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                  <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0B132B] leading-snug">
                    {result.recommendation.title[lang]}
                  </h2>
                  <p className="text-[11px] font-bold text-[#0284C7]">
                    {result.recommendation.subtitle[lang]}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {result.recommendation.groups.map((grp, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 text-xs leading-relaxed"
                  >
                    <p className="font-extrabold text-[#0B132B]">{grp.label[lang]}</p>
                    <p className="text-[#334155] mt-0.5">{grp.items[lang]}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="sm:col-span-4 relative h-40 sm:h-auto min-h-[160px] order-1 sm:order-2 overflow-hidden">
              <img
                src="/images/coach-economic-basket.webp"
                alt={result.recommendation.title[lang]}
                width={960}
                height={720}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-left"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14 sm:hidden"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.97) 100%)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute inset-y-0 start-0 w-16"
                style={{
                  background: isAr
                    ? 'linear-gradient(270deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0) 100%)'
                    : 'linear-gradient(90deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0) 100%)',
                }}
              />
            </div>
          </div>
        </section>
      ) : primaryProduct ? (
        <section className="rounded-[24px] bg-white/[0.97] text-[#0B132B] p-4 sm:p-5 shadow-[0_14px_38px_rgba(0,0,0,0.32)] border border-white space-y-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
              <Package className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 className="text-sm sm:text-base font-extrabold text-[#0B132B]">
              {isAr ? 'مكملك المقترح من CORE' : 'Votre complément recommandé CORE'}
            </h2>
          </div>

          <div className="grid grid-cols-12 items-center gap-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 sm:p-4">
            <div className="col-span-7 sm:col-span-8 space-y-2 min-w-0">
              <span className="inline-flex items-center rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0369A1]">
                {isAr ? 'الأنسب لهدفك' : 'Adapté à votre objectif'}
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-[#0B132B] leading-snug">
                <BidiAutoText text={primaryProduct.name[lang]} />
              </h3>
              <p className="text-[11.5px] sm:text-xs text-[#475569] leading-relaxed">
                {result.recommendation.reason[lang]}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <BidiNum className="font-display text-lg sm:text-xl font-extrabold text-[#0B132B]">
                  {formatPriceMru(primaryProduct.priceMru, lang)}
                </BidiNum>
                <a
                  href={buildWhatsAppOrderUrl(primaryProduct, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#08152C] via-[#0B1E3D] to-[#0E355E] px-3.5 py-1.5 text-xs font-extrabold text-white hover:brightness-110 transition-all touch-manipulation"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5 text-[#7DD3FC]" />
                  <span>{t.catalog.orderBtn}</span>
                </a>
              </div>
            </div>

            <div className="col-span-5 sm:col-span-4 flex items-center justify-center">
              <SafeImage
                src={primaryProduct.image}
                alt={primaryProduct.name[lang]}
                width={primaryProduct.assetConstraints.naturalWidth}
                height={primaryProduct.assetConstraints.naturalHeight}
                loading="lazy"
                decoding="async"
                fallbackLabel={primaryProduct.name[lang]}
                containerClassName="w-full max-w-[140px] aspect-[1400/1180] flex items-center justify-center"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          {secondaryProduct && result.recommendation.secondaryNote ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] px-3.5 py-2.5 text-xs">
              <span className="font-bold text-[#0C4A6E]">
                <BidiAutoText text={result.recommendation.secondaryNote[lang]} />
              </span>
              <a
                href={buildWhatsAppOrderUrl(secondaryProduct, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-[#0284C7] hover:underline shrink-0"
              >
                {t.catalog.orderBtn}
              </a>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
};
