"use client";

import dynamic from "next/dynamic";
import React, { Component, useCallback, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { Yarn3DVariant, YarnFinish } from "./procedural-yarn-canvas";

interface Yarn3DProps {
  colorHex: string;
  secondaryHex?: string;
  variant?: Yarn3DVariant;
  finish?: YarnFinish;
  collectionName?: string;
  shadeCode?: string;
  className?: string;
  label?: string;
}

function SVGYarnFallback({
  colorHex,
  secondaryHex = "#F4DCE2",
  collectionName = "Desire",
  label,
}: {
  colorHex: string;
  secondaryHex?: string;
  variant?: Yarn3DVariant;
  collectionName?: string;
  label?: string;
}) {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[inherit]"
      aria-label={label ?? "3D yarn skein visual"}
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at 38% 35%, ${secondaryHex}, ${colorHex})`,
        }}
      />
      <svg viewBox="0 0 180 180" className="relative z-10 h-[78%] w-[78%] drop-shadow-xl" fill="none">
        <defs>
          <linearGradient id="fb-skein" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colorHex} stopOpacity="0.85" />
            <stop offset="45%" stopColor={colorHex} />
            <stop offset="100%" stopColor="#1E1712" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path
          d="M90 18C62 18 48 34 48 56C48 70 53 79 53 90C53 101 48 110 48 124C48 148 62 162 90 162C118 162 132 148 132 124C132 110 127 101 127 90C127 79 132 70 132 56C132 34 118 18 90 18Z"
          fill={colorHex}
        />
        <path
          d="M90 18C62 18 48 34 48 56C48 70 53 79 53 90C53 101 48 110 48 124C48 148 62 162 90 162C118 162 132 148 132 124C132 110 127 101 127 90C127 79 132 70 132 56C132 34 118 18 90 18Z"
          fill="url(#fb-skein)"
          opacity="0.35"
        />
        <path
          d="M54 44C72 34 108 34 126 44M52 136C72 146 108 146 128 136M62 28C82 54 98 54 118 28M62 152C82 126 98 126 118 152"
          stroke="rgba(255,253,248,0.4)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect x="49" y="72" width="82" height="36" rx="4" fill="#F5EED8" stroke="rgba(30,23,18,0.18)" />
        <text x="90" y="95" textAnchor="middle" fontFamily="Georgia,serif" fontStyle="italic" fontWeight="700" fontSize="15" fill="#231A14">
          {collectionName}
        </text>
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
  collectionName,
  shadeCode,
  className = "",
  label,
}: Yarn3DProps) {
  const reduce = useReducedMotion();
  const [webglFailed, setWebglFailed] = useState(false);
  const handleWebGLError = useCallback(() => setWebglFailed(true), []);

  const fallback = (
    <SVGYarnFallback
      colorHex={colorHex}
      secondaryHex={secondaryHex}
      variant={variant}
      collectionName={collectionName}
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
            collectionName={collectionName}
            shadeCode={shadeCode}
            reducedMotion={Boolean(reduce)}
            onWebGLError={handleWebGLError}
          />
        </WebGLErrorBoundary>
      )}
    </div>
  );
}
