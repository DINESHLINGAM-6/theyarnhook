"use client";

import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Unspooling blush/crimson signature thread ending in a small subtle heart
 * anchored along the top edge below the sticky bar (100% compositor-driven).
 */
export function HeartThreadScroll() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });
  const heartOpacity = useTransform(smoothProgress, [0, 0.025, 1], [0, 0.9, 0.95]);

  if (reduce) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[3px] overflow-visible"
    >
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="relative h-full w-full bg-gradient-to-r from-ring-blush via-ball-coral to-crimson will-change-transform"
      >
        <motion.span
          className="absolute -right-2 -top-1.5 text-[10px] leading-none text-crimson"
          style={{ opacity: heartOpacity }}
        >
          ♡
        </motion.span>
      </motion.div>
    </div>
  );
}
