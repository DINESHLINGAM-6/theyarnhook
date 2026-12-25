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
  lighting?: "daylight" | "warm";
  collectionName?: string;
  shadeCode?: string;
  reducedMotion?: boolean;
  onWebGLError?: () => void;
  className?: string;
}

/**
 * Generates high-resolution seamless multi-ply criss-cross wool albedo & bump textures.
 * Simulates dense overlapping twisted yarn courses wrapping the upper & lower cones of a real bullet skein.
 */
const skeinCanvasCache = new Map<
  YarnFinish,
  { albedoCanvas: HTMLCanvasElement; bumpCanvas: HTMLCanvasElement }
>();

function createSkeinWoolTextures(finish: YarnFinish) {
  let cached = skeinCanvasCache.get(finish);
  if (!cached) {
    const w = 512;
    const h = 256;

    const albedoCanvas = document.createElement("canvas");
    albedoCanvas.width = w;
    albedoCanvas.height = h;
    const aCtx = albedoCanvas.getContext("2d")!;

    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = w;
    bumpCanvas.height = h;
    const bCtx = bumpCanvas.getContext("2d")!;

    const aImg = aCtx.createImageData(w, h);
    const bImg = bCtx.createImageData(w, h);
    const aData = aImg.data;
    const bData = bImg.data;

    const hash = (x: number, y: number) => {
      const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    const courseFreqU = finish === "chenille" ? 16 : finish === "chunky-puff" ? 18 : 24;
    const plySubFreq = finish === "chenille" ? 2.2 : finish === "chunky-puff" ? 3.0 : 3.8;
    const tiltSlope = finish === "chenille" ? 2.8 : 3.4;
    const fuzzAmp = finish === "chenille" ? 0.22 : finish === "chunky-puff" ? 0.14 : 0.09;

    for (let y = 0; y < h; y++) {
      const v = y / h; // 0 bottom cap -> 0.5 waist -> 1 top cap
      const distFromWaist = Math.abs(v - 0.5) * 2; // 0 waist .. 1 poles
      for (let x = 0; x < w; x++) {
        const u = x / w;
        const idx = (y * w + x) * 4;

        const diagA = (u * courseFreqU + v * tiltSlope + Math.sin(v * Math.PI * 2) * 0.18) * Math.PI * 2;
        const diagB = (u * courseFreqU - v * tiltSlope + Math.cos(u * Math.PI * 4) * 0.10) * Math.PI * 2;

        const strandA = Math.pow(Math.abs(Math.sin(diagA)), 0.62);
        const strandB = Math.pow(Math.abs(Math.sin(diagB)), 0.62);
        const crossWeight = 0.5 + 0.5 * Math.sin(u * Math.PI * 6 + v * Math.PI * 5);
        const bundleRidge = Math.max(
          strandA * (0.72 + 0.28 * crossWeight),
          strandB * (0.72 + 0.28 * (1 - crossWeight)),
        );

        const subTwist = Math.pow(Math.abs(Math.sin((u * 52 + v * 16) * Math.PI * plySubFreq)), 0.68);
        const filament = (hash(Math.floor(u * 380 + v * 52), Math.floor(v * 220)) - 0.5) * fuzzAmp * 2;

        const combinedRelief = bundleRidge * 0.72 + subTwist * 0.28 + filament * 0.38;
        const heightVal = Math.max(0, Math.min(255, Math.round(combinedRelief * 255)));
        bData[idx] = heightVal;
        bData[idx + 1] = heightVal;
        bData[idx + 2] = heightVal;
        bData[idx + 3] = 255;

        const poleShade = 1.0 - Math.pow(distFromWaist, 4.5) * 0.22;
        const creaseAo = 0.58 + bundleRidge * 0.30 + subTwist * 0.12 + filament * 0.12;
        const lum = Math.max(0, Math.min(255, Math.round(creaseAo * poleShade * 255)));
        aData[idx] = lum;
        aData[idx + 1] = lum;
        aData[idx + 2] = lum;
        aData[idx + 3] = 255;
      }
    }

    aCtx.putImageData(aImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
    cached = { albedoCanvas, bumpCanvas };
    skeinCanvasCache.set(finish, cached);
  }

  const albedoMap = new THREE.CanvasTexture(cached.albedoCanvas);
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(cached.bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = 4;

  return { albedoMap, bumpMap };
}

/**
 * Generates a draped velvet-chenille linear fiber texture for velvet-field shader backdrops.
 */
function createVelvetPlaneTextures() {
  const w = 512;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const v = y / h;
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const i = (y * w + x) * 4;
      const wales = Math.pow(Math.abs(Math.sin((u * 12 + v * 2) * Math.PI)), 0.5);
      const val = Math.round((0.64 + wales * 0.36) * 255);
      d[i] = val;
      d[i + 1] = val;
      d[i + 2] = val;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  return { albedoMap: map, bumpMap: map };
}

interface BellyBandTheme {
  bg: string;
  bandAccent: string;
  titleColor: string;
  brandColor: string;
  subColor: string;
  collectionTitle: string;
  isItalicScript: boolean;
  specLine: string;
  defaultCode: string;
}

function resolveBandTheme(finish: YarnFinish, collectionName?: string, shadeCode?: string): BellyBandTheme {
  const nameLower = (collectionName ?? "").toLowerCase();
  const isPlush = finish === "chenille" || nameLower.includes("plush");
  const isCottonCandy = nameLower.includes("cotton candy");
  const isMilkCotton = nameLower.includes("milk cotton");
  const isSouffle = finish === "chunky-puff" || nameLower.includes("souff");
  const isMilka = finish === "cotton" || nameLower.includes("milka");

  if (isPlush) {
    return {
      bg: "#2B183B",
      bandAccent: "#3A2250",
      titleColor: "#E8CB72",
      brandColor: "#FAF2E8",
      subColor: "#E8A6B4",
      collectionTitle: "PLUSH",
      isItalicScript: false,
      specLine: `GLITTER CHENILLE · ${shadeCode ?? "PLX003"}`,
      defaultCode: "PLX003",
    };
  }
  if (isCottonCandy) {
    return {
      bg: "#FCE4EE",
      bandAccent: "#F5CEDF",
      titleColor: "#5A1231",
      brandColor: "#4A1024",
      subColor: "#7A233E",
      collectionTitle: "Cotton Candy",
      isItalicScript: true,
      specLine: `SPUN PASTEL YARN · ${shadeCode ?? "CCD001"}`,
      defaultCode: "CCD001",
    };
  }
  if (isMilkCotton) {
    return {
      bg: "#E3F2EB",
      bandAccent: "#CCE5D9",
      titleColor: "#17382C",
      brandColor: "#17382C",
      subColor: "#2F6652",
      collectionTitle: "Milk Cotton",
      isItalicScript: false,
      specLine: `5-PLY AMIGURUMI COTTON · ${shadeCode ?? "IMC001"}`,
      defaultCode: "IMC001",
    };
  }
  if (isSouffle) {
    return {
      bg: "#F5ECEA",
      bandAccent: "#EADAD6",
      titleColor: "#5C3D28",
      brandColor: "#4A2E20",
      subColor: "#6B4E3D",
      collectionTitle: "Soufflé",
      isItalicScript: true,
      specLine: `LOWPILL CHUNKY YARN · ${shadeCode ?? "SOU009"}`,
      defaultCode: "SOU009",
    };
  }
  if (isMilka) {
    return {
      bg: "#88CAE2",
      bandAccent: "#76BDDA",
      titleColor: "#26333B",
      brandColor: "#202A30",
      subColor: "#2B3A42",
      collectionTitle: "Milka",
      isItalicScript: true,
      specLine: `SOFT ANTIPILL YARN · ${shadeCode ?? "MLA005"}`,
      defaultCode: "MLA005",
    };
  }
  return {
    bg: "#F3EED6",
    bandAccent: "#EBE3C2",
    titleColor: "#231A14",
    brandColor: "#2D211A",
    subColor: "#4B3C32",
    collectionTitle: collectionName && collectionName !== "Desire" ? collectionName : "Desire",
    isItalicScript: true,
    specLine: `MERINO SILK & ACRYLIC · ${shadeCode ?? "DSR067"}`,
    defaultCode: "DSR067",
  };
}

/**
 * Creates a crisp 1024x320 paper belly band CanvasTexture with collection branding,
 * micro-paper grain, subtle top/bottom edge shadow seams, and the studio seal.
 */
function createBellyBandTexture(
  finish: YarnFinish,
  collectionName?: string,
  shadeCode?: string,
) {
  const w = 1024;
  const h = 320;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const theme = resolveBandTheme(finish, collectionName, shadeCode);

  const draw = (markImg?: HTMLImageElement) => {
    // Soft paper studio backdrop gradient horizontally so cylinder wrap looks lit
    const bgGrad = ctx.createLinearGradient(0, 0, w, 0);
    bgGrad.addColorStop(0, theme.bandAccent);
    bgGrad.addColorStop(0.22, theme.bg);
    bgGrad.addColorStop(0.5, theme.bg);
    bgGrad.addColorStop(0.78, theme.bg);
    bgGrad.addColorStop(1, theme.bandAccent);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle tonal paper polka-dots matching the authentic Desire/Studio sleeves
    ctx.fillStyle = theme.titleColor === "#E8CB72" ? "rgba(255,245,230,0.045)" : "rgba(255,255,255,0.22)";
    for (let ry = 18; ry < h; ry += 34) {
      for (let rx = (ry % 68 === 18 ? 16 : 32); rx < w; rx += 36) {
        ctx.beginPath();
        ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle paper edge crease shadows at top & bottom rims
    const topRim = ctx.createLinearGradient(0, 0, 0, 14);
    topRim.addColorStop(0, "rgba(20,12,8,0.16)");
    topRim.addColorStop(1, "rgba(20,12,8,0)");
    ctx.fillStyle = topRim;
    ctx.fillRect(0, 0, w, 14);

    const botRim = ctx.createLinearGradient(0, h - 14, 0, h);
    botRim.addColorStop(0, "rgba(20,12,8,0)");
    botRim.addColorStop(1, "rgba(20,12,8,0.18)");
    ctx.fillStyle = botRim;
    ctx.fillRect(0, h - 14, w, 14);

    // Front face centered around u = 0.5 (x = 512)
    // Back seam care icons / yarn weight specs centered around u = 0.0 / 1.0 (x = 80 and x = 944)
    const cx = w * 0.5;

    // Header mini seal + "THE YARN HOOK · BENGALURU STUDIO"
    if (markImg) {
      ctx.drawImage(markImg, cx - 126, 26, 44, 44);
    } else {
      ctx.beginPath();
      ctx.arc(cx - 104, 48, 17, 0, Math.PI * 2);
      ctx.fillStyle = "#E6828E";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#F4B8BF";
      ctx.stroke();
    }

    ctx.textAlign = "left";
    ctx.fillStyle = theme.brandColor;
    ctx.font = "700 18px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText("THE YARN HOOK", cx - 72, 46);

    ctx.fillStyle = theme.titleColor === "#E8CB72" ? "#E8CB72" : "#B03245";
    ctx.font = "600 13px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText("BENGALURU STUDIO", cx - 72, 65);

    // Main Collection Display Title
    ctx.textAlign = "center";
    ctx.fillStyle = theme.titleColor;
    if (theme.collectionTitle === "PLUSH") {
      ctx.font = "700 62px Georgia, 'Times New Roman', serif";
      ctx.fillText("PLUSH", cx, 146);
      ctx.fillStyle = "#F4A4B3";
      ctx.font = "italic 700 36px Georgia, 'Times New Roman', serif";
      ctx.fillText("Luxe", cx, 192);
    } else {
      ctx.font = `${theme.isItalicScript ? "italic " : ""}700 ${theme.collectionTitle.length > 6 ? 76 : 86}px Georgia, 'Times New Roman', serif`;
      ctx.fillText(theme.collectionTitle, cx, 172);
    }

    // Spec line & shade code
    ctx.fillStyle = theme.subColor;
    ctx.font = "600 16px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText(theme.specLine, cx, 266);

    // Subtle care / weight stamps on rear side of label (visible when user drags 180 deg)
    ctx.textAlign = "center";
    ctx.fillStyle = theme.subColor;
    ctx.font = "700 15px system-ui, -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText("100g · SMALL-BATCH DYED IN INDIA", w * 0.14, 152);
    ctx.fillText("HAND WASH COOL · DRY FLAT", w * 0.14, 178);
    ctx.fillText("CROCHET & KNITTING", w * 0.86, 152);
    ctx.fillText("www.theyarnhook.in", w * 0.86, 178);
  };

  draw();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  // Progressively stamp the crisp circular brand mark onto the paper band once loaded
  const mark = new Image();
  mark.onload = () => {
    draw(mark);
    texture.needsUpdate = true;
  };
  mark.src = finish === "chenille" ? "/brand/logo-mark-dark.png" : "/brand/logo-mark.png";

  return texture;
}

/**
 * Evaluates the sculpted hourglass bullet skein outer radius at height y in [-1.10, +1.10].
 * Matches the full plump lobes and center waist pinch of the Desire/Studio yarn skeins.
 */
function skeinProfileRadius(y: number, scaleXZ = 1.0): number {
  const ny = Math.max(-1, Math.min(1, y / 1.12)); // -1 bottom .. 0 waist .. +1 top
  const absY = Math.abs(ny);

  // Rounded base & top end-caps using smooth super-elliptical rolloff near poles
  let baseR: number;
  if (absY < 0.27) {
    // Center waist gripped behind paper sleeve
    const t = absY / 0.27;
    baseR = 0.525 + 0.025 * (t * t);
  } else {
    // Bulging shoulders arching smoothly to top/bottom dome caps
    const shoulderT = (absY - 0.27) / 0.73; // 0 at waist edge -> 1 at pole tip
    const arch = Math.sin(shoulderT * Math.PI * 0.5);
    const crownDrop = Math.pow(shoulderT, 2.35);
    // Slight flatter bottom than top so it stands upright cleanly on a shelf
    const poleFactor = ny < 0 && shoulderT > 0.7 ? Math.pow((shoulderT - 0.7) / 0.3, 1.8) * 0.12 : 0;
    baseR = 0.55 + 0.128 * Math.sin(shoulderT * Math.PI * 0.78) - 0.59 * crownDrop * (0.88 + 0.12 * arch) - poleFactor;
  }

  return Math.max(0.001, baseR * scaleXZ);
}

/**
 * Builds the main sculpted bullet skein body geometry with subtle corded vertex displacement
 * along upper & lower exposed yarn shoulders so silhouette edges look organically strand-wrapped,
 * while staying smoothly tucked beneath the waist paper sleeve.
 */
function buildSculptedSkeinBodyGeometry(scaleXZ = 1.0): THREE.BufferGeometry {
  const segR = 96;
  const segH = 88;
  const geo = new THREE.CylinderGeometry(1, 1, 2.24, segR, segH, false);
  const pos = geo.getAttribute("position");
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const y = v.y;
    const angle = Math.atan2(v.z, v.x);
    const rProfile = skeinProfileRadius(y, scaleXZ);

    // Ramp cord relief strictly outside the belly band edge (|y| > 0.30) so paper sleeve rim stays razor clean
    const exposedShoulder = Math.max(0, Math.min(1, (Math.abs(y) - 0.31) / 0.18));
    const taperTop = 1 - Math.max(0, (Math.abs(y) - 0.94) / 0.18);
    const cordRipple =
      Math.abs(Math.sin(angle * 11 + y * 5.0)) * 0.015 * exposedShoulder * taperTop;
    const finalR = Math.max(0, v.x === 0 && v.z === 0 ? 0 : rProfile + cordRipple);

    const radialLen = Math.hypot(v.x, v.z);
    if (radialLen > 0.001) {
      pos.setX(i, (v.x / radialLen) * finalR);
      pos.setZ(i, (v.z / radialLen) * finalR);
    }

    const waistShadow = 1.0 - 0.16 * Math.exp(-Math.pow((Math.abs(y) - 0.305) / 0.06, 2));
    const poleAo = 1.0 - Math.pow(Math.min(1, Math.abs(y) / 1.12), 5.0) * 0.28;
    const ao = Math.max(0.5, Math.min(1.0, (0.88 + cordRipple * 3.0) * waistShadow * poleAo));
    colors[i * 3] = ao;
    colors[i * 3 + 1] = ao;
    colors[i * 3 + 2] = ao;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the gently contoured paper studio belly band hugging the cinched center waist.
 * Explicitly assigns cylindrical UVs so u = 0.5 ("THE YARN HOOK · Desire/...") faces straight toward +Z camera.
 */
function buildBellyBandGeometry(scaleXZ = 1.0): THREE.BufferGeometry {
  const segR = 96;
  const segH = 20;
  const bandHalfH = 0.295;
  const geo = new THREE.CylinderGeometry(1, 1, bandHalfH * 2, segR, segH, true);
  const pos = geo.getAttribute("position");
  const uv = geo.getAttribute("uv");

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const radial = Math.hypot(x, z);
    if (radial > 0.001) {
      // Exact seam-safe azimuthal mapping where x=0, z=+r gives u = 0.5 facing the camera
      const u = Math.atan2(x, z) / (Math.PI * 2) + 0.5;
      uv.setX(i, u);
      const t = y / bandHalfH;
      // Sit comfortably outside the waist strands so the sleeve rims are completely crisp
      const r = (0.556 + 0.032 * (t * t)) * scaleXZ;
      pos.setX(i, (x / radial) * r);
      pos.setZ(i, (z / radial) * r);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a soft elliptical studio contact shadow plane sitting just below the skein bottom.
 */
function createShadowPlane(): { mesh: THREE.Mesh; texture: THREE.CanvasTexture; mat: THREE.MeshBasicMaterial } {
  const s = 256;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(s / 2, s / 2, s * 0.08, s / 2, s / 2, s * 0.48);
  grad.addColorStop(0, "rgba(38, 22, 18, 0.24)");
  grad.addColorStop(0.55, "rgba(38, 22, 18, 0.09)");
  grad.addColorStop(1, "rgba(38, 22, 18, 0.0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, s, s);

  const texture = new THREE.CanvasTexture(c);
  const geo = new THREE.PlaneGeometry(1.75, 1.45);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, -1.14, 0);
  return { mesh, texture, mat };
}

export default function ProceduralYarnCanvas({
  colorHex,
  variant = "skein",
  finish = "merino-silk",
  lighting = "daylight",
  collectionName,
  shadeCode,
  reducedMotion = false,
  onWebGLError,
  className = "",
}: ProceduralYarnCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetColorRef = useRef(new THREE.Color(colorHex));
  const targetKeyLightRef = useRef(new THREE.Color(lighting === "warm" ? 0xffcb8a : 0xfffaf3));
  const targetRimLightRef = useRef(new THREE.Color(lighting === "warm" ? 0xffe4b8 : 0xfff1f4));
  const onWebGLErrorRef = useRef(onWebGLError);
  const bandMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const bandTexRef = useRef<THREE.CanvasTexture | null>(null);
  const latestBandRef = useRef({ collectionName, shadeCode });

  useEffect(() => {
    onWebGLErrorRef.current = onWebGLError;
  }, [onWebGLError]);

  useEffect(() => {
    latestBandRef.current = { collectionName, shadeCode };
    const mat = bandMatRef.current;
    if (!mat) return;
    const nextTex = createBellyBandTexture(finish, collectionName, shadeCode);
    const prevTex = bandTexRef.current;
    mat.map = nextTex;
    mat.needsUpdate = true;
    bandTexRef.current = nextTex;
    prevTex?.dispose();
  }, [finish, collectionName, shadeCode]);

  useEffect(() => {
    targetColorRef.current.set(colorHex);
  }, [colorHex]);

  useEffect(() => {
    targetKeyLightRef.current.set(lighting === "warm" ? 0xffcb8a : 0xfffaf3);
    targetRimLightRef.current.set(lighting === "warm" ? 0xffe4b8 : 0xfff1f4);
  }, [lighting]);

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

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      onWebGLErrorRef.current?.();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    if (variant === "velvet-field") {
      camera.position.set(0, 0.12, 2.5);
    } else {
      camera.position.set(0, 0.24, 4.35);
      camera.lookAt(0, -0.02, 0);
    }

    // Crisp bright e-commerce daylight studio lighting matching upright full-skein product photos
    const keyLight = new THREE.DirectionalLight(0xfffaf3, 2.45);
    keyLight.position.set(-2.4, 3.6, 4.2);
    scene.add(keyLight);

    const fillHemi = new THREE.HemisphereLight(0xffffff, 0x9b8075, 1.45);
    scene.add(fillHemi);

    const rimLight = new THREE.DirectionalLight(0xfff1f4, 1.15);
    rimLight.position.set(3.1, 0.8, -2.5);
    scene.add(rimLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const initialColor = targetColorRef.current.clone();
    const sheenTint = initialColor.clone().lerp(new THREE.Color(0xffffff), 0.42);
    const sheenWeight: Record<YarnFinish, number> = {
      "merino-silk": 0.78,
      cotton: 0.35,
      "chunky-puff": 0.88,
      chenille: 0.96,
    };

    const texPair =
      variant === "velvet-field" ? createVelvetPlaneTextures() : createSkeinWoolTextures(finish);
    textures.push(texPair.albedoMap, texPair.bumpMap);

    if (variant === "velvet-field") {
      texPair.albedoMap.repeat.set(6, 4);
      texPair.bumpMap.repeat.set(6, 4);
    } else {
      texPair.albedoMap.repeat.set(2, 1);
      texPair.bumpMap.repeat.set(2, 1);
    }

    const yarnMat = new THREE.MeshPhysicalMaterial({
      color: initialColor,
      map: texPair.albedoMap,
      bumpMap: texPair.bumpMap,
      bumpScale: finish === "chenille" ? 0.055 : finish === "chunky-puff" ? 0.048 : 0.038,
      roughness: finish === "cotton" ? 0.88 : 0.94,
      metalness: 0.0,
      sheen: sheenWeight[finish],
      sheenRoughness: 0.68,
      sheenColor: sheenTint,
      vertexColors: true,
    });
    const fuzzRimStrength =
      finish === "chenille" ? 0.34 : finish === "chunky-puff" ? 0.24 : finish === "merino-silk" ? 0.18 : 0.09;
    yarnMat.customProgramCacheKey = () => `yarn-fresnel-${finish}`;
    yarnMat.onBeforeCompile = (shader) => {
      shader.uniforms.uFuzzRim = { value: fuzzRimStrength };
      shader.uniforms.uRimTint = { value: sheenTint.clone() };
      yarnMat.userData.shader = shader;
      shader.fragmentShader =
        "uniform float uFuzzRim;\nuniform vec3 uRimTint;\n" + shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        vec3 yViewDir = normalize(vViewPosition);
        float yFresnel = pow(1.0 - max(dot(normalize(normal), yViewDir), 0.0), 3.0);
        outgoingLight += uRimTint * yFresnel * uFuzzRim;
        #include <opaque_fragment>
        `,
      );
    };
    materials.push(yarnMat);

    const group = new THREE.Group();
    scene.add(group);

    if (variant === "velvet-field") {
      const planeGeo = new THREE.PlaneGeometry(4.6, 3.4, 72, 72);
      const pos = planeGeo.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        pos.setZ(i, Math.sin(px * 2.1 + py * 1.4) * 0.14 + Math.cos(py * 2.6) * 0.08);
      }
      planeGeo.computeVertexNormals();
      const colors = new Float32Array(pos.count * 3).fill(0.92);
      planeGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      geometries.push(planeGeo);
      group.add(new THREE.Mesh(planeGeo, yarnMat));
    } else {
      // Sculpted 3D Bullet Yarn Skein + Crossed Surface Yarn Strands + Studio Paper Belly Band
      const plumpFactor = finish === "chunky-puff" || variant === "squishy-roll" ? 1.02 : 0.94;

      // 1) Primary multi-ply wound bullet body
      const bodyGeo = buildSculptedSkeinBodyGeometry(plumpFactor);
      geometries.push(bodyGeo);
      group.add(new THREE.Mesh(bodyGeo, yarnMat));

      // 2) Fine intersecting figure-8 wool cords hugging upper & lower domes while tucking smoothly INSIDE paper sleeve
      const strandCount = 28;
      const cordRadius = finish === "chunky-puff" ? 0.024 : 0.020;
      for (let s = 0; s < strandCount; s++) {
        const phase = (s / strandCount) * Math.PI * 2;
        const dirSign = s % 2 === 0 ? 1 : -1; // Alternating left/right crossing sheaves like real yarn wind
        const pts: THREE.Vector3[] = [];
        const steps = 68;
        for (let i = 0; i <= steps; i++) {
          const t = (i / steps) * Math.PI * 2;
          const sy = Math.sin(t) * 1.085;
          // Smooth tuck inside belly band zone (|y| <= 0.34) so zero cords pierce through the paper sleeve edge!
          const bandMask = Math.max(0, Math.min(1, (Math.abs(sy) - 0.28) / 0.14));
          const offset = -0.028 * (1 - bandMask) + 0.006 * bandMask;
          const rSurface = skeinProfileRadius(sy, plumpFactor) + offset;
          const swirlAngle = phase + dirSign * sy * 0.72 + Math.sin(t * 2) * 0.1;
          pts.push(
            new THREE.Vector3(
              Math.cos(swirlAngle) * rSurface,
              sy,
              Math.sin(swirlAngle) * rSurface,
            ),
          );
        }
        const curve = new THREE.CatmullRomCurve3(pts, true);
        const tubeGeo = new THREE.TubeGeometry(curve, 76, cordRadius, 8, true);
        const pos = tubeGeo.getAttribute("position");
        const colors = new Float32Array(pos.count * 3);
        const vv = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          vv.fromBufferAttribute(pos, i);
          const waistAo = 1.0 - 0.14 * Math.exp(-Math.pow((Math.abs(vv.y) - 0.305) / 0.07, 2));
          const ao = Math.max(0.6, Math.min(1.0, 0.94 * waistAo));
          colors[i * 3] = ao;
          colors[i * 3 + 1] = ao;
          colors[i * 3 + 2] = ao;
        }
        tubeGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        geometries.push(tubeGeo);
        group.add(new THREE.Mesh(tubeGeo, yarnMat));
      }

      // 3) Wrapped Studio Paper Belly Band ("THE YARN HOOK · Desire / Milka / Souffle / PLUSH Luxe")
      const bandTex = createBellyBandTexture(
        finish,
        latestBandRef.current.collectionName,
        latestBandRef.current.shadeCode,
      );
      bandTexRef.current = bandTex;
      const bandMat = new THREE.MeshStandardMaterial({
        map: bandTex,
        roughness: 0.72,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });
      bandMatRef.current = bandMat;
      materials.push(bandMat);
      const bandGeo = buildBellyBandGeometry(plumpFactor);
      geometries.push(bandGeo);
      group.add(new THREE.Mesh(bandGeo, bandMat));

      // 4) Soft stationary studio floor shadow under the skein base
      const shadow = createShadowPlane();
      geometries.push(shadow.mesh.geometry);
      materials.push(shadow.mat);
      textures.push(shadow.texture);
      scene.add(shadow.mesh);
    }

    // Smooth interactive orbit drag + pointer parallax
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragRotY = 0;
    let dragRotX = 0;

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      canvas.style.cursor = "grabbing";
    };
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTarget.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerTarget.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      if (isDragging) {
        dragRotY += (e.clientX - dragStartX) * 0.012;
        dragRotX = Math.max(-0.75, Math.min(0.75, dragRotX + (e.clientY - dragStartY) * 0.009));
        dragStartX = e.clientX;
        dragStartY = e.clientY;
      }
    };
    const handlePointerUp = () => {
      isDragging = false;
      canvas.style.cursor = "grab";
    };
    const handlePointerLeave = () => {
      isDragging = false;
      canvas.style.cursor = "grab";
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    canvas.style.cursor = "grab";
    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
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

    const whiteCol = new THREE.Color(0xffffff);
    let inView = true;

    const renderFrame = () => {
      if (!inView || document.hidden) return;
      timer.update();
      const elapsed = timer.getElapsed();

      yarnMat.color.lerp(targetColorRef.current, 0.14);
      const desiredSheen = targetColorRef.current.clone().lerp(whiteCol, 0.42);
      yarnMat.sheenColor?.lerp(desiredSheen, 0.14);
      keyLight.color.lerp(targetKeyLightRef.current, 0.1);
      rimLight.color.lerp(targetRimLightRef.current, 0.1);
      const compiledShader = yarnMat.userData.shader as
        | { uniforms?: { uRimTint?: { value: THREE.Color } } }
        | undefined;
      compiledShader?.uniforms?.uRimTint?.value.lerp(desiredSheen, 0.14);

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.08;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.08;

      if (!reducedMotion) {
        if (variant === "velvet-field") {
          group.rotation.x = pointerCurrent.y * 0.10;
          group.rotation.y = pointerCurrent.x * 0.10;
        } else if (variant === "squishy-roll") {
          const squish = 1 + Math.sin(elapsed * 2.1) * 0.032;
          group.scale.set(1 / Math.sqrt(squish), squish, 1 / Math.sqrt(squish));
          group.rotation.y = dragRotY + Math.sin(elapsed * 0.65) * 0.24 + pointerCurrent.x * 0.35;
          group.rotation.x = dragRotX + 0.06 + Math.sin(elapsed * 1.1) * 0.06 - pointerCurrent.y * 0.22;
        } else {
          // Gentle turntable showcase rock around front-facing label (+ full 360 drag orbit)
          group.rotation.y = dragRotY + Math.sin(elapsed * 0.5) * 0.22 + pointerCurrent.x * 0.38;
          group.rotation.x = dragRotX + 0.08 + Math.sin(elapsed * 0.38) * 0.04 - pointerCurrent.y * 0.18;
        }
      }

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
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      container.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      bandTexRef.current?.dispose();
      bandTexRef.current = null;
      bandMatRef.current = null;
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer?.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, [variant, finish, reducedMotion]);

  return <div ref={containerRef} className={`h-full w-full ${className}`} />;
}
