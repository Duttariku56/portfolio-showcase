// Shared Framer Motion primitives — see Motion & Interaction Notes.
//
// Two easing curves only, no bounce/spring anywhere:
// - EASE_OUT_QUIET for reveals (things arriving)
// - EASE_IN_OUT_QUIET for state changes (things transitioning between states)
//
// Duration scale — pick from this list, don't invent new numbers.
export const DURATION = {
  xs: 0.12,
  sm: 0.2,
  md: 0.32,
  lg: 0.48,
  xl: 0.64,
  xxl: 0.9,
} as const;

export const EASE_OUT_QUIET = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_OUT_QUIET = [0.65, 0, 0.35, 1] as const;

/** @deprecated use EASE_OUT_QUIET */
export const EASE_OUT = EASE_OUT_QUIET;

// Groups of 3+ items stagger 60–90ms apart, capped at 500ms total spread.
export function staggerDelay(count: number, gap = 0.075) {
  const spread = Math.min(count * gap, 0.5);
  return count > 1 ? spread / (count - 1) : 0;
}

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.lg, ease: EASE_OUT_QUIET },
  },
};

export const staggerContainer = (stagger = 0.075, delayChildren = 0) => ({
  hidden: {},
  show: {
    transition: {
      staggerChildren: Math.min(stagger, 0.09),
      delayChildren,
    },
  },
});

/** Per-word variants for headline stagger reveals. */
export const wordReveal = {
  hidden: { opacity: 0, y: "0.6em" },
  show: {
    opacity: 1,
    y: "0em",
    transition: { duration: DURATION.lg, ease: EASE_OUT_QUIET },
  },
};

// prefers-reduced-motion collapses everything to a 120ms opacity fade.
export const reducedMotionFade = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: DURATION.xs, ease: EASE_OUT_QUIET } },
};

export function revealVariants(shouldReduceMotion: boolean | null) {
  return shouldReduceMotion ? reducedMotionFade : fadeUp;
}
