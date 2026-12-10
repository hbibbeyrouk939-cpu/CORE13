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

    const durationMs = 900;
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

  // 210-degree luxury telemetry dial (165 deg -> 375 deg)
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

  // Precision Swiss-watch dial ticks (25 ticks along the inner track)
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
      glow: 'rgba(56, 189, 248, 0.36)',
      bgAccent: 'rgba(56, 189, 248, 0.15)',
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
      color: '#F8FAFC',
      glow: 'rgba(248, 250, 252, 0.28)',
      bgAccent: 'rgba(248, 250, 252, 0.12)',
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
      color: '#F59E0B',
      glow: 'rgba(245, 158, 11, 0.36)',
      bgAccent: 'rgba(245, 158, 11, 0.15)',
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
  const ambientColor = activeItem ? activeItem.glow : 'rgba(56, 189, 248, 0.22)';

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
          : 'Tableau de bord cinématique calories et macros'
      }
      className="relative overflow-hidden w-full rounded-[22px] border border-[#7DD3FC]/30 bg-[#06152C]/[0.86] backdrop-blur-xl text-white shadow-[0_20px_54px_rgba(6,18,43,0.45)] p-4 sm:p-6"
    >
      {/* Subtle Top Specular Hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#38BDF8]/60 to-transparent"
      />

      {/* Dynamic Ambient Radial Spotlight reacting smoothly to selected macro */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-72 w-80 sm:w-96 rounded-full blur-3xl transition-colors duration-500"
        style={{ background: ambientColor }}
      />

      {/* Top Telemetry Meta Strip (BMI + Daily Hydration) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#94A3B8]">
          <Activity className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
          <BidiNum className="text-white font-extrabold">{`BMI ${bmi}`}</BidiNum>
          <span className="text-white/30">·</span>
          <span className="text-[#CBD5E1]">{bmiLabel[lang]}</span>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] border border-white/10 px-2.5 py-1 text-[11px] font-bold text-[#BAE6FD]">
          <Droplets className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
          <span>{isAr ? 'الماء اليومي:' : 'Eau / jour :'}</span>
          <BidiNum className="text-white font-extrabold">{macros.waterLiters}</BidiNum>
        </div>
      </div>

      {/* Centerpiece 210° Segmented Calorie Arc Gauge */}
      <div className="relative z-10 mt-3 flex flex-col items-center">
        <div className="relative w-full max-w-[330px] aspect-[320/206] flex items-center justify-center">
          <svg
            viewBox="0 0 320 206"
            className="w-full h-full overflow-visible"
            aria-hidden="true"
          >
            {/* Outer subtle architectural halo */}
            <path
              d={describeArc(cx, cy, radius + 12, startDeg, startDeg + totalSpan)}
              fill="none"
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Base dark track */}
            <path
              d={describeArc(cx, cy, radius, startDeg, startDeg + totalSpan)}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="12"
              strokeLinecap="round"
            />

            {/* Swiss-watch precision inner ticks */}
            {ticks.map((tk) => (
              <line
                key={tk.key}
                x1={tk.p1.x}
                y1={tk.p1.y}
                x2={tk.p2.x}
                y2={tk.p2.y}
                stroke={tk.isMajor ? 'rgba(226,232,240,0.45)' : 'rgba(148,163,184,0.22)'}
                strokeWidth={tk.isMajor ? '1.8' : '1.1'}
                strokeLinecap="round"
              />
            ))}

            {/* Three Proportional Luminous Macro Segments */}
            {macroCards.map((m) => {
              const isSelected = activeMacro === m.key;
              const isDimmed = activeMacro !== null && !isSelected;
              return (
                <path
                  key={m.key}
                  d={m.arcPath}
                  fill="none"
                  stroke={m.color}
                  strokeWidth={isSelected ? '15' : '12'}
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset={mounted ? 0 : 100}
                  onClick={() => toggleMacro(m.key)}
                  className="cursor-pointer"
                  style={{
                    opacity: isDimmed ? 0.25 : 1,
                    filter: isSelected
                      ? `drop-shadow(0 0 12px ${m.glow})`
                      : `drop-shadow(0 0 4px ${m.glow})`,
                    transition: reducedMotion
                      ? 'opacity 150ms ease'
                      : 'stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1), opacity 250ms ease, stroke-width 200ms ease',
                  }}
                />
              );
            })}
          </svg>

          {/* Centered Display Calories inside the open dial */}
          <div className="pointer-events-none absolute inset-x-0 bottom-1.5 flex flex-col items-center text-center">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/[0.08] border border-white/15 text-[#38BDF8] mb-1">
              <Flame className="h-4 w-4" aria-hidden="true" />
            </span>

            <BidiNum className="font-display text-[2.4rem] sm:text-[2.85rem] leading-none font-extrabold tracking-tight text-white tabular-nums">
              {formattedCalories}
            </BidiNum>

            <span className="mt-1 text-[11.5px] font-bold text-[#94A3B8]">
              {isAr ? 'سعرة حرارية يومياً' : 'kcal / jour'}
            </span>

            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
              <span className="inline-flex items-center rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/35 px-3 py-0.5 text-[11px] font-extrabold text-[#BAE6FD]">
                {deltaLabel}
              </span>
              <span className="inline-flex items-center rounded-full bg-white/[0.06] border border-white/10 px-2.5 py-0.5 text-[10.5px] font-bold text-[#94A3B8]">
                <BidiNum>
                  {isAr ? `الثبات: ${formattedTdee}` : `Maintien : ${formattedTdee}`}
                </BidiNum>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Three Interactive Macro Telemetry Capsules */}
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
              className={`rounded-2xl p-2.5 sm:p-3.5 text-start border transition-all duration-200 touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${
                isSelected
                  ? 'bg-white/[0.14] border-white/45 shadow-[0_12px_28px_rgba(0,0,0,0.38)] -translate-y-0.5'
                  : 'bg-white/[0.05] border-white/10 hover:bg-white/[0.09] hover:border-white/25'
              } ${isDimmed ? 'opacity-70' : 'opacity-100'}`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: m.bgAccent, color: m.color }}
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
                <p className="text-[11.5px] sm:text-xs font-extrabold text-[#F1F5F9] mt-0.5 truncate">
                  {m.label[lang]}
                </p>
                <p className="text-[10px] text-[#94A3B8] leading-tight mt-0.5 truncate">
                  {m.shortRole[lang]}
                </p>
              </div>

              {/* Luminous Proportional Energy Track */}
              <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: mounted ? `${m.percent}%` : '0%',
                    backgroundColor: m.color,
                    boxShadow: isSelected ? `0 0 8px ${m.glow}` : 'none',
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Coach Insight Bar (updates immediately when tapping any macro) */}
      <div
        aria-live="polite"
        className="relative z-10 mt-3.5 rounded-2xl bg-white/[0.06] border border-white/10 px-3.5 py-3 space-y-1.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#E2E8F0]">
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 transition-colors"
              style={{ color: activeItem ? activeItem.color : '#38BDF8' }}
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
              }}
            >
              <BidiNum>{`${numberFormatter.format(activeItem.kcal)} kcal (${activeItem.percent}%)`}</BidiNum>
            </span>
          ) : null}
        </div>

        <p className="text-[11.5px] sm:text-xs text-[#CBD5E1] leading-relaxed">
          {activeItem
            ? activeItem.insight[lang]
            : isAr
            ? 'المس أي عنصر أعلاه (البروتين، الكارب، أو الدهون الصحية) لإضاءة قطاعه في القوس ومعرفة دوره وسعراته بدقة.'
            : 'Touchez un nutriment ci-dessus (Protéines, Glucides ou Lipides) pour illuminer son arc et voir son rôle exact.'}
        </p>

        {macros.usedEffectiveWeight ? (
          <div className="pt-1.5 mt-1 border-t border-white/10 flex items-center gap-1.5 text-[10.5px] text-[#94A3B8]">
            <Info className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" aria-hidden="true" />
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
