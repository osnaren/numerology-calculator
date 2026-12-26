import type { DailyPanchangam } from '@naazhi/core';
import { pick, toTamilNumerals, type Locale } from '@naazhi/i18n';

export interface DailySheetExportInput {
  panchangam: DailyPanchangam;
  cityName: string;
  timeZone: string;
  locale: Locale;
  starName: string;
  labels: {
    nallaNeram: string;
    rahuKalam: string;
    yamagandam: string;
    gulikai: string;
    soolam: string;
    thithi: string;
    nakshatram: string;
    yogam: string;
    karanam: string;
  };
}

function fmtTime(date: Date, timeZone: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).format(date);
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

function drawNaazhiBrassRule(ctx: CanvasRenderingContext2D, x: number, y: number, w: number) {
  const cx = x + w / 2;
  ctx.strokeStyle = 'rgba(184, 132, 47, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(cx - 28, y);
  ctx.moveTo(cx + 28, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();

  // Central Chola Kudu lotus finial
  ctx.strokeStyle = '#b8842f';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 24, y);
  ctx.quadraticCurveTo(cx - 8, y, cx, y - 8);
  ctx.quadraticCurveTo(cx + 8, y, cx + 24, y);
  ctx.quadraticCurveTo(cx + 8, y, cx, y + 8);
  ctx.quadraticCurveTo(cx - 8, y, cx - 24, y);
  ctx.stroke();

  ctx.fillStyle = '#b22a22';
  ctx.beginPath();
  ctx.arc(cx, y, 2.8, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Renders Naazhi's own Sacred Observatory Tamil Daily Broadsheet onto a crisp 2× Retina
 * HTML5 Canvas — carved granite crown + engraved celestial arc + fine cotton-rag ivory
 * hairline ledger (zero cloned chrome, zero left-border stripes).
 */
export async function renderDailySheetBlob(
  input: DailySheetExportInput,
  format: 'png' | 'jpg',
): Promise<Blob> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const W = 880;
  const H = 1260;
  const SCALE = 2;
  const canvas = document.createElement('canvas');
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.scale(SCALE, SCALE);
  const { panchangam: p, locale, cityName, timeZone, starName, labels } = input;

  // Deep temple granite outer frame
  ctx.fillStyle = '#0c0a09';
  ctx.fillRect(0, 0, W, H);

  const pad = 28;
  const cardX = pad;
  const cardY = pad;
  const cardW = W - pad * 2;
  const cardH = H - pad * 2;

  // Main cotton-rag ivory broadsheet
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 16);
  ctx.fillStyle = '#fbf8f1';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201, 150, 66, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Carved Temple Granite Observatory Crown
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 16);
  ctx.clip();

  const crownH = 166;
  ctx.fillStyle = '#13100e';
  ctx.fillRect(cardX, cardY, cardW, crownH);

  // Engraved celestial arcs inside granite crown
  ctx.strokeStyle = 'rgba(237, 196, 110, 0.2)';
  ctx.lineWidth = 1;
  for (const r of [140, 114, 88]) {
    ctx.beginPath();
    ctx.arc(W / 2, cardY + crownH + 42, r, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  const serifFont = '"Tiro Tamil", "Noto Serif Tamil", Georgia, serif';
  const sansFont = '"Noto Sans Tamil", system-ui, -apple-system, sans-serif';
  const monoFont = 'ui-monospace, SFMono-Regular, Menlo, monospace';

  const gregMonthYear = new Intl.DateTimeFormat(locale === 'ta' ? 'ta-IN' : 'en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(p.date);
  const dd = new Intl.DateTimeFormat('en-GB', { day: '2-digit', timeZone }).format(p.date);
  const mm = new Intl.DateTimeFormat('en-GB', { month: '2-digit', timeZone }).format(p.date);
  const yyyy = new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone }).format(p.date);
  const gregNumeric = `${dd} · ${mm} · ${yyyy}`;

  // Top metadata strip inside crown
  ctx.textAlign = 'left';
  ctx.fillStyle = '#edc46e';
  ctx.font = `600 13px ${monoFont}`;
  ctx.fillText('NAAZHI · நாழி', cardX + 36, cardY + 38);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#c8baa1';
  ctx.font = `500 14px ${sansFont}`;
  ctx.fillText(
    `${cityName}  ·  ${pick(p.ayanam, locale)}  ·  ${pick(p.tamilMonth.season, locale)}`,
    cardX + cardW - 36,
    cardY + 38,
  );

  ctx.strokeStyle = 'rgba(237, 196, 110, 0.22)';
  ctx.beginPath();
  ctx.moveTo(cardX + 36, cardY + 54);
  ctx.lineTo(cardX + cardW - 36, cardY + 54);
  ctx.stroke();

  const monthLabel = pick(p.tamilMonth.name, locale);
  const yearLabel = pick(p.tamilYear, locale);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fffaf0';
  ctx.font = `700 34px ${serifFont}`;
  ctx.fillText(gregMonthYear, cardX + 36, cardY + 106);

  ctx.fillStyle = '#cbb894';
  ctx.font = `500 16px ${sansFont}`;
  ctx.fillText(
    locale === 'ta'
      ? `${yearLabel} வருடம் · ${monthLabel} மாதம்`
      : `${yearLabel} Samvatsara · ${monthLabel} Month`,
    cardX + 36,
    cardY + 138,
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#f2dfb7';
  ctx.font = `500 15px ${sansFont}`;
  ctx.fillText(pick(p.paksham, locale), cardX + cardW - 36, cardY + 114);
  ctx.restore();

  // Monumental Typographic Date Sanctuary
  const heroTop = cardY + crownH + 26;

  // Pale classical Tamil numeral watermark
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(201, 150, 66, 0.08)';
  ctx.font = `600 210px ${serifFont}`;
  ctx.fillText(toTamilNumerals(p.tamilDay), W / 2, heroTop + 215);

  ctx.fillStyle = '#b22a22';
  ctx.font = `700 34px ${serifFont}`;
  ctx.fillText(monthLabel, W / 2, heroTop + 44);

  ctx.fillStyle = '#b22a22';
  ctx.font = `700 152px Georgia, serif`;
  ctx.fillText(String(p.tamilDay), W / 2, heroTop + 188);

  ctx.fillStyle = '#8c251d';
  ctx.font = `600 26px ${serifFont}`;
  ctx.fillText(pick(p.kalams.vaaram, locale), W / 2, heroTop + 234);

  ctx.fillStyle = '#1c2127';
  ctx.font = `700 36px ${sansFont}`;
  ctx.fillText(gregNumeric, W / 2, heroTop + 286);

  // Clean Hairline Saka / Hijri Concordance Strip
  const concY = heroTop + 312;
  ctx.strokeStyle = '#dfd1b5';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cardX + 120, concY);
  ctx.lineTo(cardX + cardW - 120, concY);
  ctx.moveTo(cardX + 120, concY + 42);
  ctx.lineTo(cardX + cardW - 120, concY + 42);
  ctx.stroke();

  const sakaText =
    locale === 'ta'
      ? `சக ${p.saka.year} ${p.saka.month.ta} ${p.saka.day}`
      : `Saka ${p.saka.year} ${p.saka.month.en} ${p.saka.day}`;
  const hijriText =
    locale === 'ta'
      ? `ஹிஜ்ரி ${p.hijri.year} ${p.hijri.month.ta} ${p.hijri.day}`
      : `Hijri ${p.hijri.year} ${p.hijri.month.en} ${p.hijri.day}`;

  ctx.fillStyle = '#5a4e3f';
  ctx.font = `500 16px ${sansFont}`;
  ctx.fillText(`${sakaText}   /   ${hijriText}`, W / 2, concY + 27);

  // Bespoke Naazhi Chola Brass Finial Rule
  const ruleY = concY + 76;
  drawNaazhiBrassRule(ctx, cardX + 44, ruleY, cardW - 88);

  // Architectural 2-Column Broadsheet Hairline Ledger (Zero Left-Border Cards!)
  const ledgerTop = ruleY + 26;
  const midX = W / 2;
  const rowH = 92;

  // Vertical center hairline
  ctx.strokeStyle = '#dfd1b5';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(midX, ledgerTop);
  ctx.lineTo(midX, ledgerTop + rowH * 4 - 14);
  ctx.stroke();

  const rahuText = `${fmtTime(p.kalams.rahuKalam.start, timeZone, locale)} – ${fmtTime(p.kalams.rahuKalam.end, timeZone, locale)}`;
  const yamaText = `${fmtTime(p.kalams.yamagandam.start, timeZone, locale)} – ${fmtTime(p.kalams.yamagandam.end, timeZone, locale)}`;
  const gulikaiText = `${fmtTime(p.kalams.gulikai.start, timeZone, locale)} – ${fmtTime(p.kalams.gulikai.end, timeZone, locale)}`;

  const leftRows = [
    { k: labels.thithi, v: `${pick(p.thithi.name, locale)}`, color: '#7a643d' },
    { k: labels.nakshatram, v: `${starName} · ${pick(p.nokkuNaal, locale)}`, color: '#7a643d' },
    {
      k: `${labels.yogam} · ${labels.karanam}`,
      v: `${pick(p.yogam.name, locale)} · ${pick(p.karanam.name, locale)}`,
      color: '#7a643d',
    },
    {
      k: labels.soolam,
      v: `${pick(p.soolam.direction, locale)} · ${pick(p.soolam.parigaram, locale)}`,
      color: '#7a643d',
    },
  ];

  const rightRows = [
    { k: labels.nallaNeram, v: p.traditionalNallaNeram.join(' · '), color: '#1b5a47' },
    { k: labels.rahuKalam, v: rahuText, color: '#b22a22' },
    { k: labels.yamagandam, v: yamaText, color: '#7a643d' },
    { k: labels.gulikai, v: gulikaiText, color: '#665c50' },
  ];

  ctx.textAlign = 'left';
  leftRows.forEach((row, i) => {
    const y = ledgerTop + i * rowH;
    if (i > 0) {
      ctx.strokeStyle = '#ebe1cc';
      ctx.beginPath();
      ctx.moveTo(cardX + 44, y - 10);
      ctx.lineTo(midX - 24, y - 10);
      ctx.stroke();
    }
    ctx.fillStyle = row.color;
    ctx.font = `600 13px ${sansFont}`;
    ctx.fillText(row.k, cardX + 44, y + 18);

    ctx.fillStyle = '#181410';
    ctx.font = `700 20px ${sansFont}`;
    ctx.fillText(row.v, cardX + 44, y + 50, midX - cardX - 72);
  });

  rightRows.forEach((row, i) => {
    const y = ledgerTop + i * rowH;
    if (i > 0) {
      ctx.strokeStyle = '#ebe1cc';
      ctx.beginPath();
      ctx.moveTo(midX + 28, y - 10);
      ctx.lineTo(cardX + cardW - 44, y - 10);
      ctx.stroke();
    }
    ctx.fillStyle = row.color;
    ctx.font = `600 13px ${sansFont}`;
    ctx.fillText(row.k, midX + 28, y + 18);

    ctx.fillStyle = '#181410';
    ctx.font = `700 20px ${sansFont}`;
    ctx.fillText(row.v, midX + 28, y + 50, cardX + cardW - midX - 72);
  });

  // Editorial Daily Thirukkural Colophon
  const kuralY = ledgerTop + rowH * 4 + 24;
  ctx.strokeStyle = '#dfd1b5';
  ctx.beginPath();
  ctx.moveTo(cardX + 44, kuralY);
  ctx.lineTo(cardX + cardW - 44, kuralY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#8a611c';
  ctx.font = `600 13px ${sansFont}`;
  ctx.fillText(
    `திருக்குறள் #${p.kural.number}  ·  ${pick(p.kural.chapter, locale)}`,
    W / 2,
    kuralY + 34,
  );

  ctx.fillStyle = '#1a140f';
  ctx.font = `600 20px ${serifFont}`;
  ctx.fillText(p.kural.line1, W / 2, kuralY + 68);
  ctx.fillText(p.kural.line2, W / 2, kuralY + 98);

  if (locale === 'en') {
    ctx.fillStyle = '#5c5042';
    ctx.font = `italic 13px Georgia, serif`;
    ctx.fillText(p.kural.meaningEn, W / 2, kuralY + 126, cardW - 110);
  }

  ctx.fillStyle = '#8a7c68';
  ctx.font = `500 12px ${monoFont}`;
  ctx.fillText(
    'NAAZHI · நாழி  ·  SACRED OBSERVATORY  ·  naazhi.vercel.app',
    W / 2,
    cardY + cardH - 22,
  );

  const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Failed to encode sheet image'))),
      mime,
      format === 'jpg' ? 0.94 : undefined,
    );
  });
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
