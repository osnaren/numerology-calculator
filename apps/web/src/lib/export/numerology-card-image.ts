import { toTamilNumerals } from '@naazhi/i18n';
import { kolamFromName } from '@naazhi/ui';

export interface NumerologyCardExportInput {
  name: string;
  root: number;
  total: number;
  compound: number | null;
  systemLabel: string;
  grahaId: string;
  grahaName: string;
  grahaAlt: string;
  grahaColor: string;
  title: string;
  keywords: readonly string[];
  letters: readonly { char: string; value: number | null }[];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawOrnamentalRule(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
  const step = 28;
  const count = Math.floor(w / step);
  const startX = x + (w - count * step) / 2 + step / 2;
  for (let i = 0; i < count; i++) {
    const cx = startX + i * step;
    ctx.strokeStyle = '#c4933f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, y - 5);
    ctx.lineTo(cx + 5, y);
    ctx.lineTo(cx, y + 5);
    ctx.lineTo(cx - 5, y);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = i % 2 === 0 ? '#bc3423' : '#2f6d5d';
    ctx.beginPath();
    ctx.arc(cx, y, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Renders the heirloom Panai Olai Numerology Portrait Card (1080×1350, 4:5 share-ready)
 * featuring the baked 3D Graha portrait, crisp root & Tamil numeral, letter breakdown, and
 * personal algorithmic Sikku Kolam — exported as PNG or JPG (never SVG).
 */
export async function renderNumerologyCardBlob(
  input: NumerologyCardExportInput,
  format: 'png' | 'jpg',
): Promise<Blob> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const serifFont = '"Tiro Tamil", "Noto Serif Tamil", Georgia, serif';
  const sansFont = '"Noto Sans Tamil", system-ui, -apple-system, sans-serif';
  const monoFont = 'ui-monospace, SFMono-Regular, Menlo, monospace';

  // Deep granite sanctum margin
  ctx.fillStyle = '#0c0a09';
  ctx.fillRect(0, 0, W, H);

  // Warm illuminated Panai Olai ivory parchment card
  const pad = 34;
  const cx = pad;
  const cy = pad;
  const cw = W - pad * 2;
  const ch = H - pad * 2;

  drawRoundedRect(ctx, cx, cy, cw, ch, 24);
  const bgGrad = ctx.createLinearGradient(cx, cy, cx, cy + ch);
  bgGrad.addColorStop(0, '#fffef8');
  bgGrad.addColorStop(0.55, '#faf3e2');
  bgGrad.addColorStop(1, '#f3e7ce');
  ctx.fillStyle = bgGrad;
  ctx.fill();

  // Ebony Sattam top & bottom palm-leaf binding slats
  ctx.fillStyle = '#181411';
  drawRoundedRect(ctx, cx, cy, cw, 28, 12);
  ctx.fill();
  drawRoundedRect(ctx, cx, cy + ch - 28, cw, 28, 12);
  ctx.fill();

  // Double engraved brass border
  ctx.strokeStyle = '#c4933f';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, cx + 18, cy + 44, cw - 36, ch - 88, 16);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(196, 147, 63, 0.32)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, cx + 28, cy + 54, cw - 56, ch - 108, 12);
  ctx.stroke();

  // Traditional Olai cord eyelets
  for (const ex of [cx + 56, cx + cw - 56]) {
    ctx.fillStyle = '#181411';
    ctx.beginPath();
    ctx.arc(ex, cy + 88, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c4933f';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // Top epigraph
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9a6918';
  ctx.font = `700 16px ${monoFont}`;
  ctx.fillText(`NAAZHI · நாழி  ·  ${input.systemLabel.toUpperCase()} NUMEROLOGY`, W / 2, cy + 94);

  drawOrnamentalRule(ctx, cx + 64, cy + 124, cw - 128);

  // Name Header
  ctx.fillStyle = '#1a140f';
  ctx.font = `700 68px ${serifFont}`;
  ctx.fillText(input.name, W / 2, cy + 214, cw - 120);

  ctx.fillStyle = '#6b5336';
  ctx.font = `italic 30px ${serifFont}`;
  ctx.fillText(input.title, W / 2, cy + 262, cw - 120);

  // Hero Center Medallion: Left = Root + Tamil Numeral | Right = 3D Baked Graha Portrait
  const heroY = cy + 312;
  const heroH = 310;
  drawRoundedRect(ctx, cx + 56, heroY, cw - 112, heroH, 20);
  ctx.fillStyle = '#16120f';
  ctx.fill();
  ctx.strokeStyle = 'rgba(237, 196, 110, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Warm planetary radial glow inside the obsidian sanctum window
  const glowGrad = ctx.createRadialGradient(
    cx + cw - 240,
    heroY + heroH / 2,
    12,
    cx + cw - 240,
    heroY + heroH / 2,
    170,
  );
  glowGrad.addColorStop(0, `${input.grahaColor}55`);
  glowGrad.addColorStop(1, 'rgba(22, 18, 15, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(cx + 56, heroY, cw - 112, heroH);

  // Giant Luminous Root Number + Tamil Glyph
  ctx.textAlign = 'left';
  ctx.fillStyle = '#edc46e';
  ctx.font = `700 176px Georgia, serif`;
  ctx.fillText(String(input.root), cx + 106, heroY + 204);

  const numW = ctx.measureText(String(input.root)).width;
  ctx.fillStyle = '#d3a858';
  ctx.font = `600 72px ${serifFont}`;
  ctx.fillText(toTamilNumerals(input.root), cx + 124 + numW, heroY + 196);

  // Ruled-by Graha label
  ctx.fillStyle = '#f5ecd8';
  ctx.font = `600 26px ${sansFont}`;
  ctx.fillText(`${input.grahaName}  ·  ${input.grahaAlt}`, cx + 106, heroY + 258);

  const compoundText =
    input.compound !== null
      ? `Compound ${input.compound}  →  Root ${input.root}`
      : `Total ${input.total}  →  Root ${input.root}`;
  ctx.fillStyle = '#bda988';
  ctx.font = `500 16px ${monoFont}`;
  ctx.fillText(compoundText.toUpperCase(), cx + 106, heroY + 286);

  // Paint the baked 3D Planet Portrait (`/portraits/[graha].webp`)
  const portrait = await loadImage(`/portraits/${input.grahaId}.webp`);
  if (portrait) {
    const pSize = 248;
    const px = cx + cw - 92 - pSize;
    const py = heroY + (heroH - pSize) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(px + pSize / 2, py + pSize / 2, pSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(portrait, px, py, pSize, pSize);
    ctx.restore();
  }

  // Letter-by-Letter Calculation Chips
  const lettersY = heroY + heroH + 42;
  const activeLetters = input.letters.filter((l) => l.value !== null).slice(0, 14);
  if (activeLetters.length > 0) {
    const tileW = Math.min(58, Math.floor((cw - 140) / activeLetters.length) - 8);
    const gap = 8;
    const totalW = activeLetters.length * tileW + (activeLetters.length - 1) * gap;
    let lx = (W - totalW) / 2;

    for (const l of activeLetters) {
      drawRoundedRect(ctx, lx, lettersY, tileW, 74, 10);
      ctx.fillStyle = '#fffef9';
      ctx.fill();
      ctx.strokeStyle = 'rgba(196, 147, 63, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#1b1510';
      ctx.font = `700 24px ${serifFont}`;
      ctx.fillText(l.char, lx + tileW / 2, lettersY + 33);

      ctx.fillStyle = '#b92b27';
      ctx.font = `700 18px ${monoFont}`;
      ctx.fillText(String(l.value), lx + tileW / 2, lettersY + 60);
      lx += tileW + gap;
    }
  }

  // Bottom Chamber: Personal Algorithmic Sikku Kolam (Left) + Keywords & Meaning (Right)
  const botY = lettersY + 114;
  const kolamBox = 310;
  const kolamX = cx + 76;

  drawRoundedRect(ctx, kolamX, botY, kolamBox, kolamBox, 18);
  ctx.fillStyle = '#fffef9';
  ctx.fill();
  ctx.strokeStyle = 'rgba(196, 147, 63, 0.42)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Draw the exact mathematical Sikku Kolam onto Canvas using Path2D
  const diagram = kolamFromName(input.name, input.root);
  const scaleK = (kolamBox - 44) / Math.max(diagram.width, diagram.height);
  const offX = kolamX + (kolamBox - diagram.width * scaleK) / 2;
  const offY = botY + (kolamBox - diagram.height * scaleK) / 2;

  ctx.save();
  ctx.translate(offX, offY);
  ctx.scale(scaleK, scaleK);

  // Pulli dots
  ctx.fillStyle = '#5c4730';
  for (const p of diagram.pullis) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Kaavi under-glow + Crisp crimson-gold Kolam strands
  for (const d of diagram.paths) {
    const path = new Path2D(d);
    ctx.strokeStyle = 'rgba(188, 52, 35, 0.22)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke(path);

    ctx.strokeStyle = '#bc3423';
    ctx.lineWidth = 1.65;
    ctx.stroke(path);
  }
  ctx.restore();

  // Right column: Personal Kolam label + Keywords
  const infoX = kolamX + kolamBox + 46;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9a6918';
  ctx.font = `700 14px ${monoFont}`;
  ctx.fillText('PERSONAL SIKKU KOLAM · SIGNATURE', infoX, botY + 34);

  ctx.fillStyle = '#1f1812';
  ctx.font = `600 28px ${serifFont}`;
  ctx.fillText('Key Qualities', infoX, botY + 80);

  input.keywords.slice(0, 5).forEach((kw, idx) => {
    const ky = botY + 124 + idx * 38;
    ctx.fillStyle = '#bc3423';
    ctx.beginPath();
    ctx.arc(infoX + 6, ky - 7, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#382d22';
    ctx.font = `500 23px ${sansFont}`;
    ctx.fillText(kw, infoX + 24, ky, cw - (infoX - cx) - 70);
  });

  // Bottom decorative rule & URL
  drawOrnamentalRule(ctx, cx + 64, cy + ch - 110, cw - 128);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7d6e5a';
  ctx.font = `600 15px ${monoFont}`;
  ctx.fillText('NAAZHI · நாழி  ·  TAMIL NUMEROLOGY  ·  naazhi.vercel.app', W / 2, cy + ch - 68);

  const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to encode numerology card'))),
      mime,
      format === 'jpg' ? 0.94 : undefined,
    );
  });
}
