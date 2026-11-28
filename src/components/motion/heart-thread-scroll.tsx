"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

/**
 * Unspooling blush/crimson signature thread ending in a small subtle heart
 * anchored along the top edge below the sticky bar.
 */
export function HeartThreadScroll() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });
  const [pct, setPct] = useState(0);

  useEffect(() => {
    return smoothProgress.on("change", (v) => setPct(Math.round(v * 100)));
  }, [smoothProgress]);

  if (reduce) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[3px] overflow-visible"
    >
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="relative h-full w-full bg-gradient-to-r from-ring-blush via-ball-coral to-crimson"
      >
        <span
          className="absolute -right-2 -top-1.5 text-[10px] leading-none text-crimson transition-opacity"
          style={{ opacity: pct > 2 ? 0.9 : 0 }}
        >
          ♡
        </span>
      </motion.div>
    </div>
  );
}
