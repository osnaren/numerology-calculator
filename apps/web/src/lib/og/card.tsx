import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { GrahaId } from '@naazhi/core';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { loadGoogleFont } from './fonts';

/** The graha's still portrait (public/portraits) as a PNG data URL, or null if missing. */
async function portrait(id: GrahaId): Promise<string | null> {
  try {
    const webp = await readFile(join(process.cwd(), 'public', 'portraits', `${id}.webp`));
    const png = await sharp(webp).png().toBuffer();
    return `data:image/png;base64,${png.toString('base64')}`;
  } catch {
    return null;
  }
}

export const OG_SIZE = { width: 1200, height: 630 } as const;

export interface OgCardProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** A large number drawn on the right, e.g. "9". Digits and letters only. */
  mark?: string;
  /** The graha's portrait drawn on the right. */
  planet?: GrahaId;
  accent?: string;
}

/** The shared Open Graph card: night sky, gold rings, big title in the page's language. */
export async function ogCard({
  eyebrow,
  title,
  subtitle,
  mark,
  planet,
  accent = '#d9a74c',
}: OgCardProps) {
  const image = planet ? await portrait(planet) : null;
  const text = `${eyebrow}${title}${subtitle ?? ''}${mark ?? ''}Naazhi நாழி`;
  const [display, sans, tamilDisplay, tamilSans] = await Promise.all([
    loadGoogleFont('Instrument Serif', 400, text),
    loadGoogleFont('Geist', 500, text),
    loadGoogleFont('Noto Serif Tamil', 500, text),
    loadGoogleFont('Noto Sans Tamil', 500, text),
  ]);
  const fonts = [
    display && { name: 'Display', data: display, weight: 400 as const },
    tamilDisplay && { name: 'Display', data: tamilDisplay, weight: 400 as const },
    sans && { name: 'Sans', data: sans, weight: 500 as const },
    tamilSans && { name: 'Sans', data: tamilSans, weight: 500 as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; weight: 400 | 500 }[];

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        background: 'radial-gradient(ellipse at 75% 50%, #17151a 0%, #08080b 60%)',
        color: '#ede7d9',
        fontFamily: 'Sans',
        padding: '72px 80px',
        position: 'relative',
      }}
    >
      <div
        style={{
          position: 'absolute',
          right: -140,
          top: -60,
          width: 760,
          height: 760,
          borderRadius: 9999,
          border: '1px solid rgba(237,231,217,0.14)',
          display: 'flex',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -40,
          top: 40,
          width: 560,
          height: 560,
          borderRadius: 9999,
          border: '1px solid rgba(237,231,217,0.08)',
          display: 'flex',
        }}
      />
      {image && (
        // eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser
        <img
          src={image}
          alt=""
          width={420}
          height={420}
          style={{ position: 'absolute', right: 90, top: 105 }}
        />
      )}
      {mark && (
        <div
          style={{
            position: 'absolute',
            right: 110,
            top: 150,
            fontSize: 300,
            fontFamily: 'Display',
            color: accent,
            display: 'flex',
            textShadow: `0 0 60px ${accent}99`,
          }}
        >
          {mark}
        </div>
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: mark || image ? 700 : 1040,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            fontSize: 28,
            color: '#9a9384',
            letterSpacing: 6,
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 9999,
              background: accent,
              display: 'flex',
            }}
          />
          {eyebrow.toUpperCase()}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div
            style={{
              fontFamily: 'Display',
              fontSize: title.length > 40 ? 72 : 104,
              lineHeight: 1.05,
              display: 'flex',
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ fontSize: 30, color: '#b8b1a2', lineHeight: 1.4, display: 'flex' }}>
              {subtitle}
            </div>
          )}
        </div>
        <div
          style={{
            display: 'flex',
            fontSize: 30,
            fontFamily: 'Display',
            color: '#ede7d9',
            gap: 14,
          }}
        >
          <span>Naazhi</span>
          <span style={{ color: accent }}>·</span>
          <span>நாழி</span>
        </div>
      </div>
    </div>,
    { ...OG_SIZE, fonts },
  );
}
