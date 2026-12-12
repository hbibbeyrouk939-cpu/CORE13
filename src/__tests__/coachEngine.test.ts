import { describe, expect, it } from 'vitest';
import {
  COACH_LIMITS,
  CoachDaysPerWeek,
  CoachGender,
  CoachGoal,
  CoachLocation,
  CoachPlanMode,
  DEFAULT_COACH_INPUT,
  FEMALE_GOALS,
  MALE_GOALS,
  calculateBmi,
  calculateCoachPlan,
  clampNumber,
  classifyBmi,
  evaluateSafetyAlerts,
  getEconomicBasket,
  getGoalsForGender,
  getProductRecommendation,
  normalizeGoalForGender,
  sanitizeCoachInput,
} from '../data/coachEngine';
import { VISIBLE_PRODUCTS } from '../data/storeData';

const VISIBLE_PRODUCT_IDS = new Set(VISIBLE_PRODUCTS.map((p) => p.id));

describe('Coach CORE Engine — Sanitization, Limits & BMI Classification', () => {
  it('clamps numeric inputs safely including NaN and Infinity', () => {
    expect(clampNumber(10, 16, 70)).toBe(16);
    expect(clampNumber(95, 16, 70)).toBe(70);
    expect(clampNumber(Number.NaN, 16, 70)).toBe(16);
    expect(clampNumber(Number.POSITIVE_INFINITY, 16, 70)).toBe(16);
    expect(clampNumber(25, 16, 70)).toBe(25);
  });

  it('sanitizes out-of-bounds profiles and normalizes mismatched gender/goal pairs', () => {
    const sanitized = sanitizeCoachInput({
      gender: 'female',
      age: 11,
      heightCm: 260,
      weightKg: 25,
      goal: 'bulk',
      daysPerWeek: 6,
      planMode: 'economic',
      location: 'home',
    });

    expect(sanitized.age).toBe(COACH_LIMITS.age.min);
    expect(sanitized.heightCm).toBe(COACH_LIMITS.heightCm.max);
    expect(sanitized.weightKg).toBe(COACH_LIMITS.weightKg.min);
    expect(sanitized.goal).toBe('female_healthy_gain');
    expect(sanitized.planMode).toBe('economic');
    expect(sanitized.location).toBe('home');
  });

  it('normalizes goals cleanly when switching between male and female', () => {
    expect(getGoalsForGender('male')).toEqual(MALE_GOALS);
    expect(getGoalsForGender('female')).toEqual(FEMALE_GOALS);
    expect(normalizeGoalForGender('female', 'cut')).toBe('female_fat_loss');
    expect(normalizeGoalForGender('female', 'lean_muscle')).toBe('female_healthy_gain');
    expect(normalizeGoalForGender('male', 'female_fat_loss')).toBe('cut');
    expect(normalizeGoalForGender('male', 'female_healthy_gain')).toBe('lean_muscle');
  });

  it('computes and classifies BMI accurately across all 5 clinical thresholds', () => {
    expect(calculateBmi(72, 178)).toBe(22.7);
    expect(classifyBmi(16.4).category).toBe('severe_underweight');
    expect(classifyBmi(16.5).category).toBe('underweight');
    expect(classifyBmi(18.4).category).toBe('underweight');
    expect(classifyBmi(18.5).category).toBe('healthy');
    expect(classifyBmi(24.9).category).toBe('healthy');
    expect(classifyBmi(25.0).category).toBe('overweight');
    expect(classifyBmi(28.9).category).toBe('overweight');
    expect(classifyBmi(29.0).category).toBe('elevated');
  });
});

describe('Coach CORE Engine — Safety Gates, Teen Guard & Calorie Floors', () => {
  it('hard-blocks cutting when BMI < 16.5 for both male and female', () => {
    const maleSevereCut = calculateCoachPlan({
      gender: 'male',
      age: 24,
      heightCm: 180,
      weightKg: 50, // BMI 15.4
      goal: 'cut',
    });
    expect(maleSevereCut.bmi).toBeLessThan(16.5);
    expect(maleSevereCut.isBlockedBySafety).toBe(true);
    expect(maleSevereCut.alerts.some((a) => a.id === 'severe-underweight-cut-block')).toBe(true);

    const femaleSevereCut = calculateCoachPlan({
      gender: 'female',
      age: 22,
      heightCm: 168,
      weightKg: 44, // BMI 15.6
      goal: 'female_fat_loss',
    });
    expect(femaleSevereCut.isBlockedBySafety).toBe(true);
    expect(femaleSevereCut.alerts.some((a) => a.level === 'hard_block')).toBe(true);
  });

  it('allows healthy gain/bulk even when BMI < 16.5 (never blocks recovery)', () => {
    const recoveryPlan = calculateCoachPlan({
      gender: 'male',
      age: 22,
      heightCm: 180,
      weightKg: 50,
      goal: 'bulk',
    });
    expect(recoveryPlan.isBlockedBySafety).toBe(false);
    expect(recoveryPlan.macros.deltaMode).toBe('surplus');
  });

  it('triggers strong warning (non-blocking) when underweight 16.5 <= BMI < 18.5 chooses cut', () => {
    const alerts = evaluateSafetyAlerts(
      { ...DEFAULT_COACH_INPUT, gender: 'male', goal: 'cut' },
      17.8
    );
    expect(alerts.some((a) => a.id === 'underweight-cut-warn' && a.level === 'strong_warn')).toBe(
      true
    );
    expect(alerts.some((a) => a.level === 'hard_block')).toBe(false);
  });

  it('warns elevated-BMI users against bulking/gaining and suggests safer goals', () => {
    const maleHighBulk = calculateCoachPlan({
      gender: 'male',
      age: 28,
      heightCm: 175,
      weightKg: 94, // BMI 30.7
      goal: 'bulk',
    });
    expect(maleHighBulk.alerts.some((a) => a.id === 'male-elevated-bulk-warn')).toBe(true);
    expect(maleHighBulk.macros.usedEffectiveWeight).toBe(true);
    expect(maleHighBulk.macros.effectiveWeightKg).toBeLessThan(94);

    const femaleHighGain = calculateCoachPlan({
      gender: 'female',
      age: 26,
      heightCm: 162,
      weightKg: 74, // BMI 28.2
      goal: 'female_healthy_gain',
    });
    expect(femaleHighGain.alerts.some((a) => a.id === 'female-elevated-gain-warn')).toBe(true);
  });

  it('enforces Teen Guard (age < 18): caps deficit to ~200 kcal and hides Creatine', () => {
    const teenCut = calculateCoachPlan({
      planMode: 'standard',
      gender: 'male',
      age: 16,
      heightCm: 176,
      weightKg: 74,
      daysPerWeek: 4,
      goal: 'cut',
    });
    const adultCut = calculateCoachPlan({
      planMode: 'standard',
      gender: 'male',
      age: 26,
      heightCm: 176,
      weightKg: 74,
      daysPerWeek: 4,
      goal: 'cut',
    });

    expect(teenCut.alerts.some((a) => a.id === 'teen-guard')).toBe(true);
    expect(teenCut.macros.calorieDelta).toBeGreaterThanOrEqual(-225);
    expect(teenCut.macros.calorieDelta).toBeGreaterThan(adultCut.macros.calorieDelta);

    const teenRec = getProductRecommendation(teenCut.recommendation);
    expect(teenRec).not.toBeNull();
    expect(teenRec?.secondaryProductId).toBeUndefined();
    expect(teenRec?.creatineAddon).toBeUndefined();
  });

  it('enforces minimum safe calorie floors (1500 male / 1300 female)', () => {
    const smallMaleCut = calculateCoachPlan({
      gender: 'male',
      age: 35,
      heightCm: 162,
      weightKg: 54,
      daysPerWeek: 3,
      goal: 'cut',
    });
    expect(smallMaleCut.macros.targetCalories).toBeGreaterThanOrEqual(1500);

    const smallFemaleCut = calculateCoachPlan({
      gender: 'female',
      age: 28,
      heightCm: 155,
      weightKg: 48,
      daysPerWeek: 3,
      goal: 'female_fat_loss',
    });
    expect(smallFemaleCut.macros.targetCalories).toBeGreaterThanOrEqual(1300);
  });
});

describe('Coach CORE Engine — Recommendation & Creatine Add-On Rules', () => {
  it('offers dedicated Creatine Add-On for adult male with healthy BMI & muscle goal in standard mode', () => {
    const plan = calculateCoachPlan({
      planMode: 'standard',
      gender: 'male',
      age: 25,
      heightCm: 178,
      weightKg: 72, // BMI 22.7 (healthy)
      goal: 'lean_muscle',
    });
    const rec = getProductRecommendation(plan.recommendation);
    expect(rec).not.toBeNull();
    expect(rec?.primaryProductId).toBe('whey-medium-choco-32');
    expect(rec?.creatineAddon?.productId).toBe('creatine-ocn-120');
  });

  it('recommends whey-large-76 bundle for adult male bulk in standard mode', () => {
    const plan = calculateCoachPlan({
      planMode: 'standard',
      gender: 'male',
      age: 25,
      heightCm: 178,
      weightKg: 72,
      goal: 'bulk',
    });
    const rec = getProductRecommendation(plan.recommendation);
    expect(rec?.primaryProductId).toBe('whey-large-76');
    expect(rec?.creatineAddon?.productId).toBe('creatine-ocn-120');
  });

  it('never adds Creatine recommendation for female standard plans', () => {
    const plan = calculateCoachPlan({
      planMode: 'standard',
      gender: 'female',
      age: 24,
      heightCm: 165,
      weightKg: 58,
      goal: 'female_healthy_gain',
    });
    const rec = getProductRecommendation(plan.recommendation);
    expect(rec?.primaryProductId).toBe('whey-medium-choco-32');
    expect(rec?.secondaryProductId).toBeUndefined();
    expect(rec?.creatineAddon).toBeUndefined();
  });
});

describe('Coach CORE Engine — Exhaustive 80-Scenario Matrix Verification', () => {
  const planModes: CoachPlanMode[] = ['standard', 'economic'];
  const genders: CoachGender[] = ['male', 'female'];
  const daysOptions: CoachDaysPerWeek[] = [3, 4, 5, 6];
  const locations: CoachLocation[] = ['gym', 'home'];

  const scenarios: {
    planMode: CoachPlanMode;
    gender: CoachGender;
    goal: CoachGoal;
    daysPerWeek: CoachDaysPerWeek;
    location: CoachLocation;
  }[] = [];

  for (const planMode of planModes) {
    for (const gender of genders) {
      for (const goal of getGoalsForGender(gender)) {
        for (const daysPerWeek of daysOptions) {
          for (const location of locations) {
            scenarios.push({ planMode, gender, goal, daysPerWeek, location });
          }
        }
      }
    }
  }

  it('validates all 80 combinations for math integrity, meals, workouts & economic zero-salad/zero-supplement rules', () => {
    expect(scenarios).toHaveLength(80);

    for (const sc of scenarios) {
      const result = calculateCoachPlan({
        ...sc,
        age: 26,
        heightCm: 174,
        weightKg: 67, // BMI 22.1 (healthy)
      });

      // 1. Macro & calorie reconciliation
      const { macros } = result;
      const recomputedKcal =
        macros.proteinGrams * 4 + macros.carbsGrams * 4 + macros.fatsGrams * 9;
      expect(macros.targetCalories).toBe(recomputedKcal);
      expect(macros.proteinPercent + macros.carbsPercent + macros.fatsPercent).toBe(100);
      expect(macros.proteinGrams).toBeGreaterThan(50);
      expect(macros.carbsGrams).toBeGreaterThanOrEqual(100);
      expect(macros.fatsGrams).toBeGreaterThanOrEqual(45);
      expect(macros.waterLiters).toMatch(/^\d\.\d L$/);

      // 2. Bilingual copy non-empty
      expect(result.planTitle.ar.trim().length).toBeGreaterThan(4);
      expect(result.planTitle.fr.trim().length).toBeGreaterThan(4);
      expect(result.adviceSummary.ar.trim().length).toBeGreaterThan(20);
      expect(result.adviceSummary.fr.trim().length).toBeGreaterThan(20);

      // 3. 7-day workout schedule invariants
      expect(result.workout.schedule).toHaveLength(7);
      const activeDays = result.workout.schedule.filter((d) => !d.isRest).length;
      if (sc.gender === 'female' && sc.daysPerWeek === 6) {
        // Female 6-day mode turns Day 6 into gentle active recovery (isRest: true)
        expect(activeDays).toBe(5);
        expect(result.workout.schedule[5].isRest).toBe(true);
      } else {
        expect(activeDays).toBe(sc.daysPerWeek);
      }

      // 4. Meals non-empty
      expect(result.meals.length).toBeGreaterThanOrEqual(3);
      for (const meal of result.meals) {
        expect(meal.slot.ar.trim().length).toBeGreaterThan(0);
        expect(meal.slot.fr.trim().length).toBeGreaterThan(0);
        expect(meal.description.ar.trim().length).toBeGreaterThan(5);
        expect(meal.description.fr.trim().length).toBeGreaterThan(5);
      }

      // 5. Mode-specific recommendation & economic purity checks
      if (sc.planMode === 'economic') {
        expect(result.recommendation.kind).toBe('economic_basket');
        expect(getProductRecommendation(result.recommendation)).toBeNull();
        const basket = getEconomicBasket(result.recommendation);
        expect(basket).not.toBeNull();
        expect(basket?.groups.length).toBe(3);

        // Strict economic rule: ZERO salad & ZERO supplements in meal descriptions
        const allMealTextAr = result.meals.map((m) => m.description.ar).join(' ');
        const allMealTextFr = result.meals.map((m) => m.description.fr).join(' ').toLowerCase();
        expect(allMealTextAr).not.toMatch(/سلطة|واي|كرياتين/);
        expect(allMealTextFr).not.toMatch(/salade|whey|créatine|creatine/);
      } else {
        expect(result.recommendation.kind).toBe('products');
        expect(getEconomicBasket(result.recommendation)).toBeNull();
        const prodRec = getProductRecommendation(result.recommendation);
        expect(prodRec).not.toBeNull();
        expect(VISIBLE_PRODUCT_IDS.has(prodRec!.primaryProductId)).toBe(true);
        if (prodRec?.secondaryProductId) {
          expect(VISIBLE_PRODUCT_IDS.has(prodRec.secondaryProductId)).toBe(true);
        }
      }
    }
  });
});
