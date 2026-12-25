"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export interface HeroFiberShaderCanvasProps {
  accentHex: string;
  tintHex: string;
  reducedMotion?: boolean;
  onWebGLError?: () => void;
  className?: string;
}

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float dist = length(uv - (uPointer * 0.5 + 0.5));
    float ripple = exp(-dist * 3.2) * sin(dist * 14.0 - uTime * 2.2) * 0.08;
    float waveA = sin(pos.x * 1.45 + uTime * 0.42 + pos.y * 0.85) * 0.14;
    float waveB = cos(pos.y * 1.9 - uTime * 0.34 + pos.x * 0.55) * 0.10;

    pos.z += waveA + waveB + ripple;
    vElevation = pos.z;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform vec3 uBaseColor;
  uniform vec3 uTintColor;
  uniform vec3 uAccentColor;

  varying vec2 vUv;
  varying float vElevation;

  void main() {
    // Draped woven silk yarn strands flowing diagonally across the studio canvas
    float flowCoord = vUv.x * 18.0 + vUv.y * 9.0 + vElevation * 3.8 + sin(vUv.y * 6.0 + uTime * 0.25) * 0.7;
    float strand = pow(abs(sin(flowCoord * 3.14159)), 0.75);
    float microRib = sin((vUv.x * 95.0 - vUv.y * 38.0) + uTime * 0.15) * 0.5 + 0.5;

    // Gentle light wash strongest on the showcase right & fading softly behind hero copy on left
    float rightStageFocus = smoothstep(0.12, 0.96, vUv.x);
    float crest = smoothstep(-0.18, 0.24, vElevation);

    // Cursor luminous aura
    vec2 pointerUv = uPointer * 0.5 + 0.5;
    float aura = exp(-length(vUv - pointerUv) * 3.0) * 0.22;

    vec3 silkMix = mix(uBaseColor, uTintColor, 0.48 + crest * 0.36 * rightStageFocus);
    vec3 yarnHighlight = mix(uTintColor, uAccentColor, 0.36 + crest * 0.38);

    vec3 color = mix(silkMix, yarnHighlight, rightStageFocus * (0.28 + strand * 0.26 + microRib * 0.08));
    color += (uAccentColor * 0.16 + vec3(0.06)) * aura;

    // Fade outer edges softly into #FAF7F2 warm porcelain
    float edgeSoftness = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
    color = mix(uBaseColor, color, edgeSoftness);

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export default function HeroFiberShaderCanvas({
  accentHex,
  tintHex,
  reducedMotion = false,
  onWebGLError,
  className = "",
}: HeroFiberShaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const initialAccentRef = useRef(accentHex);
  const initialTintRef = useRef(tintHex);
  const targetAccentRef = useRef(new THREE.Color(accentHex));
  const targetTintRef = useRef(new THREE.Color(tintHex));
  const onWebGLErrorRef = useRef(onWebGLError);

  useEffect(() => {
    onWebGLErrorRef.current = onWebGLError;
  }, [onWebGLError]);

  useEffect(() => {
    targetAccentRef.current.set(accentHex);
    targetTintRef.current.set(tintHex);
  }, [accentHex, tintHex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onWebGLErrorRef.current?.();
      return;
    }

    const canvas = renderer.domElement;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onWebGLErrorRef.current?.();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 720;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setClearColor(0xfaf7f2, 1);

    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 20);
    camera.position.set(0, 0, 2.35);

    const uniforms = {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.25, 0.1) },
      uBaseColor: { value: new THREE.Color(0xfaf7f2) },
      uTintColor: { value: new THREE.Color(initialTintRef.current) },
      uAccentColor: { value: new THREE.Color(initialAccentRef.current) },
    };

    const geometry = new THREE.PlaneGeometry(5.6, 3.4, 88, 56);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const pointerTarget = new THREE.Vector2(0.25, 0.1);
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTarget.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -(((e.clientY - rect.top) / rect.height) * 2 - 1),
      );
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const ro = new ResizeObserver(() => {
      if (!container || !renderer) return;
      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const timer = new THREE.Timer();
    timer.connect(document);

    let inView = true;
    const renderFrame = () => {
      if (!inView || document.hidden) return;
      timer.update();
      uniforms.uTime.value = reducedMotion ? 0.6 : timer.getElapsed();
      uniforms.uPointer.value.lerp(pointerTarget, 0.06);
      uniforms.uTintColor.value.lerp(targetTintRef.current, 0.08);
      uniforms.uAccentColor.value.lerp(targetAccentRef.current, 0.08);
      renderer?.render(scene, camera);
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    io.observe(container);

    if (reducedMotion) {
      renderFrame();
    } else {
      renderer.setAnimationLoop(renderFrame);
    }

    return () => {
      io.disconnect();
      renderer?.setAnimationLoop(null);
      timer.dispose();
      ro.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [reducedMotion]);

  return <div ref={containerRef} className={`h-full w-full ${className}`} aria-hidden />;
}
