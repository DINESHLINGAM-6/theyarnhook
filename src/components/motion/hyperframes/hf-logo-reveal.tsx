"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Animated circular studio seal reveal for the About / Story craft plaque.
 */
export function HFLogoReveal({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();

  return (
    <div className={`flex flex-col items-center justify-center p-8 text-center ${className}`}>
      <motion.div
        initial={reduce ? { scale: 1, opacity: 1 } : { scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        className="relative mb-4 flex items-center justify-center"
      >
        <motion.svg
          viewBox="0 0 220 220"
          fill="none"
          aria-hidden
          className="pointer-events-none absolute -inset-3 h-[calc(100%+24px)] w-[calc(100%+24px)]"
        >
          <motion.circle
            cx="110"
            cy="110"
            r="104"
            stroke="#E5989F"
            strokeWidth="1.2"
            strokeDasharray="6 6"
            initial={reduce ? { opacity: 0.55 } : { opacity: 0, rotate: -20 }}
            animate={{ opacity: 0.55, rotate: 0 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
          />
        </motion.svg>
        <Image
          src="/brand/logo-full.png"
          alt="The Yarn Hook — Premium Crochet Yarn"
          width={200}
          height={200}
          unoptimized
          className="h-44 w-44 select-none object-contain sm:h-52 sm:w-52"
        />
      </motion.div>

      <motion.p
        initial={reduce ? { opacity: 0.9 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 0.9, y: 0 }}
        transition={{ duration: 0.55, delay: 0.35 }}
        className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9A2538]"
      >
        Premium Crochet Yarn · Bengaluru Studio
      </motion.p>
    </div>
  );
}
