import React, { useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  HeartPulse,
  Leaf,
  Package,
  ShoppingBasket,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  COPY,
  Lang,
  VISIBLE_PRODUCTS,
  buildWhatsAppOrderUrl,
  formatPriceMru,
} from '../data/storeData';
import {
  CoachResult,
  getEconomicBasket,
  getProductRecommendation,
} from '../data/coachEngine';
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
  const [scheduleOpen, setScheduleOpen] = useState<boolean>(false);

  const isEconomic = result.input.planMode === 'economic';
  const isFemale = result.input.gender === 'female';
  const isGym = result.input.location === 'gym';

  const mealImage = isEconomic
    ? '/images/coach-meal-economic.webp'
    : '/images/coach-meal-standard.webp';

  const workoutImage = isFemale
    ? '/images/coach-workout-female.webp'
    : '/images/coach-workout-male.webp';

  const economicBasket = getEconomicBasket(result.recommendation);
  const productRec = getProductRecommendation(result.recommendation);

  const primaryProduct = productRec
    ? VISIBLE_PRODUCTS.find((p) => p.id === productRec.primaryProductId) ?? null
    : null;

  const secondaryProduct =
    productRec && productRec.secondaryProductId
      ? VISIBLE_PRODUCTS.find((p) => p.id === productRec.secondaryProductId) ?? null
      : null;

  const sideFadeGradient = isAr
    ? 'linear-gradient(270deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.65) 38%, rgba(255,255,255,0) 100%)'
    : 'linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.65) 38%, rgba(255,255,255,0) 100%)';

  const bottomFadeGradient =
    'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.72) 55%, rgba(255,255,255,0.98) 100%)';

  return (
    <div className="space-y-4">
      {/* 1. NUTRITION CARD (Crisp Pure White + Smoothly Blended Realistic Meal Photo) */}
      <section className="relative overflow-hidden rounded-[24px] bg-white/[0.98] text-[#0B132B] shadow-[0_16px_42px_rgba(0,0,0,0.34)] border border-white">
        <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
          {/* Content Column */}
          <div className="sm:col-span-8 p-4 sm:p-5 space-y-3.5 order-2 sm:order-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                  <Utensils className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0B132B] leading-snug">
                    {isEconomic
                      ? isAr
                        ? 'التغذية اليومية الاقتصادية'
                        : 'Nutrition quotidienne économique'
                      : isAr
                      ? 'التغذية اليومية المقترحة'
                      : 'Nutrition quotidienne suggérée'}
                  </h2>
                  <p className="text-[11px] font-bold text-[#64748B]">
                    {isEconomic
                      ? isAr
                        ? 'أطعمة محلية متوفرة · بدون سلطة · 0 مكملات'
                        : 'Aliments locaux accessibles · sans salade · 0 supplément'
                      : isAr
                      ? 'أطعمة متوفرة متوازنة حول وقت التمرين'
                      : 'Aliments accessibles répartis autour de la séance'}
                  </p>
                </div>
              </div>

              {isEconomic ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F0F9FF] border border-[#BAE6FD] px-2.5 py-1 text-[10.5px] font-extrabold text-[#0369A1]">
                  <Leaf className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'توفير 100%' : '100 % Éco'}</span>
                </span>
              ) : null}
            </div>

            <ul className="space-y-2.5">
              {result.meals.map((meal, idx) => (
                <li
                  key={idx}
                  className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80 px-3 py-2.5 flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed"
                >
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
          <div className="sm:col-span-4 relative h-44 sm:h-auto min-h-[176px] order-1 sm:order-2 overflow-hidden bg-[#F8FAFC]">
            <img
              src={mealImage}
              alt={
                isEconomic
                  ? isAr
                    ? 'وجبة اقتصادية محلية من السمك والأرز والعدس والبيض'
                    : 'Repas économique local au poisson, riz, lentilles et œufs'
                  : isAr
                  ? 'وجبة رياضية متكاملة من الدجاج والأرز والبيض والشوفان'
                  : 'Repas sportif équilibré poulet, riz, œufs et avoine'
              }
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-left"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:hidden"
              style={{ background: bottomFadeGradient }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute inset-y-0 start-0 w-20"
              style={{ background: sideFadeGradient }}
            />
          </div>
        </div>
      </section>

      {/* 2. WORKOUT CARD (Male / Female Realistic Photo + Expandable 7-Day Split) */}
      <section className="relative overflow-hidden rounded-[24px] bg-white/[0.98] text-[#0B132B] shadow-[0_16px_42px_rgba(0,0,0,0.34)] border border-white">
        <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
          {/* Content Column */}
          <div className="sm:col-span-8 p-4 sm:p-5 space-y-3.5 order-2 sm:order-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                  <Dumbbell className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0B132B] leading-snug">
                    {isFemale
                      ? isAr
                        ? 'برنامجك التدريبي الأنثوي المخصّص'
                        : 'Votre programme féminin dédié'
                      : isAr
                      ? 'مقادير التمرين والأوزان'
                      : 'Volume d’entraînement & charges'}
                  </h2>
                  <p className="text-[11px] font-bold text-[#64748B]">
                    {isGym
                      ? isAr
                        ? `في الجيم · ${result.input.daysPerWeek} أيام أسبوعياً`
                        : `En salle · ${result.input.daysPerWeek} jours / sem.`
                      : isAr
                      ? `في المنزل · ${result.input.daysPerWeek} أيام أسبوعياً`
                      : `À domicile · ${result.input.daysPerWeek} jours / sem.`}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs sm:text-[13px] leading-relaxed">
              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80 p-3 flex items-start gap-2.5">
                <Dumbbell className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="font-extrabold text-[#0B132B]">
                    {isFemale
                      ? isAr
                        ? 'تمارين الشدّ والمقاومة: '
                        : 'Tonification & résistance : '
                      : isAr
                      ? 'المقاومة والأوزان: '
                      : 'Résistance & charges : '}
                  </span>
                  <span className="text-[#334155] font-medium">
                    <BidiAutoText text={result.workout.resistanceSummary[lang]} />
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80 p-3 flex items-start gap-2.5">
                <HeartPulse className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]" aria-hidden="true" />
                <div className="min-w-0">
                  <span className="font-extrabold text-[#0B132B]">
                    {isAr ? 'الكارديو: ' : 'Cardio : '}
                  </span>
                  <span className="text-[#334155] font-medium">
                    <BidiAutoText text={result.workout.cardioSummary[lang]} />
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive 7-Day Weekly Schedule Toggle */}
            <div className="pt-0.5">
              <button
                type="button"
                aria-expanded={scheduleOpen}
                onClick={() => setScheduleOpen((prev) => !prev)}
                className="min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-extrabold text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
              >
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                  <span>
                    {scheduleOpen
                      ? isAr
                        ? 'إخفاء توزيع أيام الأسبوع (7 أيام)'
                        : 'Masquer le programme de la semaine (7 jours)'
                      : isAr
                      ? 'عرض توزيع أيام الأسبوع (7 أيام)'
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
                        className={`rounded-xl px-3 py-2 flex items-center justify-between gap-3 text-xs border ${
                          day.isRest
                            ? 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                            : 'bg-[#F0F9FF] border-[#BAE6FD] text-[#0B132B]'
                        }`}
                      >
                        <span
                          className={`font-extrabold shrink-0 ${
                            day.isRest ? 'text-[#64748B]' : 'text-[#0284C7]'
                          }`}
                        >
                          {day.dayLabel[lang]}
                        </span>
                        <span className="font-bold text-end min-w-0">
                          <BidiAutoText text={day.focus[lang]} />
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#475569] leading-relaxed pt-1">
                    {result.workout.weeklyNote[lang]}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {/* Blended Photo Column */}
          <div className="sm:col-span-4 relative h-48 sm:h-auto min-h-[190px] order-1 sm:order-2 overflow-hidden bg-[#0B132B]">
            <img
              src={workoutImage}
              alt={
                isFemale
                  ? isAr
                    ? 'تمرين شدّ ومقاومة أنثوي بملابس رياضية محتشمة'
                    : 'Séance de tonification féminine avec haltères légers'
                  : isAr
                  ? 'تمرين مقاومة وأوزان في صالة الجيم'
                  : 'Entraînement musculation en salle'
              }
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover ${
                isFemale ? 'object-top sm:object-left-top' : 'object-top sm:object-left'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:hidden"
              style={{ background: bottomFadeGradient }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute inset-y-0 start-0 w-20"
              style={{ background: sideFadeGradient }}
            />
          </div>
        </div>
      </section>

      {/* 3. RECOMMENDATION CARD (Economic Pantry Basket OR Matched CORE Supplement) */}
      {economicBasket ? (
        <section className="relative overflow-hidden rounded-[24px] bg-white/[0.98] text-[#0B132B] shadow-[0_16px_42px_rgba(0,0,0,0.34)] border border-white">
          <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-8 p-4 sm:p-5 space-y-3 order-2 sm:order-1">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                  <ShoppingBasket className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#0B132B] leading-snug">
                    {economicBasket.title[lang]}
                  </h2>
                  <p className="text-[11px] font-bold text-[#0284C7] leading-snug mt-0.5">
                    {economicBasket.subtitle[lang]}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {economicBasket.groups.map((grp, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs leading-relaxed"
                  >
                    <p className="font-extrabold text-[#0B132B]">{grp.label[lang]}</p>
                    <p className="text-[#334155] font-medium mt-0.5">{grp.items[lang]}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="sm:col-span-4 relative h-44 sm:h-auto min-h-[176px] order-1 sm:order-2 overflow-hidden bg-[#F8FAFC]">
              <img
                src="/images/coach-economic-basket.webp"
                alt={economicBasket.title[lang]}
                width={960}
                height={720}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-left"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 sm:hidden"
                style={{ background: bottomFadeGradient }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute inset-y-0 start-0 w-20"
                style={{ background: sideFadeGradient }}
              />
            </div>
          </div>
        </section>
      ) : productRec && primaryProduct ? (
        <section className="rounded-[24px] bg-white/[0.98] text-[#0B132B] p-4 sm:p-5 shadow-[0_16px_42px_rgba(0,0,0,0.34)] border border-white space-y-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
              <Package className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[#0B132B] leading-snug">
                {isAr ? 'مكملك المقترح من CORE' : 'Votre complément recommandé CORE'}
              </h2>
              <p className="text-[11px] font-bold text-[#64748B]">
                {isAr ? 'مختار تلقائياً حسب هدفك ومقاييسك' : 'Sélectionné selon votre objectif'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-12 items-center gap-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 sm:p-4">
            <div className="col-span-7 sm:col-span-8 space-y-2 min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0369A1]">
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'الأنسب لهدفك' : 'Adapté à votre objectif'}</span>
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-[#0B132B] leading-snug">
                <BidiAutoText text={primaryProduct.name[lang]} />
              </h3>
              <p className="text-[11.5px] sm:text-xs text-[#475569] leading-relaxed">
                {productRec.reason[lang]}
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <BidiNum className="font-display text-lg sm:text-xl font-extrabold text-[#0B132B]">
                  {formatPriceMru(primaryProduct.priceMru, lang)}
                </BidiNum>
                <a
                  href={buildWhatsAppOrderUrl(primaryProduct, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#08152C] via-[#0B1E3D] to-[#0E355E] px-4 py-1.5 text-xs font-extrabold text-white hover:brightness-110 transition-all touch-manipulation"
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
                containerClassName="w-full max-w-[144px] aspect-[1400/1180] flex items-center justify-center"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          {secondaryProduct && productRec.secondaryNote ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] px-3.5 py-2.5 text-xs">
              <span className="font-bold text-[#0C4A6E]">
                <BidiAutoText text={productRec.secondaryNote[lang]} />
              </span>
              <a
                href={buildWhatsAppOrderUrl(secondaryProduct, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] inline-flex items-center font-extrabold text-[#0284C7] hover:underline shrink-0"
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
