import React, { useEffect, useState } from 'react';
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

type MetricFieldKey = 'age' | 'heightCm' | 'weightKg';

const GOAL_META: Record<
  CoachGoal,
  {
    subtitle: Record<Lang, string>;
    Icon: typeof Flame;
  }
> = {
  bulk: {
    subtitle: { ar: 'فائض نظيف · زيادة كتلة', fr: 'Surplus · Prise de masse' },
    Icon: TrendingUp,
  },
  lean_muscle: {
    subtitle: { ar: 'عضل أكثر · دهون أقل', fr: 'Muscle sec · Gras maîtrisé' },
    Icon: Dumbbell,
  },
  cut: {
    subtitle: { ar: 'عجز مدروس · حرق دهون', fr: 'Déficit · Perte de gras' },
    Icon: Flame,
  },
  female_fat_loss: {
    subtitle: { ar: 'عجز لطيف · شدّ وتناسق القوام', fr: 'Déficit doux · Tonification' },
    Icon: Flame,
  },
  female_healthy_gain: {
    subtitle: { ar: 'امتلاء أنثوي صحي ومتناسق', fr: 'Surplus sain & harmonieux' },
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

function getBmiNeedlePercent(bmi: number): number {
  const minBmi = 14;
  const maxBmi = 35;
  const ratio = (clampNumber(bmi, minBmi, maxBmi) - minBmi) / (maxBmi - minBmi);
  return Math.round(ratio * 100);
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
  const daysOptions: readonly CoachDaysPerWeek[] = [3, 4, 5, 6];

  // Local string drafts so typing multi-digit numbers never snaps mid-keystroke
  const [drafts, setDrafts] = useState<Record<MetricFieldKey, string>>({
    age: String(input.age),
    heightCm: String(input.heightCm),
    weightKg: String(input.weightKg),
  });

  useEffect(() => {
    setDrafts({
      age: String(input.age),
      heightCm: String(input.heightCm),
      weightKg: String(input.weightKg),
    });
  }, [input.age, input.heightCm, input.weightKg]);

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

  const handleSliderChange = (field: MetricFieldKey, rawValue: string) => {
    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) return;
    const { min, max } = COACH_LIMITS[field];
    const clamped =
      field === 'weightKg'
        ? Math.round(clampNumber(parsed, min, max) * 2) / 2
        : Math.round(clampNumber(parsed, min, max));
    updateField(field, clamped);
  };

  const handleDraftChange = (field: MetricFieldKey, raw: string) => {
    const cleaned = raw.replace(/[^\d.]/g, '');
    setDrafts((prev) => ({ ...prev, [field]: cleaned }));
    const parsed = Number(cleaned);
    const { min, max } = COACH_LIMITS[field];
    if (cleaned !== '' && Number.isFinite(parsed) && parsed >= min && parsed <= max) {
      updateField(field, field === 'weightKg' ? Math.round(parsed * 10) / 10 : Math.round(parsed));
    }
  };

  const commitDraft = (field: MetricFieldKey) => {
    const { min, max } = COACH_LIMITS[field];
    const parsed = Number(drafts[field]);
    if (!Number.isFinite(parsed) || drafts[field].trim() === '') {
      setDrafts((prev) => ({ ...prev, [field]: String(input[field]) }));
      return;
    }
    const clamped =
      field === 'weightKg'
        ? Math.round(clampNumber(parsed, min, max) * 10) / 10
        : Math.round(clampNumber(parsed, min, max));
    updateField(field, clamped);
    setDrafts((prev) => ({ ...prev, [field]: String(clamped) }));
  };

  const planModes: {
    id: CoachPlanMode;
    title: Record<Lang, string>;
    badge: Record<Lang, string>;
    desc: Record<Lang, string>;
    Icon: typeof Sparkles;
  }[] = [
    {
      id: 'standard',
      title: { ar: 'الخطة المتكاملة', fr: 'Plan Complet' },
      badge: { ar: 'مع مكملات CORE', fr: 'Avec suppléments' },
      desc: { ar: 'تغذية متوازنة + ترشيح المنتج الأنسب لهدفك', fr: 'Nutrition équilibrée + produit recommandé' },
      Icon: Sparkles,
    },
    {
      id: 'economic',
      title: { ar: 'الخطة الاقتصادية', fr: 'Plan Économique' },
      badge: { ar: '0 مكملات · بدون سلطة', fr: '0 supplément · Éco' },
      desc: { ar: 'أغذية محلية منخفضة التكلفة عالية البروتين', fr: 'Aliments locaux accessibles, sans salade coûteuse' },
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
      label: { ar: 'في الجيم (أوزان وأجهزة)', fr: 'En salle (poids & machines)' },
      Icon: Dumbbell,
    },
    {
      id: 'home',
      label: { ar: 'في المنزل (وزن الجسم)', fr: 'À domicile (poids du corps)' },
      Icon: Home,
    },
  ];

  const metricFields: {
    key: MetricFieldKey;
    label: Record<Lang, string>;
    unit: Record<Lang, string>;
    Icon: typeof Calendar;
  }[] = [
    {
      key: 'age',
      label: { ar: 'العمر', fr: 'Âge' },
      unit: { ar: 'سنة', fr: 'ans' },
      Icon: Calendar,
    },
    {
      key: 'heightCm',
      label: { ar: 'الطول', fr: 'Taille' },
      unit: { ar: 'سم', fr: 'cm' },
      Icon: Ruler,
    },
    {
      key: 'weightKg',
      label: { ar: 'الوزن', fr: 'Poids' },
      unit: { ar: 'كغ', fr: 'kg' },
      Icon: Scale,
    },
  ];

  const bmiNeedlePercent = getBmiNeedlePercent(liveResult.bmi);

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
      {/* CARD 1: Independent Plan Mode + Gender */}
      <section className="w-full rounded-none border-y border-x-0 sm:rounded-[24px] sm:border border-white bg-white/[0.97] text-[#0B132B] p-4 sm:p-5 shadow-[0_18px_46px_rgba(0,0,0,0.36)] space-y-4">
        {/* Independent Plan Mode */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
              {isAr ? '1. اختر نوع الخطة' : '1. Choisissez le type de plan'}
            </h2>
            <span className="text-[11px] font-bold text-[#64748B]">
              {isAr ? 'حسب ميزانيتك' : 'Selon votre budget'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
            {planModes.map(({ id, title, badge, desc, Icon }) => {
              const active = input.planMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('planMode', id)}
                  className={`relative rounded-2xl p-3.5 text-start border transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-gradient-to-br from-[#08152C] via-[#0B1E3D] to-[#0E355E] text-white border-[#38BDF8]/55 shadow-[0_10px_24px_rgba(8,21,44,0.28)]'
                      : 'bg-[#F8FAFC] text-[#0B132B] border-[#E2E8F0] hover:border-[#0284C7]/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                        active ? 'bg-white/15 text-[#7DD3FC]' : 'bg-[#E0F2FE] text-[#0284C7]'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        active
                          ? 'bg-[#38BDF8]/20 text-[#BAE6FD]'
                          : 'bg-[#E2E8F0]/80 text-[#334155]'
                      }`}
                    >
                      {badge[lang]}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <p className="text-xs sm:text-sm font-extrabold leading-snug">
                      {title[lang]}
                    </p>
                    {active ? (
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#38BDF8] text-[#060D1F]">
                        <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                      </span>
                    ) : null}
                  </div>

                  <p
                    className={`mt-1 text-[11px] leading-relaxed ${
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

        {/* Gender Selector */}
        <div className="space-y-2.5 pt-3 border-t border-[#E2E8F0]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
              {isAr ? '2. الجنس' : '2. Sexe'}
            </h2>
            <span className="text-[11px] font-bold text-[#64748B]">
              {isAr
                ? input.gender === 'female'
                  ? 'برنامج أنثوي مخصّص'
                  : 'يضبط المعادلات والبرنامج'
                : input.gender === 'female'
                ? 'Programme féminin dédié'
                : 'Adapte calculs & programme'}
            </span>
          </div>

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
                  className={`min-h-[48px] rounded-xl px-3.5 py-2.5 flex items-center justify-between border text-xs sm:text-sm font-extrabold transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-[#0B132B] text-white border-[#0B132B] shadow-[0_8px_18px_rgba(11,19,43,0.22)]'
                      : 'bg-[#F8FAFC] text-[#0B132B] border-[#E2E8F0] hover:border-[#0284C7]/45'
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

      {/* CARD 2: Body Measurements + Live Visual BMI Spectrum */}
      <section className="w-full rounded-none border-y border-x-0 sm:rounded-[24px] sm:border border-white bg-white/[0.97] text-[#0B132B] p-4 sm:p-5 shadow-[0_18px_46px_rgba(0,0,0,0.36)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
            {isAr ? '3. مقاييس الجسم' : '3. Mesures corporelles'}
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

        {/* Precision Tactile Sliders + Instant Tap-to-Type Pill */}
        <div className="space-y-3">
          {metricFields.map(({ key, label, unit, Icon }) => {
            const limits = COACH_LIMITS[key];
            const currentVal = clampNumber(input[key], limits.min, limits.max);
            const pct = ((currentVal - limits.min) / (limits.max - limits.min)) * 100;
            const midVal = Math.round((limits.min + limits.max) / 2);

            return (
              <div
                key={key}
                className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] px-3.5 py-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs sm:text-sm font-extrabold text-[#0B132B] leading-tight">
                        {label[lang]}
                      </span>
                      <span className="block text-[10px] font-bold text-[#64748B]">
                        {isAr ? 'اسحب أو المس الرقم للكتابة' : 'Glissez ou touchez le chiffre'}
                      </span>
                    </div>
                  </div>

                  {/* Direct Tap-to-Type Value Pill (auto-selects on tap for instant 2-digit entry) */}
                  <label className="inline-flex items-baseline gap-1 rounded-xl bg-white border border-[#CBD5E1] px-2.5 py-1 shadow-[0_2px_6px_rgba(11,19,43,0.05)] focus-within:border-[#0284C7] focus-within:ring-2 focus-within:ring-[#0284C7]/20 transition-all cursor-text">
                    <input
                      type="text"
                      inputMode={key === 'weightKg' ? 'decimal' : 'numeric'}
                      value={drafts[key]}
                      aria-label={`${label[lang]} (${limits.min}–${limits.max})`}
                      onFocus={(e) => e.currentTarget.select()}
                      onChange={(e) => handleDraftChange(key, e.target.value)}
                      onBlur={() => commitDraft(key)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          commitDraft(key);
                          e.currentTarget.blur();
                        }
                      }}
                      className="w-12 sm:w-14 bg-transparent text-center font-display text-lg sm:text-xl font-extrabold text-[#0B132B] tabular-nums focus:outline-none"
                    />
                    <span className="text-[11px] font-extrabold text-[#0284C7]">
                      {unit[lang]}
                    </span>
                  </label>
                </div>

                {/* Full-width Precision Slider (aligned LTR with the BMI Spectrum Bar below) */}
                <div className="space-y-1.5" dir="ltr">
                  <div className="flex items-center h-7">
                    <input
                      type="range"
                      min={limits.min}
                      max={limits.max}
                      step={key === 'weightKg' ? 0.5 : 1}
                      value={currentVal}
                      aria-label={label[lang]}
                      onChange={(e) => handleSliderChange(key, e.target.value)}
                      className="core-metric-slider"
                      style={{
                        background: `linear-gradient(90deg, #0284C7 0%, #38BDF8 ${pct.toFixed(1)}%, #E2E8F0 ${pct.toFixed(1)}%, #E2E8F0 100%)`,
                      }}
                    />
                  </div>

                  {/* Subtle Ruler Scale Marks */}
                  <div className="flex items-center justify-between px-0.5 text-[10px] font-bold text-[#94A3B8] tabular-nums">
                    <span>{limits.min}</span>
                    <span>{midVal}</span>
                    <span>{limits.max}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live BMI Spectrum Bar */}
        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5 space-y-2">
          <div className="relative h-2.5 w-full rounded-full overflow-hidden flex" dir="ltr">
            <div className="h-full bg-[#EF4444]/80" style={{ width: '12%' }} />
            <div className="h-full bg-[#F59E0B]/80" style={{ width: '10%' }} />
            <div className="h-full bg-[#0284C7]" style={{ width: '31%' }} />
            <div className="h-full bg-[#F59E0B]/85" style={{ width: '19%' }} />
            <div className="h-full bg-[#EA580C]/85" style={{ width: '28%' }} />
          </div>

          <div className="relative h-3" dir="ltr">
            <div
              className="absolute top-0 -translate-x-1/2 flex flex-col items-center transition-all duration-300"
              style={{ left: `${bmiNeedlePercent}%` }}
            >
              <span className="h-2.5 w-2.5 rounded-full bg-[#0B132B] ring-2 ring-white shadow-sm" />
            </div>
          </div>

          <div
            className="flex items-center justify-between text-[10px] font-bold text-[#64748B]"
            dir="ltr"
          >
            <span>16.5</span>
            <span>18.5</span>
            <span className="text-[#0284C7] font-extrabold">
              {isAr ? 'نطاق صحي (18.5–24.9)' : 'Zone équilibrée (18.5–24.9)'}
            </span>
            <span>25</span>
            <span>29+</span>
          </div>
        </div>
      </section>

      {/* CARD 3: Location, Days/Week, and Gender-Aware Goal */}
      <section className="w-full rounded-none border-y border-x-0 sm:rounded-[24px] sm:border border-white bg-white/[0.97] text-[#0B132B] p-4 sm:p-5 shadow-[0_18px_46px_rgba(0,0,0,0.36)] space-y-4">
        {/* Training Location */}
        <div className="space-y-2.5">
          <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
            {isAr ? '4. مكان التمرين' : '4. Lieu d’entraînement'}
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
                  className={`min-h-[48px] rounded-xl px-3 py-2.5 flex items-center justify-center gap-2 border text-[11.5px] sm:text-xs font-extrabold text-center transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-[#0B132B] text-white border-[#0B132B] shadow-[0_6px_16px_rgba(11,19,43,0.2)]'
                      : 'bg-[#F8FAFC] text-[#0B132B] border-[#E2E8F0] hover:border-[#0284C7]/45'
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

        {/* Days per Week */}
        <div className="space-y-2.5 pt-3 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
              {isAr ? '5. أيام التمرين أسبوعياً' : '5. Jours d’entraînement / semaine'}
            </h2>
            {input.gender === 'female' && input.daysPerWeek === 6 ? (
              <span className="inline-flex items-center rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0369A1]">
                {isAr ? 'اليوم 6: نشاط استشفائي لطيف' : 'Jour 6 : récupération active'}
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {daysOptions.map((dayCount) => {
              const active = input.daysPerWeek === dayCount;
              return (
                <button
                  key={dayCount}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('daysPerWeek', dayCount)}
                  className={`min-h-[46px] rounded-xl border text-xs sm:text-sm font-extrabold transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-[0_6px_16px_rgba(2,132,199,0.28)]'
                      : 'bg-[#F8FAFC] text-[#0B132B] border-[#E2E8F0] hover:border-[#0284C7]/45'
                  }`}
                >
                  {isAr ? `${dayCount} أيام` : `${dayCount} j`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Goal Selector — 3 goals for Male, 2 dedicated goals for Female */}
        <div className="space-y-2.5 pt-3 border-t border-[#E2E8F0]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs sm:text-sm font-extrabold text-[#0B132B]">
              {isAr
                ? input.gender === 'female'
                  ? '6. اختاري هدفك الصحي'
                  : '6. اختر هدفك التدريبي'
                : '6. Choisissez votre objectif'}
            </h2>
            {input.gender === 'female' ? (
              <span className="text-[11px] font-bold text-[#0284C7]">
                {isAr ? 'خطتان أنثويتان' : '2 parcours féminins'}
              </span>
            ) : null}
          </div>

          <div
            className={`grid gap-2.5 ${
              availableGoals.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-3'
            }`}
          >
            {availableGoals.map((goalKey) => {
              const active = input.goal === goalKey;
              const meta = GOAL_META[goalKey];
              const GoalIcon = meta.Icon;
              return (
                <button
                  key={goalKey}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('goal', goalKey)}
                  className={`rounded-2xl p-3 sm:p-3.5 text-center border flex flex-col items-center justify-center gap-1.5 transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-gradient-to-b from-[#08152C] to-[#0E355E] text-white border-[#38BDF8]/60 shadow-[0_10px_22px_rgba(8,21,44,0.28)]'
                      : 'bg-[#F8FAFC] text-[#0B132B] border-[#E2E8F0] hover:border-[#0284C7]/45'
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
                    {GOAL_LABELS[goalKey][lang]}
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

      {/* Live BMI & Teen Safety Alert Gates */}
      {liveResult.alerts.length > 0 ? (
        <div className="space-y-2.5" role="status" aria-live="polite">
          {liveResult.alerts.map((alert) => {
            const isBlock = alert.level === 'hard_block';
            const isWarn = alert.level === 'strong_warn';
            const AlertIcon = isBlock ? ShieldAlert : isWarn ? AlertTriangle : Info;
            return (
              <div
                key={alert.id}
                className={`w-full rounded-none border-y border-x-0 sm:rounded-[22px] sm:border p-4 shadow-[0_14px_34px_rgba(0,0,0,0.28)] space-y-3 ${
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
                        className={`min-h-[40px] rounded-full px-4 py-1.5 text-xs font-extrabold transition-all touch-manipulation ${
                          sg.recommended
                            ? 'bg-[#0B132B] text-white hover:bg-[#12234A] shadow-sm'
                            : 'bg-white text-[#0B132B] border border-[#CBD5E1] hover:border-[#0284C7]'
                        }`}
                      >
                        {isAr ? `تبديل سريع إلى: ${sg.label.ar}` : `Passer à : ${sg.label.fr}`}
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
      <div className="pt-1 px-4 sm:px-0 space-y-2.5">
        <button
          type="submit"
          disabled={liveResult.isBlockedBySafety}
          className={`min-h-[54px] w-full rounded-full px-6 py-3 flex items-center justify-center gap-2 text-sm sm:text-base font-extrabold transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F] ${
            liveResult.isBlockedBySafety
              ? 'bg-white/15 text-white/60 cursor-not-allowed border border-white/20'
              : 'bg-gradient-to-r from-[#0284C7] via-[#0369A1] to-[#0B1E3D] text-white border border-[#38BDF8]/35 shadow-[0_14px_34px_rgba(2,132,199,0.40)] hover:brightness-110 active:scale-[0.985]'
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

        <p className="text-center text-[11px] text-[#E2E8F0] leading-relaxed drop-shadow-[0_1px_4px_rgba(6,13,31,0.9)]">
          {liveResult.disclaimer[lang]}
        </p>
      </div>
    </form>
  );
};
