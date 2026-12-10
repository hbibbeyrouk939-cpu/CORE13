import { Lang } from './storeData';

export type CoachPlanMode = 'standard' | 'economic';
export type CoachGender = 'male' | 'female';
export type CoachLocation = 'gym' | 'home';
export type CoachDaysPerWeek = 3 | 4 | 5 | 6;

export type MaleGoal = 'bulk' | 'lean_muscle' | 'cut';
export type FemaleGoal = 'female_fat_loss' | 'female_healthy_gain';
export type CoachGoal = MaleGoal | FemaleGoal;

export type BmiCategory =
  | 'severe_underweight'
  | 'underweight'
  | 'healthy'
  | 'overweight'
  | 'elevated';

export type SafetyLevel = 'soft_tip' | 'strong_warn' | 'hard_block';

export interface CoachInput {
  planMode: CoachPlanMode;
  gender: CoachGender;
  age: number;
  heightCm: number;
  weightKg: number;
  location: CoachLocation;
  daysPerWeek: CoachDaysPerWeek;
  goal: CoachGoal;
}

export interface CoachSuggestedGoal {
  goal: CoachGoal;
  label: Record<Lang, string>;
  recommended?: boolean;
}

export interface CoachSafetyAlert {
  id: string;
  level: SafetyLevel;
  title: Record<Lang, string>;
  message: Record<Lang, string>;
  suggestedGoals?: CoachSuggestedGoal[];
}

export interface CoachMacros {
  bmr: number;
  tdee: number;
  effectiveWeightKg: number;
  usedEffectiveWeight: boolean;
  targetCalories: number;
  calorieDelta: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  proteinPercent: number;
  carbsPercent: number;
  fatsPercent: number;
  proteinPerKg: number;
  waterLiters: string;
}

export interface CoachMealItem {
  slot: Record<Lang, string>;
  description: Record<Lang, string>;
}

export interface CoachDaySplit {
  dayLabel: Record<Lang, string>;
  focus: Record<Lang, string>;
  isRest: boolean;
}

export interface CoachWorkoutPlan {
  resistanceSummary: Record<Lang, string>;
  cardioSummary: Record<Lang, string>;
  weeklyNote: Record<Lang, string>;
  schedule: CoachDaySplit[];
}

export interface CoachCreatineAddon {
  productId: 'creatine-ocn-120';
  badge: Record<Lang, string>;
  title: Record<Lang, string>;
  benefit: Record<Lang, string>;
}

export interface CoachProductSuggestion {
  kind: 'products';
  primaryProductId: 'whey-large-76' | 'whey-medium-choco-32';
  secondaryProductId?: 'creatine-ocn-120';
  reason: Record<Lang, string>;
  secondaryNote?: Record<Lang, string>;
  creatineAddon?: CoachCreatineAddon;
}

export interface CoachEconomicBasket {
  kind: 'economic_basket';
  title: Record<Lang, string>;
  subtitle: Record<Lang, string>;
  groups: {
    label: Record<Lang, string>;
    items: Record<Lang, string>;
  }[];
}

export type CoachRecommendation = CoachProductSuggestion | CoachEconomicBasket;

export interface CoachResult {
  input: CoachInput;
  bmi: number;
  bmiCategory: BmiCategory;
  bmiLabel: Record<Lang, string>;
  isBlockedBySafety: boolean;
  alerts: CoachSafetyAlert[];
  planTitle: Record<Lang, string>;
  adviceSummary: Record<Lang, string>;
  macros: CoachMacros;
  meals: CoachMealItem[];
  workout: CoachWorkoutPlan;
  recommendation: CoachRecommendation;
  disclaimer: Record<Lang, string>;
}

export const COACH_LIMITS = {
  age: { min: 16, max: 70 },
  heightCm: { min: 130, max: 220 },
  weightKg: { min: 35, max: 180 },
} as const;

export const MALE_GOALS: readonly MaleGoal[] = ['bulk', 'lean_muscle', 'cut'] as const;
export const FEMALE_GOALS: readonly FemaleGoal[] = [
  'female_fat_loss',
  'female_healthy_gain',
] as const;

export const DEFAULT_COACH_INPUT: CoachInput = {
  planMode: 'standard',
  gender: 'male',
  age: 26,
  heightCm: 178,
  weightKg: 72,
  location: 'gym',
  daysPerWeek: 4,
  goal: 'lean_muscle',
};

export const GOAL_LABELS: Record<CoachGoal, Record<Lang, string>> = {
  bulk: { ar: 'التضخيم', fr: 'Prise de masse' },
  lean_muscle: { ar: 'بناء عضلي صافي', fr: 'Muscle sec' },
  cut: { ar: 'التنشيف', fr: 'Sèche' },
  female_fat_loss: { ar: 'التنشيف الصحي وحرق الدهون', fr: 'Sèche saine & perte de gras' },
  female_healthy_gain: { ar: 'زيادة الوزن بشكل صحي', fr: 'Prise de poids saine' },
};

const ACTIVITY_FACTOR: Record<CoachDaysPerWeek, number> = {
  3: 1.375,
  4: 1.465,
  5: 1.55,
  6: 1.635,
};

/**
 * Type-safe narrowing helpers so consumers never hit TS closure-narrowing errors.
 */
export function getProductRecommendation(
  rec: CoachRecommendation
): CoachProductSuggestion | null {
  return rec.kind === 'products' ? rec : null;
}

export function getEconomicBasket(
  rec: CoachRecommendation
): CoachEconomicBasket | null {
  return rec.kind === 'economic_basket' ? rec : null;
}

export function getGoalsForGender(gender: CoachGender): readonly CoachGoal[] {
  return gender === 'male' ? MALE_GOALS : FEMALE_GOALS;
}

export function normalizeGoalForGender(gender: CoachGender, goal: CoachGoal): CoachGoal {
  if (gender === 'male') {
    if (goal === 'bulk' || goal === 'lean_muscle' || goal === 'cut') {
      return goal;
    }
    return goal === 'female_fat_loss' ? 'cut' : 'lean_muscle';
  }
  if (goal === 'female_fat_loss' || goal === 'female_healthy_gain') {
    return goal;
  }
  return goal === 'cut' ? 'female_fat_loss' : 'female_healthy_gain';
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function sanitizeCoachInput(raw: Partial<CoachInput>): CoachInput {
  const gender: CoachGender = raw.gender === 'female' ? 'female' : 'male';
  const planMode: CoachPlanMode = raw.planMode === 'economic' ? 'economic' : 'standard';
  const location: CoachLocation = raw.location === 'home' ? 'home' : 'gym';
  const days: CoachDaysPerWeek =
    raw.daysPerWeek === 3 ||
    raw.daysPerWeek === 4 ||
    raw.daysPerWeek === 5 ||
    raw.daysPerWeek === 6
      ? raw.daysPerWeek
      : DEFAULT_COACH_INPUT.daysPerWeek;

  const rawGoal: CoachGoal = raw.goal ?? DEFAULT_COACH_INPUT.goal;

  return {
    planMode,
    gender,
    age: Math.round(
      clampNumber(raw.age ?? DEFAULT_COACH_INPUT.age, COACH_LIMITS.age.min, COACH_LIMITS.age.max)
    ),
    heightCm: Math.round(
      clampNumber(
        raw.heightCm ?? DEFAULT_COACH_INPUT.heightCm,
        COACH_LIMITS.heightCm.min,
        COACH_LIMITS.heightCm.max
      )
    ),
    weightKg:
      Math.round(
        clampNumber(
          raw.weightKg ?? DEFAULT_COACH_INPUT.weightKg,
          COACH_LIMITS.weightKg.min,
          COACH_LIMITS.weightKg.max
        ) * 10
      ) / 10,
    location,
    daysPerWeek: days,
    goal: normalizeGoalForGender(gender, rawGoal),
  };
}

export function calculateBmi(weightKg: number, heightCm: number): number {
  const heightMeters = heightCm / 100;
  if (heightMeters <= 0) return 0;
  return Math.round((weightKg / (heightMeters * heightMeters)) * 10) / 10;
}

export function classifyBmi(bmi: number): {
  category: BmiCategory;
  label: Record<Lang, string>;
} {
  if (bmi < 16.5) {
    return {
      category: 'severe_underweight',
      label: { ar: 'نحافة شديدة', fr: 'Maigreur sévère' },
    };
  }
  if (bmi < 18.5) {
    return {
      category: 'underweight',
      label: { ar: 'نحافة', fr: 'Insuffisance pondérale' },
    };
  }
  if (bmi < 25.0) {
    return {
      category: 'healthy',
      label: { ar: 'نطاق صحي مثالي', fr: 'Poids équilibré' },
    };
  }
  if (bmi < 29.0) {
    return {
      category: 'overweight',
      label: { ar: 'وزن مرتفع نسبياً', fr: 'Surpoids modéré' },
    };
  }
  return {
    category: 'elevated',
    label: { ar: 'وزن مرتفع يستوجب الضبط', fr: 'Poids élevé à réguler' },
  };
}

export function evaluateSafetyAlerts(input: CoachInput, bmi: number): CoachSafetyAlert[] {
  const alerts: CoachSafetyAlert[] = [];
  const isCutGoal = input.goal === 'cut' || input.goal === 'female_fat_loss';

  if (bmi < 16.5 && isCutGoal) {
    alerts.push({
      id: 'severe-underweight-cut-block',
      level: 'hard_block',
      title: {
        ar: 'تنبيه أمان صحي: لا يُسمح بالتنشيف عند النحافة الشديدة',
        fr: 'Alerte santé : sèche bloquée en cas de maigreur sévère',
      },
      message: {
        ar: `مؤشرك (${bmi} BMI) في نطاق النحافة الشديدة؛ تطبيق عجز سعرات الآن غير آمن صحيًا. نوصي بمراجعة مختص والتحويل فورًا إلى زيادة الوزن الصحية.`,
        fr: `Votre IMC (${bmi}) indique une maigreur sévère ; un déficit calorique n’est pas sûr actuellement. Consultez un professionnel et basculez vers une prise de poids saine.`,
      },
      suggestedGoals:
        input.gender === 'male'
          ? [
              { goal: 'bulk', label: GOAL_LABELS.bulk, recommended: true },
              { goal: 'lean_muscle', label: GOAL_LABELS.lean_muscle },
            ]
          : [
              {
                goal: 'female_healthy_gain',
                label: GOAL_LABELS.female_healthy_gain,
                recommended: true,
              },
            ],
    });
  } else if (bmi < 18.5 && isCutGoal) {
    alerts.push({
      id: 'underweight-cut-warn',
      level: 'strong_warn',
      title: {
        ar: 'تنبيه أمان: وزنك منخفض بالنسبة لطولك',
        fr: 'Alerte sécurité : poids bas par rapport à votre taille',
      },
      message: {
        ar: `مؤشر كتلة الجسم (${bmi}) أقل من النطاق الصحي. اختيار التنشيف في هذه المرحلة قد يضعف الطاقة والكتلة الحيوية؛ يُنصح بالتبديل إلى هدف البناء أو زيادة الوزن الصحية.`,
        fr: `Votre IMC (${bmi}) est sous le seuil équilibré. Une sèche maintenant risque de réduire votre énergie ; il est conseillé de passer à une prise saine.`,
      },
      suggestedGoals:
        input.gender === 'male'
          ? [
              { goal: 'bulk', label: GOAL_LABELS.bulk, recommended: true },
              { goal: 'lean_muscle', label: GOAL_LABELS.lean_muscle },
            ]
          : [
              {
                goal: 'female_healthy_gain',
                label: GOAL_LABELS.female_healthy_gain,
                recommended: true,
              },
            ],
    });
  }

  if (input.gender === 'male' && input.goal === 'bulk' && bmi >= 29.0) {
    alerts.push({
      id: 'male-elevated-bulk-warn',
      level: 'strong_warn',
      title: {
        ar: 'تنبيه أمان: التضخيم غير موصى به لهذا الوزن',
        fr: 'Alerte sécurité : prise de masse déconseillée à ce poids',
      },
      message: {
        ar: `مؤشرك (${bmi} BMI) مرتفع؛ إدخال فائض سعرات للتضخيم الآن سيزيد الدهون أكثر من العضل. نوصي بالتبديل إلى التنشيف أو البناء العضلي الصافي. (ملاحظة: المؤشر لا يميّز الكتلة العضلية العالية للرياضيين المتقدمين).`,
        fr: `Votre IMC (${bmi}) est élevé ; un surplus calorique augmenterait surtout la masse grasse. Passez plutôt à la sèche ou au muscle sec. (Note : l’IMC ne distingue pas une masse musculaire très développée).`,
      },
      suggestedGoals: [
        { goal: 'cut', label: GOAL_LABELS.cut, recommended: true },
        { goal: 'lean_muscle', label: GOAL_LABELS.lean_muscle },
      ],
    });
  } else if (input.gender === 'male' && input.goal === 'bulk' && bmi >= 25.0) {
    alerts.push({
      id: 'male-overweight-bulk-tip',
      level: 'soft_tip',
      title: {
        ar: 'توجيه ذكي لضبط جودة الزيادة',
        fr: 'Conseil intelligent pour une prise propre',
      },
      message: {
        ar: `مؤشرك (${bmi} BMI) في الحد العلوي؛ يفضّل اختيار البناء العضلي الصافي لزيادة العضل دون رفع نسبة الدهون.`,
        fr: `Votre IMC (${bmi}) est en limite haute ; l’objectif Muscle sec est préférable pour gagner du muscle sans excès de gras.`,
      },
      suggestedGoals: [
        { goal: 'lean_muscle', label: GOAL_LABELS.lean_muscle, recommended: true },
      ],
    });
  }

  if (input.gender === 'female' && input.goal === 'female_healthy_gain' && bmi >= 27.0) {
    alerts.push({
      id: 'female-elevated-gain-warn',
      level: 'strong_warn',
      title: {
        ar: 'تنبيه أمان: زيادة الوزن غير موصى بها حالياً',
        fr: 'Alerte sécurité : prise de poids non recommandée actuellement',
      },
      message: {
        ar: `وزنك الحالي أعلى من النطاق المثالي لطولك (${bmi} BMI)؛ إضافة فائض سعرات الآن غير موصى به. نوصي بالتبديل إلى خطة التنشيف الصحي وحرق الدهون لشدّ القوام بأمان.`,
        fr: `Votre poids actuel est au-dessus de la zone équilibrée (IMC ${bmi}) ; un surplus calorique n’est pas conseillé. Passez au plan Sèche saine & perte de gras.`,
      },
      suggestedGoals: [
        {
          goal: 'female_fat_loss',
          label: GOAL_LABELS.female_fat_loss,
          recommended: true,
        },
      ],
    });
  }

  if (input.age < 18) {
    alerts.push({
      id: 'teen-guard',
      level: 'soft_tip',
      title: {
        ar: 'وضع الحماية لليافعين (أقل من 18 سنة)',
        fr: 'Mode protection juniors (moins de 18 ans)',
      },
      message: {
        ar: 'في سن النمو يقيّد النظام العجز الحراري بحد لطيف جدًا (-200 سعرة كحد أقصى) ويحجب ترشيح الكرياتين تلقائيًا، مع التركيز على التغذية المتوازنة والنوم وجودة التمرين.',
        fr: 'En période de croissance, le déficit calorique est limité à -200 kcal maximum et la créatine est automatiquement masquée au profit d’une alimentation complète.',
      },
    });
  }

  return alerts;
}

function getProteinMultiplier(
  gender: CoachGender,
  planMode: CoachPlanMode,
  goal: CoachGoal
): number {
  if (gender === 'male') {
    if (planMode === 'standard') {
      if (goal === 'bulk') return 1.8;
      if (goal === 'cut') return 2.1;
      return 2.0;
    }
    if (goal === 'bulk') return 1.6;
    if (goal === 'cut') return 1.75;
    return 1.65;
  }
  if (planMode === 'standard') {
    return goal === 'female_fat_loss' ? 1.7 : 1.5;
  }
  return goal === 'female_fat_loss' ? 1.5 : 1.4;
}

function buildAdviceSummary(input: CoachInput, bmi: number): Record<Lang, string> {
  const econSuffixAr =
    ' تعتمد خطتك 100% على أرخص الأغذية المحلية عالية القيمة (البيض، السمك المحلي، السردين، العدس، الفول، الشوفان، الأرز، والفول السوداني) بدون مكملات وبدون سلطة خضراء مكلفة.';
  const econSuffixFr =
    ' Votre plan repose à 100 % sur les aliments locaux les plus accessibles (œufs, poisson local, sardines, lentilles, fèves, avoine, riz et arachides), sans compléments ni salade coûteuse.';

  let base: Record<Lang, string>;
  if (input.gender === 'male') {
    if (input.goal === 'bulk') {
      base = {
        ar: 'أولويتك الآن هي الالتزام بفائض سعرات يومي نظيف مع تدرّج أسبوعي في الأوزان ونوم 7–8 ساعات؛ لا تُهدر السعرات في كارديو طويل، واجعل وجبتك بعد التمرين غنية بالبروتين والكارب.',
        fr: 'Votre priorité est un surplus calorique propre, une surcharge progressive chaque semaine et 7 à 8 h de sommeil ; évitez le cardio excessif et soignez votre repas post-séance.',
      };
    } else if (input.goal === 'cut') {
      base = {
        ar: 'حافظ على نفس أوزانك في التمرين لتُرسل للجسم إشارة بالاحتفاظ بالعضل بينما يحرق العجز والكارديو الدهون؛ ارفع حصص البروتين والماء (3 لتر يومياً) للتحكم بالجوع.',
        fr: 'Conservez vos charges d’entraînement pour protéger la masse musculaire pendant que le déficit et le cardio brûlent les graisses ; privilégiez protéines et hydratation (3 L/jour).',
      };
    } else {
      base = {
        ar:
          bmi >= 25
            ? 'أنت في نطاق يسمح بإعادة تشكيل الجسم عبر سعرات ثبات دقيقة مع بروتين كافٍ وأداء مضبوط؛ الاستمرارية على نفس الوتيرة 8 أسابيع هي الفارق الحقيقي.'
            : 'أنت تبني العضل بأقل تراكم دهون عبر فائض طفيف مدروس مع بروتين كافٍ وشدة تمرين متصاعدة؛ الاستمرارية على نفس الوتيرة 8 أسابيع هي الفارق الحقيقي.',
        fr:
          bmi >= 25
            ? 'Votre profil permet une recomposition corporelle à calories de maintien avec un apport protéique solide et un entraînement maîtrisé sur 8 semaines.'
            : 'Vous construisez du muscle avec un minimum de gras grâce à un léger surplus maîtrisé, des protéines suffisantes et une intensité progressive.',
      };
    }
  } else if (input.goal === 'female_fat_loss') {
    base = {
      ar: 'نجاح التنشيف الأنثوي لا يكون بالتجويع بل بعجز لطيف يحفظ طاقتك وتوازنك الهرموني؛ اجمعي بين تمارين الشدّ والمقاومة والمشي السريع المنتظم لتحصلي على قوام مشدود دون إرهاق أو ترهل.',
      fr: 'Une sèche féminine réussie repose sur un déficit doux qui préserve votre énergie et votre équilibre hormonal ; associez tonification musculaire et marche active régulière.',
    };
  } else {
    base = {
      ar: 'هدفك امتلاء أنثوي متناسق وصحي لا زيادة دهون عشوائية؛ التزمي بفائض سعرات تدريجي من وجبات غنية بالطاقة الطبيعية مع تمارين مقاومة أنثوية مركّزة على الجزء السفلي والخصر لتوجيه الوزن إلى الأماكن الصحيحة.',
      fr: 'Votre objectif est une prise de poids harmonieuse et saine ; maintenez un surplus progressif d’aliments nutritifs combiné à un renforcement ciblé bas du corps et taille.',
    };
  }

  if (input.planMode === 'economic') {
    return { ar: base.ar + econSuffixAr, fr: base.fr + econSuffixFr };
  }
  return base;
}

function buildMeals(input: CoachInput): CoachMealItem[] {
  const { gender, planMode, goal } = input;

  if (gender === 'male' && planMode === 'standard') {
    if (goal === 'bulk') {
      return [
        {
          slot: { ar: 'الإفطار', fr: 'Petit-déjeuner' },
          description: {
            ar: '3–4 بيضات + 90–100g شوفان بالحليب كامل الدسم + 4 تمرات + ملعقة زيت زيتون',
            fr: '3–4 œufs + 90–100g d’avoine au lait entier + 4 dattes + 1 c. à s. d’huile d’olive',
          },
        },
        {
          slot: { ar: 'الغداء', fr: 'Déjeuner' },
          description: {
            ar: '180g صدر دجاج أو سمك + طبق أرز وافٍ (300–350g مطبوخ) + بقوليات',
            fr: '180g de poulet ou poisson + grande portion de riz (300–350g cuit) + légumineuses',
          },
        },
        {
          slot: { ar: 'بعد التمرين', fr: 'Post-entraînement' },
          description: {
            ar: 'حصة High Nutrition Whey (24g بروتين) + موزة كبيرة + ملعقة فول سوداني',
            fr: '1 dose High Nutrition Whey (24g protéines) + 1 banane + 1 c. à s. d’arachides',
          },
        },
        {
          slot: { ar: 'العشاء', fr: 'Dîner' },
          description: {
            ar: 'علبة تونة أو 3 بيضات + بطاطا أو خبز قمح + زيتون وحفنة فول سوداني',
            fr: '1 boîte de thon ou 3 œufs + pommes de terre ou pain complet + poignée d’arachides',
          },
        },
      ];
    }
    if (goal === 'cut') {
      return [
        {
          slot: { ar: 'الإفطار', fr: 'Petit-déjeuner' },
          description: {
            ar: '3 بيضات (أو 2 كاملة + 2 بياض) + 50g شوفان بالماء أو قليل من الحليب',
            fr: '3 œufs (ou 2 entiers + 2 blancs) + 50g d’avoine à l’eau ou peu de lait',
          },
        },
        {
          slot: { ar: 'الغداء', fr: 'Déjeuner' },
          description: {
            ar: '180g صدر دجاج أو سمك مشوي بأقل زيت + نصف حصة أرز (150g مطبوخ) + طبق عدس مسلوق',
            fr: '180g poulet ou poisson grillé peu huilé + 150g riz cuit + bol de lentilles',
          },
        },
        {
          slot: { ar: 'بعد التمرين', fr: 'Post-entraînement' },
          description: {
            ar: 'حصة High Nutrition Whey (24g بروتين) بالماء البارد + ثمرة فاكهة صغيرة',
            fr: '1 dose High Nutrition Whey (24g protéines) à l’eau fraîche + 1 petit fruit',
          },
        },
        {
          slot: { ar: 'العشاء', fr: 'Dîner' },
          description: {
            ar: 'علبة تونة بالماء (أو سردين مصفّى) + 2 بيض مسلوق + خبز خفيف إن لزم',
            fr: '1 boîte de thon au naturel (ou sardines égouttées) + 2 œufs durs',
          },
        },
      ];
    }
    return [
      {
        slot: { ar: 'الإفطار', fr: 'Petit-déjeuner' },
        description: {
          ar: '3 بيضات + 75g شوفان بالحليب + 3 تمرات + ملعقة صغيرة زيت زيتون',
          fr: '3 œufs + 75g d’avoine au lait + 3 dattes + 1 c. à c. d’huile d’olive',
        },
      },
      {
        slot: { ar: 'الغداء', fr: 'Déjeuner' },
        description: {
          ar: '160g صدر دجاج أو سمك + أرز أبيض (250g مطبوخ) + عدس أو خضار مطبوخة',
          fr: '160g poulet ou poisson + 250g riz cuit + lentilles ou légumes cuits',
        },
      },
      {
        slot: { ar: 'بعد التمرين', fr: 'Post-entraînement' },
        description: {
          ar: 'حصة High Nutrition Whey (24g بروتين) + موزة أو 3 تمرات',
          fr: '1 dose High Nutrition Whey (24g protéines) + 1 banane ou 3 dattes',
        },
      },
      {
        slot: { ar: 'العشاء', fr: 'Dîner' },
        description: {
          ar: 'علبة تونة أو 2–3 بيضات + خبز قمح باعتدال + حفنة فول سوداني',
          fr: '1 boîte de thon ou 2–3 œufs + pain complet modéré + poignée d’arachides',
        },
      },
    ];
  }

  // Male economic (strictly zero green salad & zero supplements)
  if (gender === 'male' && planMode === 'economic') {
    if (goal === 'bulk') {
      return [
        {
          slot: { ar: 'الإفطار', fr: 'Petit-déjeuner' },
          description: {
            ar: '3 بيضات مسلوقة أو مطبوخة + 80–100g شوفان بالحليب المجفف كامل الدسم + 4 تمرات',
            fr: '3 œufs + 80–100g d’avoine au lait entier en poudre + 4 dattes',
          },
        },
        {
          slot: { ar: 'الغداء (وجبة البيت)', fr: 'Déjeuner (repas maison)' },
          description: {
            ar: 'طبق وافٍ من الأرز بالسمك المحلي + حصة عدس أو لوبيا (بروتين مكتمل بدون سلطة)',
            fr: 'Grande assiette de riz au poisson local + portion de lentilles ou niébé',
          },
        },
        {
          slot: { ar: 'سناك الطاقة (بديل المكمل)', fr: 'Collation énergie (sans supplément)' },
          description: {
            ar: 'كوب حليب مجفف ثقيل + 50g شوفان + ملعقتان فول سوداني مطحون + 3 تمرات',
            fr: 'Verre de lait entier concentré + 50g d’avoine + 2 c. à s. d’arachides moulues + 3 dattes',
          },
        },
        {
          slot: { ar: 'العشاء', fr: 'Dîner' },
          description: {
            ar: 'علبة سردين أو 3 بيضات + بطاطا مسلوقة أو مكرونة/خبز + ملعقة زيت زيتون',
            fr: 'Boîte de sardines ou 3 œufs + pommes de terre ou pâtes/pain + huile d’olive',
          },
        },
      ];
    }
    if (goal === 'cut') {
      return [
        {
          slot: { ar: 'الإفطار', fr: 'Petit-déjeuner' },
          description: {
            ar: '3–4 بيضات مسلوقة + 40g شوفان بالماء (أعلى شبع بأقل سعرات)',
            fr: '3–4 œufs durs + 40g d’avoine à l’eau (satiété maximale à faible coût)',
          },
        },
        {
          slot: { ar: 'الغداء (وجبة البيت)', fr: 'Déjeuner (repas maison)' },
          description: {
            ar: 'حصة كبيرة من السمك المحلي بأقل زيت + ثلث الكمية المعتادة من الأرز + طبق عدس أو فول مسلوق (للألياف والشبع بدل السلطة)',
            fr: 'Belle portion de poisson local peu huilé + 1/3 de riz habituel + bol de lentilles ou fèves',
          },
        },
        {
          slot: { ar: 'حول التمرين', fr: 'Autour de la séance' },
          description: {
            ar: 'قبل التمرين: 2–3 تمرات للطاقة • بعد التمرين: كوب لبن رائب أو بيضتان مسلوقتان',
            fr: 'Avant : 2–3 dattes • Après : 1 verre de lait fermenté ou 2 œufs durs',
          },
        },
        {
          slot: { ar: 'العشاء', fr: 'Dîner' },
          description: {
            ar: 'علبة سردين مصفّاة تماماً من الزيت أو طبق فول مسلوق بالكمون (بدون خبز أو بنصف حصة)',
            fr: 'Sardines bien égouttées ou bol de fèves au cumin (sans pain ou demi-portion)',
          },
        },
      ];
    }
    return [
      {
        slot: { ar: 'الإفطار', fr: 'Petit-déjeuner' },
        description: {
          ar: '3 بيضات مسلوقة + 70g شوفان بالحليب + 3 تمرات',
          fr: '3 œufs durs + 70g d’avoine au lait + 3 dattes',
        },
      },
      {
        slot: { ar: 'الغداء (وجبة البيت)', fr: 'Déjeuner (repas maison)' },
        description: {
          ar: 'سمك محلي (أو دجاج متوفر) + كمية معتدلة من الأرز + نصف كوب عدس أو فول',
          fr: 'Poisson local (ou poulet) + portion modérée de riz + demi-bol de lentilles ou fèves',
        },
      },
      {
        slot: { ar: 'بعد التمرين (بديل المكمل)', fr: 'Post-séance (naturel)' },
        description: {
          ar: 'كوب حليب أو لبن رائب + 2 بيض مسلوق (أو حفنة فول سوداني + تمرة)',
          fr: 'Verre de lait ou lait fermenté + 2 œufs durs (ou poignée d’arachides + datte)',
        },
      },
      {
        slot: { ar: 'العشاء', fr: 'Dîner' },
        description: {
          ar: 'علبة سردين مصفّاة من الزيت (أو فول بالكمون وزيت الزيتون مع بيضتين) + خبز قمح',
          fr: 'Sardines égouttées (ou fèves à l’huile d’olive avec 2 œufs) + pain complet',
        },
      },
    ];
  }

  // Female standard
  if (planMode === 'standard') {
    if (goal === 'female_fat_loss') {
      return [
        {
          slot: { ar: 'الإفطار', fr: 'Petit-déjeuner' },
          description: {
            ar: '2 بيض مسلوق + 45g شوفان بالحليب قليل الدسم + رشة قرفة + 2 تمر',
            fr: '2 œufs durs + 45g d’avoine au lait léger + cannelle + 2 dattes',
          },
        },
        {
          slot: { ar: 'الغداء', fr: 'Déjeuner' },
          description: {
            ar: '130–150g سمك أو صدر دجاج + كمية مضبوطة من الأرز (120–150g مطبوخ) + نصف كوب عدس',
            fr: '130–150g poisson ou poulet + 120–150g riz cuit + demi-bol de lentilles',
          },
        },
        {
          slot: { ar: 'بعد التمرين', fr: 'Post-séance' },
          description: {
            ar: 'حصة High Nutrition Whey (24g بروتين دون سكر مضاف) بالماء أو الحليب الخفيف',
            fr: '1 dose High Nutrition Whey (24g protéines, sans sucre ajouté) à l’eau ou lait léger',
          },
        },
        {
          slot: { ar: 'العشاء', fr: 'Dîner' },
          description: {
            ar: 'علبة تونة مصفّاة (أو لبن رائب + بيضة مسلوقة) + ملعقة صغيرة زيت زيتون',
            fr: 'Thon égoutté (ou lait fermenté + 1 œuf dur) + 1 c. à c. d’huile d’olive',
          },
        },
      ];
    }
    return [
      {
        slot: { ar: 'الإفطار', fr: 'Petit-déjeuner' },
        description: {
          ar: '2–3 بيضات + 65g شوفان بالحليب كامل الدسم + 4 تمرات + ملعقة زيت زيتون أو فول سوداني',
          fr: '2–3 œufs + 65g d’avoine au lait entier + 4 dattes + huile d’olive ou arachides',
        },
      },
      {
        slot: { ar: 'الغداء', fr: 'Déjeuner' },
        description: {
          ar: '140–160g سمك أو دجاج + طبق أرز (220–260g مطبوخ) + عدس أو بطاطا',
          fr: '140–160g poisson ou poulet + 220–260g riz cuit + lentilles ou pommes de terre',
        },
      },
      {
        slot: { ar: 'سناك الامتلاء الصحي', fr: 'Collation prise saine' },
        description: {
          ar: 'حصة High Nutrition Whey (24g) بالحليب كامل الدسم + موزة + ملعقة فول سوداني',
          fr: '1 dose High Nutrition Whey (24g) au lait entier + 1 banane + 1 c. à s. d’arachides',
        },
      },
      {
        slot: { ar: 'العشاء', fr: 'Dîner' },
        description: {
          ar: '2 بيض أو سردين/تونة + خبز قمح أو بطاطا + حفنة فول سوداني وتمر',
          fr: '2 œufs ou sardines/thon + pain complet ou pommes de terre + arachides et dattes',
        },
      },
    ];
  }

  // Female economic (strictly zero green salad & zero supplements)
  if (goal === 'female_fat_loss') {
    return [
      {
        slot: { ar: 'الإفطار', fr: 'Petit-déjeuner' },
        description: {
          ar: '2–3 بيضات مسلوقة + 40g شوفان بالماء أو قليل من الحليب (مشبع ومغذي)',
          fr: '2–3 œufs durs + 40g d’avoine à l’eau ou peu de lait (rassasiant et nutritif)',
        },
      },
      {
        slot: { ar: 'الغداء (وجبة البيت)', fr: 'Déjeuner (repas maison)' },
        description: {
          ar: 'حصة جيدة من السمك المحلي مطبوخ بقليل من الزيت + ثلث حصة الأرز المعتادة + طبق عدس أو لوبيا (ألياف وحديد وشبع طويل بدون سلطة)',
          fr: 'Belle portion de poisson local peu huilé + 1/3 de riz + bol de lentilles ou niébé (fibres et fer sans salade)',
        },
      },
      {
        slot: { ar: 'سناك لطيف', fr: 'Collation légère' },
        description: {
          ar: 'كوب لبن رائب أو 2 تمر قبل التمرين مع شرب 2.5 لتر ماء يومياً',
          fr: 'Verre de lait fermenté ou 2 dattes avant la séance + 2,5 L d’eau par jour',
        },
      },
      {
        slot: { ar: 'العشاء', fr: 'Dîner' },
        description: {
          ar: 'علبة سردين مصفّاة جيداً من الزيت أو طبق فول مسلوق بالكمون وقطرة زيت زيتون (بدون خبز أو ربع خبزة)',
          fr: 'Sardines bien égouttées ou bol de fèves au cumin et filet d’huile d’olive',
        },
      },
    ];
  }

  return [
    {
      slot: { ar: 'الإفطار', fr: 'Petit-déjeuner' },
      description: {
        ar: '2 بيض مطبوخ بملعقة زيت زيتون + 60g شوفان بالحليب المجفف كامل الدسم + 4 تمرات',
        fr: '2 œufs à l’huile d’olive + 60g d’avoine au lait entier en poudre + 4 dattes',
      },
    },
    {
      slot: { ar: 'الغداء (وجبة البيت)', fr: 'Déjeuner (repas maison)' },
      description: {
        ar: 'أرز بالسمك المحلي (طبق مشبع) + حصة عدس أو بطاطا مطبوخة',
        fr: 'Riz au poisson local (assiette généreuse) + portion de lentilles ou pommes de terre',
      },
    },
    {
      slot: { ar: 'وجبة الامتلاء المنزلية (بديل المكمل)', fr: 'Collation maison (sans supplément)' },
      description: {
        ar: 'كوب حليب مجفف كامل الدسم + 40g شوفان + ملعقتان فول سوداني مطحون + 4 تمرات أو موزة',
        fr: 'Verre de lait entier + 40g d’avoine + 2 c. à s. d’arachides moulues + 4 dattes ou banane',
      },
    },
    {
      slot: { ar: 'العشاء', fr: 'Dîner' },
      description: {
        ar: '2 بيض مسلوق أو علبة سردين + خبز أو بطاطا + حفنة فول سوداني',
        fr: '2 œufs durs ou sardines + pain ou pommes de terre + poignée d’arachides',
      },
    },
  ];
}

function buildWorkoutPlan(input: CoachInput): CoachWorkoutPlan {
  const { gender, goal, location, daysPerWeek } = input;
  const isGym = location === 'gym';

  if (gender === 'male') {
    const resistanceSummary: Record<Lang, string> =
      goal === 'bulk'
        ? isGym
          ? {
              ar: `${daysPerWeek} أيام/أسبوع في الجيم • 6–10 تكرارات × 3–4 جولات بأوزان متدرجة وراحة 90–120 ثانية`,
              fr: `${daysPerWeek} jours/sem. en salle • 6–10 reps × 3–4 séries en surcharge progressive (repos 90–120 s)`,
            }
          : {
              ar: `${daysPerWeek} أيام/أسبوع في المنزل • تمارين مركّبة بوزن الجسم وحقيبة وزن (ضغط متدرج، عقلة، سكوات) 8–12 تكراراً`,
              fr: `${daysPerWeek} jours/sem. à domicile • exercices polyarticulaires lestés (pompes, tractions, squats) 8–12 reps`,
            }
        : goal === 'cut'
        ? isGym
          ? {
              ar: `${daysPerWeek} أيام/أسبوع في الجيم • حافظ على نفس أوزانك (8–12 تكراراً) لحماية العضل مع راحة 60 ثانية`,
              fr: `${daysPerWeek} jours/sem. en salle • gardez vos charges (8–12 reps) pour préserver le muscle (repos 60 s)`,
            }
          : {
              ar: `${daysPerWeek} أيام/أسبوع في المنزل • مقاومة كاملة للجسم بنظام دوائر مضبوطة الشدة`,
              fr: `${daysPerWeek} jours/sem. à domicile • renforcement complet du corps en circuit maîtrisé`,
            }
        : isGym
        ? {
            ar: `${daysPerWeek} أيام/أسبوع في الجيم • 8–12 تكراراً بتحكم بطيء وتدرّج أسبوعي وراحة 60–90 ثانية`,
            fr: `${daysPerWeek} jours/sem. en salle • 8–12 reps contrôlées avec progression hebdomadaire (repos 60–90 s)`,
          }
        : {
            ar: `${daysPerWeek} أيام/أسبوع في المنزل • كاليستانيك متوازن للجزء العلوي والسفلي والبطن (10–15 تكراراً)`,
            fr: `${daysPerWeek} jours/sem. à domicile • callisthénie équilibrée haut/bas/gainage (10–15 reps)`,
          };

    const cardioSummary: Record<Lang, string> =
      goal === 'bulk'
        ? {
            ar: 'خفيف لصحة القلب فقط: 1–2 جلسة × 15–20 دقيقة مشي سريع (دون إهدار فائض السعرات)',
            fr: 'Léger pour le cœur : 1–2 séances × 15–20 min de marche active (sans brûler le surplus)',
          }
        : goal === 'cut'
        ? {
            ar: 'عالٍ ومدروس: 3–4 جلسات × 25–35 دقيقة مشي سريع أو دراجة + هدف 8,000–10,000 خطوة يومياً',
            fr: 'Soutenu : 3–4 séances × 25–35 min de marche rapide ou vélo + 8 000–10 000 pas/jour',
          }
        : {
            ar: 'معتدل: جلستان أسبوعياً × 20–25 دقيقة مشي مائل أو دراجة لصحة القلب دون خسارة عضلية',
            fr: 'Modéré : 2 séances/sem. × 20–25 min de marche inclinée ou vélo sans perte musculaire',
          };

    const maleSchedules: Record<CoachDaysPerWeek, CoachDaySplit[]> = {
      3: [
        { dayLabel: { ar: 'اليوم 1', fr: 'Jour 1' }, focus: { ar: 'جسم كامل (Full Body A)', fr: 'Full Body A' }, isRest: false },
        { dayLabel: { ar: 'اليوم 2', fr: 'Jour 2' }, focus: { ar: 'راحة واستشفاء', fr: 'Repos & récupération' }, isRest: true },
        { dayLabel: { ar: 'اليوم 3', fr: 'Jour 3' }, focus: { ar: 'جسم كامل (Full Body B)', fr: 'Full Body B' }, isRest: false },
        { dayLabel: { ar: 'اليوم 4', fr: 'Jour 4' }, focus: { ar: 'راحة واستشفاء', fr: 'Repos & récupération' }, isRest: true },
        { dayLabel: { ar: 'اليوم 5', fr: 'Jour 5' }, focus: { ar: 'جسم كامل (Full Body C)', fr: 'Full Body C' }, isRest: false },
        { dayLabel: { ar: 'اليوم 6', fr: 'Jour 6' }, focus: { ar: 'راحة أو مشي خفيف', fr: 'Repos ou marche légère' }, isRest: true },
        { dayLabel: { ar: 'اليوم 7', fr: 'Jour 7' }, focus: { ar: 'راحة كاملة', fr: 'Repos complet' }, isRest: true },
      ],
      4: [
        { dayLabel: { ar: 'اليوم 1', fr: 'Jour 1' }, focus: { ar: 'علوي (Upper A — صدر، ظهر، كتف)', fr: 'Haut du corps A' }, isRest: false },
        { dayLabel: { ar: 'اليوم 2', fr: 'Jour 2' }, focus: { ar: 'سفلي (Lower A — أرجل وبطن)', fr: 'Bas du corps A + Abdos' }, isRest: false },
        { dayLabel: { ar: 'اليوم 3', fr: 'Jour 3' }, focus: { ar: 'راحة أو كارديو خفيف', fr: 'Repos ou cardio léger' }, isRest: true },
        { dayLabel: { ar: 'اليوم 4', fr: 'Jour 4' }, focus: { ar: 'علوي (Upper B — قوة وذراعين)', fr: 'Haut du corps B' }, isRest: false },
        { dayLabel: { ar: 'اليوم 5', fr: 'Jour 5' }, focus: { ar: 'سفلي (Lower B — أرجل ووسط)', fr: 'Bas du corps B' }, isRest: false },
        { dayLabel: { ar: 'اليوم 6', fr: 'Jour 6' }, focus: { ar: 'راحة واستشفاء', fr: 'Repos & récupération' }, isRest: true },
        { dayLabel: { ar: 'اليوم 7', fr: 'Jour 7' }, focus: { ar: 'راحة كاملة', fr: 'Repos complet' }, isRest: true },
      ],
      5: [
        { dayLabel: { ar: 'اليوم 1', fr: 'Jour 1' }, focus: { ar: 'علوي (Upper)', fr: 'Haut du corps' }, isRest: false },
        { dayLabel: { ar: 'اليوم 2', fr: 'Jour 2' }, focus: { ar: 'سفلي (Lower)', fr: 'Bas du corps' }, isRest: false },
        { dayLabel: { ar: 'اليوم 3', fr: 'Jour 3' }, focus: { ar: 'راحة واستشفاء', fr: 'Repos & récupération' }, isRest: true },
        { dayLabel: { ar: 'اليوم 4', fr: 'Jour 4' }, focus: { ar: 'دفع (Push — صدر، كتف، تراي)', fr: 'Push (Pecs, Épaules, Triceps)' }, isRest: false },
        { dayLabel: { ar: 'اليوم 5', fr: 'Jour 5' }, focus: { ar: 'سحب (Pull — ظهر، باي)', fr: 'Pull (Dos, Biceps)' }, isRest: false },
        { dayLabel: { ar: 'اليوم 6', fr: 'Jour 6' }, focus: { ar: 'أرجل وبطن (Legs & Core)', fr: 'Jambes & Gainage' }, isRest: false },
        { dayLabel: { ar: 'اليوم 7', fr: 'Jour 7' }, focus: { ar: 'راحة كاملة', fr: 'Repos complet' }, isRest: true },
      ],
      6: [
        { dayLabel: { ar: 'اليوم 1', fr: 'Jour 1' }, focus: { ar: 'دفع (Push A)', fr: 'Push A' }, isRest: false },
        { dayLabel: { ar: 'اليوم 2', fr: 'Jour 2' }, focus: { ar: 'سحب (Pull A)', fr: 'Pull A' }, isRest: false },
        { dayLabel: { ar: 'اليوم 3', fr: 'Jour 3' }, focus: { ar: 'أرجل (Legs A)', fr: 'Jambes A' }, isRest: false },
        { dayLabel: { ar: 'اليوم 4', fr: 'Jour 4' }, focus: { ar: 'دفع (Push B)', fr: 'Push B' }, isRest: false },
        { dayLabel: { ar: 'اليوم 5', fr: 'Jour 5' }, focus: { ar: 'سحب (Pull B)', fr: 'Pull B' }, isRest: false },
        { dayLabel: { ar: 'اليوم 6', fr: 'Jour 6' }, focus: { ar: 'أرجل وبطن (Legs B)', fr: 'Jambes B & Gainage' }, isRest: false },
        { dayLabel: { ar: 'اليوم 7', fr: 'Jour 7' }, focus: { ar: 'راحة كاملة', fr: 'Repos complet' }, isRest: true },
      ],
    };

    return {
      resistanceSummary,
      cardioSummary,
      weeklyNote: {
        ar: 'سجّل أوزانك أسبوعياً وحاول إضافة تكرار واحد أو 2.5 كغ كل أسبوعين مع الحفاظ على أداء نظيف.',
        fr: 'Notez vos charges chaque semaine et visez +1 rep ou +2,5 kg toutes les deux semaines avec une technique propre.',
      },
      schedule: maleSchedules[daysPerWeek],
    };
  }

  // Female dedicated shaping & toning program (distinct from male hypertrophy)
  const isFatLoss = goal === 'female_fat_loss';
  const activeTrainingDays = Math.min(daysPerWeek, 5);
  const resistanceSummary: Record<Lang, string> = isFatLoss
    ? isGym
      ? {
          ar: `${activeTrainingDays} أيام/أسبوع في الجيم • أوزان خفيفة إلى متوسطة (12–15 تكراراً × 3 جولات) لشدّ القوام ومنع الترهل + 10 دقائق إطالة وخصر`,
          fr: `${activeTrainingDays} jours/sem. en salle • charges légères à modérées (12–15 reps × 3 séries) pour tonifier la silhouette + 10 min d’étirements`,
        }
      : {
          ar: `${activeTrainingDays} أيام/أسبوع في المنزل • تمارين وزن الجسم وحبال المقاومة (سكوات، لانجز، جسر الأرداف، بلانك، شدّ الظهر) 15 تكراراً`,
          fr: `${activeTrainingDays} jours/sem. à domicile • poids du corps et élastiques (squats, fentes, pont fessier, gainage) 15 reps`,
        }
    : isGym
    ? {
        ar: `${activeTrainingDays} أيام/أسبوع في الجيم • أوزان متوسطة متدرجة (10–12 تكراراً × 3–4 جولات) بتركيز على الأرداف والأرجل وتقوية الظهر لإبراز تناسق الخصر`,
        fr: `${activeTrainingDays} jours/sem. en salle • charges modérées progressives (10–12 reps × 3–4 séries) ciblant fessiers, jambes et posture`,
      }
    : {
        ar: `${activeTrainingDays} أيام/أسبوع في المنزل • مقاومة مركّزة ببطء وتحكم (سكوات بطيء، جسر أرداف بحمل/حبل، فخذين، شدّ علوي خفيف) 12–15 تكراراً`,
        fr: `${activeTrainingDays} jours/sem. à domicile • renforcement contrôlé (squats lents, pont fessier lesté, cuisses, haut léger) 12–15 reps`,
      };

  const cardioSummary: Record<Lang, string> = isFatLoss
    ? {
        ar: 'كارديو لطيف منخفض التوتر (LISS): 3–4 جلسات × 25–35 دقيقة مشي سريع مائل أو دراجة + 8,000–9,500 خطوة يومياً',
        fr: 'Cardio doux basse intensité (LISS) : 3–4 séances × 25–35 min de marche active ou vélo + 8 000–9 500 pas/jour',
      }
    : {
        ar: 'خفيف جداً لصحة الدورة الدموية: 1–2 جلسة × 15 دقيقة مشي هادئ أو إطالة (لحفظ السعرات اللازمة للامتلاء الصحي)',
        fr: 'Très léger : 1–2 séances × 15 min de marche douce ou étirements (pour préserver les calories utiles)',
      };

  const femaleSchedules: Record<CoachDaysPerWeek, CoachDaySplit[]> = {
    3: [
      { dayLabel: { ar: 'اليوم 1', fr: 'Jour 1' }, focus: { ar: 'سفلي وأرداف + خصر (Glutes & Core)', fr: 'Bas du corps, Fessiers & Taille' }, isRest: false },
      { dayLabel: { ar: 'اليوم 2', fr: 'Jour 2' }, focus: { ar: 'راحة أو مشي هادئ', fr: 'Repos ou marche douce' }, isRest: true },
      { dayLabel: { ar: 'اليوم 3', fr: 'Jour 3' }, focus: { ar: 'شدّ علوي وظهر + مرونة وإطالة', fr: 'Tonification haut, Dos & Mobilité' }, isRest: false },
      { dayLabel: { ar: 'اليوم 4', fr: 'Jour 4' }, focus: { ar: 'راحة واستشفاء', fr: 'Repos & récupération' }, isRest: true },
      { dayLabel: { ar: 'اليوم 5', fr: 'Jour 5' }, focus: { ar: 'جسم كامل بتركيز سفلي وأرداف', fr: 'Corps complet — Focus Fessiers' }, isRest: false },
      { dayLabel: { ar: 'اليوم 6', fr: 'Jour 6' }, focus: { ar: 'راحة أو إطالة خفيفة', fr: 'Repos ou étirements' }, isRest: true },
      { dayLabel: { ar: 'اليوم 7', fr: 'Jour 7' }, focus: { ar: 'راحة كاملة', fr: 'Repos complet' }, isRest: true },
    ],
    4: [
      { dayLabel: { ar: 'اليوم 1', fr: 'Jour 1' }, focus: { ar: 'سفلي وأرداف (تناسق وقوة)', fr: 'Bas du corps & Fessiers' }, isRest: false },
      { dayLabel: { ar: 'اليوم 2', fr: 'Jour 2' }, focus: { ar: 'شدّ علوي (ظهر وذراعين) + بطن وخصر', fr: 'Haut du corps, Dos & Gainage' }, isRest: false },
      { dayLabel: { ar: 'اليوم 3', fr: 'Jour 3' }, focus: { ar: 'راحة أو مشي لطيف وإطالة (25 د)', fr: 'Repos ou marche douce & stretching' }, isRest: true },
      { dayLabel: { ar: 'اليوم 4', fr: 'Jour 4' }, focus: { ar: 'أرداف وفخذ خلفي + توازن', fr: 'Fessiers, Ischios & Équilibre' }, isRest: false },
      { dayLabel: { ar: 'اليوم 5', fr: 'Jour 5' }, focus: { ar: 'شدّ كامل الجسم + كارديو لطيف وإطالة', fr: 'Tonification globale + Cardio doux' }, isRest: false },
      { dayLabel: { ar: 'اليوم 6', fr: 'Jour 6' }, focus: { ar: 'راحة واستشفاء', fr: 'Repos & récupération' }, isRest: true },
      { dayLabel: { ar: 'اليوم 7', fr: 'Jour 7' }, focus: { ar: 'راحة كاملة', fr: 'Repos complet' }, isRest: true },
    ],
    5: [
      { dayLabel: { ar: 'اليوم 1', fr: 'Jour 1' }, focus: { ar: 'سفلي وأرداف', fr: 'Bas du corps & Fessiers' }, isRest: false },
      { dayLabel: { ar: 'اليوم 2', fr: 'Jour 2' }, focus: { ar: 'شدّ علوي وظهر', fr: 'Haut du corps & Posture' }, isRest: false },
      { dayLabel: { ar: 'اليوم 3', fr: 'Jour 3' }, focus: { ar: 'كارديو لطيف + خصر وكور وإطالة', fr: 'Cardio doux, Taille & Étirements' }, isRest: false },
      { dayLabel: { ar: 'اليوم 4', fr: 'Jour 4' }, focus: { ar: 'أرداف وأرجل', fr: 'Fessiers & Jambes' }, isRest: false },
      { dayLabel: { ar: 'اليوم 5', fr: 'Jour 5' }, focus: { ar: 'شدّ علوي خفيف + مرونة', fr: 'Tonification douce & Mobilité' }, isRest: false },
      { dayLabel: { ar: 'اليوم 6', fr: 'Jour 6' }, focus: { ar: 'راحة واستشفاء', fr: 'Repos & récupération' }, isRest: true },
      { dayLabel: { ar: 'اليوم 7', fr: 'Jour 7' }, focus: { ar: 'راحة كاملة', fr: 'Repos complet' }, isRest: true },
    ],
    6: [
      { dayLabel: { ar: 'اليوم 1', fr: 'Jour 1' }, focus: { ar: 'سفلي وأرداف', fr: 'Bas du corps & Fessiers' }, isRest: false },
      { dayLabel: { ar: 'اليوم 2', fr: 'Jour 2' }, focus: { ar: 'شدّ علوي وظهر', fr: 'Haut du corps & Posture' }, isRest: false },
      { dayLabel: { ar: 'اليوم 3', fr: 'Jour 3' }, focus: { ar: 'كارديو لطيف + خصر وكور', fr: 'Cardio doux & Gainage' }, isRest: false },
      { dayLabel: { ar: 'اليوم 4', fr: 'Jour 4' }, focus: { ar: 'أرداف وأرجل', fr: 'Fessiers & Jambes' }, isRest: false },
      { dayLabel: { ar: 'اليوم 5', fr: 'Jour 5' }, focus: { ar: 'شدّ علوي خفيف + مرونة', fr: 'Tonification douce & Mobilité' }, isRest: false },
      { dayLabel: { ar: 'اليوم 6', fr: 'Jour 6' }, focus: { ar: 'نشاط استشفائي لطيف (25 د مشي + إطالة دون أوزان)', fr: 'Récupération active (25 min marche + stretching)' }, isRest: true },
      { dayLabel: { ar: 'اليوم 7', fr: 'Jour 7' }, focus: { ar: 'راحة كاملة', fr: 'Repos complet' }, isRest: true },
    ],
  };

  return {
    resistanceSummary,
    cardioSummary,
    weeklyNote: {
      ar: 'احرصي على التنفس المنتظم والإحماء 5 دقائق قبل كل حصة، وتجنّبي الإرهاق المفرط للحفاظ على توازنك وطاقتك.',
      fr: 'Échauffez-vous 5 minutes avant chaque séance et privilégiez la régularité plutôt que l’épuisement.',
    },
    schedule: femaleSchedules[daysPerWeek],
  };
}

function buildRecommendation(input: CoachInput, bmiCategory: BmiCategory): CoachRecommendation {
  if (input.planMode === 'economic') {
    return {
      kind: 'economic_basket',
      title: {
        ar: 'السلة الاقتصادية الأسبوعية (بديل المكملات)',
        fr: 'Panier économique hebdomadaire (sans compléments)',
      },
      subtitle: {
        ar: 'توفير 100% — مصادر بروتين وطاقة محلية متوفرة بدون مكملات وبدون سلطة خضراء مكلفة',
        fr: '100 % naturel et économique — sources locales de protéines et d’énergie sans suppléments',
      },
      groups: [
        {
          label: { ar: 'أرخص مصادر البروتين', fr: 'Protéines économiques' },
          items: {
            ar: 'طبق بيض (30 بيضة) • سمك محلي طازج (3–4 مرات أسبوعياً) • علب سردين • عدس وفول/لوبيا',
            fr: 'Plateau de 30 œufs • poisson local (3–4 fois/sem.) • sardines • lentilles et fèves/niébé',
          },
        },
        {
          label: { ar: 'الطاقة والألياف (بدون سلطة)', fr: 'Énergie & fibres (sans salade)' },
          items: {
            ar: 'شوفان (1 كغ يكفي أسبوعين) • أرز البيت اليومي • تمر • بطاطا',
            fr: 'Flocons d’avoine (1 kg) • riz du quotidien • dattes • pommes de terre',
          },
        },
        {
          label: { ar: 'الدهون الصحية', fr: 'Bons lipides' },
          items: {
            ar: 'فول سوداني (حبوب أو مطحون) • صفار البيض • زيت زيتون للوجبات',
            fr: 'Arachides (entières ou moulues) • jaune d’œuf • huile d’olive',
          },
        },
      ],
    };
  }

  const healthyMuscleCreatineAddon: CoachCreatineAddon | undefined =
    input.gender === 'male' &&
    input.age >= 18 &&
    bmiCategory === 'healthy' &&
    (input.goal === 'lean_muscle' || input.goal === 'bulk')
      ? {
          productId: 'creatine-ocn-120',
          badge: {
            ar: 'خيار إضافي مقترح لوزنك الصحي',
            fr: 'Option recommandée pour votre profil',
          },
          title: {
            ar: 'إضافة الكرياتين لتعزيز الطاقة والكتلة العضلية',
            fr: 'Ajouter la Créatine pour l’énergie et la force',
          },
          benefit: {
            ar: 'لأن وزنك في النطاق الصحي وهدفك بناء العضل، يُعد الكرياتين مونوهيدرات أقوى مكمل إضافي مدعوم علمياً؛ يرفع مستويات الطاقة السريعة (ATP)، يزيد قدرة التحمّل والأوزان داخل التمرين، ويدعم امتلاء العضلات والاستشفاء بجرعة 5g يومياً فقط.',
            fr: 'Avec un poids équilibré et un objectif musculaire, la créatine monohydrate est le complément additionnel le plus étudié : elle augmente l’énergie ATP, améliore l’endurance et les charges à l’entraînement, et soutient la récupération (5g/jour).',
          },
        }
      : undefined;

  if (input.gender === 'male' && input.goal === 'bulk' && input.age >= 18) {
    return {
      kind: 'products',
      primaryProductId: 'whey-large-76',
      secondaryProductId: 'creatine-ocn-120',
      reason: {
        ar: 'بكج التوفير (76 حصة × 24g بروتين + شيكر) يمنحك استمرارية لشهرين ونصف لدعم التضخيم بأفضل قيمة.',
        fr: 'Le Pack Économie (76 doses × 24g protéines + shaker) assure plus de 2 mois de régularité pour votre prise de masse.',
      },
      creatineAddon: healthyMuscleCreatineAddon,
      secondaryNote: healthyMuscleCreatineAddon
        ? undefined
        : {
            ar: 'إضافة اختيارية للقوة: Protein OCN Creatine Monohydrate (490 MRU)',
            fr: 'Option force recommandée : Protein OCN Créatine Monohydrate (490 MRU)',
          },
    };
  }

  if (input.gender === 'male' && input.age >= 18) {
    return {
      kind: 'products',
      primaryProductId: 'whey-medium-choco-32',
      secondaryProductId: 'creatine-ocn-120',
      reason: {
        ar: 'حصة نقية (24g بروتين • 0g سكر مضاف) مع شيكر جاهز لتغطية احتياجك اليومي بدقة وسهولة.',
        fr: '24g de protéines pures sans sucre ajouté avec shaker inclus pour atteindre votre quota quotidien.',
      },
      creatineAddon: healthyMuscleCreatineAddon,
      secondaryNote: healthyMuscleCreatineAddon
        ? undefined
        : {
            ar: 'لدعم الأداء والقوة: Protein OCN Creatine Monohydrate (490 MRU)',
            fr: 'Pour la force : Protein OCN Créatine Monohydrate (490 MRU)',
          },
    };
  }

  return {
    kind: 'products',
    primaryProductId: 'whey-medium-choco-32',
    reason:
      input.gender === 'female'
        ? {
            ar: 'حصة خفيفة وسريعة (24g بروتين • 0g سكر مضاف) مع شيكر، مثالية بعد التمرين أو ضمن سموذي زيادة الوزن.',
            fr: 'Portion légère (24g protéines, 0g sucre ajouté) avec shaker, idéale après la séance ou en smoothie.',
          }
        : {
            ar: 'خيار غذائي مساعد عملي (24g بروتين) مع الأولوية للوجبات الطبيعية الكاملة (بدون كرياتين تحت 18 سنة).',
            fr: 'Complément pratique (24g protéines) en priorité avec une alimentation complète (sans créatine sous 18 ans).',
          },
  };
}

export function calculateCoachPlan(rawInput: Partial<CoachInput>): CoachResult {
  const input = sanitizeCoachInput(rawInput);
  const heightMeters = input.heightCm / 100;
  const bmi = calculateBmi(input.weightKg, input.heightCm);
  const { category: bmiCategory, label: bmiLabel } = classifyBmi(bmi);
  const alerts = evaluateSafetyAlerts(input, bmi);
  const isBlockedBySafety = alerts.some((alert) => alert.level === 'hard_block');

  // Mifflin-St Jeor BMR
  const bmrRaw =
    10 * input.weightKg +
    6.25 * input.heightCm -
    5 * input.age +
    (input.gender === 'male' ? 5 : -161);
  const bmr = Math.round(bmrRaw);
  const tdee = Math.round(bmrRaw * ACTIVITY_FACTOR[input.daysPerWeek]);

  // Effective reference weight when BMI > 28 (prevents unrealistic macro targets)
  const idealMaxWeight = 25.0 * heightMeters * heightMeters;
  const usedEffectiveWeight = bmi > 28.0;
  const effectiveWeightKg = usedEffectiveWeight
    ? Math.round(((input.weightKg + idealMaxWeight) / 2) * 10) / 10
    : input.weightKg;

  // Calorie adjustment
  let delta = 0;
  if (input.gender === 'male') {
    if (input.goal === 'bulk') delta = bmi < 18.5 ? 450 : 350;
    else if (input.goal === 'lean_muscle') delta = bmi >= 25.0 ? 0 : 200;
    else delta = bmi >= 28.0 ? -450 : -400;
  } else {
    if (input.goal === 'female_healthy_gain') delta = bmi < 18.5 ? 350 : 250;
    else delta = bmi >= 29.0 ? -400 : -300;
  }

  if (input.age < 18 && delta < -200) {
    delta = -200;
  }

  const calorieFloor = input.gender === 'male' ? 1500 : 1300;
  const targetRounded = Math.max(calorieFloor, Math.round((tdee + delta) / 10) * 10);
  const actualDelta = targetRounded - tdee;

  // Macros calculation
  const proteinPerKg = getProteinMultiplier(input.gender, input.planMode, input.goal);
  const proteinGrams = Math.round(effectiveWeightKg * proteinPerKg);

  const fatRatio = input.gender === 'male' ? 0.25 : 0.28;
  const fatMinGrams = Math.max(
    45,
    Math.round(effectiveWeightKg * (input.gender === 'male' ? 0.7 : 0.85))
  );
  const fatsGrams = Math.max(fatMinGrams, Math.round((targetRounded * fatRatio) / 9));

  const remainingKcal = targetRounded - (proteinGrams * 4 + fatsGrams * 9);
  const carbsGrams = Math.max(100, Math.round(remainingKcal / 4));

  const pKcal = proteinGrams * 4;
  const fKcal = fatsGrams * 9;
  const cKcal = carbsGrams * 4;
  const totalMacroKcal = pKcal + fKcal + cKcal;

  const proteinPercent = Math.round((pKcal / totalMacroKcal) * 100);
  const fatsPercent = Math.round((fKcal / totalMacroKcal) * 100);
  const carbsPercent = 100 - proteinPercent - fatsPercent;

  const waterBase = Math.max(
    2.2,
    Math.min(3.8, Math.round((input.weightKg * 0.036 + 0.4) * 10) / 10)
  );
  const waterLiters = `${waterBase.toFixed(1)} L`;

  const goalLabel = GOAL_LABELS[input.goal];
  const planTitle: Record<Lang, string> =
    input.planMode === 'economic'
      ? {
          ar: `الخطة الاقتصادية — ${goalLabel.ar}`,
          fr: `Plan Économique — ${goalLabel.fr}`,
        }
      : {
          ar: `خطة ${goalLabel.ar}`,
          fr: `Plan ${goalLabel.fr}`,
        };

  return {
    input,
    bmi,
    bmiCategory,
    bmiLabel,
    isBlockedBySafety,
    alerts,
    planTitle,
    adviceSummary: buildAdviceSummary(input, bmi),
    macros: {
      bmr,
      tdee,
      effectiveWeightKg,
      usedEffectiveWeight,
      targetCalories: totalMacroKcal,
      calorieDelta: actualDelta,
      proteinGrams,
      carbsGrams,
      fatsGrams,
      proteinPercent,
      carbsPercent,
      fatsPercent,
      proteinPerKg,
      waterLiters,
    },
    meals: buildMeals(input),
    workout: buildWorkoutPlan(input),
    recommendation: buildRecommendation(input, bmiCategory),
    disclaimer: {
      ar: 'هذه الخطة إرشادية رياضية وغذائية عامة مبنية على المعادلات القياسية ومؤشر BMI، ولا تغني عن استشارة طبيب أو اختصاصي تغذية عند وجود حالة صحية أو حمل أو رضاعة.',
      fr: 'Ce plan est fourni à titre indicatif sur la base d’équations standards et de l’IMC ; il ne remplace pas l’avis d’un médecin ou d’un nutritionniste.',
    },
  };
}
