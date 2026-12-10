import React, { useEffect, useRef, useState } from 'react';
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
  MapPin,
  Minus,
  Plus,
  Ruler,
  Scale,
  ShieldAlert,
  Sparkles,
  Target,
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
    subtitle: { ar: 'عجز لطيف · شدّ القوام', fr: 'Déficit doux · Tonification' },
    Icon: Flame,
  },
  female_healthy_gain: {
    subtitle: { ar: 'امتلاء صحي ومتناسق', fr: 'Surplus sain & harmonieux' },
    Icon: Sparkles,
  },
};

function normalizeNumericDigits(raw: string): string {
  const arabicIndicMap: Record<string, string> = {
    '٠': '0',
    '١': '1',
    '٢': '2',
    '٣': '3',
    '٤': '4',
    '٥': '5',
    '٦': '6',
    '٧': '7',
    '٨': '8',
    '٩': '9',
    '۰': '0',
    '۱': '1',
    '۲': '2',
    '۳': '3',
    '۴': '4',
    '۵': '5',
    '۶': '6',
    '۷': '7',
    '۸': '8',
    '۹': '9',
    '،': '.',
    '٫': '.',
    ',': '.',
  };
  const mapped = raw.replace(/[٠-٩۰-۹،٫,]/g, (ch) => arabicIndicMap[ch] ?? ch);
  const cleaned = mapped.replace(/[^\d.]/g, '');
  const parts = cleaned.split('.');
  return parts.length > 1 ? `${parts[0]}.${parts.slice(1).join('')}` : cleaned;
}

function getBmiBadgeClasses(category: BmiCategory): string {
  if (category === 'healthy') {
    return 'bg-[#DCFCE7]/95 text-[#166534] border-[#86EFAC]';
  }
  if (category === 'severe_underweight') {
    return 'bg-[#FEE2E2]/95 text-[#991B1B] border-[#FCA5A5]';
  }
  return 'bg-[#FEF3C7]/95 text-[#92400E] border-[#FCD34D]';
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

  const [drafts, setDrafts] = useState<Record<MetricFieldKey, string>>({
    age: String(input.age),
    heightCm: String(input.heightCm),
    weightKg: String(input.weightKg),
  });

  const latestInputRef = useRef<CoachInput>(input);
  latestInputRef.current = input;
  const holdTimeoutRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);

  const stopHoldStep = () => {
    if (holdTimeoutRef.current !== null) {
      window.clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }
    if (holdIntervalRef.current !== null) {
      window.clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopHoldStep();
  }, []);

  useEffect(() => {
    setDrafts({
      age: String(input.age),
      heightCm: String(input.heightCm),
      weightKg: String(input.weightKg),
    });
  }, [input.age, input.heightCm, input.weightKg]);

  const updateField = <K extends keyof CoachInput>(key: K, value: CoachInput[K]) => {
    onChange({ ...latestInputRef.current, [key]: value });
  };

  const handleGenderChange = (gender: CoachGender) => {
    onChange({
      ...latestInputRef.current,
      gender,
      goal: normalizeGoalForGender(gender, latestInputRef.current.goal),
    });
  };

  const applyStepDelta = (field: MetricFieldKey, delta: number) => {
    const current = latestInputRef.current;
    const { min, max } = COACH_LIMITS[field];
    const nextVal =
      field === 'weightKg'
        ? Math.round(clampNumber(current[field] + delta, min, max) * 2) / 2
        : Math.round(clampNumber(current[field] + delta, min, max));
    const nextInput = { ...current, [field]: nextVal };
    latestInputRef.current = nextInput;
    onChange(nextInput);
  };

  const startHoldStep = (field: MetricFieldKey, delta: number) => {
    stopHoldStep();
    applyStepDelta(field, delta);
    let ticks = 0;
    holdTimeoutRef.current = window.setTimeout(() => {
      holdIntervalRef.current = window.setInterval(() => {
        ticks += 1;
        const boost = ticks > 8 ? 2 : 1;
        applyStepDelta(field, delta * boost);
      }, 65);
    }, 320);
  };

  const handleDraftChange = (field: MetricFieldKey, raw: string) => {
    const normalized = normalizeNumericDigits(raw);
    const cleaned = field === 'weightKg' ? normalized : normalized.replace(/\./g, '');
    setDrafts((prev) => ({ ...prev, [field]: cleaned }));
    const parsed = Number(cleaned);
    const { min, max } = COACH_LIMITS[field];
    if (cleaned !== '' && Number.isFinite(parsed) && parsed >= min && parsed <= max) {
      updateField(
        field,
        field === 'weightKg' ? Math.round(parsed * 10) / 10 : Math.round(parsed)
      );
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
      desc: { ar: 'تغذية متوازنة + ترشيح الأنسب لهدفك', fr: 'Nutrition + produit recommandé' },
      Icon: Sparkles,
    },
    {
      id: 'economic',
      title: { ar: 'الخطة الاقتصادية', fr: 'Plan Économique' },
      badge: { ar: '0 مكملات · بدون سلطة', fr: '0 supplément · Éco' },
      desc: { ar: 'أغذية محلية عالية البروتين بأقل تكلفة', fr: 'Aliments locaux accessibles' },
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
      label: { ar: 'في الجيم', fr: 'En salle' },
      Icon: Dumbbell,
    },
    {
      id: 'home',
      label: { ar: 'في المنزل', fr: 'À domicile' },
      Icon: Home,
    },
  ];

  const metricFields: {
    key: MetricFieldKey;
    label: Record<Lang, string>;
    unit: Record<Lang, string>;
    step: number;
    Icon: typeof Calendar;
  }[] = [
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
      step: 0.5,
      Icon: Scale,
    },
  ];

  const bmiNeedlePercent = getBmiNeedlePercent(liveResult.bmi);

  // Unified Awwwards Edge-to-Edge Translucent Bluish-White Ice-Glass Sheet
  const iceSheetShell =
    'coach-ice-sheet w-full rounded-t-[24px] rounded-b-none border-t-[1.5px] border-b border-x-0 sm:rounded-[26px] sm:border border-white/90 text-[#07142C] px-4 py-4 sm:p-5';
  const activeNavySurface =
    'bg-gradient-to-l from-[#061A3A] via-[#0B2A54] to-[#0275B8] text-white border-[#7DD3FC]/75 shadow-[0_10px_24px_rgba(6,26,58,0.32)]';
  const inactiveCellSurface =
    'coach-ice-cell text-[#07142C] hover:border-[#0284C7]/55';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!liveResult.isBlockedBySafety) {
          onSubmit();
        }
      }}
      className="space-y-4 sm:space-y-5"
    >
      {/* SHEET 01: Plan Mode + Gender */}
      <section className={`${iceSheetShell} coach-reveal space-y-4`}>
        <div className="space-y-2.5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <span className="block text-[10.5px] font-extrabold tracking-wide text-[#0284C7]">
                {isAr ? '01 / الهوية والخطة' : '01 / PROFIL & FORMULE'}
              </span>
              <h2 className="text-base sm:text-lg font-extrabold text-[#07142C] leading-snug">
                {isAr ? 'نوع الخطة والجنس' : 'Formule & sexe'}
              </h2>
            </div>
            <span className="text-[11px] font-bold text-[#334E6F]">
              {isAr ? 'اختر حسب ميزانيتك' : 'Selon votre budget'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {planModes.map(({ id, title, badge, desc, Icon }) => {
              const active = input.planMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('planMode', id)}
                  className={`rounded-[18px] p-3.5 text-start border-[1.5px] transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active ? activeNavySurface : inactiveCellSurface
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                        active
                          ? 'bg-white/15 text-[#7DD3FC]'
                          : 'bg-white/90 text-[#0284C7] shadow-sm'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {active ? (
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#38BDF8] text-[#06142B]">
                        <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-2.5 text-xs sm:text-sm font-extrabold leading-snug">
                    {title[lang]}
                  </p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${
                      active ? 'bg-white/15 text-[#BAE6FD]' : 'bg-white/90 text-[#0369A1]'
                    }`}
                  >
                    {badge[lang]}
                  </span>
                  <p
                    className={`mt-1.5 text-[10.5px] leading-snug ${
                      active ? 'text-[#DCEBFA]' : 'text-[#2B4263]'
                    }`}
                  >
                    {desc[lang]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gender Selector inside Sheet 01 */}
        <div className="space-y-2 pt-3 border-t border-[#07142C]/10">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-[#07142C]">
              {isAr ? 'الجنس' : 'Sexe'}
            </span>
            <span className="text-[11px] font-bold text-[#0369A1]">
              {input.gender === 'female'
                ? isAr
                  ? 'برنامج أنثوي مخصّص'
                  : 'Programme féminin dédié'
                : isAr
                ? 'يضبط المعادلات والبرنامج'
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
                  className={`min-h-[48px] rounded-full px-4 py-2 flex items-center justify-between border-[1.5px] text-xs sm:text-sm font-extrabold transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active ? activeNavySurface : inactiveCellSurface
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
                        ? 'bg-[#38BDF8] border-[#38BDF8] text-[#06142B]'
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

      {/* SHEET 02: Unified 3-Row Body Metrics + Mathematically Aligned BMI Spectrum */}
      <section className={`${iceSheetShell} coach-reveal coach-delay-1 space-y-3.5`}>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="block text-[10.5px] font-extrabold tracking-wide text-[#0284C7]">
              {isAr ? '02 / القياسات الحيوية' : '02 / MESURES CORPORELLES'}
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-[#07142C] leading-snug">
              {isAr ? 'مقاييس الجسم' : 'Vos mesures'}
            </h2>
          </div>
          <span className="text-[10.5px] font-bold text-[#334E6F]">
            {isAr ? 'اضغط مطوّلاً للتسريع أو المس الرقم' : 'Maintenez ou touchez le chiffre'}
          </span>
        </div>

        {/* Unified 3-Row Frosted Metric Rows */}
        <div className="coach-ice-cell rounded-[20px] divide-y divide-[#07142C]/10 px-3.5 sm:px-4">
          {metricFields.map(({ key, label, unit, step, Icon }) => {
            const limits = COACH_LIMITS[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-2 py-3"
              >
                <div className="flex items-center gap-2.5 min-w-[96px] sm:min-w-[116px]">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/90 text-[#0284C7] shadow-sm">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="leading-tight">
                    <span className="block text-sm font-extrabold text-[#07142C]">
                      {label[lang]}
                    </span>
                    <span className="block text-[11px] font-bold text-[#334E6F]">
                      ({unit[lang]})
                    </span>
                  </div>
                </div>

                {/* Centered Tap-to-Type Value */}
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
                      e.preventDefault();
                      commitDraft(key);
                      e.currentTarget.blur();
                    }
                  }}
                  className="w-20 sm:w-24 bg-white/70 hover:bg-white/95 focus:bg-white rounded-xl py-1 text-center font-display text-2xl sm:text-[26px] font-extrabold text-[#07142C] tabular-nums border border-white/80 focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/25 transition-colors"
                />

                {/* Circular Press-and-Hold Auto-Accelerating - / + Buttons */}
                <div className="flex items-center gap-2 shrink-0" dir="ltr">
                  <button
                    type="button"
                    aria-label={`${isAr ? 'إنقاص' : 'Diminuer'} ${label[lang]}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      startHoldStep(key, -step);
                    }}
                    onPointerUp={stopHoldStep}
                    onPointerLeave={stopHoldStep}
                    onPointerCancel={stopHoldStep}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        applyStepDelta(key, -step);
                      }
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#07142C] border border-[#CBD5E1] shadow-[0_3px_10px_rgba(7,20,44,0.10)] hover:border-[#0284C7] hover:text-[#0284C7] active:scale-90 active:bg-[#E0F2FE] transition-all select-none touch-manipulation"
                  >
                    <Minus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={`${isAr ? 'زيادة' : 'Augmenter'} ${label[lang]}`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      startHoldStep(key, step);
                    }}
                    onPointerUp={stopHoldStep}
                    onPointerLeave={stopHoldStep}
                    onPointerCancel={stopHoldStep}
                    onKeyDown={(e) => {
                      if (e.key === ' ' || e.key === 'Enter') {
                        e.preventDefault();
                        applyStepDelta(key, step);
                      }
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#07142C] border border-[#CBD5E1] shadow-[0_3px_10px_rgba(7,20,44,0.10)] hover:border-[#0284C7] hover:text-[#0284C7] active:scale-90 active:bg-[#E0F2FE] transition-all select-none touch-manipulation"
                  >
                    <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Live BMI Readout & Mathematically Aligned Spectrum Bar */}
        <div className="coach-ice-cell rounded-[18px] px-3.5 py-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#07142C]">
              <Activity className="h-4 w-4 text-[#0284C7] shrink-0" aria-hidden="true" />
              <span>{isAr ? 'مؤشر كتلة الجسم (BMI):' : 'Indice IMC :'}</span>
              <BidiNum className="font-display text-sm sm:text-base font-extrabold text-[#0284C7]">
                {`${liveResult.bmi}`}
              </BidiNum>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${getBmiBadgeClasses(
                liveResult.bmiCategory
              )}`}
            >
              {liveResult.bmiCategory === 'healthy' ? (
                <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
              ) : null}
              <span>{liveResult.bmiLabel[lang]}</span>
            </span>
          </div>

          <div className="space-y-1" dir="ltr">
            <div className="relative h-2 w-full rounded-full overflow-hidden flex bg-white/80">
              <div className="h-full bg-[#EF4444]/85" style={{ width: '11.9%' }} />
              <div className="h-full bg-[#F59E0B]/85" style={{ width: '9.5%' }} />
              <div className="h-full bg-[#0284C7]" style={{ width: '31.0%' }} />
              <div className="h-full bg-[#F59E0B]/90" style={{ width: '19.0%' }} />
              <div className="h-full bg-[#EA580C]/90" style={{ width: '28.6%' }} />
            </div>

            <div className="relative h-3">
              <div
                className="absolute top-0 -translate-x-1/2 transition-all duration-200"
                style={{ left: `${bmiNeedlePercent}%` }}
              >
                <span className="block h-2.5 w-2.5 rounded-full bg-[#07142C] ring-2 ring-white shadow-sm" />
              </div>
            </div>

            <div className="relative h-3.5 text-[9.5px] font-extrabold text-[#334E6F] tabular-nums">
              <span className="absolute -translate-x-1/2" style={{ left: '11.9%' }}>
                16.5
              </span>
              <span className="absolute -translate-x-1/2 text-[#0284C7]" style={{ left: '21.4%' }}>
                18.5
              </span>
              <span className="absolute -translate-x-1/2 text-[#0284C7]" style={{ left: '52.4%' }}>
                25
              </span>
              <span className="absolute -translate-x-1/2" style={{ left: '71.4%' }}>
                29+
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SHEET 03: Location, Weekly Days & Gender-Aware Goal */}
      <section className={`${iceSheetShell} coach-reveal coach-delay-2 space-y-4`}>
        <div>
          <span className="block text-[10.5px] font-extrabold tracking-wide text-[#0284C7]">
            {isAr ? '03 / التمرين والهدف' : '03 / ENTRAÎNEMENT & OBJECTIF'}
          </span>
          <h2 className="text-base sm:text-lg font-extrabold text-[#07142C] leading-snug">
            {isAr ? 'ضبط برنامجك التدريبي' : 'Paramètres de votre programme'}
          </h2>
        </div>

        {/* Training Location */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-extrabold text-[#07142C]">
              {isAr ? 'مكان التمرين' : 'Lieu d’entraînement'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {locations.map(({ id, label, Icon }) => {
              const active = input.location === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('location', id)}
                  className={`min-h-[46px] rounded-full px-4 py-2 flex items-center justify-between border-[1.5px] text-xs sm:text-sm font-extrabold transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active ? activeNavySurface : inactiveCellSurface
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? 'text-[#7DD3FC]' : 'text-[#0284C7]'}`}
                      aria-hidden="true"
                    />
                    <span>{label[lang]}</span>
                  </span>
                  {active ? (
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#38BDF8] text-[#06142B]">
                      <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Days per Week */}
        <div className="space-y-2 pt-3 border-t border-[#07142C]/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-extrabold text-[#07142C]">
                {isAr ? 'أيام التمرين أسبوعياً' : 'Jours d’entraînement / semaine'}
              </span>
            </div>
            {input.gender === 'female' && input.daysPerWeek === 6 ? (
              <span className="inline-flex items-center rounded-full bg-white/90 border border-[#7DD3FC] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#0369A1]">
                {isAr ? 'اليوم 6: استشفاء نشط لطيف' : 'Jour 6 : récup. active'}
              </span>
            ) : null}
          </div>

          <div className="grid grid-cols-4 gap-1.5 rounded-full bg-white/65 border border-white/90 p-1.5 shadow-sm">
            {daysOptions.map((dayCount) => {
              const active = input.daysPerWeek === dayCount;
              return (
                <button
                  key={dayCount}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateField('daysPerWeek', dayCount)}
                  className={`min-h-[40px] rounded-full text-xs sm:text-sm font-extrabold transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active
                      ? 'bg-gradient-to-l from-[#061A3A] via-[#0B2A54] to-[#0275B8] text-white shadow-[0_4px_14px_rgba(6,26,58,0.34)]'
                      : 'text-[#07142C] hover:bg-white/80'
                  }`}
                >
                  {isAr ? `${dayCount} أيام` : `${dayCount} j`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Gender-Aware Goal Selector */}
        <div className="space-y-2 pt-3 border-t border-[#07142C]/10">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5">
              <Target className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span className="text-xs sm:text-sm font-extrabold text-[#07142C]">
                {isAr
                  ? input.gender === 'female'
                    ? 'هدفك الصحي'
                    : 'هدفك التدريبي'
                  : 'Votre objectif'}
              </span>
            </div>
            {input.gender === 'female' ? (
              <span className="text-[11px] font-bold text-[#0369A1]">
                {isAr ? 'خطتان أنثويتان' : '2 parcours féminins'}
              </span>
            ) : null}
          </div>

          <div
            className={`grid gap-2 ${
              availableGoals.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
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
                  className={`rounded-[18px] p-3 text-center border-[1.5px] flex flex-col items-center justify-center gap-1 transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${
                    active ? activeNavySurface : inactiveCellSurface
                  }`}
                >
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${
                      active
                        ? 'bg-white/15 text-[#7DD3FC]'
                        : 'bg-white/90 text-[#0284C7] shadow-sm'
                    }`}
                  >
                    <GoalIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs sm:text-[13px] font-extrabold leading-snug">
                    {GOAL_LABELS[goalKey][lang]}
                  </span>
                  <span
                    className={`text-[10px] leading-tight ${
                      active ? 'text-[#DCEBFA]' : 'text-[#334E6F]'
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
        <div className="space-y-3" role="status" aria-live="polite">
          {liveResult.alerts.map((alert) => {
            const isBlock = alert.level === 'hard_block';
            const isWarn = alert.level === 'strong_warn';
            const AlertIcon = isBlock ? ShieldAlert : isWarn ? AlertTriangle : Info;
            return (
              <div
                key={alert.id}
                className={`w-full rounded-t-[20px] rounded-b-none border-t-[1.5px] border-b border-x-0 sm:rounded-[22px] sm:border p-4 backdrop-blur-xl shadow-[0_12px_30px_rgba(6,18,43,0.28)] space-y-3 ${
                  isBlock
                    ? 'bg-[#FEF2F2]/[0.95] border-[#FCA5A5] text-[#7F1D1D]'
                    : isWarn
                    ? 'bg-[#FFFBEB]/[0.95] border-[#FCD34D] text-[#78350F]'
                    : 'bg-[#F0F9FF]/[0.92] border-[#7DD3FC] text-[#0C4A6E]'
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
                        className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-extrabold transition-all touch-manipulation ${
                          sg.recommended
                            ? 'bg-[#071A36] text-white hover:bg-[#0B2A54] shadow-sm'
                            : 'bg-white text-[#07142C] border border-[#CBD5E1] hover:border-[#0284C7]'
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

      {/* Primary Glowing Ocean-Navy Gradient CTA */}
      <div className="pt-1 px-4 sm:px-0 space-y-2.5">
        <button
          type="submit"
          disabled={liveResult.isBlockedBySafety}
          className={`min-h-[54px] w-full rounded-full px-6 py-3 flex items-center justify-center gap-2 text-sm sm:text-base font-extrabold transition-all duration-150 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060D1F] ${
            liveResult.isBlockedBySafety
              ? 'bg-white/20 text-white/70 cursor-not-allowed border border-white/30 backdrop-blur-md'
              : 'bg-gradient-to-l from-[#061A3A] via-[#0B2A54] to-[#0284C7] text-white border border-[#7DD3FC]/55 shadow-[0_12px_32px_rgba(2,132,199,0.42)] hover:brightness-110 active:scale-[0.985]'
          }`}
        >
          <span>
            {liveResult.isBlockedBySafety
              ? isAr
                ? 'يرجى اختيار هدف آمن للمتابعة'
                : 'Veuillez choisir un objectif sûr'
              : isAr
              ? 'متابعة إلى خطة التدريب والتغذية'
              : 'Continuer vers mon plan complet'}
          </span>
          {!liveResult.isBlockedBySafety ? (
            <SubmitArrow className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : null}
        </button>

        <p className="text-center text-[11px] font-medium text-white/95 leading-relaxed drop-shadow-[0_1px_6px_rgba(6,13,31,0.95)] px-2">
          {liveResult.disclaimer[lang]}
        </p>
      </div>
    </form>
  );
};
