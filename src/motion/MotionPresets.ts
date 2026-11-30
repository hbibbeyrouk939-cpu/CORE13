import type { TargetAndTransition, Transition, Variants } from 'framer-motion';

/**
 * CORE Storefront — Unified Motion Hierarchy & Timing Tokens
 *
 * Hierarchy (never fire two strong levels simultaneously):
 * - L1: Page / Hero entrance (once only)
 * - L2: Section viewport reveal (once only)
 * - L3: Product interaction (desktop fine-pointer hover / mobile light press)
 * - L4: State feedback (CTA, copy, studio/real toggle)
 *
 * Forbidden patterns: marquee, repeated bounce, strong mobile parallax,
 * infinite loops without function (productFloat removed permanently).
 */
export const MOTION_HIERARCHY = {
  L1_PAGE_ENTRANCE: 'L1',
  L2_SECTION_REVEAL: 'L2',
  L3_PRODUCT_INTERACTION: 'L3',
  L4_STATE_FEEDBACK: 'L4',
} as const;

/** Unified duration tokens in seconds (strictly within audited ranges) */
export const MOTION_TIMING = {
  heroBg: 0.28, // 250–300ms
  heroProduct: 0.62, // 550–700ms
  heroHeadline: 0.5, // 450–550ms
  heroMetricStagger: 0.09, // 80–120ms
  sectionReveal: 0.54, // 450–650ms
  cardHover: 0.22, // 180–300ms
  lightSweep: 0.6, // 500–700ms (single-shot CSS animation)
  modal: 0.26, // 220–360ms
  ctaFeedback: 0.16, // 120–220ms
  crossfade: 0.2, // short non-blocking Studio/Lifestyle swap
  macroBars: 0.34, // one-shot macro bar fill
} as const;

export const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_MICRO: [number, number, number, number] = [0.2, 0, 0, 1];

export const MOTION_TRANSITIONS = {
  heroBg: { duration: MOTION_TIMING.heroBg, ease: EASE_EDITORIAL } satisfies Transition,
  heroProduct: { duration: MOTION_TIMING.heroProduct, ease: EASE_EDITORIAL } satisfies Transition,
  section: { duration: MOTION_TIMING.sectionReveal, ease: EASE_EDITORIAL } satisfies Transition,
  cardHover: { duration: MOTION_TIMING.cardHover, ease: EASE_MICRO } satisfies Transition,
  modal: { duration: MOTION_TIMING.modal, ease: EASE_EDITORIAL } satisfies Transition,
  ctaFeedback: { duration: MOTION_TIMING.ctaFeedback, ease: EASE_MICRO } satisfies Transition,
  instant: { duration: 0 } satisfies Transition,
} as const;

export const SPRING_SPATIAL: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 30,
  mass: 0.85,
};

export const SPRING_CARD: Transition = {
  duration: MOTION_TIMING.cardHover,
  ease: EASE_MICRO,
};

/**
 * Reduced-motion contract (MOTION-14 / A11Y-10):
 * Elements render complete and static at opacity 1 — never left hidden.
 */
export const reducedMotionFallback: Variants = {
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0, transition: { duration: 0 } },
  exit: { opacity: 1, transition: { duration: 0 } },
};

export function revealUp(reduced: boolean, delay = 0, distance = 16): Variants {
  if (reduced) return reducedMotionFallback;
  return {
    hidden: { opacity: 0, y: distance },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: MOTION_TIMING.heroHeadline, delay, ease: EASE_EDITORIAL },
    },
  };
}

export function fadeClip(reduced: boolean, delay = 0): Variants {
  if (reduced) return reducedMotionFallback;
  return {
    hidden: { opacity: 0, clipPath: 'inset(0% 0% 100% 0%)', y: 12 },
    visible: {
      opacity: 1,
      clipPath: 'inset(0% 0% 0% 0%)',
      y: 0,
      transition: { duration: MOTION_TIMING.heroHeadline, delay, ease: EASE_EDITORIAL },
    },
  };
}

export function imageCrossfade(reduced: boolean): Variants {
  if (reduced) {
    return {
      initial: { opacity: 1 },
      animate: { opacity: 1, transition: { duration: 0 } },
      exit: { opacity: 1, transition: { duration: 0 } },
    };
  }
  return {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: MOTION_TIMING.crossfade, ease: EASE_EDITORIAL } },
    exit: { opacity: 0, transition: { duration: 0.14, ease: EASE_MICRO } },
  };
}

export function staggerChildren(
  reduced: boolean,
  stagger: number = MOTION_TIMING.heroMetricStagger,
  delayChildren = 0.26
): Variants {
  if (reduced) return reducedMotionFallback;
  return {
    hidden: {},
    visible: { transition: { staggerChildren: stagger, delayChildren } },
  };
}

/**
 * Gentle slow floating motion for studio product cutouts (restored per owner request).
 * Respects prefers-reduced-motion: completely static when reduced is true.
 */
export function productFloat(reduced: boolean): TargetAndTransition {
  if (reduced) {
    return { y: 0 };
  }
  return {
    y: [0, -7, 0],
    transition: {
      duration: 4.6,
      repeat: Infinity,
      ease: 'easeInOut' as const,
    },
  };
}
