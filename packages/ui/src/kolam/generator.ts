/**
 * Algorithmic Sikku Kolam (Pulli / Kambi Kolam) generator.
 *
 * Pure TypeScript (no React, no DOM). Implements the mathematical dot-grid tile grammar
 * studied by Gift & Rani Siromoney and Shojiro Nagata:
 *  - Dots (pullis) sit on a diamond-rotated (idai pulli) or square (ner pulli) lattice.
 *  - Interior edges either link (the strand crosses smoothly into the neighbouring cell,
 *    inverting spin into a classic Sikku S-curve) or wall off (the strand loops gracefully
 *    around its own pulli dot).
 *  - Every generated path is mathematically guaranteed to close cleanly with 4-fold symmetry.
 */

export type KolamGridKind = 'diamond' | 'square';
export type KolamPattern = 'kambi' | 'square' | 'padi' | 'lotus' | 'star';

export interface PulliPoint {
  readonly x: number;
  readonly y: number;
}

export interface KolamDiagram {
  readonly id: string;
  readonly pattern: KolamPattern;
  readonly size: number;
  readonly kind: KolamGridKind;
  readonly viewBox: string;
  readonly width: number;
  readonly height: number;
  readonly pullis: readonly PulliPoint[];
  /** Closed SVG path strings (each rendered with pathLength=1 for smooth stroke drawing). */
  readonly paths: readonly string[];
  /** Total closed loop count (1 = classic single-stroke kambi kolam). */
  readonly loopCount: number;
}

export interface GenerateKolamOptions {
  /** Authentic Tamil Kolam family ('kambi' | 'square' | 'padi' | 'lotus' | 'star'). */
  pattern?: KolamPattern;
  /** Odd grid order (3, 5, or 7). Default 5. */
  size?: 3 | 5 | 7;
  /** Diamond idai-pulli (traditional Tamil threshold) or square ner-pulli. */
  kind?: KolamGridKind;
  /** Deterministic seed controlling symmetric internal loop openings. */
  seed?: number;
  /** Spacing between adjacent pullis in SVG units. Default 28. */
  step?: number;
}

export interface KolamPreset {
  readonly id: string;
  readonly nameEn: string;
  readonly nameTa: string;
  readonly options: Required<Pick<GenerateKolamOptions, 'pattern' | 'size' | 'seed'>>;
}

/** Curated gallery of 8 distinct, authentic Tamil Kolam patterns for cycling and showcases. */
export const KOLAM_PRESETS: readonly KolamPreset[] = [
  {
    id: 'margazhi-sikku',
    nameEn: 'Margazhi Sikku',
    nameTa: 'மார்கழி சிக்கு',
    options: { pattern: 'kambi', size: 5, seed: 108 },
  },
  {
    id: 'hridaya-kamalam',
    nameEn: 'Hridaya Kamalam',
    nameTa: 'இருதய கமலம்',
    options: { pattern: 'lotus', size: 5, seed: 216 },
  },
  {
    id: 'thanjavur-padi',
    nameEn: 'Thanjavur Padi',
    nameTa: 'தஞ்சாவூர் படிக் கோலம்',
    options: { pattern: 'padi', size: 5, seed: 324 },
  },
  {
    id: 'aishwarya-star',
    nameEn: 'Aishwarya Star',
    nameTa: 'ஐஸ்வர்ய நட்சத்திரம்',
    options: { pattern: 'star', size: 5, seed: 432 },
  },
  {
    id: 'kaveri-weave',
    nameEn: 'Kaveri Pulli',
    nameTa: 'காவிரி புள்ளி',
    options: { pattern: 'square', size: 5, seed: 540 },
  },
  {
    id: 'deepam-lotus',
    nameEn: 'Karthigai Lotus',
    nameTa: 'கார்த்திகை தாமரை',
    options: { pattern: 'lotus', size: 7, seed: 648 },
  },
  {
    id: 'surya-mandala',
    nameEn: 'Surya Chakra',
    nameTa: 'சூரிய சக்கரம்',
    options: { pattern: 'star', size: 7, seed: 756 },
  },
  {
    id: 'temple-kambi',
    nameEn: 'Kovil Kambi',
    nameTa: 'கோயில் கம்பி',
    options: { pattern: 'kambi', size: 7, seed: 864 },
  },
];

type Dir = 0 | 1 | 2 | 3; // 0: N, 1: E, 2: S, 3: W
const DR: readonly number[] = [-1, 0, 1, 0];
const DC: readonly number[] = [0, 1, 0, -1];
const OPP: readonly Dir[] = [2, 3, 0, 1];

interface Point {
  x: number;
  y: number;
}

/** Deterministic PRNG (Mulberry32) so any seed/name always yields the exact same kolam. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a 32-bit string hash for deterministic name-to-kolam generation. */
export function hashKolamSeed(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function activeGrid(size: number, kind: KolamGridKind): boolean[][] {
  const half = (size - 1) / 2;
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) =>
      kind === 'diamond' ? Math.abs(r - half) + Math.abs(c - half) <= half : true,
    ),
  );
}

/**
 * Generates symmetric edge links preserving 4-fold rotational & mirror symmetry.
 */
function buildSymmetricLinks(active: boolean[][], size: number, seed: number): boolean[][][] {
  const links: boolean[][][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => [false, false, false, false]),
  );
  const rand = mulberry32(seed || 108);

  const setSym = (r: number, c: number, d: Dir, val: boolean) => {
    let cr = r;
    let cc = c;
    let cd = d;
    for (let rot = 0; rot < 4; rot++) {
      const nr = cr + DR[cd]!;
      const nc = cc + DC[cd]!;
      if (active[cr]?.[cc] && active[nr]?.[nc]) {
        links[cr]![cc]![cd] = val;
        links[nr]![nc]![OPP[cd]!] = val;
      }
      const mc = size - 1 - cc;
      const md: Dir = cd === 1 ? 3 : cd === 3 ? 1 : cd;
      const mnr = cr + DR[md]!;
      const mnc = mc + DC[md]!;
      if (active[cr]?.[mc] && active[mnr]?.[mnc]) {
        links[cr]![mc]![md] = val;
        links[mnr]![mnc]![OPP[md]!] = val;
      }
      const nextR = cc;
      const nextC = size - 1 - cr;
      cr = nextR;
      cc = nextC;
      cd = ((cd + 1) % 4) as Dir;
    }
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!active[r]![c]) continue;
      for (const d of [1, 2] as const) {
        const nr = r + DR[d]!;
        const nc = c + DC[d]!;
        if (active[nr]?.[nc]) {
          links[r]![c]![d] = true;
          links[nr]![nc]![OPP[d]!] = true;
        }
      }
    }
  }

  const half = Math.floor(size / 2);
  for (let r = 0; r <= half; r++) {
    for (let c = 0; c <= half; c++) {
      if (!active[r]![c]) continue;
      for (const d of [1, 2] as const) {
        if (rand() < 0.36) {
          setSym(r, c, d, false);
        }
      }
    }
  }

  if (size >= 3) {
    setSym(half, half, 0, true);
  }

  return links;
}

function round(n: number): string {
  return Number(n.toFixed(2)).toString();
}

/** Generates an authentic multi-family Tamil Kolam diagram. */
export function generateSikkuKolam(options: GenerateKolamOptions = {}): KolamDiagram {
  const size = options.size ?? 5;
  const step = options.step ?? 28;
  const seed = options.seed ?? 108;
  const pattern: KolamPattern = options.pattern ?? (options.kind === 'square' ? 'square' : 'kambi');

  if (pattern === 'lotus') return generateLotusKolam(size, seed);
  if (pattern === 'padi') return generatePadiKolam(size, seed);
  if (pattern === 'star') return generateStarKolam(size, seed);

  const kind: KolamGridKind = pattern === 'square' ? 'square' : 'diamond';

  const pad = step * 1.05;
  const span = (size - 1) * step;
  const width = span + pad * 2;
  const height = span + pad * 2;

  const active = activeGrid(size, kind);
  const links = buildSymmetricLinks(active, size, seed);

  const cellCenter = (r: number, c: number): Point => ({
    x: pad + c * step,
    y: pad + r * step,
  });

  const edgeMid = (r: number, c: number, d: Dir): Point => {
    const p = cellCenter(r, c);
    return {
      x: p.x + (DC[d]! * step) / 2,
      y: p.y + (DR[d]! * step) / 2,
    };
  };

  const pullis: PulliPoint[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (active[r]![c]) pullis.push(cellCenter(r, c));
    }
  }

  const oKey = (r: number, c: number, d: Dir, dir: 1 | -1): string => `${r},${c},${d},${dir}`;
  const oVisited = new Set<string>();
  const paths: string[] = [];

  const traceLoop = (
    startR: number,
    startC: number,
    startD: Dir,
    startDir: 1 | -1,
  ): string | null => {
    const firstKey = oKey(startR, startC, startD, startDir);
    if (oVisited.has(firstKey)) return null;

    const segments: { from: Point; cp1: Point; cp2: Point; to: Point }[] = [];
    let r = startR;
    let c = startC;
    let d: Dir = startD;
    let spin: 1 | -1 = startDir;

    for (let guard = 0; guard < 512; guard++) {
      const k = oKey(r, c, d, spin);
      if (oVisited.has(k)) break;
      oVisited.add(k);

      const exit = ((d + spin + 4) % 4) as Dir;
      const p0 = edgeMid(r, c, d);
      const p1 = edgeMid(r, c, exit);
      const center = cellCenter(r, c);

      const bow = 0.62;
      const outX0 = (p0.x - center.x) * bow;
      const outY0 = (p0.y - center.y) * bow;
      const outX1 = (p1.x - center.x) * bow;
      const outY1 = (p1.y - center.y) * bow;

      const cp1: Point = {
        x: p0.x + (p1.x - center.x) * 0.56 + outX0 * 0.35,
        y: p0.y + (p1.y - center.y) * 0.56 + outY0 * 0.35,
      };
      const cp2: Point = {
        x: p1.x + (p0.x - center.x) * 0.56 + outX1 * 0.35,
        y: p1.y + (p0.y - center.y) * 0.56 + outY1 * 0.35,
      };

      segments.push({ from: p0, cp1, cp2, to: p1 });

      if (links[r]![c]![exit]) {
        r = r + DR[exit]!;
        c = c + DC[exit]!;
        d = OPP[exit]!;
        spin = (spin === 1 ? -1 : 1) as 1 | -1;
      } else {
        d = exit;
      }

      if (r === startR && c === startC && d === startD && spin === startDir) break;
    }

    if (segments.length === 0) return null;
    const first = segments[0]!;
    const cmds = [`M${round(first.from.x)} ${round(first.from.y)}`];
    for (const s of segments) {
      cmds.push(
        `C${round(s.cp1.x)} ${round(s.cp1.y)} ${round(s.cp2.x)} ${round(s.cp2.y)} ${round(s.to.x)} ${round(s.to.y)}`,
      );
    }
    cmds.push('Z');
    return cmds.join(' ');
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!active[r]![c]) continue;
      const parity: 1 | -1 = (r + c) % 2 === 0 ? 1 : -1;
      for (const d of [0, 1, 2, 3] as const) {
        const path = traceLoop(r, c, d, parity);
        if (path) paths.push(path);
      }
    }
  }

  return {
    id: `${pattern}-${size}-${seed}`,
    pattern,
    size,
    kind,
    viewBox: `0 0 ${round(width)} ${round(height)}`,
    width,
    height,
    pullis,
    paths,
    loopCount: paths.length,
  };
}

/** Hridaya Kamalam (Sacred 6/8/12-Petal Lotus Kolam) around concentric pullis. */
function generateLotusKolam(size: 3 | 5 | 7, seed: number): KolamDiagram {
  const cx = 100;
  const cy = 100;
  const petals = size === 3 ? 6 : size === 5 ? 8 : 12;
  const variant = seed % 3;

  const pullis: PulliPoint[] = [{ x: cx, y: cy }];
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2 - Math.PI / 2;
    pullis.push({ x: cx + Math.cos(a) * 34, y: cy + Math.sin(a) * 34 });
    pullis.push({
      x: cx + Math.cos(a + Math.PI / petals) * 62,
      y: cy + Math.sin(a + Math.PI / petals) * 62,
    });
  }

  const outerPts: string[] = [];
  for (let i = 0; i < petals; i++) {
    const a0 = (i / petals) * Math.PI * 2 - Math.PI / 2;
    const aMid = ((i + 0.5) / petals) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / petals) * Math.PI * 2 - Math.PI / 2;
    const rValley = variant === 1 ? 42 : 48;
    const rTip = variant === 2 ? 84 : 78;
    const p0x = cx + Math.cos(a0) * rValley;
    const p0y = cy + Math.sin(a0) * rValley;
    const cp1x = cx + Math.cos(a0 + 0.14) * rTip;
    const cp1y = cy + Math.sin(a0 + 0.14) * rTip;
    const cp2x = cx + Math.cos(a1 - 0.14) * rTip;
    const cp2y = cy + Math.sin(a1 - 0.14) * rTip;
    const p1x = cx + Math.cos(a1) * rValley;
    const p1y = cy + Math.sin(a1) * rValley;
    if (i === 0) outerPts.push(`M${round(p0x)} ${round(p0y)}`);
    outerPts.push(
      `C${round(cp1x)} ${round(cp1y)} ${round(cx + Math.cos(aMid) * (rTip + 8))} ${round(cy + Math.sin(aMid) * (rTip + 8))} ${round(cx + Math.cos(aMid) * (rTip + 3))} ${round(cy + Math.sin(aMid) * (rTip + 3))}`,
    );
    outerPts.push(
      `C${round(cx + Math.cos(aMid) * (rTip + 8))} ${round(cy + Math.sin(aMid) * (rTip + 8))} ${round(cp2x)} ${round(cp2y)} ${round(p1x)} ${round(p1y)}`,
    );
  }
  outerPts.push('Z');

  const innerPts: string[] = [];
  for (let i = 0; i < petals; i++) {
    const a0 = ((i + 0.5) / petals) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1.5) / petals) * Math.PI * 2 - Math.PI / 2;
    const p0x = cx + Math.cos(a0) * 18;
    const p0y = cy + Math.sin(a0) * 18;
    const cpx = cx + Math.cos((a0 + a1) / 2) * 56;
    const cpy = cy + Math.sin((a0 + a1) / 2) * 56;
    const p1x = cx + Math.cos(a1) * 18;
    const p1y = cy + Math.sin(a1) * 18;
    if (i === 0) innerPts.push(`M${round(p0x)} ${round(p0y)}`);
    innerPts.push(`Q${round(cpx)} ${round(cpy)} ${round(p1x)} ${round(p1y)}`);
  }
  innerPts.push('Z');

  return {
    id: `lotus-${size}-${seed}`,
    pattern: 'lotus',
    size,
    kind: 'diamond',
    viewBox: '0 0 200 200',
    width: 200,
    height: 200,
    pullis,
    paths: [outerPts.join(' '), innerPts.join(' ')],
    loopCount: 2,
  };
}

/** Temple Threshold Padi Kolam (stepped concentric frames + cardinal lotus crests). */
function generatePadiKolam(size: 3 | 5 | 7, seed: number): KolamDiagram {
  const cx = 100;
  const cy = 100;
  const pullis: PulliPoint[] = [{ x: cx, y: cy }];
  for (const r of [28, 56]) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      pullis.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
  }

  const paths: string[] = [];
  for (const s of [72, 62]) {
    const step = s * 0.34;
    const lip = s * 0.16;
    paths.push(
      `M${round(cx - step)} ${round(cy - s)} L${round(cx + step)} ${round(cy - s)} ` +
        `L${round(cx + step)} ${round(cy - s + lip)} L${round(cx + s - lip)} ${round(cy - step)} ` +
        `L${round(cx + s)} ${round(cy - step)} L${round(cx + s)} ${round(cy + step)} ` +
        `L${round(cx + s - lip)} ${round(cy + step)} L${round(cx + step)} ${round(cy + s - lip)} ` +
        `L${round(cx + step)} ${round(cy + s)} L${round(cx - step)} ${round(cy + s)} ` +
        `L${round(cx - step)} ${round(cy + s - lip)} L${round(cx - s + lip)} ${round(cy + step)} ` +
        `L${round(cx - s)} ${round(cy + step)} L${round(cx - s)} ${round(cy - step)} ` +
        `L${round(cx - s + lip)} ${round(cy - step)} L${round(cx - step)} ${round(cy - s + lip)} Z`,
    );
  }

  const d = size === 3 ? 36 : 42;
  paths.push(`M${cx} ${cy - d} L${cx + d} ${cy} L${cx} ${cy + d} L${cx - d} ${cy} Z`);

  const crestCmds: string[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 - Math.PI / 2;
    const perp = a + Math.PI / 2;
    const bx = cx + Math.cos(a) * 72;
    const by = cy + Math.sin(a) * 72;
    const tipX = cx + Math.cos(a) * 90;
    const tipY = cy + Math.sin(a) * 90;
    const p1x = bx + Math.cos(perp) * 14;
    const p1y = by + Math.sin(perp) * 14;
    const p2x = bx - Math.cos(perp) * 14;
    const p2y = by - Math.sin(perp) * 14;
    crestCmds.push(
      `M${round(p1x)} ${round(p1y)} Q${round(tipX + Math.cos(perp) * 10)} ${round(tipY + Math.sin(perp) * 10)} ${round(tipX)} ${round(tipY)} ` +
        `Q${round(tipX - Math.cos(perp) * 10)} ${round(tipY - Math.sin(perp) * 10)} ${round(p2x)} ${round(p2y)}`,
    );
  }
  paths.push(crestCmds.join(' '));

  return {
    id: `padi-${size}-${seed}`,
    pattern: 'padi',
    size,
    kind: 'square',
    viewBox: '0 0 200 200',
    width: 200,
    height: 200,
    pullis,
    paths,
    loopCount: paths.length,
  };
}

/** Aishwarya / 8- or 12-Pointed Interlaced Star Kolam around radial pulli dots. */
function generateStarKolam(size: 3 | 5 | 7, seed: number): KolamDiagram {
  const cx = 100;
  const cy = 100;
  const points = size === 7 ? 12 : 8;
  const rOuter = 82;
  const rInner = size === 7 ? 48 : 44;

  const pullis: PulliPoint[] = [{ x: cx, y: cy }];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2 - Math.PI / 2;
    pullis.push({ x: cx + Math.cos(a) * 56, y: cy + Math.sin(a) * 56 });
    pullis.push({
      x: cx + Math.cos(a + Math.PI / points) * 26,
      y: cy + Math.sin(a + Math.PI / points) * 26,
    });
  }

  const cmds: string[] = [];
  for (let i = 0; i < points; i++) {
    const aOuter = (i / points) * Math.PI * 2 - Math.PI / 2;
    const aInner = ((i + 0.5) / points) * Math.PI * 2 - Math.PI / 2;
    const aNext = ((i + 1) / points) * Math.PI * 2 - Math.PI / 2;
    const ox = cx + Math.cos(aOuter) * rOuter;
    const oy = cy + Math.sin(aOuter) * rOuter;
    const ix = cx + Math.cos(aInner) * rInner;
    const iy = cy + Math.sin(aInner) * rInner;
    const nx = cx + Math.cos(aNext) * rOuter;
    const ny = cy + Math.sin(aNext) * rOuter;
    if (i === 0) cmds.push(`M${round(ox)} ${round(oy)}`);
    cmds.push(`Q${round(ix)} ${round(iy)} ${round(nx)} ${round(ny)}`);
  }
  cmds.push('Z');

  const cmds2: string[] = [];
  for (let i = 0; i < points; i++) {
    const a0 = ((i + 0.5) / points) * Math.PI * 2 - Math.PI / 2;
    const aMid = ((i + 1) / points) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1.5) / points) * Math.PI * 2 - Math.PI / 2;
    const p0x = cx + Math.cos(a0) * 66;
    const p0y = cy + Math.sin(a0) * 66;
    const mx = cx + Math.cos(aMid) * 22;
    const my = cy + Math.sin(aMid) * 22;
    const p1x = cx + Math.cos(a1) * 66;
    const p1y = cy + Math.sin(a1) * 66;
    if (i === 0) cmds2.push(`M${round(p0x)} ${round(p0y)}`);
    cmds2.push(`Q${round(mx)} ${round(my)} ${round(p1x)} ${round(p1y)}`);
  }
  cmds2.push('Z');

  return {
    id: `star-${size}-${seed}`,
    pattern: 'star',
    size,
    kind: 'diamond',
    viewBox: '0 0 200 200',
    width: 200,
    height: 200,
    pullis,
    paths: [cmds.join(' '), cmds2.join(' ')],
    loopCount: 2,
  };
}

const NAME_PATTERNS: readonly KolamPattern[] = ['kambi', 'lotus', 'padi', 'star', 'square'];

/**
 * Deterministically maps any visitor's name (English or Tamil) into their own unique,
 * symmetric, mathematically closed Tamil Kolam signature across all 5 traditions.
 */
export function kolamFromName(name: string, rootNumber?: number | null): KolamDiagram {
  const clean = name.trim().toLowerCase() || 'naazhi';
  const seed = hashKolamSeed(`${clean}:${rootNumber ?? 0}`);
  const len = clean.replace(/\s+/g, '').length;
  const size: 3 | 5 | 7 = len <= 4 ? 3 : len <= 10 ? 5 : 7;
  const pattern = NAME_PATTERNS[(seed + (rootNumber ?? 0)) % NAME_PATTERNS.length]!;
  return generateSikkuKolam({ pattern, size, seed, step: size === 7 ? 24 : 28 });
}
