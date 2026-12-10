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
  Zap,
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

function resolveMealImage(result: CoachResult): {
  src: string;
  alt: Record<Lang, string>;
} {
  if (result.input.planMode === 'economic') {
    return {
      src: '/images/coach-meal-economic.webp',
      alt: {
        ar: 'وجبة اقتصادية محلية من السمك المشوي والأرز والعدس والبيض والتمر',
        fr: 'Repas économique local au poisson grillé, riz, lentilles, œufs et dattes',
      },
    };
  }

  const isCutGoal =
    result.input.goal === 'cut' || result.input.goal === 'female_fat_loss';

  if (isCutGoal) {
    return {
      src: '/images/coach-meal-cut.webp',
      alt: {
        ar: 'وجبة تنشيف محسوبة من الدجاج والسمك المشوي والأرز والعدس والبيض',
        fr: 'Repas de sèche maîtrisé : poulet, poisson grillé, riz, lentilles et œufs',
      },
    };
  }

  return {
    src: '/images/coach-meal-bulk.webp',
    alt: {
      ar: 'وجبة بناء عضلي غنية بالسعرات من الدجاج والأرز والبيض والشوفان بالموز والتمر',
      fr: 'Repas prise de masse : poulet grillé, riz, œufs et avoine aux bananes et dattes',
    },
  };
}

function resolveWorkoutImage(result: CoachResult): {
  src: string;
  alt: Record<Lang, string>;
  positionClass: string;
} {
  if (result.input.gender === 'female') {
    if (result.input.goal === 'female_healthy_gain') {
      return {
        src: '/images/coach-workout-female-gain.webp',
        alt: {
          ar: 'تمرين مقاومة أنثوي محتشم لتناسق القوام وزيادة الوزن الصحية',
          fr: 'Séance féminine modeste de renforcement pour une prise de poids saine',
        },
        positionClass: 'object-left-top',
      };
    }
    return {
      src: '/images/coach-workout-female-cut.webp',
      alt: {
        ar: 'تمرين شدّ وكارديو أنثوي محتشم للتنشيف الصحي وحرق الدهون',
        fr: 'Séance féminine modeste de tonification et cardio doux',
      },
      positionClass: 'object-left-top',
    };
  }

  // Male: higher-weight / fat-loss cinematic visual vs athletic muscle-building visual
  const useFatLossVisual =
    result.input.goal === 'cut' ||
    result.bmiCategory === 'overweight' ||
    result.bmiCategory === 'elevated';

  if (useFatLossVisual) {
    return {
      src: '/images/coach-workout-male-cut.webp',
      alt: {
        ar: 'تمرين حرق دهون ومقاومة سينمائي في الجيم',
        fr: 'Entraînement perte de gras et conditionnement en salle',
      },
      positionClass: 'object-left-top',
    };
  }

  return {
    src: '/images/coach-workout-male-build.webp',
    alt: {
      ar: 'تمرين أوزان وبناء عضلي سينمائي في الجيم',
      fr: 'Entraînement musculation aux haltères en salle',
    },
    positionClass: 'object-left-top',
  };
}

export const CoachResultCards: React.FC<CoachResultCardsProps> = ({ lang, result }) => {
  const isAr = lang === 'ar';
  const t = COPY[lang];
  const [scheduleOpen, setScheduleOpen] = useState<boolean>(false);

  const isEconomic = result.input.planMode === 'economic';
  const isFemale = result.input.gender === 'female';
  const isGym = result.input.location === 'gym';

  const mealVisual = resolveMealImage(result);
  const workoutVisual = resolveWorkoutImage(result);

  const economicBasket = getEconomicBasket(result.recommendation);
  const productRec = getProductRecommendation(result.recommendation);

  const primaryProduct = productRec
    ? VISIBLE_PRODUCTS.find((p) => p.id === productRec.primaryProductId) ?? null
    : null;

  const secondaryProduct =
    productRec && productRec.secondaryProductId
      ? VISIBLE_PRODUCTS.find((p) => p.id === productRec.secondaryProductId) ?? null
      : null;

  const creatineAddon = productRec?.creatineAddon ?? null;
  const creatineProduct = creatineAddon
    ? VISIBLE_PRODUCTS.find((p) => p.id === creatineAddon.productId) ?? null
    : null;

  // Always-on smooth side fade matching desktop editorial blending on every screen
  const sideFadeGradient = isAr
    ? 'linear-gradient(270deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.72) 34%, rgba(255,255,255,0) 100%)'
    : 'linear-gradient(90deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.72) 34%, rgba(255,255,255,0) 100%)';

  const cardShell =
    'relative overflow-hidden w-full rounded-none border-y border-x-0 sm:rounded-[24px] sm:border border-white bg-white/[0.97] text-[#0B132B] shadow-[0_18px_46px_rgba(0,0,0,0.36)]';

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* 1. NUTRITION CARD (Full-Bleed Edge-to-Edge on Mobile, Unified Side-by-Side Photo) */}
      <section className={cardShell}>
        <div className="grid grid-cols-12 items-stretch">
          <div className="col-span-8 p-3.5 sm:p-5 space-y-2.5 sm:space-y-3.5 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-1.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                  <Utensils className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-[13px] sm:text-base font-extrabold text-[#0B132B] leading-snug">
                    {isEconomic
                      ? isAr
                        ? 'التغذية اليومية الاقتصادية'
                        : 'Nutrition économique'
                      : isAr
                      ? 'التغذية اليومية المقترحة'
                      : 'Nutrition quotidienne'}
                  </h2>
                  <p className="text-[10px] sm:text-[11px] font-bold text-[#64748B] leading-tight">
                    {isEconomic
                      ? isAr
                        ? 'أطعمة محلية · بدون سلطة · 0 مكملات'
                        : 'Local · sans salade · 0 supplément'
                      : isAr
                      ? 'أطعمة متوفرة متوازنة حول وقت التمرين'
                      : 'Aliments accessibles autour de la séance'}
                  </p>
                </div>
              </div>

              {isEconomic ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F0F9FF] border border-[#BAE6FD] px-2 py-0.5 text-[9.5px] sm:text-[10.5px] font-extrabold text-[#0369A1]">
                  <Leaf className="h-2.5 w-2.5 sm:h-3 sm:w-3 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'توفير 100%' : '100 % Éco'}</span>
                </span>
              ) : null}
            </div>

            <ul className="space-y-1.5 sm:space-y-2.5">
              {result.meals.map((meal, idx) => (
                <li
                  key={idx}
                  className="rounded-lg sm:rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80 px-2.5 py-2 sm:px-3 sm:py-2.5 flex items-start gap-2 text-[11px] sm:text-[13px] leading-snug sm:leading-relaxed"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rounded-full bg-[#0284C7]"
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

          <div className="col-span-4 relative min-h-[168px] overflow-hidden bg-[#F8FAFC]">
            <img
              src={mealVisual.src}
              alt={mealVisual.alt[lang]}
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-left"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 start-0 w-10 sm:w-20"
              style={{ background: sideFadeGradient }}
            />
          </div>
        </div>
      </section>

      {/* 2. WORKOUT CARD (Full-Bleed Edge-to-Edge on Mobile, Dynamic Cinematic Photo) */}
      <section className={cardShell}>
        <div className="grid grid-cols-12 items-stretch">
          <div className="col-span-8 p-3.5 sm:p-5 space-y-2.5 sm:space-y-3.5 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                <Dumbbell className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-[13px] sm:text-base font-extrabold text-[#0B132B] leading-snug">
                  {isFemale
                    ? isAr
                      ? 'برنامجك التدريبي الأنثوي'
                      : 'Votre programme féminin'
                    : isAr
                    ? 'مقادير التمرين والأوزان'
                    : 'Volume d’entraînement'}
                </h2>
                <p className="text-[10px] sm:text-[11px] font-bold text-[#64748B] leading-tight">
                  {isGym
                    ? isAr
                      ? `في الجيم · ${result.input.daysPerWeek} أيام أسبوعياً`
                      : `En salle · ${result.input.daysPerWeek} j / sem.`
                    : isAr
                    ? `في المنزل · ${result.input.daysPerWeek} أيام أسبوعياً`
                    : `À domicile · ${result.input.daysPerWeek} j / sem.`}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-[11px] sm:text-[13px] leading-snug sm:leading-relaxed">
              <div className="rounded-lg sm:rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80 p-2.5 sm:p-3 flex items-start gap-2">
                <Dumbbell
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 mt-0.5 text-[#0284C7]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="font-extrabold text-[#0B132B]">
                    {isFemale
                      ? isAr
                        ? 'الشدّ والمقاومة: '
                        : 'Tonification : '
                      : isAr
                      ? 'المقاومة والأوزان: '
                      : 'Résistance : '}
                  </span>
                  <span className="text-[#334155] font-medium">
                    <BidiAutoText text={result.workout.resistanceSummary[lang]} />
                  </span>
                </div>
              </div>

              <div className="rounded-lg sm:rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80 p-2.5 sm:p-3 flex items-start gap-2">
                <HeartPulse
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 mt-0.5 text-[#0284C7]"
                  aria-hidden="true"
                />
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

            <div className="pt-0.5">
              <button
                type="button"
                aria-expanded={scheduleOpen}
                onClick={() => setScheduleOpen((prev) => !prev)}
                className="min-h-[40px] sm:min-h-[44px] w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 sm:px-3.5 py-1.5 sm:py-2 flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-extrabold text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
              >
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <CalendarDays
                    className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#0284C7] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {scheduleOpen
                      ? isAr
                        ? 'إخفاء جدول الأسبوع'
                        : 'Masquer les 7 jours'
                      : isAr
                      ? 'عرض توزيع الأسبوع (7 أيام)'
                      : 'Programme de la semaine (7 j)'}
                  </span>
                </span>
                {scheduleOpen ? (
                  <ChevronUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div className="col-span-4 relative min-h-[172px] overflow-hidden bg-[#0B132B]">
            <img
              src={workoutVisual.src}
              alt={workoutVisual.alt[lang]}
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover ${workoutVisual.positionClass}`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 start-0 w-10 sm:w-20"
              style={{ background: sideFadeGradient }}
            />
          </div>
        </div>

        {scheduleOpen ? (
          <div className="border-t border-[#E2E8F0] bg-[#F8FAFC]/85 p-3.5 sm:p-4 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {result.workout.schedule.map((day, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs border ${
                    day.isRest
                      ? 'bg-white border-[#E2E8F0] text-[#64748B]'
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
            <p className="text-[10.5px] sm:text-[11px] text-[#475569] leading-relaxed pt-0.5">
              {result.workout.weeklyNote[lang]}
            </p>
          </div>
        ) : null}
      </section>

      {/* 3. RECOMMENDATION CARD (Economic Weekly Basket OR Matched CORE Supplement + Creatine Add-On) */}
      {economicBasket ? (
        <section className={cardShell}>
          <div className="grid grid-cols-12 items-stretch">
            <div className="col-span-8 p-3.5 sm:p-5 space-y-2.5 sm:space-y-3 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                  <ShoppingBasket className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="text-[13px] sm:text-base font-extrabold text-[#0B132B] leading-snug">
                    {economicBasket.title[lang]}
                  </h2>
                  <p className="text-[10px] sm:text-[11px] font-bold text-[#0284C7] leading-snug mt-0.5">
                    {economicBasket.subtitle[lang]}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 sm:space-y-2">
                {economicBasket.groups.map((grp, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg sm:rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 sm:p-3 text-[11px] sm:text-xs leading-snug sm:leading-relaxed"
                  >
                    <p className="font-extrabold text-[#0B132B]">{grp.label[lang]}</p>
                    <p className="text-[#334155] font-medium mt-0.5">{grp.items[lang]}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-4 relative min-h-[168px] overflow-hidden bg-[#F8FAFC]">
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
                className="pointer-events-none absolute inset-y-0 start-0 w-10 sm:w-20"
                style={{ background: sideFadeGradient }}
              />
            </div>
          </div>
        </section>
      ) : productRec && primaryProduct ? (
        <section className={`${cardShell} p-4 sm:p-5 space-y-3.5`}>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
              <Package className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-[13px] sm:text-base font-extrabold text-[#0B132B] leading-snug">
                {isAr ? 'مكملك المقترح من CORE' : 'Votre complément recommandé CORE'}
              </h2>
              <p className="text-[10.5px] sm:text-[11px] font-bold text-[#64748B]">
                {isAr ? 'مختار تلقائياً حسب هدفك ومقاييسك' : 'Sélectionné selon votre objectif'}
              </p>
            </div>
          </div>

          {/* Primary Protein Card */}
          <div className="grid grid-cols-12 items-center gap-3 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 sm:p-4">
            <div className="col-span-8 space-y-1.5 sm:space-y-2 min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[10px] sm:text-[10.5px] font-extrabold text-[#0369A1]">
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'الأنسب لهدفك' : 'Adapté à votre objectif'}</span>
              </span>
              <h3 className="text-[13px] sm:text-base font-extrabold text-[#0B132B] leading-snug">
                {primaryProduct.name[lang]}
              </h3>
              <p className="text-[11px] sm:text-xs text-[#475569] leading-relaxed">
                {productRec.reason[lang]}
              </p>
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1">
                <BidiNum className="font-display text-base sm:text-xl font-extrabold text-[#0B132B]">
                  {formatPriceMru(primaryProduct.priceMru, lang)}
                </BidiNum>
                <a
                  href={buildWhatsAppOrderUrl(primaryProduct, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] sm:min-h-[40px] inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#08152C] via-[#0B1E3D] to-[#0E355E] px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-extrabold text-white hover:brightness-110 transition-all touch-manipulation"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5 text-[#7DD3FC]" />
                  <span>{t.catalog.orderBtn}</span>
                </a>
              </div>
            </div>

            <div className="col-span-4 flex items-center justify-center">
              <SafeImage
                src={primaryProduct.image}
                alt={primaryProduct.name[lang]}
                width={primaryProduct.assetConstraints.naturalWidth}
                height={primaryProduct.assetConstraints.naturalHeight}
                loading="lazy"
                decoding="async"
                fallbackLabel={primaryProduct.name[lang]}
                containerClassName="w-full max-w-[136px] aspect-[1400/1180] flex items-center justify-center"
                className="h-full w-full object-contain"
              />
            </div>
          </div>

          {/* Dedicated Optional Creatine Add-On Card (Healthy Weight + Muscle Building + Standard Plan) */}
          {creatineAddon && creatineProduct ? (
            <div className="grid grid-cols-12 items-center gap-3 rounded-2xl bg-gradient-to-br from-[#F0F9FF] via-[#F8FAFC] to-white border border-[#7DD3FC]/60 p-3 sm:p-4">
              <div className="col-span-8 space-y-1.5 sm:space-y-2 min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0B132B] px-2.5 py-0.5 text-[10px] sm:text-[10.5px] font-extrabold text-[#7DD3FC]">
                  <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{creatineAddon.badge[lang]}</span>
                </span>
                <h3 className="text-[13px] sm:text-[15px] font-extrabold text-[#0B132B] leading-snug">
                  {creatineAddon.title[lang]}
                </h3>
                <p className="text-[11px] sm:text-xs text-[#334155] leading-relaxed">
                  {creatineAddon.benefit[lang]}
                </p>
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1">
                  <BidiNum className="font-display text-base sm:text-lg font-extrabold text-[#0B132B]">
                    {formatPriceMru(creatineProduct.priceMru, lang)}
                  </BidiNum>
                  <a
                    href={buildWhatsAppOrderUrl(creatineProduct, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] sm:min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-[#0284C7] bg-white px-3.5 py-1 text-[11px] sm:text-xs font-extrabold text-[#0284C7] hover:bg-[#0284C7] hover:text-white transition-colors touch-manipulation"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                    <span>{isAr ? 'أضف الكرياتين عبر واتساب' : 'Commander la Créatine'}</span>
                  </a>
                </div>
              </div>

              <div className="col-span-4 flex items-center justify-center">
                <SafeImage
                  src={creatineProduct.image}
                  alt={creatineProduct.name[lang]}
                  width={creatineProduct.assetConstraints.naturalWidth}
                  height={creatineProduct.assetConstraints.naturalHeight}
                  loading="lazy"
                  decoding="async"
                  fallbackLabel={creatineProduct.name[lang]}
                  containerClassName="w-full max-w-[126px] aspect-[1400/1180] flex items-center justify-center"
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          ) : secondaryProduct && productRec.secondaryNote ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] px-3 py-2 sm:px-3.5 sm:py-2.5 text-[11px] sm:text-xs">
              <span className="font-bold text-[#0C4A6E]">
                <BidiAutoText text={productRec.secondaryNote[lang]} />
              </span>
              <a
                href={buildWhatsAppOrderUrl(secondaryProduct, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[34px] inline-flex items-center font-extrabold text-[#0284C7] hover:underline shrink-0"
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
