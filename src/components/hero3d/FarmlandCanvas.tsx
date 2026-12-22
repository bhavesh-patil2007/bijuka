'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { TIER_CONFIGS, type QualityTier } from '@/lib/qualityTier';

export interface Scene3DStats {
  tier: Exclude<QualityTier, 'LITE'>;
  drawCalls: number;
  triangles: number;
  cropInstances: number;
  particles: number;
  geometries: number;
}

interface FarmlandCanvasProps {
  tier: Exclude<QualityTier, 'LITE'>;
  dark: boolean;
  onStats?: (stats: Scene3DStats) => void;
  onContextLost?: () => void;
}

function terrainHeight(x: number, z: number): number {
  const rolling = Math.sin(x * 0.16) * 0.55 + Math.cos(z * 0.19) * 0.45;
  const furrows = Math.sin(x * 2.1 + Math.sin(z * 0.35) * 0.7) * 0.06;
  const terrace = Math.sin(z * 0.09 + x * 0.04) * 0.85;
  // Subtle valley in center so foreground headline stays airy
  const ridgeBoost = Math.min(1.6, Math.abs(x) * 0.045);
  return rolling + furrows + terrace + ridgeBoost - 1.1;
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 248, 210, 0.95)');
    grad.addColorStop(0.45, 'rgba(220, 245, 200, 0.45)');
    grad.addColorStop(1, 'rgba(220, 245, 200, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export default function FarmlandCanvas({
  tier,
  dark,
  onStats,
  onContextLost,
}: FarmlandCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const darkRef = useRef(dark);
  darkRef.current = dark;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const cfg = TIER_CONFIGS[tier];
    const width = Math.max(host.clientWidth, 1);
    const height = Math.max(host.clientHeight, 1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: cfg.antialias,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      onContextLost?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cfg.maxPixelRatio));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    host.appendChild(renderer.domElement);

    const handleLost = (e: Event) => {
      e.preventDefault();
      onContextLost?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleLost, false);

    const scene = new THREE.Scene();
    const fogColor = new THREE.Color(darkRef.current ? 0x07130c : 0xeaf2e5);
    const fog = new THREE.FogExp2(fogColor.getHex(), darkRef.current ? 0.042 : 0.036);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 85);
    camera.position.set(0, 3.3, 12.2);
    camera.lookAt(0, 0.2, -6);

    // Lighting — soft golden dawn over forest greens
    const hemi = new THREE.HemisphereLight(
      darkRef.current ? 0x86efac : 0xf4fae9,
      darkRef.current ? 0x0a1c12 : 0x2d5a34,
      darkRef.current ? 0.95 : 1.35
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(darkRef.current ? 0xffe4a3 : 0xfff3d1, darkRef.current ? 1.1 : 1.7);
    sun.position.set(8, 11, -6);
    scene.add(sun);

    // 1. Procedural Farmland Terrain (1 draw call)
    const terrainGeo = new THREE.PlaneGeometry(58, 44, cfg.terrainSegmentsX, cfg.terrainSegmentsZ);
    terrainGeo.rotateX(-Math.PI / 2);
    terrainGeo.translate(0, 0, -10);

    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(posAttr.count * 3);
    const colorTmp = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const y = terrainHeight(x, z);
      posAttr.setY(i, y);

      // Furrow stripe blending: rich forest green + warm sunlit ridge tint
      const stripe = (Math.sin(x * 2.1 + Math.sin(z * 0.35) * 0.7) + 1) * 0.5;
      const heightT = THREE.MathUtils.clamp((y + 2.4) / 4.2, 0, 1);

      if (darkRef.current) {
        colorTmp.setHSL(
          0.35 + stripe * 0.025,
          0.38 + heightT * 0.08,
          0.08 + heightT * 0.08 + stripe * 0.03
        );
      } else {
        colorTmp.setHSL(
          0.27 + (1 - stripe) * 0.06,
          0.34 + heightT * 0.08,
          0.31 + heightT * 0.14 + stripe * 0.05
        );
      }
      colors[i * 3] = colorTmp.r;
      colors[i * 3 + 1] = colorTmp.g;
      colors[i * 3 + 2] = colorTmp.b;
    }

    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
      flatShading: false,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrainMesh);

    // 2. Instanced Crops (1 draw call for all stalks!)
    // Simple tapered 3-sided blade/stalk geometry = minimal triangles, super crisp
    const stalkGeo = new THREE.ConeGeometry(0.085, 0.95, 3, 1);
    stalkGeo.translate(0, 0.475, 0);

    const cropMat = new THREE.MeshStandardMaterial({
      roughness: 0.78,
      metalness: 0.04,
      color: 0xffffff,
    });

    const crops = new THREE.InstancedMesh(stalkGeo, cropMat, cfg.cropInstances);
    crops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const rand = seededRandom(2027);
    const dummy = new THREE.Object3D();
    const cropColor = new THREE.Color();

    const baseData: Array<{
      x: number;
      y: number;
      z: number;
      scaleY: number;
      scaleXZ: number;
      rotY: number;
      phase: number;
    }> = [];

    for (let i = 0; i < cfg.cropInstances; i++) {
      // Spread across foreground and mid-hills along field rows
      const x = (rand() - 0.5) * 30;
      const z = 7 - rand() * 24;
      const y = terrainHeight(x, z) - 0.04;
      const scaleY = 0.65 + rand() * 0.75;
      const scaleXZ = 0.75 + rand() * 0.55;
      const rotY = rand() * Math.PI * 2;
      const phase = rand() * Math.PI * 2;

      baseData.push({ x, y, z, scaleY, scaleXZ, rotY, phase });

      dummy.position.set(x, y, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(scaleXZ, scaleY, scaleXZ);
      dummy.updateMatrix();
      crops.setMatrixAt(i, dummy.matrix);

      // Blend forest green & harvest wheat-gold stalks
      const golden = rand() > 0.68;
      if (golden) {
        cropColor.setHex(darkRef.current ? 0xcab058 : 0xd4a93a);
      } else {
        cropColor.setHex(darkRef.current ? 0x2f855a : 0x2b7a42);
      }
      crops.setColorAt(i, cropColor);
    }

    crops.instanceMatrix.needsUpdate = true;
    if (crops.instanceColor) crops.instanceColor.needsUpdate = true;
    scene.add(crops);

    // 3. Soft Floating Mist / Pollen Particles (1 draw call)
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(cfg.particleCount * 3);
    const pSpeed = new Float32Array(cfg.particleCount);
    const pPhase = new Float32Array(cfg.particleCount);

    for (let i = 0; i < cfg.particleCount; i++) {
      pPos[i * 3] = (rand() - 0.5) * 28;
      pPos[i * 3 + 1] = rand() * 6.5 - 0.2;
      pPos[i * 3 + 2] = 6 - rand() * 20;
      pSpeed[i] = 0.08 + rand() * 0.14;
      pPhase[i] = rand() * Math.PI * 2;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));

    const pTex = createSoftParticleTexture();
    const pMat = new THREE.PointsMaterial({
      map: pTex,
      size: tier === 'HIGH' ? 0.34 : 0.28,
      transparent: true,
      opacity: darkRef.current ? 0.42 : 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const clock = new THREE.Clock();
    let rafId = 0;
    let statsSent = false;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smooth pointer parallax
      const targetX = pointerRef.current.x * 0.9;
      const targetY = 3.3 - pointerRef.current.y * 0.38;
      camera.position.x += (targetX - camera.position.x) * 0.04;
      camera.position.y += (targetY - camera.position.y) * 0.04;
      camera.lookAt(pointerRef.current.x * 0.35, 0.25, -6);

      // Gentle wind sway on instanced crops
      for (let i = 0; i < cfg.cropInstances; i++) {
        const d = baseData[i];
        const sway = Math.sin(t * 1.45 + d.phase + d.x * 0.22) * 0.095;
        dummy.position.set(d.x, d.y, d.z);
        dummy.rotation.set(sway * 0.45, d.rotY, sway);
        dummy.scale.set(d.scaleXZ, d.scaleY, d.scaleXZ);
        dummy.updateMatrix();
        crops.setMatrixAt(i, dummy.matrix);
      }
      crops.instanceMatrix.needsUpdate = true;

      // Soft particle drift
      const arr = (pGeo.attributes.position as THREE.BufferAttribute).array as Float32Array;
      for (let i = 0; i < cfg.particleCount; i++) {
        arr[i * 3 + 1] += pSpeed[i] * 0.014;
        arr[i * 3] += Math.sin(t * 0.5 + pPhase[i]) * 0.0025;
        if (arr[i * 3 + 1] > 6.5) arr[i * 3 + 1] = -0.2;
      }
      pGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);

      if (!statsSent) {
        statsSent = true;
        const stats: Scene3DStats = {
          tier,
          drawCalls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          cropInstances: cfg.cropInstances,
          particles: cfg.particleCount,
          geometries: renderer.info.memory.geometries,
        };
        (window as unknown as { __BIJUKA_3D_STATS__?: Scene3DStats }).__BIJUKA_3D_STATS__ = stats;
        onStats?.(stats);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      terrainGeo.dispose();
      terrainMat.dispose();
      stalkGeo.dispose();
      cropMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      pTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [tier, dark, onStats, onContextLost]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
