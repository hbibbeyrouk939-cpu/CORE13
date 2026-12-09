import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Dumbbell,
  Flame,
  Home,
  Info,
  Leaf,
  Minus,
  Plus,
  Ruler,
  Scale,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  User,
} from 'lucide-react';
import { Lang } from '../data/storeData';
import {
  BmiCategory,
  COACH_LIMITS,
  CoachDaysPerWeek,
  CoachGender,
  CoachGoal,
  CoachInput,
  CoachLocation,
  CoachPlanMode,
  CoachResult,
  GOAL_LABELS,
  clampNumber,
  getGoalsForGender,
  normalizeGoalForGender,
} from '../data/coachEngine';
import { BidiNum } from './BidiText';

interface CoachInputFormProps {
  lang: Lang;
  input: CoachInput;
  liveResult: CoachResult;
  onChange: (next: CoachInput) => void;
  onSubmit: () => void;
}

const GOAL_META: Record<
  CoachGoal,
  {
    subtitle: Record<Lang, string>;
    Icon: typeof Flame;
  }
> = {
  bulk: {
    subtitle: { ar: 'فائض سعرات • زيادة كتلة', fr: 'Surplus • Prise de masse' },
    Icon: TrendingUp,
  },
  lean_muscle: {
    subtitle: { ar: 'عضل أكثر • دهون أقل', fr: 'Muscle sec • Gras maîtrisé' },
    Icon: Dumbbell,
  },
  cut: {
    subtitle: { ar: 'عجز مدروس • حرق دهون', fr: 'Déficit • Perte de gras' },
    Icon: Flame,
  },
  female_fat_loss: {
    subtitle: { ar: 'عجز لطيف • شدّ القوام', fr: 'Déficit doux • Tonification' },
    Icon: Flame,
  },
  female_healthy_gain: {
    subtitle: { ar: 'امتلاء صحي • تناسق', fr: 'Surplus sain • Harmonie' },
    Icon: Sparkles,
  },
};

function getBmiBadgeClasses(category: BmiCategory): string {
  if (category === 'healthy') {
    return 'bg-[#E0F2FE] text-[#0369A1] border-[#0284C7]/25';
  }
  if (category === 'severe_underweight') {
    return 'bg-[#FEE2E2] text-[#991B1B] border-[#DC2626]/30';
  }
  return 'bg-[#FEF3C7] text-[#92400E] border-[#D97706]/30';
}

export const CoachInputForm: React.FC<CoachInputFormProps> = ({
  lang,
  input,
  liveResult,
  onChange,
  onSubmit,
}) => {
  const isAr = lang === 'ar';
  const SubmitArrow = isAr ? ArrowLeft : ArrowRight;
  const availableGoals = getGoalsForGender(input.gender);
  const daysOptions: CoachDaysPerWeek[] = [3, 4, 5, 6];

  const updateField = <K extends keyof CoachInput>(key: K, value: CoachInput[K]) => {
    onChange({ ...input, [key]: value });
  };

  const handleGenderChange = (gender: CoachGender) => {
    onChange({
      ...input,
      gender,
      goal: normalizeGoalForGender(gender, input.goal),
    });
  };

  const handleStep = (
    field: 'age' | 'heightCm' | 'weightKg',
    delta: number
  ) => {
    const { min, max } = COACH_LIMITS[field];
    const nextVal = clampNumber(input[field] + delta, min, max);
    updateField(field, nextVal);
  };

  const handleNumberInput = (
    field: 'age' | 'heightCm' | 'weightKg',
    raw: string
  ) => {
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    const { min, max } = COACH_LIMITS[field];
    updateField(field, clampNumber(parsed, min, max));
  };

  const planModes: {
    id: CoachPlanMode;
    title: Record<Lang, string>;
    desc: Record<Lang, string>;
    Icon: typeof Sparkles;
  }[] = [
    {
      id: 'standard',
      title: { ar: 'الخطة المتكاملة', fr: 'Plan Complet' },
      desc: { ar: 'تغذية متوازنة + ترشيح مكملات', fr: 'Nutrition + compléments' },
      Icon: Sparkles,
    },
    {
      id: 'economic',
      title: { ar: 'الخطة الاقتصادية', fr: 'Plan Économique' },
      desc: { ar: 'أغذية محلية • 0 مكملات • بدون سلطة', fr: 'Aliments locaux • 0 supplément' },
      Icon: Leaf,
    },
  ];

  const locations: {
    id: CoachLocation;
    label: Record<Lang, string>;
    Icon: typeof Dumbbell;
  }[] = [
    {
      id: 'gym',
      label: { ar: 'في الجيم (أوزان ومقاومة)', fr: 'En salle (poids & machines)' },
      Icon: Dumbbell,
    },
    {
      id: 'home',
      label: { ar: 'في المنزل (وزن الجسم)', fr: 'À domicile (poids du corps)' },
      Icon: Home,
    },
  ];

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!liveResult.isBlockedBySafety) {
          onSubmit();
        }
      }}
      className="space-y-4"
    >
      {/* Card 1: Independent Plan Mode + Gender */}
      <section className="rounded-[24px] bg-white/[0.97] text-[#0B132B] p-4 sm:p-5 shadow-[0_14px_38px_rgba(0,0,0,0.32)] border border-white space-y-4">
        {/* Plan Mode */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
              {isAr ? 'نوع الخطة' : 'Type de plan'}
            </h2>
            <span className="text-[11px] font-bold text-[#64748B]">
              {isAr ? 'اختر حسب ميزانيتك' : 'Selon votre budget'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {planModes.map(({ id, title, desc, Icon }) => {
              const active = input.planMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('planMode', id)}
                  className={`relative rounded-2xl p-3 sm:p-3.5 text-start border transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-gradient-to-br from-[#08152C] to-[#0E355E] text-white border-[#38BDF8]/50 shadow-[0_8px_20px_rgba(8,21,44,0.28)]'
                      : 'bg-[#F8FAFC] text-[#0B132B] border-[#E2E8F0] hover:border-[#0284C7]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                        active ? 'bg-white/15 text-[#7DD3FC]' : 'bg-[#E0F2FE] text-[#0284C7]'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {active ? (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#38BDF8] text-[#060D1F]">
                        <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 text-xs sm:text-sm font-extrabold leading-snug">
                    {title[lang]}
                  </p>
                  <p
                    className={`mt-0.5 text-[10.5px] sm:text-xs leading-snug ${
                      active ? 'text-[#CBD5E1]' : 'text-[#475569]'
                    }`}
                  >
                    {desc[lang]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gender */}
        <div className="space-y-2 pt-1 border-t border-[#E2E8F0]/80">
          <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
            {isAr ? 'الجنس' : 'Sexe'}
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { id: 'male', label: { ar: 'ذكر', fr: 'Homme' } },
                { id: 'female', label: { ar: 'أنثى', fr: 'Femme' } },
              ] as const
            ).map(({ id, label }) => {
              const active = input.gender === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleGenderChange(id)}
                  className={`min-h-[46px] rounded-xl px-3.5 py-2.5 flex items-center justify-between border text-xs sm:text-sm font-extrabold transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-[#0B132B] text-white border-[#0B132B] shadow-[0_6px_16px_rgba(11,19,43,0.22)]'
                      : 'bg-[#F8FAFC] text-[#0B132B] border-[#E2E8F0] hover:border-[#0284C7]/40'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <User
                      className={`h-4 w-4 ${active ? 'text-[#7DD3FC]' : 'text-[#0284C7]'}`}
                      aria-hidden="true"
                    />
                    <span>{label[lang]}</span>
                  </span>
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full border ${
                      active
                        ? 'bg-[#38BDF8] border-[#38BDF8] text-[#060D1F]'
                        : 'border-[#CBD5E1] bg-white'
                    }`}
                  >
                    {active ? <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Card 2: Core Body Metrics + Live BMI Indicator */}
      <section className="rounded-[24px] bg-white/[0.97] text-[#0B132B] p-4 sm:p-5 shadow-[0_14px_38px_rgba(0,0,0,0.32)] border border-white space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
            {isAr ? 'المقاييس الأساسية' : 'Mesures corporelles'}
          </h2>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-extrabold ${getBmiBadgeClasses(
              liveResult.bmiCategory
            )}`}
          >
            <Activity className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <BidiNum>{`BMI ${liveResult.bmi}`}</BidiNum>
            <span>·</span>
            <span>{liveResult.bmiLabel[lang]}</span>
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {(
            [
              {
                key: 'age',
                label: { ar: 'العمر', fr: 'Âge' },
                unit: { ar: 'سنة', fr: 'ans' },
                step: 1,
                Icon: Calendar,
              },
              {
                key: 'heightCm',
                label: { ar: 'الطول', fr: 'Taille' },
                unit: { ar: 'سم', fr: 'cm' },
                step: 1,
                Icon: Ruler,
              },
              {
                key: 'weightKg',
                label: { ar: 'الوزن', fr: 'Poids' },
                unit: { ar: 'كغ', fr: 'kg' },
                step: 1,
                Icon: Scale,
              },
            ] as const
          ).map(({ key, label, unit, step, Icon }) => {
            const limits = COACH_LIMITS[key];
            return (
              <div
                key={key}
                className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5 sm:p-3 flex flex-col items-center text-center"
              >
                <div className="flex items-center gap-1 text-[11px] font-bold text-[#475569]">
                  <Icon className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                  <span>{label[lang]}</span>
                </div>

                <div className="mt-1.5 flex items-baseline justify-center gap-1">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={limits.min}
                    max={limits.max}
                    value={input[key]}
                    aria-label={label[lang]}
                    onChange={(e) => handleNumberInput(key, e.target.value)}
                    className="w-14 sm:w-16 bg-transparent text-center font-display text-xl sm:text-2xl font-extrabold text-[#0B132B] focus:outline-none focus:ring-2 focus:ring-[#0284C7] rounded-md [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-[10.5px] font-bold text-[#64748B]">{unit[lang]}</span>
                </div>

                <div className="mt-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`${isAr ? 'إنقاص' : 'Diminuer'} ${label[lang]}`}
                    onClick={() => handleStep(key, -step)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] active:scale-95 transition-all touch-manipulation"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${isAr ? 'زيادة' : 'Augmenter'} ${label[lang]}`}
                    onClick={() => handleStep(key, step)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#0B132B] hover:border-[#0284C7] hover:text-[#0284C7] active:scale-95 transition-all touch-manipulation"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Card 3: Training Location, Days/Week, and Gender-Aware Goal */}
      <section className="rounded-[24px] bg-white/[0.97] text-[#0B132B] p-4 sm:p-5 shadow-[0_14px_38px_rgba(0,0,0,0.32)] border border-white space-y-4">
        {/* Location */}
        <div className="space-y-2">
          <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
            {isAr ? 'مكان التمرين' : 'Lieu d’entraînement'}
          </h2>
          <div className="grid grid-cols-2 gap-2.5">
            {locations.map(({ id, label, Icon }) => {
              const active = input.location === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('location', id)}
                  className={`min-h-[46px] rounded-xl px-3 py-2.5 flex items-center justify-center gap-2 border text-[11.5px] sm:text-xs font-extrabold text-center transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-[#0B132B] text-white border-[#0B132B] shadow-[0_6px_16px_rgba(11,19,43,0.2)]'
                      : 'bg-[#F8FAFC] text-[#0B132B] border-[#E2E8F0] hover:border-[#0284C7]/40'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-[#7DD3FC]' : 'text-[#0284C7]'}`}
                    aria-hidden="true"
                  />
                  <span>{label[lang]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Days per week */}
        <div className="space-y-2 pt-1 border-t border-[#E2E8F0]/80">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
              {isAr ? 'أيام التمرين أسبوعياً' : 'Jours d’entraînement / semaine'}
            </h2>
            {input.gender === 'female' && input.daysPerWeek === 6 ? (
              <span className="text-[10.5px] font-bold text-[#0284C7]">
                {isAr ? 'اليوم 6 استشفائي لطيف' : 'Jour 6 : récupération active'}
              </span>
            ) : null}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {daysOptions.map((d) => {
              const active = input.daysPerWeek === d;
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('daysPerWeek', d)}
                  className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-extrabold transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-[0_6px_16px_rgba(2,132,199,0.28)]'
                      : 'bg-[#F8FAFC] text-[#0B132B] border-[#E2E8F0] hover:border-[#0284C7]/40'
                  }`}
                >
                  {isAr ? `${d} أيام` : `${d} j`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Goal (switches cleanly between Male 3 goals and Female 2 goals) */}
        <div className="space-y-2 pt-1 border-t border-[#E2E8F0]/80">
          <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
            {isAr
              ? input.gender === 'female'
                ? 'اختاري هدفك الصحي'
                : 'اختر هدفك التدريبي'
              : 'Choisissez votre objectif'}
          </h2>
          <div
            className={`grid gap-2.5 ${
              availableGoals.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            {availableGoals.map((g) => {
              const active = input.goal === g;
              const meta = GOAL_META[g];
              const GoalIcon = meta.Icon;
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('goal', g)}
                  className={`rounded-2xl p-3 text-center border flex flex-col items-center justify-center gap-1 transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-gradient-to-b from-[#08152C] to-[#0E355E] text-white border-[#38BDF8]/60 shadow-[0_8px_20px_rgba(8,21,44,0.26)]'
                      : 'bg-[#F8FAFC] text-[#0B132B] border-[#E2E8F0] hover:border-[#0284C7]/40'
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                      active ? 'bg-white/15 text-[#7DD3FC]' : 'bg-[#E0F2FE] text-[#0284C7]'
                    }`}
                  >
                    <GoalIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs sm:text-[13px] font-extrabold leading-snug">
                    {GOAL_LABELS[g][lang]}
                  </span>
                  <span
                    className={`text-[10px] sm:text-[11px] leading-tight ${
                      active ? 'text-[#CBD5E1]' : 'text-[#64748B]'
                    }`}
                  >
                    {meta.subtitle[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Live BMI & Age Safety Alerts */}
      {liveResult.alerts.length > 0 ? (
        <div className="space-y-2.5" role="status" aria-live="polite">
          {liveResult.alerts.map((alert) => {
            const isBlock = alert.level === 'hard_block';
            const isWarn = alert.level === 'strong_warn';
            const AlertIcon = isBlock ? ShieldAlert : isWarn ? AlertTriangle : Info;
            return (
              <div
                key={alert.id}
                className={`rounded-[22px] p-4 border shadow-[0_12px_30px_rgba(0,0,0,0.24)] space-y-3 ${
                  isBlock
                    ? 'bg-[#FEF2F2] border-[#FCA5A5] text-[#7F1D1D]'
                    : isWarn
                    ? 'bg-[#FFFBEB] border-[#FCD34D] text-[#78350F]'
                    : 'bg-[#F0F9FF] border-[#7DD3FC] text-[#0C4A6E]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <AlertIcon
                    className={`h-5 w-5 shrink-0 mt-0.5 ${
                      isBlock
                        ? 'text-[#DC2626]'
                        : isWarn
                        ? 'text-[#D97706]'
                        : 'text-[#0284C7]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-xs sm:text-sm font-extrabold leading-snug">
                      {alert.title[lang]}
                    </h3>
                    <p className="text-[11.5px] sm:text-xs leading-relaxed opacity-95">
                      {alert.message[lang]}
                    </p>
                  </div>
                </div>

                {alert.suggestedGoals && alert.suggestedGoals.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    {alert.suggestedGoals.map((sg) => (
                      <button
                        key={sg.goal}
                        type="button"
                        onClick={() => updateField('goal', sg.goal)}
                        className={`min-h-[38px] rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all touch-manipulation ${
                          sg.recommended
                            ? 'bg-[#0B132B] text-white hover:bg-[#12234A]'
                            : 'bg-white text-[#0B132B] border border-[#CBD5E1] hover:border-[#0284C7]'
                        }`}
                      >
                        {isAr ? `تبديل إلى: ${sg.label.ar}` : `Passer à : ${sg.label.fr}`}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Primary Submit CTA */}
      <div className="pt-1 space-y-2">
        <button
          type="submit"
          disabled={liveResult.isBlockedBySafety}
          className={`min-h-[52px] w-full rounded-full px-6 py-3 flex items-center justify-center gap-2 text-sm sm:text-base font-extrabold transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F] ${
            liveResult.isBlockedBySafety
              ? 'bg-white/20 text-white/60 cursor-not-allowed border border-white/20'
              : 'bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#0B1E3D] text-white shadow-[0_12px_30px_rgba(2,132,199,0.38)] hover:brightness-110 active:scale-[0.985]'
          }`}
        >
          <span>
            {liveResult.isBlockedBySafety
              ? isAr
                ? 'يرجى اختيار هدف آمن للمتابعة'
                : 'Veuillez choisir un objectif sûr'
              : isAr
              ? 'احسب خطتي المقترحة الآن'
              : 'Calculer mon plan maintenant'}
          </span>
          {!liveResult.isBlockedBySafety ? (
            <SubmitArrow className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : null}
        </button>

        <p className="text-center text-[11px] text-[#CBD5E1]/90 leading-relaxed">
          {liveResult.disclaimer[lang]}
        </p>
      </div>
    </form>
  );
};
