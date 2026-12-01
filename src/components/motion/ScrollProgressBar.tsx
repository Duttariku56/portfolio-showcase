import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/**
 * Thin fixed progress bar tracking vertical scroll position. Used on case
 * study pages to give a sense of read-progress through long-form content.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 32,
    restDelta: 0.001,
  });
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) return null;

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[var(--accent-orange)]"
      aria-hidden="true"
    />
  );
}
