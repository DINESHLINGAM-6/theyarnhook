"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export type Yarn3DVariant = "ball-and-hook" | "skein" | "squishy-roll" | "velvet-field";
export type YarnFinish = "merino-silk" | "cotton" | "chunky-puff" | "chenille";

interface ProceduralYarnCanvasProps {
  colorHex: string;
  secondaryHex?: string;
  variant?: Yarn3DVariant;
  finish?: YarnFinish;
  reducedMotion?: boolean;
  onWebGLError?: () => void;
  className?: string;
}

const FIBRE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uSquish;

  void main() {
    vUv = uv;
    vec3 pos = position;
    if (uSquish > 0.001) {
      float wave = sin(uTime * 2.4) * 0.06 * uSquish;
      pos.y *= (1.0 - wave);
      pos.x *= (1.0 + wave * 0.6);
      pos.z *= (1.0 + wave * 0.6);
    }
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FIBRE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uFuzz;
  uniform float uSheen;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewPos);
    vec3 lightDir = normalize(vec3(0.8 + uPointer.x * 0.9, 1.0 + uPointer.y * 0.6, 1.2));

    float diff = max(dot(n, lightDir), 0.0);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 2.4);

    // Twisted ply ridges + micro-fibre halo noise
    float ply = sin(vUv.x * 160.0 + vUv.y * 28.0) * 0.5 + 0.5;
    float micro = noise(vec2(vUv.x * 220.0, vUv.y * 42.0));
    vec3 baseCol = mix(uColor, uSecondary, ply * 0.18 + micro * 0.14);

    vec3 halfVec = normalize(lightDir + v);
    float spec = pow(max(dot(n, halfVec), 0.0), mix(18.0, 44.0, uSheen)) * uSheen;

    vec3 col = baseCol * (0.42 + 0.68 * diff)
             + baseCol * rim * (0.35 + uFuzz * 0.65)
             + vec3(1.0, 0.95, 0.92) * spec * 0.45;

    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export default function ProceduralYarnCanvas({
  colorHex,
  secondaryHex = "#F4DCE2",
  variant = "skein",
  finish = "merino-silk",
  reducedMotion = false,
  onWebGLError,
  className = "",
}: ProceduralYarnCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetColorRef = useRef(new THREE.Color(colorHex));
  const targetSecondaryRef = useRef(new THREE.Color(secondaryHex));

  useEffect(() => {
    targetColorRef.current.set(colorHex);
  }, [colorHex]);

  useEffect(() => {
    targetSecondaryRef.current.set(secondaryHex);
  }, [secondaryHex]);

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
      onWebGLError?.();
      return;
    }

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onWebGLError?.();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.15, variant === "velvet-field" ? 2.4 : 4.2);

    const fuzzMap: Record<YarnFinish, number> = {
      "merino-silk": 0.35,
      cotton: 0.18,
      "chunky-puff": 0.55,
      chenille: 0.92,
    };
    const sheenMap: Record<YarnFinish, number> = {
      "merino-silk": 0.72,
      cotton: 0.25,
      "chunky-puff": 0.3,
      chenille: 0.45,
    };

    const yarnMat = new THREE.ShaderMaterial({
      vertexShader: FIBRE_VERTEX,
      fragmentShader: FIBRE_FRAGMENT,
      uniforms: {
        uColor: { value: new THREE.Color(colorHex) },
        uSecondary: { value: new THREE.Color(secondaryHex) },
        uTime: { value: 0 },
        uFuzz: { value: fuzzMap[finish] },
        uSheen: { value: sheenMap[finish] },
        uSquish: { value: variant === "squishy-roll" ? 1 : 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    });

    const group = new THREE.Group();
    scene.add(group);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [yarnMat];

    if (variant === "velvet-field") {
      const planeGeo = new THREE.PlaneGeometry(4.4, 3.2, 64, 64);
      geometries.push(planeGeo);
      const planeMesh = new THREE.Mesh(planeGeo, yarnMat);
      group.add(planeMesh);
    } else if (variant === "ball-and-hook" || variant === "squishy-roll") {
      // Core yarn sphere
      const coreGeo = new THREE.SphereGeometry(0.82, 48, 36);
      geometries.push(coreGeo);
      group.add(new THREE.Mesh(coreGeo, yarnMat));

      // Looping yarn strand bands wrapped around sphere
      for (let band = 0; band < 7; band++) {
        const pts: THREE.Vector3[] = [];
        const tilt = (band / 7) * Math.PI;
        const twist = band * 0.65;
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          const r = 0.87 + Math.sin(a * 3 + band) * 0.04;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * Math.cos(tilt) * r;
          const z = Math.sin(a) * Math.sin(tilt) * r;
          const v = new THREE.Vector3(x, y, z).applyAxisAngle(
            new THREE.Vector3(0.4, 1, 0.2).normalize(),
            twist,
          );
          pts.push(v);
        }
        const curve = new THREE.CatmullRomCurve3(pts, true);
        const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.11, 10, true);
        geometries.push(tubeGeo);
        group.add(new THREE.Mesh(tubeGeo, yarnMat));
      }

      if (variant === "ball-and-hook") {
        // Espresso crochet hook resting at top-right echoing logo mark
        const hookPts = [
          new THREE.Vector3(0.25, 0.4, 0.1),
          new THREE.Vector3(0.85, 1.15, 0.25),
          new THREE.Vector3(1.22, 1.62, 0.35),
          new THREE.Vector3(1.28, 1.72, 0.32),
          new THREE.Vector3(1.18, 1.74, 0.28),
        ];
        const hookCurve = new THREE.CatmullRomCurve3(hookPts);
        const hookGeo = new THREE.TubeGeometry(hookCurve, 32, 0.055, 12, false);
        const hookMat = new THREE.MeshStandardMaterial({
          color: 0x1e1712,
          roughness: 0.35,
          metalness: 0.25,
        });
        geometries.push(hookGeo);
        materials.push(hookMat);
        group.add(new THREE.Mesh(hookGeo, hookMat));

        const dirLight = new THREE.DirectionalLight(0xfff6f0, 2.2);
        dirLight.position.set(2, 3, 4);
        scene.add(dirLight);
        scene.add(new THREE.AmbientLight(0xffffff, 0.8));
      }
    } else {
      // Sculptural twisted skein along figure-8 torus knot curves
      for (let strand = 0; strand < 6; strand++) {
        const pts: THREE.Vector3[] = [];
        const offsetAngle = (strand / 6) * Math.PI * 2;
        for (let i = 0; i <= 72; i++) {
          const t = (i / 72) * Math.PI * 2;
          const x = (0.95 + 0.16 * Math.cos(3 * t + offsetAngle)) * Math.cos(t);
          const y = (1.18 + 0.14 * Math.sin(2 * t + offsetAngle)) * Math.sin(t);
          const z = 0.28 * Math.sin(3 * t + offsetAngle);
          pts.push(new THREE.Vector3(x, y, z));
        }
        const curve = new THREE.CatmullRomCurve3(pts, true);
        const tubeGeo = new THREE.TubeGeometry(curve, 84, 0.135, 12, true);
        geometries.push(tubeGeo);
        group.add(new THREE.Mesh(tubeGeo, yarnMat));
      }
    }

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTarget.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerTarget.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const handlePointerLeave = () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };
    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerleave", handlePointerLeave);

    const ro = new ResizeObserver(() => {
      if (!container || !renderer) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const timer = new THREE.Timer();
    timer.connect(document);

    const renderFrame = () => {
      timer.update();
      const elapsed = timer.getElapsed();

      // Smooth colour lerp whenever shade code changes
      yarnMat.uniforms.uColor.value.lerp(targetColorRef.current, 0.12);
      yarnMat.uniforms.uSecondary.value.lerp(targetSecondaryRef.current, 0.12);
      yarnMat.uniforms.uTime.value = elapsed;

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.08;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.08;
      yarnMat.uniforms.uPointer.value.set(pointerCurrent.x, pointerCurrent.y);

      if (!reducedMotion) {
        if (variant === "velvet-field") {
          group.rotation.x = pointerCurrent.y * 0.12;
          group.rotation.y = pointerCurrent.x * 0.12;
        } else if (variant === "squishy-roll") {
          group.rotation.y = elapsed * 0.75 + pointerCurrent.x * 0.5;
          group.rotation.x = Math.sin(elapsed * 1.4) * 0.25 + pointerCurrent.y * 0.35;
        } else {
          group.rotation.y = elapsed * 0.32 + pointerCurrent.x * 0.45;
          group.rotation.x = Math.sin(elapsed * 0.45) * 0.14 - pointerCurrent.y * 0.28;
        }
      }

      renderer?.render(scene, camera);
    };

    if (reducedMotion) {
      renderFrame();
    } else {
      renderer.setAnimationLoop(renderFrame);
    }

    return () => {
      renderer?.setAnimationLoop(null);
      timer.dispose();
      ro.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer?.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [variant, finish, reducedMotion, onWebGLError, colorHex, secondaryHex]);

  return <div ref={containerRef} className={`h-full w-full ${className}`} />;
}
