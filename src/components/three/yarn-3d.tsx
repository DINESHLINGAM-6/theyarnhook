"use client";

import dynamic from "next/dynamic";
import React, { Component, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { Yarn3DVariant, YarnFinish } from "./procedural-yarn-canvas";

interface Yarn3DProps {
  colorHex: string;
  secondaryHex?: string;
  variant?: Yarn3DVariant;
  finish?: YarnFinish;
  className?: string;
  label?: string;
}

function SVGYarnFallback({
  colorHex,
  secondaryHex = "#F4DCE2",
  variant = "skein",
  label,
}: {
  colorHex: string;
  secondaryHex?: string;
  variant?: Yarn3DVariant;
  label?: string;
}) {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[inherit]"
      aria-label={label ?? "3D yarn visual"}
    >
      <div
        className="absolute inset-0 opacity-35"
        style={{
          background: `radial-gradient(circle at 38% 35%, ${secondaryHex}, ${colorHex})`,
        }}
      />
      <svg viewBox="0 0 180 180" className="relative z-10 h-[76%] w-[76%] drop-shadow-xl" fill="none">
        <defs>
          <radialGradient id="fb-yarn" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor={secondaryHex} />
            <stop offset="55%" stopColor={colorHex} />
            <stop offset="100%" stopColor="#1E1712" stopOpacity="0.45" />
          </radialGradient>
        </defs>
        {variant === "ball-and-hook" ? (
          <>
            <path
              d="M96 74L138 26C142 22 148 25 145 31C142 35 137 35 134 31"
              stroke="#1E1712"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <circle cx="86" cy="94" r="52" fill={colorHex} />
            <circle cx="86" cy="94" r="52" fill="url(#fb-yarn)" opacity="0.55" />
          </>
        ) : (
          <>
            <ellipse cx="90" cy="90" rx="44" ry="62" fill={colorHex} transform="rotate(-12 90 90)" />
            <ellipse cx="90" cy="90" rx="44" ry="62" fill="url(#fb-yarn)" opacity="0.5" transform="rotate(-12 90 90)" />
          </>
        )}
        <path
          d="M48 74C72 58 106 60 128 80M42 94C72 78 110 80 134 100M48 114C75 100 108 102 128 118"
          stroke="rgba(255,253,248,0.45)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const LazyYarnCanvas = dynamic(() => import("./procedural-yarn-canvas"), {
  ssr: false,
});

/**
 * Guaranteed-safe 3D procedural yarn showcase: lazy-loads Three.js WebGL
 * with instant SVG yarn fallback so pages never flash or turn black.
 */
export function Yarn3D({
  colorHex,
  secondaryHex = "#F4DCE2",
  variant = "skein",
  finish = "merino-silk",
  className = "",
  label,
}: Yarn3DProps) {
  const reduce = useReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);

  const fallback = (
    <SVGYarnFallback
      colorHex={colorHex}
      secondaryHex={secondaryHex}
      variant={variant}
      label={label}
    />
  );

  return (
    <div className={`relative h-full w-full ${className}`} aria-label={label}>
      {webglFailed ? (
        fallback
      ) : (
        <WebGLErrorBoundary fallback={fallback}>
          <LazyYarnCanvas
            colorHex={colorHex}
            secondaryHex={secondaryHex}
            variant={variant}
            finish={finish}
            reducedMotion={Boolean(reduce)}
            onWebGLError={() => setWebglFailed(true)}
          />
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
