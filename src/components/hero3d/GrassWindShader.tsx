'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface GrassWindShaderProps {
  imageUrl: string;
  onStats?: (stats: { drawCalls: number; triangles: number; fps: number }) => void;
  onContextLost?: () => void;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Subtle wind-sway UV displacement masked strictly to the bottom 40% (grass region).
 * Amplitude is capped under ~2px (0.0014 UV) so blades gently breathe without warping the horizon.
 */
const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uImageSize;
  varying vec2 vUv;

  vec2 coverUv(vec2 uv, vec2 res, vec2 img) {
    float rs = res.x / max(res.y, 1.0);
    float is = img.x / max(img.y, 1.0);
    vec2 scale = rs < is ? vec2(rs / is, 1.0) : vec2(1.0, is / rs);
    // Anchor at center-bottom so vivid grass stays visible
    vec2 offset = vec2((1.0 - scale.x) * 0.5, 0.0);
    return uv * scale + offset;
  }

  void main() {
    vec2 uv = coverUv(vUv, uResolution, uImageSize);

    // Mask: 0 above y=0.40, smoothly ramping to 1 at bottom grass edge (y=0.0)
    float mask = smoothstep(0.42, 0.04, vUv.y);
    float wave = sin(uv.x * 18.0 + uTime * 1.15) * 0.65
               + sin(uv.x * 34.0 - uTime * 0.8 + uv.y * 8.0) * 0.35;
    float swayX = wave * 0.0013 * mask; // < 2px on 1440px viewport
    float swayY = cos(uv.x * 14.0 + uTime * 0.9) * 0.0004 * mask;

    vec2 displaced = clamp(uv + vec2(swayX, swayY), vec2(0.001), vec2(0.999));
    vec4 color = texture2D(uTexture, displaced);
    // Fade overlay smoothly so sky above 42% stays untouched by the WebGL layer
    gl_FragColor = vec4(color.rgb, mask);
  }
`;

export default function GrassWindShader({
  imageUrl,
  onStats,
  onContextLost,
}: GrassWindShaderProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const width = Math.max(host.clientWidth, 1);
    const height = Math.max(host.clientHeight, 1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'low-power',
      });
    } catch {
      onContextLost?.();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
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
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTexture: { value: null as THREE.Texture | null },
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uImageSize: { value: new THREE.Vector2(1456, 819) },
    };

    const loader = new THREE.TextureLoader();
    let texRef: THREE.Texture | null = null;
    let ready = false;
    loader.load(
      imageUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        texRef = tex;
        uniforms.uTexture.value = tex;
        if (tex.image?.width && tex.image?.height) {
          uniforms.uImageSize.value.set(tex.image.width, tex.image.height);
        }
        ready = true;
      },
      undefined,
      () => onContextLost?.()
    );

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    scene.add(new THREE.Mesh(geo, mat));

    const onResize = () => {
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      uniforms.uResolution.value.set(w, h);
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', onResize, { passive: true });

    let rafId = 0;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let isPaused = false;
    let start = performance.now();
    let frameCount = 0;
    let fpsAccum = 0;
    let lastTime = performance.now();
    let lastReport = performance.now();

    const animate = (now: number) => {
      if (isPaused) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      if (!ready) return;

      uniforms.uTime.value = (now - start) * 0.001;
      renderer.render(scene, camera);

      if (onStats) {
        frameCount += 1;
        fpsAccum += dt;
        if (now - lastReport >= 600) {
          onStats({
            drawCalls: renderer.info.render.calls,
            triangles: renderer.info.render.triangles,
            fps: Math.round(frameCount / Math.max(fpsAccum, 0.001)),
          });
          frameCount = 0;
          fpsAccum = 0;
          lastReport = now;
        }
      }
    };

    const syncLoop = () => {
      const shouldRun = isInView && isTabVisible;
      if (shouldRun && isPaused) {
        isPaused = false;
        lastTime = performance.now();
        start = performance.now() - uniforms.uTime.value * 1000;
        rafId = requestAnimationFrame(animate);
      } else if (!shouldRun && !isPaused) {
        isPaused = true;
        cancelAnimationFrame(rafId);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        syncLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(host);

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    rafId = requestAnimationFrame(animate);

    return () => {
      isPaused = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleLost);
      geo.dispose();
      mat.dispose();
      texRef?.dispose();
      renderer.renderLists.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [imageUrl, onStats, onContextLost]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
