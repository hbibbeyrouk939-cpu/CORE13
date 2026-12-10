import React, { useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  HeartPulse,
  Leaf,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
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
  width: number;
  height: number;
} {
  if (result.input.planMode === 'economic') {
    return {
      src: '/images/coach-meal-economic.webp',
      alt: {
        ar: 'وجبة اقتصادية محلية من السمك المشوي والأرز والعدس والبيض والتمر',
        fr: 'Repas économique local au poisson grillé, riz, lentilles, œufs et dattes',
      },
      width: 1080,
      height: 1210,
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
      width: 1080,
      height: 1051,
    };
  }

  return {
    src: '/images/coach-meal-bulk.webp',
    alt: {
      ar: 'وجبة بناء عضلي غنية بالسعرات من الدجاج والأرز والبيض والشوفان بالموز والتمر',
      fr: 'Repas prise de masse : poulet grillé, riz, œufs et avoine aux bananes et dattes',
    },
    width: 1080,
    height: 965,
  };
}

function resolveWorkoutImage(result: CoachResult): {
  src: string;
  alt: Record<Lang, string>;
  gradeClass: string;
  width: number;
  height: number;
} {
  if (result.input.gender === 'female') {
    if (result.input.goal === 'female_healthy_gain') {
      return {
        src: '/images/coach-workout-female-gain.webp',
        alt: {
          ar: 'تمرين مقاومة أنثوي محتشم لتناسق القوام وزيادة الوزن الصحية',
          fr: 'Séance féminine modeste de renforcement pour une prise de poids saine',
        },
        gradeClass: 'coach-athlete-grade-female',
        width: 960,
        height: 1101,
      };
    }
    return {
      src: '/images/coach-workout-female-cut.webp',
      alt: {
        ar: 'تمرين شدّ وكارديو أنثوي محتشم للتنشيف الصحي وحرق الدهون',
        fr: 'Séance féminine modeste de tonification et cardio doux',
      },
      gradeClass: 'coach-athlete-grade-female',
      width: 960,
      height: 1165,
    };
  }

  const useFatLossVisual =
    result.input.goal === 'cut' ||
    result.bmiCategory === 'overweight' ||
    result.bmiCategory === 'elevated';

  if (useFatLossVisual) {
    return {
      src: '/images/coach-workout-male-cut.webp',
      alt: {
        ar: 'نحت عضلي كلاسيكي يرمز للتنشيف والدقة العضلية',
        fr: 'Sculpture athlétique symbolisant sèche et définition musculaire',
      },
      gradeClass: 'coach-athlete-grade-dark',
      width: 1080,
      height: 1426,
    };
  }

  return {
    src: '/images/coach-workout-male-build.webp',
    alt: {
      ar: 'بنية عضلية بارزة للظهر والكتفين ترمز للقوة والبناء العضلي',
      fr: 'Physique athlétique sculpté symbolisant force et prise de muscle',
    },
    gradeClass: 'coach-athlete-grade-dark',
    width: 1080,
    height: 1152,
  };
}

export const CoachResultCards: React.FC<CoachResultCardsProps> = ({ lang, result }) => {
  const isAr = lang === 'ar';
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

  const workoutDaysSubtitle =
    isFemale && result.input.daysPerWeek === 6
      ? isGym
        ? isAr
          ? 'في الجيم · 5 أيام + يوم استشفائي'
          : 'En salle · 5 j + 1 j récup.'
        : isAr
        ? 'في المنزل · 5 أيام + يوم استشفائي'
        : 'À domicile · 5 j + 1 j récup.'
      : isGym
      ? isAr
        ? `في الجيم · ${result.input.daysPerWeek} أيام أسبوعياً`
        : `En salle · ${result.input.daysPerWeek} j / sem.`
      : isAr
      ? `في المنزل · ${result.input.daysPerWeek} أيام أسبوعياً`
      : `À domicile · ${result.input.daysPerWeek} j / sem.`;

  const unifiedOrderLabel = isAr ? 'اطلب عبر الواتساب' : 'Commander sur WhatsApp';
  const unifiedOrderBtnClass =
    'min-h-[42px] inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-l from-[#061A3A] via-[#0B2A54] to-[#0284C7] border border-[#7DD3FC]/45 px-5 py-2 text-xs sm:text-[13px] font-extrabold text-white shadow-[0_8px_22px_rgba(6,26,58,0.28)] hover:brightness-110 active:scale-[0.98] transition-all touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]';

  // Calm obsidian stage shared identically across Meals (01), Workout (02), and Economic Basket (03)
  const darkStageShell =
    'relative overflow-hidden w-full rounded-none sm:rounded-[26px] border-y border-x-0 sm:border border-white/15 bg-[#060B16] text-white shadow-[0_22px_56px_rgba(4,9,20,0.52)]';

  const floatingChipClass =
    'inline-flex items-center gap-1.5 rounded-full bg-[#060B16]/75 backdrop-blur-md border border-white/20 px-3 py-1.5 text-[10.5px] font-extrabold text-white/95 shadow-sm';

  const accentLineStyle: React.CSSProperties = {
    background: isAr
      ? 'linear-gradient(270deg, rgba(125, 211, 252, 0.55) 0%, transparent 100%)'
      : 'linear-gradient(90deg, rgba(125, 211, 252, 0.55) 0%, transparent 100%)',
  };

  // Very calm bottom-only obsidian dissolve (minimal blue light, keeps 100% of subject natural & crisp)
  const calmDissolveOverlayStyle: React.CSSProperties = {
    background:
      'linear-gradient(180deg, rgba(6,11,22,0.26) 0%, rgba(6,11,22,0) 14%, rgba(6,11,22,0) 64%, rgba(6,11,22,0.58) 84%, #060B16 100%)',
  };

  return (
    <div className="space-y-5">
      {/* ===================================================================
          01 / NUTRITION — SAME SEAMLESS DARK-STAGE STYLE AS WORKOUT CARD
          =================================================================== */}
      <section className={`${darkStageShell} coach-reveal coach-delay-2`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-[1]"
        />

        {/* Top floating status chips */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
          <span className={floatingChipClass}>
            {isAr ? '01 / التغذية اليومية' : '01 / NUTRITION'}
          </span>
          {isEconomic ? (
            <span className={floatingChipClass}>
              <Leaf className="h-3 w-3 text-sky-200 shrink-0" aria-hidden="true" />
              <span>{isAr ? 'توفير 100% · بدون مكملات' : '100 % Éco · 0 supplément'}</span>
            </span>
          ) : (
            <span className={floatingChipClass}>
              {isAr ? 'أطعمة متوفرة · متوازنة' : 'Équilibré · Accessible'}
            </span>
          )}
        </div>

        {/* Full-visibility Meal Visual Zone (object-contain guarantees 100% of dish is visible!) */}
        <div className="relative mt-2 w-full h-[290px] sm:h-[360px] flex items-center justify-center overflow-hidden">
          <img
            src={mealVisual.src}
            alt={mealVisual.alt[lang]}
            width={mealVisual.width}
            height={mealVisual.height}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain object-center px-2"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={calmDissolveOverlayStyle}
          />
        </div>

        {/* Luminous Section Heading + Nested Frosted Ice-Glass 2x2 Bento Meals Card */}
        <div className="relative z-10 -mt-9 sm:-mt-11 px-3 sm:px-5 pb-5 space-y-3.5">
          <div className="px-1.5 space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="font-display text-[11px] font-bold tracking-[0.18em] uppercase text-sky-200/80">
                {isAr ? 'نظامك الغذائي' : 'NUTRITION'}
              </span>
              <span
                aria-hidden="true"
                className="h-[1.5px] w-14"
                style={accentLineStyle}
              />
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight drop-shadow-[0_2px_12px_rgba(6,11,22,0.95)]">
              {isEconomic
                ? isAr
                  ? 'التغذية اليومية الاقتصادية'
                  : 'Nutrition économique'
                : isAr
                ? 'التغذية اليومية المقترحة'
                : 'Nutrition quotidienne'}
            </h2>
          </div>

          <div className="coach-ice-sheet rounded-[22px] border border-white/85 p-3 sm:p-4 text-[#07142C]">
            <ul className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {result.meals.map((meal, idx) => (
                <li
                  key={idx}
                  className="coach-ice-cell rounded-2xl p-3 sm:p-3.5 flex flex-col justify-start space-y-1.5"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0284C7]"
                    />
                    <span className="text-[11.5px] sm:text-xs font-extrabold text-[#0284C7] leading-tight">
                      {meal.slot[lang]}
                    </span>
                  </div>
                  <p className="text-[11.5px] sm:text-[12.5px] font-semibold text-[#0F2342] leading-relaxed">
                    <BidiAutoText text={meal.description[lang]} />
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===================================================================
          02 / WORKOUT — FULL-BODY VISIBLE ATHLETE + CALM LOW-BLUE DISSOLVE
          =================================================================== */}
      <section className={`${darkStageShell} coach-reveal coach-delay-3`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-[1]"
        />

        {/* Top floating status chips */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
          <span className={floatingChipClass}>
            {isAr ? '02 / برنامج التمرين' : '02 / ENTRAÎNEMENT'}
          </span>
          <span className={floatingChipClass}>{workoutDaysSubtitle}</span>
        </div>

        {/* Full-Body Athlete Showcase Zone (object-contain ensures 100% of body/arms/head is NEVER clipped!) */}
        <div className="relative mt-1 w-full h-[380px] sm:h-[460px] flex items-center justify-center overflow-hidden">
          <img
            src={workoutVisual.src}
            alt={workoutVisual.alt[lang]}
            width={workoutVisual.width}
            height={workoutVisual.height}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-contain object-top px-1 ${workoutVisual.gradeClass}`}
          />

          {/* Whisper-soft neutral obsidian dissolve — drastically lowered blue glare */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={calmDissolveOverlayStyle}
          />
        </div>

        {/* Content rises gently at the base of the fully visible physique */}
        <div className="relative z-10 -mt-12 sm:-mt-14 px-3 sm:px-5 pb-5 space-y-3.5">
          <div className="px-1.5 space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="font-display text-[11px] font-bold tracking-[0.18em] uppercase text-sky-200/80">
                {isAr ? 'خطة الأداء' : 'PERFORMANCE'}
              </span>
              <span
                aria-hidden="true"
                className="h-[1.5px] w-14"
                style={accentLineStyle}
              />
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight drop-shadow-[0_2px_12px_rgba(6,11,22,0.95)]">
              {isFemale
                ? isAr
                  ? 'برنامجك التدريبي الأنثوي'
                  : 'Votre programme féminin'
                : isAr
                ? 'مقادير التمرين والأوزان'
                : 'Volume d’entraînement & charges'}
            </h2>
          </div>

          <div className="coach-ice-sheet rounded-[22px] border border-white/85 p-3.5 sm:p-4 text-[#07142C] space-y-2.5">
            <div className="coach-ice-cell rounded-2xl border-s-[3.5px] border-s-[#0284C7] p-3 sm:p-3.5 flex items-start gap-2.5">
              <Dumbbell
                className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]"
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-extrabold text-[#07142C]">
                  {isFemale
                    ? isAr
                      ? 'الشدّ والمقاومة'
                      : 'Tonification & résistance'
                    : isAr
                    ? 'المقاومة والأوزان'
                    : 'Résistance & charges'}
                </p>
                <p className="text-[11.5px] sm:text-[12.5px] font-medium text-[#1E3557] leading-relaxed">
                  <BidiAutoText text={result.workout.resistanceSummary[lang]} />
                </p>
              </div>
            </div>

            <div className="coach-ice-cell rounded-2xl border-s-[3.5px] border-s-[#0284C7] p-3 sm:p-3.5 flex items-start gap-2.5">
              <HeartPulse
                className="h-4 w-4 shrink-0 mt-0.5 text-[#0284C7]"
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-extrabold text-[#07142C]">
                  {isAr ? 'الكارديو' : 'Cardio'}
                </p>
                <p className="text-[11.5px] sm:text-[12.5px] font-medium text-[#1E3557] leading-relaxed">
                  <BidiAutoText text={result.workout.cardioSummary[lang]} />
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-expanded={scheduleOpen}
              onClick={() => setScheduleOpen((prev) => !prev)}
              className="min-h-[44px] w-full rounded-full border border-white bg-white/85 px-4 py-2 flex items-center justify-between gap-2 text-xs font-extrabold text-[#07142C] shadow-sm hover:border-[#0284C7] hover:text-[#0284C7] transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <CalendarDays
                  className="h-4 w-4 text-[#0284C7] shrink-0"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {scheduleOpen
                    ? isAr
                      ? 'إخفاء جدول الأسبوع (7 أيام)'
                      : 'Masquer le programme (7 j)'
                    : isAr
                    ? 'عرض توزيع الأسبوع (7 أيام)'
                    : 'Voir le programme de la semaine (7 j)'}
                </span>
              </span>
              {scheduleOpen ? (
                <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
            </button>

            {scheduleOpen ? (
              <div className="pt-2 space-y-2 border-t border-[#07142C]/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {result.workout.schedule.map((day, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-[11.5px] sm:text-xs border ${
                        day.isRest
                          ? 'bg-white/60 border-white/85 text-[#475569]'
                          : 'bg-[#E0F2FE]/80 border-[#7DD3FC]/70 text-[#07142C]'
                      }`}
                    >
                      <span
                        className={`font-extrabold shrink-0 ${
                          day.isRest ? 'text-[#475569]' : 'text-[#0284C7]'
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
                <p className="text-[11px] font-medium text-[#2B4263] leading-relaxed pt-0.5">
                  {result.workout.weeklyNote[lang]}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* ===================================================================
          03 / RECOMMENDATION — ECONOMIC PANTRY (SAME DARK STAGE) OR SUPPLEMENTS
          =================================================================== */}
      {economicBasket ? (
        <section className={`${darkStageShell} coach-reveal coach-delay-4`}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-[1]"
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
            <span className={floatingChipClass}>
              {isAr ? '03 / السلة الاقتصادية' : '03 / PANIER ÉCONOMIQUE'}
            </span>
            <span className={floatingChipClass}>
              {isAr ? 'بديل المكملات الأسبوعي' : 'Alternative naturelle'}
            </span>
          </div>

          <div className="relative mt-2 w-full h-[290px] sm:h-[350px] flex items-center justify-center overflow-hidden">
            <img
              src="/images/coach-economic-basket.webp"
              alt={economicBasket.title[lang]}
              width={1080}
              height={1181}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain object-center px-2"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={calmDissolveOverlayStyle}
            />
          </div>

          <div className="relative z-10 -mt-9 sm:-mt-11 px-3 sm:px-5 pb-5 space-y-3.5">
            <div className="px-1.5 space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="font-display text-[11px] font-bold tracking-[0.18em] uppercase text-sky-200/80">
                  {isAr ? 'قائمة التسوق' : 'PANIER LOCAL'}
                </span>
                <span
                  aria-hidden="true"
                  className="h-[1.5px] w-14"
                  style={accentLineStyle}
                />
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight drop-shadow-[0_2px_12px_rgba(6,11,22,0.95)]">
                {economicBasket.title[lang]}
              </h2>
            </div>

            <div className="coach-ice-sheet rounded-[22px] border border-white/85 p-3.5 sm:p-4 text-[#07142C] space-y-2">
              {economicBasket.groups.map((grp, idx) => (
                <div
                  key={idx}
                  className="coach-ice-cell rounded-2xl p-3 sm:p-3.5 text-xs leading-relaxed"
                >
                  <p className="font-extrabold text-[#0284C7]">{grp.label[lang]}</p>
                  <p className="text-[#0F2342] font-semibold mt-0.5">{grp.items[lang]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : productRec && primaryProduct ? (
        <section className="coach-ice-sheet coach-reveal coach-delay-4 relative overflow-hidden w-full rounded-t-[24px] rounded-b-none border-t-[1.5px] border-b border-x-0 sm:rounded-[26px] sm:border border-white/90 text-[#07142C] px-4 sm:px-6 pt-5 pb-6">
          <div className="space-y-1 pb-4 border-b border-[#07142C]/10">
            <span className="block text-[10.5px] font-extrabold tracking-wide text-[#0284C7]">
              {isAr ? '03 / التوصية الذكية' : '03 / RECOMMANDATION'}
            </span>
            <h2 className="text-[18px] sm:text-xl font-extrabold text-[#07142C] leading-snug">
              {isAr
                ? 'مكملك الغذائي المقترح من CORE'
                : 'Votre complément alimentaire recommandé CORE'}
            </h2>
            <p className="text-[11px] sm:text-xs font-semibold text-[#334E6F]">
              {isAr ? 'مختار تلقائياً حسب هدفك ومقاييسك' : 'Sélectionné selon votre objectif'}
            </p>
          </div>

          <div className="grid grid-cols-12 items-center gap-3 sm:gap-5 py-5">
            <div className="col-span-7 sm:col-span-8 space-y-2 min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/85 border border-[#0284C7]/25 px-2.5 py-0.5 text-[10px] sm:text-[10.5px] font-extrabold text-[#0369A1]">
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{isAr ? 'الأنسب لهدفك' : 'Adapté à votre objectif'}</span>
              </span>

              <h3 className="text-sm sm:text-base font-extrabold text-[#07142C] leading-snug">
                <BidiAutoText text={primaryProduct.name[lang]} />
              </h3>

              <p className="text-[11.5px] sm:text-xs font-medium text-[#263E60] leading-relaxed">
                <BidiAutoText text={productRec.reason[lang]} />
              </p>

              <BidiNum className="block font-display text-xl sm:text-2xl font-extrabold text-[#07142C] pt-0.5">
                {formatPriceMru(primaryProduct.priceMru, lang)}
              </BidiNum>

              <div className="pt-1">
                <a
                  href={buildWhatsAppOrderUrl(primaryProduct, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={unifiedOrderBtnClass}
                >
                  <WhatsAppIcon className="h-3.5 w-3.5 text-[#7DD3FC] shrink-0" />
                  <span>{unifiedOrderLabel}</span>
                </a>
              </div>
            </div>

            <div className="col-span-5 sm:col-span-4 coach-product-stage py-2">
              <SafeImage
                src={primaryProduct.image}
                alt={primaryProduct.name[lang]}
                width={primaryProduct.assetConstraints.naturalWidth}
                height={primaryProduct.assetConstraints.naturalHeight}
                loading="lazy"
                decoding="async"
                fallbackLabel={primaryProduct.name[lang]}
                containerClassName="relative z-10 w-full max-w-[144px] sm:max-w-[162px] aspect-[1400/1180] flex items-center justify-center"
                className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(7,20,44,0.18)]"
              />
            </div>
          </div>

          {creatineAddon && creatineProduct ? (
            <>
              <div
                aria-hidden="true"
                className="h-px w-full bg-gradient-to-r from-transparent via-[#07142C]/15 to-transparent"
              />
              <div className="grid grid-cols-12 items-center gap-3 sm:gap-5 pt-5">
                <div className="col-span-7 sm:col-span-8 space-y-2 min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#071A36] border border-[#38BDF8]/40 px-2.5 py-0.5 text-[10px] sm:text-[10.5px] font-extrabold text-[#7DD3FC]">
                    <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{creatineAddon.badge[lang]}</span>
                  </span>

                  <h3 className="text-sm sm:text-base font-extrabold text-[#07142C] leading-snug">
                    {creatineAddon.title[lang]}
                  </h3>

                  <p className="text-[11.5px] sm:text-xs font-medium text-[#263E60] leading-relaxed">
                    <BidiAutoText text={creatineAddon.benefit[lang]} />
                  </p>

                  <BidiNum className="block font-display text-xl sm:text-2xl font-extrabold text-[#07142C] pt-0.5">
                    {formatPriceMru(creatineProduct.priceMru, lang)}
                  </BidiNum>

                  <div className="pt-1">
                    <a
                      href={buildWhatsAppOrderUrl(creatineProduct, lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={unifiedOrderBtnClass}
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5 text-[#7DD3FC] shrink-0" />
                      <span>{unifiedOrderLabel}</span>
                    </a>
                  </div>
                </div>

                <div className="col-span-5 sm:col-span-4 coach-product-stage py-2">
                  <SafeImage
                    src={creatineProduct.image}
                    alt={creatineProduct.name[lang]}
                    width={creatineProduct.assetConstraints.naturalWidth}
                    height={creatineProduct.assetConstraints.naturalHeight}
                    loading="lazy"
                    decoding="async"
                    fallbackLabel={creatineProduct.name[lang]}
                    containerClassName="relative z-10 w-full max-w-[134px] sm:max-w-[148px] aspect-[1200/1400] flex items-center justify-center"
                    className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(7,20,44,0.18)]"
                  />
                </div>
              </div>
            </>
          ) : secondaryProduct && productRec.secondaryNote ? (
            <>
              <div
                aria-hidden="true"
                className="h-px w-full bg-gradient-to-r from-transparent via-[#07142C]/15 to-transparent"
              />
              <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold text-[#0F2342] min-w-0 flex-1">
                  <BidiAutoText text={productRec.secondaryNote[lang]} />
                </span>
                <a
                  href={buildWhatsAppOrderUrl(secondaryProduct, lang)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={unifiedOrderBtnClass}
                >
                  <WhatsAppIcon className="h-3.5 w-3.5 text-[#7DD3FC] shrink-0" />
                  <span>{unifiedOrderLabel}</span>
                </a>
              </div>
            </>
          ) : null}
        </section>
      ) : null}
    </div>
  );
};
