export type QualityTier = 'HIGH' | 'MEDIUM' | 'LITE';

export interface QualityReport {
  tier: QualityTier;
  reasons: string[];
  saveData: boolean;
  reducedMotion: boolean;
  deviceMemory: number | null;
  hardwareConcurrency: number | null;
  webglSupported: boolean;
  overridden: boolean;
}

export const TIER_STORAGE_KEY = 'bijuka_quality_override';

export interface TierConfig {
  terrainSegmentsX: number;
  terrainSegmentsZ: number;
  cropInstances: number;
  particleCount: number;
  maxPixelRatio: number;
  antialias: boolean;
}

export const TIER_CONFIGS: Record<Exclude<QualityTier, 'LITE'>, TierConfig> = {
  HIGH: {
    terrainSegmentsX: 52,
    terrainSegmentsZ: 38,
    cropInstances: 320,
    particleCount: 96,
    maxPixelRatio: 1.25,
    antialias: true,
  },
  MEDIUM: {
    terrainSegmentsX: 32,
    terrainSegmentsZ: 24,
    cropInstances: 140,
    particleCount: 45,
    maxPixelRatio: 1.0,
    antialias: false,
  },
};

function checkWebGL(): { supported: boolean; softwareRenderer: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, softwareRenderer: false };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { powerPreference: 'low-power' }) ||
      canvas.getContext('webgl', { powerPreference: 'low-power' }) ||
      canvas.getContext('experimental-webgl');

    if (!gl) {
      return { supported: false, softwareRenderer: false };
    }

    const webgl = gl as WebGLRenderingContext;
    let softwareRenderer = false;
    const debugInfo = webgl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = String(webgl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
      softwareRenderer = /swiftshader|llvmpipe|software/.test(renderer);
    }

    // Explicitly lose context so we don't consume a browser WebGL slot
    const lose = webgl.getExtension('WEBGL_lose_context');
    lose?.loseContext();

    return { supported: true, softwareRenderer };
  } catch {
    return { supported: false, softwareRenderer: false };
  }
}

export function detectQualityTier(): QualityReport {
  if (typeof window === 'undefined') {
    return {
      tier: 'LITE',
      reasons: ['ssr'],
      saveData: false,
      reducedMotion: false,
      deviceMemory: null,
      hardwareConcurrency: null,
      webglSupported: false,
      overridden: false,
    };
  }

  const savedOverride = window.localStorage.getItem(TIER_STORAGE_KEY);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
  const saveData = Boolean(conn?.saveData);
  const memRaw = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  const deviceMemory = typeof memRaw === 'number' ? memRaw : null;
  const cpuRaw = navigator.hardwareConcurrency;
  const hardwareConcurrency = typeof cpuRaw === 'number' ? cpuRaw : null;
  const webgl = checkWebGL();

  const reasons: string[] = [];

  if (savedOverride === 'LITE') {
    return {
      tier: 'LITE',
      reasons: ['user_override_lite'],
      saveData,
      reducedMotion,
      deviceMemory,
      hardwareConcurrency,
      webglSupported: webgl.supported,
      overridden: true,
    };
  }

  if (reducedMotion) {
    reasons.push('prefers-reduced-motion');
    return {
      tier: 'LITE',
      reasons,
      saveData,
      reducedMotion,
      deviceMemory,
      hardwareConcurrency,
      webglSupported: webgl.supported,
      overridden: false,
    };
  }

  if (saveData) {
    reasons.push('save-data');
    return {
      tier: 'LITE',
      reasons,
      saveData,
      reducedMotion,
      deviceMemory,
      hardwareConcurrency,
      webglSupported: webgl.supported,
      overridden: false,
    };
  }

  if (!webgl.supported) {
    reasons.push('no-webgl');
    return {
      tier: 'LITE',
      reasons,
      saveData,
      reducedMotion,
      deviceMemory,
      hardwareConcurrency,
      webglSupported: false,
      overridden: false,
    };
  }

  if (deviceMemory !== null && deviceMemory <= 4) {
    reasons.push(`low-memory:${deviceMemory}gb`);
    return {
      tier: 'LITE',
      reasons,
      saveData,
      reducedMotion,
      deviceMemory,
      hardwareConcurrency,
      webglSupported: true,
      overridden: false,
    };
  }

  if (hardwareConcurrency !== null && hardwareConcurrency <= 4) {
    reasons.push(`low-cpu:${hardwareConcurrency}cores`);
    return {
      tier: 'LITE',
      reasons,
      saveData,
      reducedMotion,
      deviceMemory,
      hardwareConcurrency,
      webglSupported: true,
      overridden: false,
    };
  }

  const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const isSmallScreen = window.innerWidth < 1024;
  const isPhoneViewport = window.innerWidth < 640;

  let tier: QualityTier = 'HIGH';

  if (webgl.softwareRenderer) {
    tier = 'MEDIUM';
    reasons.push('software-webgl');
  }
  if (deviceMemory !== null && deviceMemory <= 6) {
    tier = 'MEDIUM';
    reasons.push(`mid-memory:${deviceMemory}gb`);
  }
  if (hardwareConcurrency !== null && hardwareConcurrency <= 6) {
    tier = 'MEDIUM';
    reasons.push(`mid-cpu:${hardwareConcurrency}cores`);
  }
  if (isPhoneViewport) {
    tier = 'MEDIUM';
    reasons.push('mobile-viewport');
  } else if (isSmallScreen || isCoarsePointer) {
    tier = 'MEDIUM';
    reasons.push(isCoarsePointer ? 'touch-device' : 'tablet-viewport');
  }

  if (reasons.length === 0) reasons.push('capable-desktop-high');

  return {
    tier,
    reasons,
    saveData,
    reducedMotion,
    deviceMemory,
    hardwareConcurrency,
    webglSupported: true,
    overridden: false,
  };
}
