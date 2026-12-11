import React, { useEffect, useState } from 'react';
import {
  Activity,
  Droplets,
  Dumbbell,
  Flame,
  Info,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Lang } from '../data/storeData';
import { CoachResult } from '../data/coachEngine';
import { BidiNum } from './BidiText';

type MacroKey = 'protein' | 'carbs' | 'fats';

interface CoachMacroStageProps {
  lang: Lang;
  result: CoachResult;
  reducedMotion?: boolean;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export const CoachMacroStage: React.FC<CoachMacroStageProps> = ({
  lang,
  result,
  reducedMotion = false,
}) => {
  const isAr = lang === 'ar';
  const { macros, input, bmi, bmiLabel } = result;
  const [activeMacro, setActiveMacro] = useState<MacroKey | null>(null);
  const [mounted, setMounted] = useState<boolean>(reducedMotion);
  const [displayCalories, setDisplayCalories] = useState<number>(
    reducedMotion ? macros.targetCalories : 0
  );

  useEffect(() => {
    if (reducedMotion) {
      setMounted(true);
      setDisplayCalories(macros.targetCalories);
      return;
    }

    setMounted(false);
    const rafReveal = requestAnimationFrame(() => {
      setMounted(true);
    });

    const durationMs = 820;
    const startTime = performance.now();
    const target = macros.targetCalories;
    let rafCount = 0;

    const stepFrame = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayCalories(Math.round(target * eased));
      if (progress < 1) {
        rafCount = requestAnimationFrame(stepFrame);
      }
    };

    rafCount = requestAnimationFrame(stepFrame);

    return () => {
      cancelAnimationFrame(rafReveal);
      cancelAnimationFrame(rafCount);
    };
  }, [macros.targetCalories, reducedMotion]);

  const cx = 160;
  const cy = 152;
  const radius = 116;
  const startDeg = 165;
  const totalSpan = 210;
  const gapDeg = 5.5;
  const usableSpan = totalSpan - gapDeg * 2;

  const pSpan = (macros.proteinPercent / 100) * usableSpan;
  const cSpan = (macros.carbsPercent / 100) * usableSpan;
  const fSpan = (macros.fatsPercent / 100) * usableSpan;

  const pStart = startDeg;
  const pEnd = pStart + pSpan;
  const cStart = pEnd + gapDeg;
  const cEnd = cStart + cSpan;
  const fStart = cEnd + gapDeg;
  const fEnd = fStart + fSpan;

  const ticks = Array.from({ length: 25 }, (_, i) => {
    const angle = startDeg + (i / 24) * totalSpan;
    const isMajor = i % 6 === 0;
    const innerR = isMajor ? radius - 22 : radius - 16.5;
    const outerR = radius - 10.5;
    const p1 = polarToCartesian(cx, cy, innerR, angle);
    const p2 = polarToCartesian(cx, cy, outerR, angle);
    return { p1, p2, isMajor, key: i };
  });

  const deltaLabel =
    macros.deltaMode === 'safety_floor'
      ? isAr
        ? 'الحد الأدنى الصحي الآمن'
        : 'Seuil santé minimal'
      : macros.deltaMode === 'recomp'
      ? isAr
        ? 'ثبات وإعادة تشكيل'
        : 'Maintien & recomposition'
      : macros.calorieDelta > 0
      ? isAr
        ? `+${macros.calorieDelta} فائض بناء`
        : `+${macros.calorieDelta} kcal surplus`
      : isAr
      ? `${macros.calorieDelta} عجز صحي`
      : `${macros.calorieDelta} kcal déficit`;

  const macroCards: {
    key: MacroKey;
    label: Record<Lang, string>;
    grams: number;
    kcal: number;
    percent: number;
    color: string;
    glow: string;
    bgAccent: string;
    borderAccent: string;
    Icon: typeof Dumbbell;
    shortRole: Record<Lang, string>;
    insight: Record<Lang, string>;
    arcPath: string;
  }[] = [
    {
      key: 'protein',
      label: { ar: 'البروتين', fr: 'Protéines' },
      grams: macros.proteinGrams,
      kcal: macros.proteinGrams * 4,
      percent: macros.proteinPercent,
      color: '#38BDF8',
      glow: 'rgba(56, 189, 248, 0.24)',
      bgAccent: 'rgba(56, 189, 248, 0.13)',
      borderAccent: 'rgba(56, 189, 248, 0.45)',
      Icon: Dumbbell,
      shortRole: { ar: 'بناء واستشفاء', fr: 'Muscle & récup.' },
      insight: {
        ar:
          input.planMode === 'economic'
            ? `${macros.proteinPerKg} غرام/كغ • عتبة علمية عملية تغطي البناء والاستشفاء بأقل تكلفة من البيض والسمك المحلي والعدس.`
            : `${macros.proteinPerKg} غرام/كغ • يحمي الكتلة العضلية ويسرّع الاستشفاء بعد التمرين بسهولة وانتظام.`,
        fr:
          input.planMode === 'economic'
            ? `${macros.proteinPerKg} g/kg • Seuil optimal et économique couvert par œufs, poisson local et lentilles.`
            : `${macros.proteinPerKg} g/kg • Protège la masse musculaire et optimise la récupération.`,
      },
      arcPath: describeArc(cx, cy, radius, pStart, pEnd),
    },
    {
      key: 'carbs',
      label: { ar: 'الكارب', fr: 'Glucides' },
      grams: macros.carbsGrams,
      kcal: macros.carbsGrams * 4,
      percent: macros.carbsPercent,
      color: '#E2E8F0',
      glow: 'rgba(226, 232, 240, 0.18)',
      bgAccent: 'rgba(226, 232, 240, 0.10)',
      borderAccent: 'rgba(226, 232, 240, 0.42)',
      Icon: Zap,
      shortRole: { ar: 'طاقة التمرين', fr: 'Énergie séance' },
      insight: {
        ar: 'وقودك الأساسي للأداء والتركيز؛ وزّع أغلب حصته من الشوفان والأرز والتمر قبل التمرين وبعده.',
        fr: 'Votre carburant principal pour la séance ; concentrez avoine, riz et dattes autour de l’entraînement.',
      },
      arcPath: describeArc(cx, cy, radius, cStart, cEnd),
    },
    {
      key: 'fats',
      label: { ar: 'دهون صحية', fr: 'Lipides' },
      grams: macros.fatsGrams,
      kcal: macros.fatsGrams * 9,
      percent: macros.fatsPercent,
      color: '#E5B869',
      glow: 'rgba(229, 184, 105, 0.24)',
      bgAccent: 'rgba(229, 184, 105, 0.13)',
      borderAccent: 'rgba(229, 184, 105, 0.45)',
      Icon: Droplets,
      shortRole: { ar: 'هرمونات ومفاصل', fr: 'Hormones & vitalité' },
      insight: {
        ar:
          input.gender === 'female'
            ? `${macros.fatsPercent}% دهون صحية • مضبوطة بحد أمان أنثوي يحمي التوازن الهرموني والطاقة من زيت الزيتون وصفار البيض والفول السوداني.`
            : `${macros.fatsPercent}% دهون صحية • تدعم التوازن الهرموني وصحة المفاصل من زيت الزيتون والفول السوداني والسمك.`,
        fr:
          input.gender === 'female'
            ? `${macros.fatsPercent} % de bons lipides • Seuil féminin protecteur pour l’équilibre hormonal et la vitalité.`
            : `${macros.fatsPercent} % de bons lipides • Soutiennent l’équilibre hormonal et les articulations.`,
      },
      arcPath: describeArc(cx, cy, radius, fStart, fEnd),
    },
  ];

  const activeItem = macroCards.find((m) => m.key === activeMacro) ?? null;
  const ambientColor = activeItem ? activeItem.glow : 'rgba(56, 189, 248, 0.11)';

  const numberFormatter = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    maximumFractionDigits: 0,
  });
  const formattedCalories = numberFormatter.format(displayCalories);
  const formattedTdee = numberFormatter.format(macros.tdee);

  const toggleMacro = (key: MacroKey) => {
    setActiveMacro((prev) => (prev === key ? null : key));
  };

  return (
    <section
      aria-label={
        isAr
          ? 'مسرح الاحتياجات اليومية من السعرات والماكروز'
          : 'Tableau de bord calories et macros'
      }
      className="coach-stage-card coach-over-statue-soft lg:!bg-[#070D1A] coach-theme-core coach-reveal coach-delay-1 core-desktop-card w-full rounded-none sm:rounded-[26px] text-white shadow-[0_22px_56px_rgba(4,9,20,0.52)] p-4 sm:p-6 flex flex-col justify-between"
    >
      {/* Subtle grain texture matching 01 & 02 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 editorial-grain-subtle opacity-20 z-0"
      />

      {/* Restrained Top Ambient Glow reacting to active macro */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-56 w-72 sm:w-96 rounded-full blur-3xl transition-colors duration-500 z-0"
        style={{ background: ambientColor }}
      />

      {/* Top Telemetry Meta Strip (BMI + Daily Hydration) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-white/10">
        <div className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-xs font-bold text-slate-300">
          <Activity className="h-3.5 w-3.5 text-sky-300 shrink-0" aria-hidden="true" />
          <BidiNum className="text-white font-extrabold">{`BMI ${bmi}`}</BidiNum>
          <span className="text-white/25">·</span>
          <span className="text-slate-200 font-semibold">{bmiLabel[lang]}</span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] border border-white/15 px-3 py-1 text-[11px] font-bold text-sky-200">
          <Droplets className="h-3.5 w-3.5 text-sky-300 shrink-0" aria-hidden="true" />
          <span>{isAr ? 'الماء اليومي:' : 'Eau / jour :'}</span>
          <BidiNum className="text-white font-extrabold">{macros.waterLiters}</BidiNum>
        </div>
      </div>

      {/* Centerpiece 210° Segmented Obsidian Calorie Arc Gauge */}
      <div className="relative z-10 mt-4 flex flex-col items-center">
        <div className="relative w-full max-w-[330px] aspect-[320/206] flex items-center justify-center">
          <svg
            viewBox="0 0 320 206"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            <path
              d={describeArc(cx, cy, radius + 12, startDeg, startDeg + totalSpan)}
              fill="none"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            <path
              d={describeArc(cx, cy, radius, startDeg, startDeg + totalSpan)}
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
              strokeWidth="12"
              strokeLinecap="round"
            />

            {ticks.map((tk) => (
              <line
                key={tk.key}
                x1={tk.p1.x}
                y1={tk.p1.y}
                x2={tk.p2.x}
                y2={tk.p2.y}
                stroke={tk.isMajor ? 'rgba(226, 232, 240, 0.40)' : 'rgba(148, 163, 184, 0.18)'}
                strokeWidth={tk.isMajor ? '1.8' : '1.1'}
                strokeLinecap="round"
              />
            ))}

            {macroCards.map((m) => {
              const isSelected = activeMacro === m.key;
              const isDimmed = activeMacro !== null && !isSelected;
              return (
                <path
                  key={m.key}
                  d={m.arcPath}
                  fill="none"
                  stroke={m.color}
                  strokeWidth={isSelected ? '14.5' : '11.5'}
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset={mounted ? 0 : 100}
                  onClick={() => toggleMacro(m.key)}
                  className="cursor-pointer"
                  style={{
                    opacity: isDimmed ? 0.24 : 1,
                    filter: isSelected
                      ? `drop-shadow(0 0 10px ${m.glow})`
                      : `drop-shadow(0 0 4px ${m.glow})`,
                    transition: reducedMotion
                      ? 'opacity 150ms ease'
                      : 'stroke-dashoffset 880ms cubic-bezier(0.16, 1, 0.3, 1), opacity 240ms ease, stroke-width 200ms ease',
                  }}
                />
              );
            })}
          </svg>

          {/* Centered Display Calories inside the dial */}
          <div className="pointer-events-none absolute inset-x-0 bottom-1.5 flex flex-col items-center text-center">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.06] border border-white/15 text-sky-300 mb-1.5">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            </span>

            <BidiNum className="font-display text-[2.45rem] sm:text-[2.9rem] leading-none font-extrabold tracking-tight text-white tabular-nums">
              {formattedCalories}
            </BidiNum>

            <span className="mt-1.5 text-[11.5px] font-semibold text-slate-300">
              {isAr ? 'سعرة حرارية يومياً' : 'kcal / jour'}
            </span>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
              <span className="inline-flex items-center rounded-full bg-sky-400/15 border border-sky-300/35 px-3 py-0.5 text-[11px] font-extrabold text-sky-200">
                {deltaLabel}
              </span>
              <span className="inline-flex items-center rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-slate-300">
                <BidiNum>
                  {isAr ? `الثبات: ${formattedTdee}` : `Maintien : ${formattedTdee}`}
                </BidiNum>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Three Interactive Obsidian-Glass Macro Capsules */}
      <div className="relative z-10 mt-5 grid grid-cols-3 gap-2 sm:gap-3">
        {macroCards.map((m) => {
          const Icon = m.Icon;
          const isSelected = activeMacro === m.key;
          const isDimmed = activeMacro !== null && !isSelected;
          return (
            <button
              key={m.key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleMacro(m.key)}
              className={`rounded-2xl p-2.5 sm:p-3.5 text-start border transition-all duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                isSelected ? '-translate-y-0.5' : 'hover:bg-white/[0.07]'
              } ${isDimmed ? 'opacity-55' : 'opacity-100'}`}
              style={{
                background: isSelected ? m.bgAccent : 'rgba(255, 255, 255, 0.04)',
                borderColor: isSelected ? m.borderAccent : 'rgba(255, 255, 255, 0.10)',
                boxShadow: isSelected ? `0 10px 26px ${m.glow}` : undefined,
              }}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: m.bgAccent,
                    color: m.color,
                  }}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <BidiNum
                  className="text-[11px] sm:text-xs font-extrabold tabular-nums"
                  style={{ color: m.color }}
                >
                  {`${m.percent}%`}
                </BidiNum>
              </div>

              <div className="mt-2.5">
                <BidiNum className="font-display text-lg sm:text-2xl font-extrabold text-white tabular-nums block leading-tight">
                  {`${m.grams}g`}
                </BidiNum>
                <p className="text-[11.5px] sm:text-xs font-extrabold text-white mt-0.5 truncate">
                  {m.label[lang]}
                </p>
                <p className="text-[10px] text-slate-300/80 leading-tight mt-0.5 truncate">
                  {m.shortRole[lang]}
                </p>
              </div>

              <div className="mt-2.5 h-1.5 w-full rounded-full overflow-hidden bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: mounted ? `${m.percent}%` : '0%',
                    backgroundColor: m.color,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Interactive Dark-Glass Coach Insight Bar */}
      <div
        aria-live="polite"
        className="coach-stage-cell relative z-10 mt-3.5 rounded-2xl px-3.5 py-3 space-y-1.5"
        style={{
          borderInlineStartColor: activeItem ? activeItem.color : 'var(--stage-accent)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-white">
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 transition-colors"
              style={{ color: activeItem ? activeItem.color : '#7DD3FC' }}
              aria-hidden="true"
            />
            <span>
              {activeItem
                ? `${activeItem.label[lang]} · ${activeItem.grams}g`
                : isAr
                ? 'بصيرة كوتش CORE التفاعلية'
                : 'Analyse interactive Coach CORE'}
            </span>
          </div>

          {activeItem ? (
            <span
              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold"
              style={{
                backgroundColor: activeItem.bgAccent,
                color: activeItem.color,
                border: `1px solid ${activeItem.borderAccent}`,
              }}
            >
              <BidiNum>{`${numberFormatter.format(activeItem.kcal)} kcal (${activeItem.percent}%)`}</BidiNum>
            </span>
          ) : null}
        </div>

        <p className="text-[11.5px] sm:text-xs text-slate-200/90 font-medium leading-relaxed">
          {activeItem
            ? activeItem.insight[lang]
            : isAr
            ? 'المس أي عنصر أعلاه (البروتين، الكارب، أو الدهون الصحية) لإضاءة قطاعه في القوس ومعرفة دوره وسعراته بدقة.'
            : 'Touchez un nutriment ci-dessus (Protéines, Glucides ou Lipides) pour illuminer son arc et voir son rôle exact.'}
        </p>

        {macros.usedEffectiveWeight ? (
          <div className="pt-1.5 mt-1 border-t border-white/10 flex items-center gap-1.5 text-[10.5px] text-slate-300/85 font-medium">
            <Info className="h-3.5 w-3.5 text-sky-300 shrink-0" aria-hidden="true" />
            <span>
              {isAr
                ? `تم احتساب البروتين والدهون على الوزن المرجعي الفعّال (${macros.effectiveWeightKg} كغ) لضمان أرقام عملية وآمنة.`
                : `Protéines et lipides calibrés sur le poids de référence (${macros.effectiveWeightKg} kg) pour des cibles réalistes.`}
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
};
