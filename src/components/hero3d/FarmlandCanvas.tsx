'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { TIER_CONFIGS, type QualityTier } from '@/lib/qualityTier';
import { SOURCE_NODES, type VerifySimulation } from './sceneData';

export interface Scene3DStats {
  tier: Exclude<QualityTier, 'LITE'>;
  drawCalls: number;
  triangles: number;
  cropInstances: number;
  particles: number;
  geometries: number;
  fps: number;
}

interface FarmlandCanvasProps {
  tier: Exclude<QualityTier, 'LITE'>;
  dark: boolean;
  progressRef: MutableRefObject<number>;
  verifyModeRef: MutableRefObject<VerifySimulation>;
  onStats?: (stats: Scene3DStats) => void;
  onContextLost?: () => void;
}

function terrainHeight(x: number, z: number): number {
  const rolling = Math.sin(x * 0.16) * 0.55 + Math.cos(z * 0.19) * 0.45;
  const furrows = Math.sin(x * 2.1 + Math.sin(z * 0.35) * 0.7) * 0.06;
  const terrace = Math.sin(z * 0.09 + x * 0.04) * 0.85;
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

/**
 * Pure text-only sprite texture (no fake logos).
 */
function createTextSpriteTexture(label: string, dark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Subtle rounded text pill backing for legibility over sky/fog
    const padX = 28;
    ctx.font = '700 44px system-ui, -apple-system, sans-serif';
    const textWidth = Math.min(440, ctx.measureText(label).width);
    const boxW = textWidth + padX * 2;
    const boxH = 84;
    const x = (canvas.width - boxW) / 2;
    const y = (canvas.height - boxH) / 2;
    const r = 24;

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + boxW - r, y);
    ctx.quadraticCurveTo(x + boxW, y, x + boxW, y + r);
    ctx.lineTo(x + boxW, y + boxH - r);
    ctx.quadraticCurveTo(x + boxW, y + boxH, x + boxW - r, y + boxH);
    ctx.lineTo(x + r, y + boxH);
    ctx.quadraticCurveTo(x, y + boxH, x, y + boxH - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    ctx.fillStyle = dark ? 'rgba(14, 33, 22, 0.90)' : 'rgba(255, 255, 255, 0.92)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = dark ? 'rgba(34, 197, 94, 0.65)' : 'rgba(22, 101, 52, 0.50)';
    ctx.stroke();

    ctx.fillStyle = dark ? '#ebf5ed' : '#14532d';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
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

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export default function FarmlandCanvas({
  tier,
  dark,
  progressRef,
  verifyModeRef,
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
    // Skip extra ACES tone-mapping shader cost on MEDIUM tier (no postprocessing)
    renderer.toneMapping = tier === 'HIGH' ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
    renderer.toneMappingExposure = tier === 'HIGH' ? 1.05 : 1.0;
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
    scene.fog = new THREE.FogExp2(fogColor.getHex(), darkRef.current ? 0.04 : 0.033);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 85);
    camera.position.set(0, 3.3, 12.2);
    const lookTarget = new THREE.Vector3(0, 0.2, -6);

    // Lighting
    const hemi = new THREE.HemisphereLight(
      darkRef.current ? 0x86efac : 0xf4fae9,
      darkRef.current ? 0x0a1c12 : 0x2d5a34,
      darkRef.current ? 0.95 : 1.35
    );
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(
      darkRef.current ? 0xffe4a3 : 0xfff3d1,
      darkRef.current ? 1.1 : 1.7
    );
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

      const stripe = (Math.sin(x * 2.1 + Math.sin(z * 0.35) * 0.7) + 1) * 0.5;
      const heightT = THREE.MathUtils.clamp((y + 2.4) / 4.2, 0, 1);

      if (darkRef.current) {
        colorTmp.setHSL(0.35 + stripe * 0.025, 0.38 + heightT * 0.08, 0.08 + heightT * 0.08 + stripe * 0.03);
      } else {
        colorTmp.setHSL(0.27 + (1 - stripe) * 0.06, 0.34 + heightT * 0.08, 0.31 + heightT * 0.14 + stripe * 0.05);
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
    });
    scene.add(new THREE.Mesh(terrainGeo, terrainMat));

    // 2. Instanced Crops (1 draw call)
    const stalkGeo = new THREE.ConeGeometry(0.085, 0.95, 3, 1);
    stalkGeo.translate(0, 0.475, 0);
    const cropMat = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0.04, color: 0xffffff });
    const crops = new THREE.InstancedMesh(stalkGeo, cropMat, cfg.cropInstances);
    crops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const rand = seededRandom(2027);
    const dummy = new THREE.Object3D();
    const cropColor = new THREE.Color();
    const baseData: Array<{ x: number; y: number; z: number; scaleY: number; scaleXZ: number; rotY: number; phase: number }> = [];

    for (let i = 0; i < cfg.cropInstances; i++) {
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

      const golden = rand() > 0.68;
      cropColor.setHex(
        golden ? (darkRef.current ? 0xcab058 : 0xd4a93a) : darkRef.current ? 0x2f855a : 0x2b7a42
      );
      crops.setColorAt(i, cropColor);
    }
    crops.instanceMatrix.needsUpdate = true;
    if (crops.instanceColor) crops.instanceColor.needsUpdate = true;
    scene.add(crops);

    // 3. Soft Particles (1 draw call)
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
    scene.add(new THREE.Points(pGeo, pMat));

    // 4. Scene 1 (SPEAK): Concentric acoustic voice wave rings (3 lightweight rings)
    const speakGroup = new THREE.Group();
    speakGroup.position.set(0, 1.05, -2.0);
    const ringGeo = new THREE.TorusGeometry(1.0, 0.025, 6, 48);
    const ringMats: THREE.MeshBasicMaterial[] = [];
    const ringMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: darkRef.current ? 0x4ade80 : 0x166534,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(ringGeo, mat);
      speakGroup.add(mesh);
      ringMats.push(mat);
      ringMeshes.push(mesh);
    }
    scene.add(speakGroup);

    // 5. Scene 2 (RETRIEVE): Pure text sprites (PIB, RBI, ICAR, IMD, Scheme portals) + beam lines
    const retrieveGroup = new THREE.Group();
    const spriteTextures: THREE.CanvasTexture[] = [];
    const spriteMats: THREE.SpriteMaterial[] = [];
    const spriteObjects: THREE.Sprite[] = [];
    const linePositions: number[] = [];
    const hub = new THREE.Vector3(0, 0.9, -2.8);

    SOURCE_NODES.forEach((node) => {
      const tex = createTextSpriteTexture(node.label, darkRef.current);
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
        depthTest: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(node.worldPos[0], node.worldPos[1], node.worldPos[2]);
      sprite.scale.set(2.55, 0.64, 1);
      retrieveGroup.add(sprite);

      spriteTextures.push(tex);
      spriteMats.push(mat);
      spriteObjects.push(sprite);

      linePositions.push(hub.x, hub.y, hub.z, node.worldPos[0], node.worldPos[1], node.worldPos[2]);
    });

    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const beamMat = new THREE.LineBasicMaterial({
      color: darkRef.current ? 0x22c55e : 0x166534,
      transparent: true,
      opacity: 0,
    });
    retrieveGroup.add(new THREE.LineSegments(beamGeo, beamMat));
    scene.add(retrieveGroup);

    // 6. Scene 3 (VERIFY): 4 glowing gate frames + light packets + conflict split orbs (RBI 3L / PIB 5L)
    const verifyGroup = new THREE.Group();
    const gateXs = [-3.6, -1.2, 1.2, 3.6];
    const gateZ = -4.6;
    const gateY = 2.05;
    // Lower-poly torus & sphere geometries for gates and packets (cuts tris ~45% with zero visual loss)
    const gateGeo = new THREE.TorusGeometry(0.72, 0.045, 6, 20);
    const gateMats: THREE.MeshBasicMaterial[] = [];
    const gateMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: darkRef.current ? 0x22c55e : 0x166534,
        transparent: true,
        opacity: 0,
      });
      const gate = new THREE.Mesh(gateGeo, mat);
      gate.position.set(gateXs[i], gateY, gateZ);
      gate.rotation.y = Math.PI / 2;
      verifyGroup.add(gate);
      gateMats.push(mat);
      gateMeshes.push(gate);
    }

    const packetGeo = new THREE.SphereGeometry(0.22, 8, 8);
    const mainPacketMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0,
    });
    const mainPacket = new THREE.Mesh(packetGeo, mainPacketMat);
    verifyGroup.add(mainPacket);

    const orbRbiMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0,
    });
    const orbRbi = new THREE.Mesh(packetGeo, orbRbiMat);
    verifyGroup.add(orbRbi);

    const orbPibMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0,
    });
    const orbPib = new THREE.Mesh(packetGeo, orbPibMat);
    verifyGroup.add(orbPib);

    const rbiLabelTex = createTextSpriteTexture('INR 3L · RBI', darkRef.current);
    const rbiLabelMat = new THREE.SpriteMaterial({ map: rbiLabelTex, transparent: true, opacity: 0, depthTest: false });
    const rbiLabel = new THREE.Sprite(rbiLabelMat);
    rbiLabel.scale.set(1.85, 0.46, 1);
    verifyGroup.add(rbiLabel);

    const pibLabelTex = createTextSpriteTexture('INR 5L · PIB', darkRef.current);
    const pibLabelMat = new THREE.SpriteMaterial({ map: pibLabelTex, transparent: true, opacity: 0, depthTest: false });
    const pibLabel = new THREE.Sprite(pibLabelMat);
    pibLabel.scale.set(1.85, 0.46, 1);
    verifyGroup.add(pibLabel);

    const staleLabelTex = createTextSpriteTexture('STALE', darkRef.current);
    const staleLabelMat = new THREE.SpriteMaterial({ map: staleLabelTex, transparent: true, opacity: 0, depthTest: false });
    const staleLabel = new THREE.Sprite(staleLabelMat);
    staleLabel.position.set(gateXs[1], gateY + 1.15, gateZ);
    staleLabel.scale.set(1.3, 0.34, 1);
    verifyGroup.add(staleLabel);

    scene.add(verifyGroup);

    // 7. Scene 4 (OUTCOME): Green answer card slab + Amber Case Packet cube -> KVK/CSC Officer node
    const outcomeGroup = new THREE.Group();
    const forkGeo = new THREE.BufferGeometry();
    forkGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          // Green branch line (center -> left)
          0, 1.0, -3.5, -3.1, 2.2, -5.2,
          // Amber branch line (center -> right -> officer)
          0, 1.0, -3.5, 4.1, 2.2, -5.2,
        ],
        3
      )
    );
    const greenBranchGeo = new THREE.BufferGeometry();
    greenBranchGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.0, -3.5, -3.1, 2.2, -5.2], 3));
    const greenBranchMat = new THREE.LineBasicMaterial({ color: 0x22c55e, transparent: true, opacity: 0 });
    outcomeGroup.add(new THREE.Line(greenBranchGeo, greenBranchMat));

    const amberBranchGeo = new THREE.BufferGeometry();
    amberBranchGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 1.0, -3.5, 4.1, 2.2, -5.2], 3));
    const amberBranchMat = new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0 });
    outcomeGroup.add(new THREE.Line(amberBranchGeo, amberBranchMat));

    // Green answer card silhouette
    const cardGeo = new THREE.BoxGeometry(2.1, 1.35, 0.12);
    const cardMat = new THREE.MeshStandardMaterial({
      color: darkRef.current ? 0x14532d : 0x166534,
      emissive: 0x166534,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0,
      roughness: 0.5,
    });
    const answerCard = new THREE.Mesh(cardGeo, cardMat);
    answerCard.position.set(-3.1, 2.2, -5.2);
    outcomeGroup.add(answerCard);

    // Amber rotating Case Packet cube travelling to KVK/CSC officer sprite
    const cubeGeo = new THREE.BoxGeometry(0.68, 0.68, 0.68);
    const cubeMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0,
      roughness: 0.35,
    });
    const caseCube = new THREE.Mesh(cubeGeo, cubeMat);
    outcomeGroup.add(caseCube);

    const officerTex = createTextSpriteTexture('KVK / CSC Officer', darkRef.current);
    const officerMat = new THREE.SpriteMaterial({ map: officerTex, transparent: true, opacity: 0, depthTest: false });
    const officerSprite = new THREE.Sprite(officerMat);
    officerSprite.position.set(4.1, 2.85, -5.2);
    officerSprite.scale.set(2.8, 0.7, 1);
    outcomeGroup.add(officerSprite);

    scene.add(outcomeGroup);
    forkGeo.dispose();

    // 8. Scene 5 (RULES): 5 question orbs feeding a rotating YAML rule cube -> 3 verdict sprites
    const rulesGroup = new THREE.Group();
    const yamlCubeGeo = new THREE.BoxGeometry(1.35, 1.35, 1.35);
    const yamlCubeMat = new THREE.MeshStandardMaterial({
      color: darkRef.current ? 0x166534 : 0x14532d,
      emissive: 0x166534,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0,
      roughness: 0.35,
    });
    const yamlCube = new THREE.Mesh(yamlCubeGeo, yamlCubeMat);
    yamlCube.position.set(0, 2.2, -5.0);
    rulesGroup.add(yamlCube);

    const yamlEdgesGeo = new THREE.EdgesGeometry(yamlCubeGeo);
    const yamlEdgesMat = new THREE.LineBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0 });
    const yamlEdges = new THREE.LineSegments(yamlEdgesGeo, yamlEdgesMat);
    yamlCube.add(yamlEdges);

    const qOrbGeo = new THREE.SphereGeometry(0.19, 10, 10);
    const qOrbMat = new THREE.MeshBasicMaterial({ color: 0x86efac, transparent: true, opacity: 0 });
    const qOrbs: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const orb = new THREE.Mesh(qOrbGeo, qOrbMat);
      rulesGroup.add(orb);
      qOrbs.push(orb);
    }

    const verdictSpecs: Array<{ label: string; y: number }> = [
      { label: 'ELIGIBLE', y: 3.15 },
      { label: 'NOT ELIGIBLE', y: 2.2 },
      { label: 'ASK OFFICER', y: 1.25 },
    ];
    const verdictTextures: THREE.CanvasTexture[] = [];
    const verdictMats: THREE.SpriteMaterial[] = [];
    verdictSpecs.forEach((vs) => {
      const tex = createTextSpriteTexture(vs.label, darkRef.current);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthTest: false });
      const sp = new THREE.Sprite(mat);
      sp.position.set(3.35, vs.y, -5.0);
      sp.scale.set(2.15, 0.54, 1);
      rulesGroup.add(sp);
      verdictTextures.push(tex);
      verdictMats.push(mat);
    });
    scene.add(rulesGroup);

    // 9. Scene 6 (TARGETS): 4 rising metric monolith pillars
    const targetsGroup = new THREE.Group();
    const monolithGeo = new THREE.BoxGeometry(1.15, 1.0, 0.55);
    const monolithMat = new THREE.MeshStandardMaterial({
      color: darkRef.current ? 0x132a1c : 0x1f5c35,
      emissive: 0x14532d,
      emissiveIntensity: 0.2,
      transparent: true,
      opacity: 0,
      roughness: 0.55,
    });
    const monolithHeights = [2.2, 3.2, 2.5, 3.6];
    const monolithXs = [-3.3, -1.1, 1.1, 3.3];
    const monoliths: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(monolithGeo, monolithMat);
      m.position.set(monolithXs[i], 0.3, -5.6);
      m.scale.set(1, monolithHeights[i], 1);
      targetsGroup.add(m);
      monoliths.push(m);
    }
    scene.add(targetsGroup);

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

    // Camera keyframes for Scenes 0..6
    const camStops = [
      new THREE.Vector3(0, 3.3, 12.2),   // 0 HOME
      new THREE.Vector3(1.6, 2.25, 7.6), // 1 SPEAK
      new THREE.Vector3(-0.8, 3.85, 8.6),// 2 RETRIEVE
      new THREE.Vector3(0, 2.65, 6.2),   // 3 VERIFY
      new THREE.Vector3(0, 3.1, 9.6),    // 4 OUTCOME
      new THREE.Vector3(-0.6, 2.8, 8.2), // 5 RULES
      new THREE.Vector3(0, 2.75, 10.6),  // 6 TARGETS
    ];
    const lookStops = [
      new THREE.Vector3(0, 0.2, -6),
      new THREE.Vector3(0, 1.0, -2.5),
      new THREE.Vector3(0, 2.2, -5.6),
      new THREE.Vector3(0, 2.05, -4.6),
      new THREE.Vector3(0, 1.9, -5.0),
      new THREE.Vector3(0.3, 2.2, -5.0),
      new THREE.Vector3(0, 1.85, -5.6),
    ];
    const desiredCam = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();

    const clock = new THREE.Clock();
    let rafId = 0;
    let smoothedProgress = progressRef.current;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let isPaused = false;
    let frameIndex = 0;

    // Rolling FPS meter
    let frameCount = 0;
    let fpsAccum = 0;
    let currentFps = 0;
    let lastReportTime = performance.now();

    const syncLoopState = () => {
      const shouldRun = isInView && isTabVisible;
      if (shouldRun && isPaused) {
        isPaused = false;
        clock.getDelta(); // reset delta after pause so animations don't jump
        rafId = requestAnimationFrame(animate);
      } else if (!shouldRun && !isPaused) {
        isPaused = true;
        cancelAnimationFrame(rafId);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        syncLoopState();
      },
      { threshold: 0.01 }
    );
    io.observe(host);

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      syncLoopState();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const animate = () => {
      if (isPaused) return;
      rafId = requestAnimationFrame(animate);
      frameIndex += 1;
      const dt = Math.min(clock.getDelta(), 0.1);
      const t = clock.elapsedTime;

      // Smoothly follow scroll progress
      smoothedProgress += (progressRef.current - smoothedProgress) * 0.08;
      const p = smoothedProgress;

      // Camera scrubbing across Scene 0 -> 1 -> 2 -> 3 -> 4 -> 5 -> 6
      const scaled = Math.min(5.999, Math.max(0, p * 6));
      const seg = Math.floor(scaled);
      const frac = smoothstep(0, 1, scaled - seg);
      desiredCam.lerpVectors(camStops[seg], camStops[seg + 1], frac);
      desiredLook.lerpVectors(lookStops[seg], lookStops[seg + 1], frac);

      const px = pointerRef.current.x * 0.75;
      const py = pointerRef.current.y * 0.3;
      camera.position.x += (desiredCam.x + px - camera.position.x) * 0.08;
      camera.position.y += (desiredCam.y - py - camera.position.y) * 0.08;
      camera.position.z += (desiredCam.z - camera.position.z) * 0.08;
      lookTarget.lerp(desiredLook, 0.08);
      camera.lookAt(lookTarget.x + px * 0.25, lookTarget.y, lookTarget.z);

      // Gentle wind sway on instanced crops (throttled every 2nd frame = 50% less CPU matrix work)
      if (frameIndex % 2 === 0) {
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
      }

      // Soft particle drift
      const arr = (pGeo.attributes.position as THREE.BufferAttribute).array as Float32Array;
      for (let i = 0; i < cfg.particleCount; i++) {
        arr[i * 3 + 1] += pSpeed[i] * 0.014;
        arr[i * 3] += Math.sin(t * 0.5 + pPhase[i]) * 0.0025;
        if (arr[i * 3 + 1] > 6.5) arr[i * 3 + 1] = -0.2;
      }
      pGeo.attributes.position.needsUpdate = true;

      // Scene 1 (SPEAK) ~ p=0.18..0.28
      const speakWeight = smoothstep(0.10, 0.17, p) * (1 - smoothstep(0.24, 0.31, p));
      speakGroup.visible = speakWeight > 0.01;
      for (let i = 0; i < ringMeshes.length; i++) {
        const pulse = (t * 0.65 + i * 0.33) % 1;
        const s = 0.65 + pulse * 2.2;
        ringMeshes[i].scale.set(s, s, 1);
        ringMats[i].opacity = speakWeight * (1 - pulse) * 0.55;
      }

      // Scene 2 (RETRIEVE) ~ p=0.33..0.44
      const retrieveWeight = smoothstep(0.26, 0.33, p) * (1 - smoothstep(0.41, 0.48, p));
      retrieveGroup.visible = retrieveWeight > 0.01;
      beamMat.opacity = retrieveWeight * (darkRef.current ? 0.55 : 0.42);
      for (let i = 0; i < spriteObjects.length; i++) {
        const base = SOURCE_NODES[i].worldPos;
        spriteObjects[i].position.y = base[1] + Math.sin(t * 1.1 + i * 0.9) * 0.11;
        spriteMats[i].opacity = retrieveWeight;
      }

      // Scene 3 (VERIFY) ~ p=0.50..0.60
      const verifyWeight = smoothstep(0.43, 0.50, p) * (1 - smoothstep(0.58, 0.64, p));
      verifyGroup.visible = verifyWeight > 0.01;
      if (verifyGroup.visible) {
        const mode = verifyModeRef.current;
        const greenHex = darkRef.current ? 0x22c55e : 0x166534;
        const amberHex = 0xf59e0b;
        const orangeHex = 0xf97316;
        const redHex = 0xef4444;

        for (let i = 0; i < 4; i++) {
          let hex = greenHex;
          let alpha = 0.72;
          if (mode === 'stale' && i === 1) hex = amberHex;
          else if (mode === 'conflict' && i === 2) hex = orangeHex;
          else if (mode === 'unsupported') {
            hex = i === 0 ? redHex : 0x64748b;
            alpha = i === 0 ? 0.85 : 0.25;
          }
          gateMats[i].color.setHex(hex);
          gateMats[i].opacity = verifyWeight * alpha;
        }

        const cycle = (t * 0.34) % 1;
        const startX = -5.1;
        const endX = 5.1;
        const pxPos = startX + cycle * (endX - startX);

        if (mode === 'pass') {
          mainPacket.visible = true;
          mainPacket.position.set(pxPos, gateY, gateZ);
          mainPacket.scale.setScalar(1);
          mainPacketMat.color.setHex(greenHex);
          mainPacketMat.opacity = verifyWeight;
          orbRbi.visible = false;
          orbPib.visible = false;
          rbiLabel.visible = false;
          pibLabel.visible = false;
          staleLabel.visible = false;
        } else if (mode === 'stale') {
          mainPacket.visible = true;
          mainPacket.position.set(pxPos, gateY, gateZ);
          mainPacket.scale.setScalar(1 + Math.sin(t * 6) * 0.12);
          mainPacketMat.color.setHex(pxPos >= gateXs[1] ? amberHex : greenHex);
          mainPacketMat.opacity = verifyWeight;
          orbRbi.visible = false;
          orbPib.visible = false;
          rbiLabel.visible = false;
          pibLabel.visible = false;
          staleLabel.visible = true;
          staleLabelMat.opacity = verifyWeight;
        } else if (mode === 'conflict') {
          const splitX = gateXs[2];
          if (pxPos < splitX) {
            mainPacket.visible = true;
            mainPacket.position.set(pxPos, gateY, gateZ);
            mainPacket.scale.setScalar(1);
            mainPacketMat.color.setHex(greenHex);
            mainPacketMat.opacity = verifyWeight;
            orbRbi.visible = false;
            orbPib.visible = false;
            rbiLabel.visible = false;
            pibLabel.visible = false;
          } else {
            mainPacket.visible = false;
            const splitT = Math.min(1, (pxPos - splitX) / 2.2);
            orbRbi.visible = true;
            orbPib.visible = true;
            orbRbi.position.set(pxPos, gateY + splitT * 0.9, gateZ);
            orbPib.position.set(pxPos, gateY - splitT * 0.9, gateZ);
            orbRbiMat.opacity = verifyWeight;
            orbPibMat.opacity = verifyWeight;
            rbiLabel.visible = true;
            pibLabel.visible = true;
            rbiLabel.position.set(orbRbi.position.x, orbRbi.position.y + 0.52, gateZ);
            pibLabel.position.set(orbPib.position.x, orbPib.position.y - 0.52, gateZ);
            rbiLabelMat.opacity = verifyWeight;
            pibLabelMat.opacity = verifyWeight;
          }
          staleLabel.visible = false;
        } else {
          // unsupported: packet dissolves right at Gate 1, nothing passes
          mainPacket.visible = true;
          const hitX = Math.min(pxPos, gateXs[0] + 0.2);
          const dissolve = Math.max(0, 1 - Math.max(0, (pxPos - (gateXs[0] - 0.6)) / 1.2));
          mainPacket.position.set(hitX, gateY, gateZ);
          mainPacket.scale.setScalar(Math.max(0.01, dissolve * 1.15));
          mainPacketMat.color.setHex(redHex);
          mainPacketMat.opacity = verifyWeight * dissolve;
          orbRbi.visible = false;
          orbPib.visible = false;
          rbiLabel.visible = false;
          pibLabel.visible = false;
          staleLabel.visible = false;
        }
      }

      // Scene 4 (OUTCOME) ~ p=0.66..0.76
      const outcomeWeight = smoothstep(0.59, 0.66, p) * (1 - smoothstep(0.74, 0.80, p));
      outcomeGroup.visible = outcomeWeight > 0.01;
      if (outcomeGroup.visible) {
        greenBranchMat.opacity = outcomeWeight * 0.7;
        amberBranchMat.opacity = outcomeWeight * 0.75;
        cardMat.opacity = outcomeWeight * 0.9;
        answerCard.position.y = 2.2 + Math.sin(t * 1.3) * 0.12;
        answerCard.rotation.y = Math.sin(t * 0.6) * 0.12;

        const travel = (t * 0.35) % 1;
        caseCube.position.set(
          THREE.MathUtils.lerp(0.2, 3.8, travel),
          THREE.MathUtils.lerp(1.1, 2.2, travel) + Math.sin(travel * Math.PI) * 0.4,
          THREE.MathUtils.lerp(-3.5, -5.2, travel)
        );
        caseCube.rotation.x = t * 1.1;
        caseCube.rotation.y = t * 1.4;
        cubeMat.opacity = outcomeWeight * 0.92;
        officerMat.opacity = outcomeWeight;
      }

      // Scene 5 (RULES): 5 question orbs feeding rotating YAML cube -> 3 verdicts (~ p=0.80..0.90)
      const rulesWeight = smoothstep(0.74, 0.80, p) * (1 - smoothstep(0.89, 0.94, p));
      rulesGroup.visible = rulesWeight > 0.01;
      if (rulesGroup.visible) {
        yamlCube.rotation.x = t * 0.55;
        yamlCube.rotation.y = t * 0.75;
        yamlCubeMat.opacity = rulesWeight * 0.88;
        yamlEdgesMat.opacity = rulesWeight * 0.9;
        qOrbMat.opacity = rulesWeight;
        for (let i = 0; i < 5; i++) {
          const feed = (t * 0.42 + i * 0.2) % 1;
          const startY = 0.8 + i * 0.7;
          qOrbs[i].position.set(
            THREE.MathUtils.lerp(-4.2, -0.5, feed),
            THREE.MathUtils.lerp(startY, 2.2, feed),
            -5.0 + Math.sin(feed * Math.PI) * 0.4
          );
        }
        verdictMats.forEach((m) => (m.opacity = rulesWeight));
      }

      // Scene 6 (TARGETS): 4 rising metric monoliths (~ p=0.92..1.0)
      const targetsWeight = smoothstep(0.89, 0.96, p);
      targetsGroup.visible = targetsWeight > 0.01;
      if (targetsGroup.visible) {
        monolithMat.opacity = targetsWeight * 0.82;
        for (let i = 0; i < 4; i++) {
          const targetH = monolithHeights[i] * targetsWeight;
          monoliths[i].scale.y = Math.max(0.05, targetH);
          monoliths[i].position.y = targetH / 2 - 0.1;
        }
      }

      renderer.render(scene, camera);

      // Update FPS every ~500ms
      frameCount += 1;
      fpsAccum += dt;
      const now = performance.now();
      if (now - lastReportTime >= 500) {
        currentFps = Math.round(frameCount / Math.max(fpsAccum, 0.001));
        frameCount = 0;
        fpsAccum = 0;
        lastReportTime = now;

        const stats: Scene3DStats = {
          tier,
          drawCalls: renderer.info.render.calls,
          triangles: renderer.info.render.triangles,
          cropInstances: cfg.cropInstances,
          particles: cfg.particleCount,
          geometries: renderer.info.memory.geometries,
          fps: currentFps,
        };
        (window as unknown as { __BIJUKA_3D_STATS__?: Scene3DStats }).__BIJUKA_3D_STATS__ = stats;
        onStats?.(stats);
      }
    };

    animate();

    return () => {
      isPaused = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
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
      ringGeo.dispose();
      ringMats.forEach((m) => m.dispose());
      spriteTextures.forEach((tx) => tx.dispose());
      spriteMats.forEach((m) => m.dispose());
      beamGeo.dispose();
      beamMat.dispose();
      gateGeo.dispose();
      gateMats.forEach((m) => m.dispose());
      packetGeo.dispose();
      mainPacketMat.dispose();
      orbRbiMat.dispose();
      orbPibMat.dispose();
      rbiLabelTex.dispose();
      rbiLabelMat.dispose();
      pibLabelTex.dispose();
      pibLabelMat.dispose();
      staleLabelTex.dispose();
      staleLabelMat.dispose();
      greenBranchGeo.dispose();
      greenBranchMat.dispose();
      amberBranchGeo.dispose();
      amberBranchMat.dispose();
      cardGeo.dispose();
      cardMat.dispose();
      cubeGeo.dispose();
      cubeMat.dispose();
      officerTex.dispose();
      officerMat.dispose();
      yamlCubeGeo.dispose();
      yamlCubeMat.dispose();
      yamlEdgesGeo.dispose();
      yamlEdgesMat.dispose();
      qOrbGeo.dispose();
      qOrbMat.dispose();
      verdictTextures.forEach((tx) => tx.dispose());
      verdictMats.forEach((m) => m.dispose());
      monolithGeo.dispose();
      monolithMat.dispose();
      renderer.renderLists.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [tier, dark, progressRef, verifyModeRef, onStats, onContextLost]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
