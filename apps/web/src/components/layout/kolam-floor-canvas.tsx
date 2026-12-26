'use client';

import { useEffect, useRef } from 'react';

export interface CorridorKolamSpec {
  readonly id: 'margazhi-lotus' | 'chola-kambi' | 'thiruvizha-frieze';
  readonly nameEn: string;
  readonly nameTa: string;
}

export const CORRIDOR_KOLAMS: readonly CorridorKolamSpec[] = [
  {
    id: 'margazhi-lotus',
    nameEn: 'Margazhi Lotus Corridor',
    nameTa: 'மார்கழித் தாமரை வாயில்',
  },
  {
    id: 'chola-kambi',
    nameEn: 'Chola Kambi Lattice',
    nameTa: 'சோழ கம்பிப் பின்னல்',
  },
  {
    id: 'thiruvizha-frieze',
    nameEn: 'Thiruvizha Threshold Frieze',
    nameTa: 'திருவிழா தோரணக் கோலம்',
  },
];

interface Point {
  x: number;
  y: number;
}

interface RibbonStroke {
  points: Point[];
  tone: 'gold' | 'kolam' | 'kaavi';
  width: number;
  delay: number; // 0..0.45 start stagger
}

interface CorridorComposition {
  pullis: Point[];
  strokes: RibbonStroke[];
}

function sampleCircle(cx: number, cy: number, r: number, steps = 64): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
  }
  return pts;
}

function sampleLotusPetals(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  petals: number,
  phase = 0,
): Point[] {
  const pts: Point[] = [];
  const total = petals * 22;
  for (let i = 0; i <= total; i++) {
    const t = i / total;
    const angle = phase + t * Math.PI * 2;
    const petalWave = Math.pow(Math.abs(Math.sin(t * petals * Math.PI)), 0.72);
    const r = innerR + (outerR - innerR) * petalWave;
    pts.push({ x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r });
  }
  return pts;
}

function sampleStarPolygon(
  cx: number,
  cy: number,
  r: number,
  points: number,
  step: number,
): Point[] {
  const pts: Point[] = [];
  const total = points * 14;
  for (let s = 0; s < points; s++) {
    const a0 = ((s * step) % points) * ((Math.PI * 2) / points) - Math.PI / 2;
    const a1 = (((s + 1) * step) % points) * ((Math.PI * 2) / points) - Math.PI / 2;
    const x0 = cx + Math.cos(a0) * r;
    const y0 = cy + Math.sin(a0) * r;
    const x1 = cx + Math.cos(a1) * r;
    const y1 = cy + Math.sin(a1) * r;
    const segSteps = Math.max(4, Math.floor(total / points));
    for (let i = 0; i <= segSteps; i++) {
      const u = i / segSteps;
      pts.push({ x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u });
    }
  }
  return pts;
}

function sampleDiamond(cx: number, cy: number, rx: number, ry: number): Point[] {
  const verts: Point[] = [
    { x: cx, y: cy - ry },
    { x: cx + rx, y: cy },
    { x: cx, y: cy + ry },
    { x: cx - rx, y: cy },
    { x: cx, y: cy - ry },
  ];
  const pts: Point[] = [];
  for (let v = 0; v < 4; v++) {
    const a = verts[v]!;
    const b = verts[v + 1]!;
    for (let i = 0; i < 12; i++) {
      const u = i / 12;
      pts.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
    }
  }
  pts.push(verts[4]!);
  return pts;
}

/**
 * Generates ONE unified, unbroken, edge-to-edge corridor Kolam spanning 100% of `width × height`.
 * Every composition originates from the sanctum center and weaves outward symmetrically to both
 * viewport edges—zero small tiled repeats.
 */
function buildCorridorComposition(
  id: CorridorKolamSpec['id'],
  width: number,
  height: number,
): CorridorComposition {
  const cx = width * 0.5;
  const cy = height * 0.52;
  const halfW = width * 0.5;
  const unit = Math.min(34, Math.max(22, height * 0.165));
  const pullis: Point[] = [];
  const strokes: RibbonStroke[] = [];

  if (id === 'margazhi-lotus') {
    // 1. Grand Central 8-Petal Thamarai Lotus & Inner Star
    const mandalaR = Math.min(height * 0.4, 78);
    pullis.push({ x: cx, y: cy });
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      pullis.push({ x: cx + Math.cos(a) * mandalaR * 0.58, y: cy + Math.sin(a) * mandalaR * 0.58 });
      pullis.push({ x: cx + Math.cos(a) * mandalaR * 0.96, y: cy + Math.sin(a) * mandalaR * 0.96 });
    }

    strokes.push({
      points: sampleLotusPetals(cx, cy, mandalaR * 0.24, mandalaR * 0.95, 8, Math.PI / 8),
      tone: 'kaavi',
      width: 3.4,
      delay: 0.0,
    });
    strokes.push({
      points: sampleLotusPetals(cx, cy, mandalaR * 0.24, mandalaR * 0.95, 8, Math.PI / 8),
      tone: 'gold',
      width: 1.5,
      delay: 0.02,
    });
    strokes.push({
      points: sampleLotusPetals(cx, cy, mandalaR * 0.12, mandalaR * 0.56, 8, 0),
      tone: 'kolam',
      width: 1.25,
      delay: 0.06,
    });
    strokes.push({
      points: sampleCircle(cx, cy, mandalaR * 0.22, 48),
      tone: 'gold',
      width: 1.3,
      delay: 0.04,
    });

    // 2. Twin Mirrored Unbroken Kambi Infinity Ribbons weaving edge-to-edge from the Lotus
    const startOffset = mandalaR * 0.96;
    const span = Math.max(80, halfW - startOffset + 12);
    const wavelength = unit * 2.45;
    const ampY = Math.min(height * 0.29, 52);

    // Pullis along the continuous horizontal weave tracks
    const numNodes = Math.ceil(span / (wavelength * 0.5));
    for (const dir of [-1, 1] as const) {
      for (let n = 1; n <= numNodes; n++) {
        const x = cx + dir * (startOffset + n * wavelength * 0.5);
        if (x < -12 || x > width + 12) continue;
        pullis.push({ x, y: cy });
        if (n % 2 === 1) {
          pullis.push({ x, y: cy - ampY * 0.72 });
          pullis.push({ x, y: cy + ampY * 0.72 });
        }
      }

      // Upper & lower counter-phase braided sikku loops flowing seamlessly outward
      const upper: Point[] = [];
      const lower: Point[] = [];
      const outerCrest: Point[] = [];
      const samples = Math.max(120, Math.round(span / 2.2));
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const dist = startOffset + u * span;
        const x = cx + dir * dist;
        const phase = ((dist - startOffset) / wavelength) * Math.PI * 2;
        // Authentic sikku kambi loop curl (slight cycloidal pull-back around each pulli!)
        const loopCurl = Math.sin(phase * 2) * (unit * 0.22);
        const yUp = cy - Math.sin(phase) * ampY * 0.84;
        const yLo = cy + Math.sin(phase) * ampY * 0.84;
        const yEnvelope = cy + Math.cos(phase) * ampY * 0.36;
        upper.push({ x: x + dir * loopCurl, y: yUp });
        lower.push({ x: x - dir * loopCurl, y: yLo });
        outerCrest.push({ x, y: yEnvelope });
      }

      strokes.push({ points: upper, tone: 'kaavi', width: 3.1, delay: 0.14 });
      strokes.push({ points: upper, tone: 'kolam', width: 1.35, delay: 0.15 });
      strokes.push({ points: lower, tone: 'gold', width: 1.35, delay: 0.17 });
      strokes.push({ points: outerCrest, tone: 'kolam', width: 0.95, delay: 0.22 });

      // Periodic temple padi diamond finials nestled along the corridor
      for (let n = 2; n <= numNodes; n += 2) {
        const x = cx + dir * (startOffset + n * wavelength * 0.5);
        if (x < 16 || x > width - 16) continue;
        strokes.push({
          points: sampleDiamond(x, cy, unit * 0.56, ampY * 0.44),
          tone: 'gold',
          width: 1.15,
          delay: Math.min(0.42, 0.2 + (n / numNodes) * 0.22),
        });
      }

      // Top & bottom continuous corridor threshold rails
      const railYTop = Math.max(12, cy - ampY - 18);
      const railYBot = Math.min(height - 12, cy + ampY + 18);
      const railTop: Point[] = [];
      const railBot: Point[] = [];
      for (let i = 0; i <= 70; i++) {
        const x = cx + dir * (i / 70) * (halfW + 6);
        railTop.push({ x, y: railYTop });
        railBot.push({ x, y: railYBot });
      }
      strokes.push({ points: railTop, tone: 'gold', width: 0.9, delay: 0.26 });
      strokes.push({ points: railBot, tone: 'gold', width: 0.9, delay: 0.26 });
    }
  } else if (id === 'chola-kambi') {
    // Full-width 5-row staggered Chola Neli / Sikku Kambi Lattice (one continuous tapestry)
    const pitchX = unit * 1.45;
    const pitchY = Math.min(height * 0.19, 32);
    const cols = Math.ceil(halfW / pitchX) + 1;

    // Staggered pulli dot grid across the whole footer
    for (let r = -2; r <= 2; r++) {
      const y = cy + r * pitchY;
      const odd = Math.abs(r) % 2 === 1;
      for (let c = -cols; c <= cols; c++) {
        const x = cx + (c + (odd ? 0.5 : 0)) * pitchX;
        if (x >= 8 && x <= width - 8) {
          pullis.push({ x, y });
        }
      }
    }

    // Central Grand Chola Ashtakona (8-point star inside nested diamonds)
    const hubR = pitchY * 2.1;
    strokes.push({
      points: sampleStarPolygon(cx, cy, hubR, 8, 3),
      tone: 'kaavi',
      width: 3.2,
      delay: 0.0,
    });
    strokes.push({
      points: sampleStarPolygon(cx, cy, hubR, 8, 3),
      tone: 'gold',
      width: 1.45,
      delay: 0.02,
    });
    strokes.push({
      points: sampleDiamond(cx, cy, pitchX * 1.85, pitchY * 2.25),
      tone: 'kolam',
      width: 1.35,
      delay: 0.06,
    });

    // Three interlocking continuous edge-to-edge braided kambi waves (center + upper + lower)
    const samples = Math.max(160, Math.round(halfW / 2));
    for (const dir of [-1, 1] as const) {
      const strandA: Point[] = [];
      const strandB: Point[] = [];
      const outerUpper: Point[] = [];
      const outerLower: Point[] = [];
      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const dist = u * (halfW + 10);
        const x = cx + dir * dist;
        const phase = (dist / (pitchX * 2)) * Math.PI * 2;
        const curlX = Math.sin(phase * 2) * (pitchX * 0.16);
        strandA.push({ x: x + dir * curlX, y: cy + Math.sin(phase) * pitchY * 1.55 });
        strandB.push({ x: x - dir * curlX, y: cy - Math.sin(phase) * pitchY * 1.55 });
        outerUpper.push({ x, y: cy - pitchY * 1.45 - Math.abs(Math.cos(phase)) * pitchY * 0.72 });
        outerLower.push({ x, y: cy + pitchY * 1.45 + Math.abs(Math.cos(phase)) * pitchY * 0.72 });
      }
      strokes.push({ points: strandA, tone: 'kaavi', width: 3.0, delay: 0.1 });
      strokes.push({ points: strandA, tone: 'kolam', width: 1.4, delay: 0.11 });
      strokes.push({ points: strandB, tone: 'gold', width: 1.4, delay: 0.13 });
      strokes.push({ points: outerUpper, tone: 'kolam', width: 1.05, delay: 0.2 });
      strokes.push({ points: outerLower, tone: 'kolam', width: 1.05, delay: 0.2 });

      // Interconnected diamond hubs at every 3rd column across the entire corridor
      for (let c = 3; c <= cols; c += 3) {
        const hx = cx + dir * c * pitchX;
        if (hx < 12 || hx > width - 12) continue;
        strokes.push({
          points: sampleDiamond(hx, cy, pitchX * 0.92, pitchY * 1.15),
          tone: 'gold',
          width: 1.2,
          delay: Math.min(0.4, 0.16 + (c / cols) * 0.24),
        });
      }
    }
  } else {
    // Thiruvizha Threshold Frieze: Radiant 12-petal Surya center + sweeping temple Thoranam garlands
    const sunR = Math.min(height * 0.41, 78);
    pullis.push({ x: cx, y: cy });
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      pullis.push({ x: cx + Math.cos(a) * sunR * 0.78, y: cy + Math.sin(a) * sunR * 0.78 });
    }
    strokes.push({
      points: sampleLotusPetals(cx, cy, sunR * 0.34, sunR * 0.98, 12, 0),
      tone: 'kaavi',
      width: 3.2,
      delay: 0.0,
    });
    strokes.push({
      points: sampleLotusPetals(cx, cy, sunR * 0.34, sunR * 0.98, 12, 0),
      tone: 'gold',
      width: 1.5,
      delay: 0.02,
    });
    strokes.push({
      points: sampleCircle(cx, cy, sunR * 0.34, 56),
      tone: 'kolam',
      width: 1.35,
      delay: 0.05,
    });

    const startOffset = sunR * 0.94;
    const span = Math.max(80, halfW - startOffset + 12);
    const archW = unit * 3.1;
    const archH = Math.min(height * 0.32, 56);
    const arches = Math.ceil(span / archW);

    for (const dir of [-1, 1] as const) {
      const garlandTop: Point[] = [];
      const garlandBot: Point[] = [];
      const filigree: Point[] = [];
      const samples = Math.max(140, Math.round(span / 2));

      for (let i = 0; i <= samples; i++) {
        const u = i / samples;
        const dist = startOffset + u * span;
        const x = cx + dir * dist;
        const archPhase = ((dist - startOffset) / archW) * Math.PI;
        const swoop = Math.abs(Math.sin(archPhase));
        garlandTop.push({ x, y: cy - archH * 0.9 + swoop * archH * 0.72 });
        garlandBot.push({ x, y: cy + archH * 0.9 - swoop * archH * 0.72 });
        filigree.push({ x, y: cy + Math.sin(archPhase * 2) * archH * 0.32 });
      }

      strokes.push({ points: garlandTop, tone: 'kaavi', width: 3.1, delay: 0.12 });
      strokes.push({ points: garlandTop, tone: 'gold', width: 1.45, delay: 0.13 });
      strokes.push({ points: garlandBot, tone: 'gold', width: 1.45, delay: 0.15 });
      strokes.push({ points: filigree, tone: 'kolam', width: 1.25, delay: 0.18 });

      // Lotus-bud diamond drops at every arch midpoint & cusp
      for (let a = 0; a < arches; a++) {
        const midX = cx + dir * (startOffset + (a + 0.5) * archW);
        const cuspX = cx + dir * (startOffset + (a + 1) * archW);
        if (midX >= 12 && midX <= width - 12) {
          pullis.push({ x: midX, y: cy });
          pullis.push({ x: midX, y: cy - archH * 0.55 });
          pullis.push({ x: midX, y: cy + archH * 0.55 });
          strokes.push({
            points: sampleDiamond(midX, cy, unit * 0.48, unit * 0.62),
            tone: 'kolam',
            width: 1.2,
            delay: Math.min(0.42, 0.2 + (a / arches) * 0.22),
          });
        }
        if (cuspX >= 12 && cuspX <= width - 12) {
          pullis.push({ x: cuspX, y: cy - archH * 0.85 });
          pullis.push({ x: cuspX, y: cy + archH * 0.85 });
        }
      }
    }
  }

  return { pullis, strokes };
}

interface KolamFloorCanvasProps {
  /** Active full-width corridor kolam index (0..CORRIDOR_KOLAMS.length - 1). */
  corridorIndex: number;
  /** Pauses live stroke drawing (e.g. reduced motion or user pause). */
  paused: boolean;
  /** Callback when one full auto-cycle finishes so parent smoothly transitions to the next design. */
  onCycleComplete?: () => void;
}

/**
 * Single Continuous Full-Width Living Corridor Kolam for the Sanctum Footer.
 *
 * Draws ONE bespoke, edge-to-edge architectural Tamil Kolam spanning 100% of the viewport width—
 * pulli dots bloom outward from the central sanctum mandala, then mirrored luminous chalk nibs
 * weave unbroken sikku ribbons, lotus medallions, and threshold borders all the way to both edges.
 */
export function KolamFloorCanvas({
  corridorIndex,
  paused,
  onCycleComplete,
}: KolamFloorCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCycleRef = useRef(onCycleComplete);
  useEffect(() => {
    onCycleRef.current = onCycleComplete;
  }, [onCycleComplete]);

  const spec = CORRIDOR_KOLAMS[corridorIndex % CORRIDOR_KOLAMS.length]!;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    io.observe(wrap);

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let comp: CorridorComposition = { pullis: [], strokes: [] };
    let lastProgress = paused ? 1 : 0.16;
    let lastAlpha = paused ? 0.94 : 1;

    const strokeColor = (tone: RibbonStroke['tone'], alpha: number) => {
      if (tone === 'kaavi') return `rgba(188, 52, 35, ${(alpha * 0.34).toFixed(3)})`;
      if (tone === 'gold') return `rgba(237, 196, 110, ${(alpha * 0.88).toFixed(3)})`;
      return `rgba(239, 233, 222, ${(alpha * 0.8).toFixed(3)})`;
    };

    const drawFrame = (progress: number, globalAlpha: number) => {
      if (width <= 0 || height <= 0) return;
      lastProgress = progress;
      lastAlpha = globalAlpha;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Subtle warm sanctum floor wash
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, 'rgba(6, 5, 4, 0)');
      bgGrad.addColorStop(0.5, 'rgba(201, 150, 66, 0.065)');
      bgGrad.addColorStop(1, 'rgba(6, 5, 4, 0.94)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 1. Pulli dots bloom outward from center across the entire viewport width
      const halfW = Math.max(1, width * 0.5);
      for (const p of comp.pullis) {
        const distNorm = Math.abs(p.x - halfW) / halfW;
        const localDot = Math.max(0.28, Math.min(1, (progress * 2.8 - distNorm * 0.55) * 1.6));
        const edgeFade = 1 - Math.pow(distNorm, 2.6) * 0.45;
        ctx.fillStyle = `rgba(239, 233, 222, ${(localDot * globalAlpha * edgeFade * 0.82).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.95, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Continuous unbroken full-width ribbons & central sacred mandala
      for (const s of comp.strokes) {
        const localP = Math.max(0, Math.min(1, (progress - s.delay) / Math.max(0.12, 1 - s.delay)));
        if (localP <= 0.005 || s.points.length < 2) continue;

        const maxIdx = Math.max(1, Math.floor(localP * (s.points.length - 1)));
        ctx.beginPath();
        ctx.moveTo(s.points[0]!.x, s.points[0]!.y);
        for (let i = 1; i <= maxIdx; i++) {
          ctx.lineTo(s.points[i]!.x, s.points[i]!.y);
        }
        ctx.strokeStyle = strokeColor(s.tone, globalAlpha);
        ctx.lineWidth = s.width * 1.1;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Warm luminous chalk drawing nib while tracing
        if (localP < 0.99 && s.tone !== 'kaavi') {
          const tip = s.points[maxIdx]!;
          const nibGrad = ctx.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 9);
          nibGrad.addColorStop(0, `rgba(255, 248, 228, ${(globalAlpha * 0.95).toFixed(3)})`);
          nibGrad.addColorStop(0.45, `rgba(237, 196, 110, ${(globalAlpha * 0.5).toFixed(3)})`);
          nibGrad.addColorStop(1, 'rgba(237, 196, 110, 0)');
          ctx.fillStyle = nibGrad;
          ctx.beginPath();
          ctx.arc(tip.x, tip.y, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Soft horizontal vignette at extreme left/right viewport edges so lines melt seamlessly
      const edgeGrad = ctx.createLinearGradient(0, 0, width, 0);
      edgeGrad.addColorStop(0, 'rgba(6, 5, 4, 0.85)');
      edgeGrad.addColorStop(0.05, 'rgba(6, 5, 4, 0)');
      edgeGrad.addColorStop(0.95, 'rgba(6, 5, 4, 0)');
      edgeGrad.addColorStop(1, 'rgba(6, 5, 4, 0.85)');
      ctx.fillStyle = edgeGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle bottom golden hairline
      ctx.strokeStyle = 'rgba(237, 196, 110, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height - 1);
      ctx.lineTo(width, height - 1);
      ctx.stroke();

      ctx.restore();
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(168, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      comp = buildCorridorComposition(spec.id, width, height);
      // Always repaint immediately after canvas resize (setting canvas.width clears buffer)
      drawFrame(paused ? 1 : lastProgress, paused ? 0.94 : lastAlpha);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const DRAW_MS = 4800;
    const HOLD_MS = 3200;
    const FADE_MS = 1000;
    const TOTAL_MS = DRAW_MS + HOLD_MS + FADE_MS;

    let startTime = performance.now();
    let cycled = false;

    if (paused) {
      drawFrame(1, 0.94);
      return () => {
        io.disconnect();
        ro.disconnect();
      };
    }

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!inView) {
        startTime = now;
        return;
      }

      const elapsed = now - startTime;
      if (elapsed >= TOTAL_MS) {
        if (!cycled) {
          cycled = true;
          onCycleRef.current?.();
        }
        return;
      }

      let progress = 1;
      let alpha = 1;
      if (elapsed < DRAW_MS) {
        const raw = elapsed / DRAW_MS;
        progress = 0.14 + 0.86 * (1 - Math.pow(1 - raw, 2.3));
      } else if (elapsed > DRAW_MS + HOLD_MS) {
        const fadeP = (elapsed - DRAW_MS - HOLD_MS) / FADE_MS;
        alpha = Math.max(0, 1 - fadeP);
      }

      drawFrame(progress, alpha);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
    };
  }, [spec.id, paused]);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className="pointer-events-none relative z-[1] mt-4 h-48 w-full overflow-hidden sm:h-56"
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
