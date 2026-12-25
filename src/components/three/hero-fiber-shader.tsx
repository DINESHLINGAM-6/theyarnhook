"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useState, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

const LazyHeroFiberShaderCanvas = dynamic(() => import("./hero-fiber-shader-canvas"), {
  ssr: false,
});

class ShaderErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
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

export function HeroFiberShader({
  accentHex,
  tintHex,
  className = "",
}: {
  accentHex: string;
  tintHex: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const handleError = useCallback(() => setFailed(true), []);

  const fallback = (
    <div
      className={`h-full w-full transition-colors duration-700 ${className}`}
      style={{
        background: `radial-gradient(ellipse 75% 70% at 78% 45%, ${tintHex}CC 0%, ${accentHex}1A 38%, #FAF7F2 76%)`,
      }}
      aria-hidden
    />
  );

  if (failed) return fallback;

  return (
    <ShaderErrorBoundary fallback={fallback}>
      <div className={`relative h-full w-full ${className}`} aria-hidden>
        {fallback}
        <div className="absolute inset-0">
          <LazyHeroFiberShaderCanvas
            accentHex={accentHex}
            tintHex={tintHex}
            reducedMotion={Boolean(reduce)}
            onWebGLError={handleError}
          />
        </div>
      </div>
    </ShaderErrorBoundary>
  );
}
