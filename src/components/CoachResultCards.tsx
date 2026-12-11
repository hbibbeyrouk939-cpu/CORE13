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
import { BidiAutoText, BidiLtr, BidiNum } from './BidiText';

interface CoachResultCardsProps {
  lang: Lang;
  result: CoachResult;
}

function resolveMealVisual(result: CoachResult): {
  src: string;
  alt: Record<Lang, string>;
  width: number;
  height: number;
  objectPos: string;
} {
  if (result.input.planMode === 'economic') {
    return {
      src: '/images/coach-meal-economic.webp',
      alt: {
        ar: 'وجبة اقتصادية محلية من السمك المشوي والأرز والعدس والبيض والتمر',
        fr: 'Repas économique local au poisson grillé, riz, lentilles, œufs et dattes',
      },
      width: 1080,
      height: 1253,
      objectPos: 'object-[50%_52%]',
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
      height: 1080,
      objectPos: 'object-[50%_48%]',
    };
  }

  return {
    src: '/images/coach-meal-bulk.webp',
    alt: {
      ar: 'وجبة بناء عضلي غنية بالسعرات من الدجاج والأرز والبيض والشوفان بالموز والتمر',
      fr: 'Repas prise de masse : poulet grillé, riz, œufs et avoine aux bananes et dattes',
    },
    width: 1080,
    height: 1008,
    objectPos: 'object-[50%_54%]',
  };
}

function resolveWorkoutVisual(result: CoachResult): {
  src: string;
  alt: Record<Lang, string>;
  themeClass: string;
  objectPos: string;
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
        themeClass: 'coach-theme-female',
        objectPos: 'object-[50%_20%]',
        gradeClass: 'coach-athlete-grade-female',
        width: 960,
        height: 1139,
      };
    }
    return {
      src: '/images/coach-workout-female-cut.webp',
      alt: {
        ar: 'تمرين شدّ وكارديو أنثوي محتشم للتنشيف الصحي وحرق الدهون',
        fr: 'Séance féminine modeste de tonification et cardio doux',
      },
      themeClass: 'coach-theme-female',
      objectPos: 'object-[50%_16%]',
      gradeClass: 'coach-athlete-grade-female',
      width: 960,
      height: 1203,
    };
  }

  // Strictly 3 unique images for the 3 male goals (zero overlap across plans)
  if (result.input.goal === 'bulk') {
    return {
      src: '/images/coach-workout-male-bulk.webp',
      alt: {
        ar: 'بنية عضلية بارزة للظهر والكتفين ترمز لخطة التضخيم والقوة',
        fr: 'Physique athlétique sculpté symbolisant prise de masse et force',
      },
      themeClass: 'coach-theme-bulk',
      objectPos: 'object-[50%_18%]',
      gradeClass: 'coach-athlete-grade-dark',
      width: 1080,
      height: 1250,
    };
  }

  if (result.input.goal === 'cut') {
    return {
      src: '/images/coach-workout-male-cut.webp',
      alt: {
        ar: 'تمثال رخامي منحوت يرمز لخطة التنشيف والدقة العضلية',
        fr: 'Statue en marbre sculptée symbolisant sèche et définition musculaire',
      },
      themeClass: 'coach-theme-cut',
      objectPos: 'object-[50%_14%]',
      gradeClass: 'coach-athlete-grade-dark',
      width: 1080,
      height: 1471,
    };
  }

  // lean_muscle
  return {
    src: '/images/coach-workout-male-lean.webp',
    alt: {
      ar: 'تمثال حجري داكن يرمز لخطة البناء العضلي الصافي والتناسق',
      fr: 'Sculpture sombre symbolisant muscle sec et équilibre athlétique',
    },
    themeClass: 'coach-theme-lean',
    objectPos: 'object-[50%_12%]',
    gradeClass: 'coach-athlete-grade-dark',
    width: 1080,
    height: 1506,
  };
}

function renderSafeProductTitle(name: string, isAr: boolean): React.ReactNode {
  if (!isAr) {
    return name;
  }
  const plusIdx = name.indexOf('+');
  if (plusIdx !== -1) {
    const before = name.slice(0, plusIdx).trim();
    const after = name.slice(plusIdx + 1).trim();
    return (
      <>
        <BidiAutoText text={before} />
        <span className="mx-1 text-sky-300 font-extrabold" aria-hidden="true">
          +
        </span>
        <span>{after}</span>
      </>
    );
  }
  return <BidiAutoText text={name} />;
}

export const CoachResultCards: React.FC<CoachResultCardsProps> = ({ lang, result }) => {
  const isAr = lang === 'ar';
  const [scheduleOpen, setScheduleOpen] = useState<boolean>(false);

  const isEconomic = result.input.planMode === 'economic';
  const isFemale = result.input.gender === 'female';
  const isGym = result.input.location === 'gym';

  const mealVisual = resolveMealVisual(result);
  const workoutVisual = resolveWorkoutVisual(result);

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

  const floatingChipClass =
    'inline-flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/15 px-3 py-1.5 text-[10.5px] font-bold text-white/95 shadow-sm';

  const accentLineStyle: React.CSSProperties = {
    background: isAr
      ? 'linear-gradient(270deg, var(--stage-accent) 0%, transparent 100%)'
      : 'linear-gradient(90deg, var(--stage-accent) 0%, transparent 100%)',
  };

  return (
    <div className="space-y-0 sm:space-y-6 lg:space-y-7">
      {/* DESKTOP 2-COLUMN EDITORIAL SHOWCASE: 01 Nutrition + 02 Workout Side-by-Side */}
      <div className="space-y-0 sm:space-y-6 lg:space-y-0 lg:grid lg:grid-cols-2 lg:gap-6 lg:items-stretch">
      {/* ===================================================================
          01 / NUTRITION — FULL-BLEED PHOTO + WARM COLOR-MATCHED EDITORIAL PANEL
          =================================================================== */}
      <section className="coach-stage-card coach-theme-meal core-desktop-card flex flex-col w-full rounded-none sm:rounded-[26px] text-white shadow-[0_22px_56px_rgba(4,9,20,0.52)] coach-reveal coach-delay-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-[1]"
        />

        {/* Top floating status chips */}
        <div className="absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
          <span className={floatingChipClass}>
            {isAr ? '01 / التغذية اليومية' : '01 / NUTRITION'}
          </span>
          {isEconomic ? (
            <span className={floatingChipClass}>
              <Leaf
                className="h-3 w-3 shrink-0"
                style={{ color: 'var(--stage-accent)' }}
                aria-hidden="true"
              />
              <span>{isAr ? 'توفير 100% · بدون مكملات' : '100 % Éco · 0 supplément'}</span>
            </span>
          ) : (
            <span className={floatingChipClass}>
              {isAr ? 'أطعمة متوفرة · متوازنة' : 'Équilibré · Accessible'}
            </span>
          )}
        </div>

        {/* Full-bleed edge-to-edge Meal Photo (no small inset box!) */}
        <div className="relative w-full aspect-[4/3.6] sm:aspect-[4/3.4] lg:aspect-[4/3.75] max-h-[470px] overflow-hidden">
          <img
            src={mealVisual.src}
            alt={mealVisual.alt[lang]}
            width={mealVisual.width}
            height={mealVisual.height}
            loading="lazy"
            decoding="async"
            className={`core-desktop-media h-full w-full object-cover ${mealVisual.objectPos}`}
          />
          <div
            aria-hidden="true"
            className="coach-stage-fade pointer-events-none absolute inset-0"
          />

          {/* Heading seamlessly rising over the dissolved bottom of the photo */}
          <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-4 sm:px-6 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span
                className="font-display text-[11px] font-bold tracking-[0.18em] uppercase"
                style={{ color: 'var(--stage-accent)' }}
              >
                {isAr ? 'نظامك الغذائي' : 'NUTRITION'}
              </span>
              <span
                aria-hidden="true"
                className="h-[1.5px] w-14 rounded-full"
                style={accentLineStyle}
              />
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              {isEconomic
                ? isAr
                  ? 'التغذية اليومية الاقتصادية'
                  : 'Nutrition économique'
                : isAr
                ? 'التغذية اليومية المقترحة'
                : 'Nutrition quotidienne'}
            </h2>
          </div>
        </div>

        {/* Color-Matched Dark-Glass 2x2 Bento Meals Panel */}
        <div className="relative z-10 px-3 pb-5 pt-1 sm:px-5 sm:pb-6">
          <div className="coach-stage-panel rounded-[22px] p-3 sm:p-4">
            <ul className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {result.meals.map((meal, idx) => (
                <li
                  key={idx}
                  className="coach-stage-cell rounded-2xl p-3 sm:p-3.5 flex flex-col justify-start space-y-1.5"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: 'var(--stage-accent)' }}
                    />
                    <span
                      className="text-[11.5px] sm:text-xs font-extrabold leading-tight"
                      style={{ color: 'var(--stage-accent)' }}
                    >
                      {meal.slot[lang]}
                    </span>
                  </div>
                  <p className="text-[11.5px] sm:text-[12.5px] font-medium text-slate-100/90 leading-relaxed">
                    <BidiAutoText text={meal.description[lang]} />
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ===================================================================
          02 / WORKOUT — FULL-BLEED UNIQUE ATHLETE + COLOR-MATCHED EDITORIAL PANEL
          =================================================================== */}
      <section
        className={`coach-stage-card ${workoutVisual.themeClass} core-desktop-card flex flex-col w-full rounded-none sm:rounded-[26px] text-white shadow-[0_22px_56px_rgba(4,9,20,0.52)] coach-reveal coach-delay-3`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-[1]"
        />

        {/* Top floating status chips */}
        <div className="absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
          <span className={floatingChipClass}>
            {isAr ? '02 / برنامج التمرين' : '02 / ENTRAÎNEMENT'}
          </span>
          <span className={floatingChipClass}>{workoutDaysSubtitle}</span>
        </div>

        {/* Full-bleed edge-to-edge Athlete Photo (shows almost the entire physique cleanly!) */}
        <div className="relative w-full aspect-[4/4.6] sm:aspect-[4/4.1] lg:aspect-[4/3.75] max-h-[540px] lg:max-h-[470px] overflow-hidden">
          <img
            src={workoutVisual.src}
            alt={workoutVisual.alt[lang]}
            width={workoutVisual.width}
            height={workoutVisual.height}
            loading="lazy"
            decoding="async"
            className={`core-desktop-media h-full w-full object-cover ${workoutVisual.objectPos} ${workoutVisual.gradeClass}`}
          />
          <div
            aria-hidden="true"
            className="coach-stage-fade pointer-events-none absolute inset-0"
          />

          {/* Heading over seamless bottom dissolve */}
          <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-4 sm:px-6 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span
                className="font-display text-[11px] font-bold tracking-[0.18em] uppercase"
                style={{ color: 'var(--stage-accent)' }}
              >
                {isAr ? 'خطة الأداء' : 'PERFORMANCE'}
              </span>
              <span
                aria-hidden="true"
                className="h-[1.5px] w-14 rounded-full"
                style={accentLineStyle}
              />
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              {isFemale
                ? isAr
                  ? 'برنامجك التدريبي الأنثوي'
                  : 'Votre programme féminin'
                : isAr
                ? 'مقادير التمرين والأوزان'
                : 'Volume d’entraînement & charges'}
            </h2>
          </div>
        </div>

        {/* Color-Matched Dark-Glass Workout Panel */}
        <div className="relative z-10 px-3 pb-5 pt-1 sm:px-5 sm:pb-6">
          <div className="coach-stage-panel rounded-[22px] p-3.5 sm:p-4 space-y-2.5">
            <div className="coach-stage-cell rounded-2xl p-3.5 flex items-start gap-2.5">
              <Dumbbell
                className="h-4 w-4 shrink-0 mt-0.5"
                style={{ color: 'var(--stage-accent)' }}
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs sm:text-[13px] font-extrabold text-white">
                  {isFemale
                    ? isAr
                      ? 'الشدّ والمقاومة'
                      : 'Tonification & résistance'
                    : isAr
                    ? 'المقاومة والأوزان'
                    : 'Résistance & charges'}
                </p>
                <p className="text-[11.5px] sm:text-[12.5px] font-medium text-slate-200/90 leading-relaxed">
                  <BidiAutoText text={result.workout.resistanceSummary[lang]} />
                </p>
              </div>
            </div>

            <div className="coach-stage-cell rounded-2xl p-3.5 flex items-start gap-2.5">
              <HeartPulse
                className="h-4 w-4 shrink-0 mt-0.5"
                style={{ color: 'var(--stage-accent)' }}
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs sm:text-[13px] font-extrabold text-white">
                  {isAr ? 'الكارديو' : 'Cardio'}
                </p>
                <p className="text-[11.5px] sm:text-[12.5px] font-medium text-slate-200/90 leading-relaxed">
                  <BidiAutoText text={result.workout.cardioSummary[lang]} />
                </p>
              </div>
            </div>

            {/* Color-matched 7-Day Schedule Pill Toggle */}
            <button
              type="button"
              aria-expanded={scheduleOpen}
              onClick={() => setScheduleOpen((prev) => !prev)}
              className="min-h-[44px] w-full rounded-full px-4 py-2 flex items-center justify-between gap-2 text-xs font-extrabold text-white transition-all hover:brightness-110 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              style={{
                background: 'var(--stage-accent-soft)',
                border: '1px solid var(--stage-border)',
              }}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <CalendarDays
                  className="h-4 w-4 shrink-0"
                  style={{ color: 'var(--stage-accent)' }}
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
                <ChevronUp
                  className="h-4 w-4 shrink-0"
                  style={{ color: 'var(--stage-accent)' }}
                  aria-hidden="true"
                />
              ) : (
                <ChevronDown
                  className="h-4 w-4 shrink-0"
                  style={{ color: 'var(--stage-accent)' }}
                  aria-hidden="true"
                />
              )}
            </button>

            {scheduleOpen ? (
              <div className="pt-2.5 space-y-2 border-t border-white/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {result.workout.schedule.map((day, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-[11.5px] sm:text-xs border"
                      style={
                        day.isRest
                          ? {
                              background: 'rgba(255, 255, 255, 0.03)',
                              borderColor: 'rgba(255, 255, 255, 0.08)',
                              color: 'rgba(203, 213, 225, 0.72)',
                            }
                          : {
                              background: 'var(--stage-accent-soft)',
                              borderColor: 'var(--stage-border)',
                              color: '#FFFFFF',
                            }
                      }
                    >
                      <span
                        className="font-extrabold shrink-0"
                        style={
                          day.isRest ? undefined : { color: 'var(--stage-accent)' }
                        }
                      >
                        {day.dayLabel[lang]}
                      </span>
                      <span className="font-bold text-end min-w-0">
                        <BidiAutoText text={day.focus[lang]} />
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] font-medium text-slate-300/85 leading-relaxed pt-0.5">
                  {result.workout.weeklyNote[lang]}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      </div>

      {/* ===================================================================
          03 / RECOMMENDATION — ECONOMIC PANTRY (COLOR-MATCHED STAGE) OR SUPPLEMENTS
          =================================================================== */}
      {economicBasket ? (
        <section className="coach-stage-card coach-theme-meal w-full rounded-none sm:rounded-[26px] text-white shadow-[0_22px_56px_rgba(4,9,20,0.52)] coach-reveal coach-delay-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-[1]"
          />

          <div className="absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 px-4 pt-4">
            <span className={floatingChipClass}>
              {isAr ? '03 / السلة الاقتصادية' : '03 / PANIER ÉCONOMIQUE'}
            </span>
            <span className={floatingChipClass}>
              {isAr ? 'بديل المكملات الأسبوعي' : 'Alternative naturelle'}
            </span>
          </div>

          <div className="relative w-full aspect-[4/3.6] sm:aspect-[16/10] max-h-[440px] overflow-hidden">
            <img
              src="/images/coach-economic-basket.webp"
              alt={economicBasket.title[lang]}
              width={1080}
              height={1209}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="coach-stage-fade pointer-events-none absolute inset-0"
            />

            <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-4 sm:px-6 space-y-1.5">
              <div className="flex items-center gap-2.5">
                <span
                  className="font-display text-[11px] font-bold tracking-[0.18em] uppercase"
                  style={{ color: 'var(--stage-accent)' }}
                >
                  {isAr ? 'قائمة التسوق' : 'PANIER LOCAL'}
                </span>
                <span
                  aria-hidden="true"
                  className="h-[1.5px] w-14 rounded-full"
                  style={accentLineStyle}
                />
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                {economicBasket.title[lang]}
              </h2>
            </div>
          </div>

          <div className="relative z-10 px-3 pb-5 pt-1 sm:px-5 sm:pb-6">
            <div className="coach-stage-panel rounded-[22px] p-3.5 sm:p-4 grid grid-cols-1 lg:grid-cols-2 gap-2.5">
              {economicBasket.groups.map((grp, idx) => (
                <div
                  key={idx}
                  className="coach-stage-cell rounded-2xl p-3 sm:p-3.5 text-xs leading-relaxed"
                >
                  <p
                    className="font-extrabold"
                    style={{ color: 'var(--stage-accent)' }}
                  >
                    {grp.label[lang]}
                  </p>
                  <p className="text-slate-100/90 font-medium mt-0.5">{grp.items[lang]}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : productRec && primaryProduct ? (
        <section className="coach-stage-card coach-theme-studio coach-reveal coach-delay-4 w-full rounded-none sm:rounded-[26px] text-white shadow-[0_22px_56px_rgba(4,9,20,0.52)] px-4 sm:px-6 pt-5 pb-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-0"
          />

          {/* Editorial Section Header matching 01 & 02 */}
          <div className="relative z-10 space-y-1.5 pb-4 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <span
                className="font-display text-[11px] font-bold tracking-[0.18em] uppercase"
                style={{ color: 'var(--stage-accent)' }}
              >
                {isAr ? '03 / التوصية الذكية' : '03 / RECOMMANDATION'}
              </span>
              <span
                aria-hidden="true"
                className="h-[1.5px] w-14 rounded-full"
                style={accentLineStyle}
              />
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
              {isAr
                ? 'مكملك الغذائي المقترح من CORE'
                : 'Votre complément alimentaire recommandé CORE'}
            </h2>
            <p className="text-[11.5px] sm:text-xs font-medium text-slate-300/85">
              {isAr ? 'مختار تلقائياً حسب هدفك ومقاييسك' : 'Sélectionné selon votre objectif'}
            </p>
          </div>

          {/* Unified Studio Showcase Panel (Stacked on Mobile, Wide Side-by-Side Showcase on Desktop) */}
          <div className={`relative z-10 mt-4 coach-stage-panel rounded-[22px] p-4 sm:p-5 lg:p-6 ${creatineAddon && creatineProduct ? 'lg:grid lg:grid-cols-2 lg:gap-8 lg:items-center' : ''}`}>
            <div className="grid grid-cols-12 items-center gap-3 sm:gap-5">
              <div className="col-span-7 sm:col-span-8 space-y-2 min-w-0">
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-400/15 border border-sky-300/35 px-2.5 py-0.5 text-[10px] sm:text-[10.5px] font-extrabold text-sky-200">
                  <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{isAr ? 'الأنسب لهدفك' : 'Adapté à votre objectif'}</span>
                </span>

                <h3 className="text-sm sm:text-base font-extrabold text-white leading-snug">
                  {renderSafeProductTitle(primaryProduct.name[lang], isAr)}
                </h3>

                <p className="text-[11.5px] sm:text-xs font-medium text-slate-300 leading-relaxed">
                  <BidiAutoText text={productRec.reason[lang]} />
                </p>

                <BidiNum className="block font-display text-xl sm:text-2xl font-extrabold text-white pt-0.5">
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

              <div className="col-span-5 sm:col-span-4 coach-product-stage-dark p-2.5 sm:p-3">
                <SafeImage
                  src={primaryProduct.image}
                  alt={primaryProduct.name[lang]}
                  width={primaryProduct.assetConstraints.naturalWidth}
                  height={primaryProduct.assetConstraints.naturalHeight}
                  loading="lazy"
                  decoding="async"
                  darkSkeleton
                  fallbackLabel={primaryProduct.name[lang]}
                  containerClassName="relative z-10 w-full max-w-[146px] sm:max-w-[164px] aspect-[1400/1180] flex items-center justify-center"
                  className="h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]"
                />
              </div>
            </div>

            {/* Dedicated Optional Creatine Add-On (Healthy BMI + Muscle Goal) */}
            {creatineAddon && creatineProduct ? (
              <div className="mt-5 pt-5 border-t border-white/[0.08] lg:mt-0 lg:pt-0 lg:border-t-0 lg:border-s lg:border-white/10 lg:ps-8">
                <div className="grid grid-cols-12 items-center gap-3 sm:gap-5">
                <div className="col-span-7 sm:col-span-8 space-y-2 min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-400/15 border border-sky-300/35 px-2.5 py-0.5 text-[10px] sm:text-[10.5px] font-extrabold text-sky-200">
                    <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{creatineAddon.badge[lang]}</span>
                  </span>

                  <h3 className="text-sm sm:text-base font-extrabold text-white leading-snug">
                    {creatineAddon.title[lang]}
                  </h3>

                  <p className="text-[11.5px] sm:text-xs font-medium text-slate-300 leading-relaxed">
                    <BidiAutoText text={creatineAddon.benefit[lang]} />
                  </p>

                  <BidiNum className="block font-display text-xl sm:text-2xl font-extrabold text-white pt-0.5">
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

                  <div className="col-span-5 sm:col-span-4 coach-product-stage-dark p-2.5 sm:p-3">
                    <SafeImage
                      src={creatineProduct.image}
                      alt={creatineProduct.name[lang]}
                      width={creatineProduct.assetConstraints.naturalWidth}
                      height={creatineProduct.assetConstraints.naturalHeight}
                      loading="lazy"
                      decoding="async"
                      darkSkeleton
                      fallbackLabel={creatineProduct.name[lang]}
                      containerClassName="relative z-10 w-full max-w-[134px] sm:max-w-[148px] aspect-[1200/1400] flex items-center justify-center"
                      className="h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]"
                    />
                  </div>
                </div>
              </div>
            ) : secondaryProduct && productRec.secondaryNote ? (
              <div className="mt-4 pt-4 border-t border-white/[0.08]">
                <div className="grid grid-cols-12 items-center gap-3">
                  <div className="col-span-8 sm:col-span-9 space-y-1.5 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-sky-300">
                      <Zap className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>
                        {isAr ? 'إضافة اختيارية لدعم الأداء والقوة' : 'Option performance & force'}
                      </span>
                    </span>

                    <p className="text-xs sm:text-sm font-extrabold text-white leading-snug">
                      <BidiLtr>{secondaryProduct.name[lang]}</BidiLtr>
                    </p>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      <BidiNum className="font-display text-base sm:text-lg font-extrabold text-white">
                        {formatPriceMru(secondaryProduct.priceMru, lang)}
                      </BidiNum>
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
                  </div>

                  <div className="col-span-4 sm:col-span-3 coach-product-stage-dark p-2">
                    <SafeImage
                      src={secondaryProduct.image}
                      alt={secondaryProduct.name[lang]}
                      width={secondaryProduct.assetConstraints.naturalWidth}
                      height={secondaryProduct.assetConstraints.naturalHeight}
                      loading="lazy"
                      decoding="async"
                      darkSkeleton
                      fallbackLabel={secondaryProduct.name[lang]}
                      containerClassName="relative z-10 w-full max-w-[84px] sm:max-w-[96px] aspect-[1200/1400] flex items-center justify-center"
                      className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.6)]"
                    />
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
};
