/**
 * Photographs every graha from the live 3D scene into public/portraits/<id>.webp, used as
 * the instant poster before WebGL starts, for browsers without WebGL, and in lists.
 *
 *   NAAZHI_PORTRAITS=1 pnpm dev   (in another terminal)
 *   pnpm --filter web portraits
 *
 * Set PW_CHROMIUM_PATH to use a specific Chromium build.
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const BASE = process.env.PORTRAIT_URL ?? 'http://localhost:3000';
const IDS = ['suriyan', 'chandran', 'sevvai', 'budhan', 'guru', 'sukran', 'sani', 'rahu', 'kethu'];
const OUT = new URL('../public/portraits/', import.meta.url);

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM_PATH || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({
  viewport: { width: 1000, height: 1000 },
  deviceScaleFactor: 1,
});
for (const id of IDS) {
  await page.goto(`${BASE}/en/portrait/${id}`, { waitUntil: 'networkidle' });
  await page.addStyleTag({
    content:
      'html,body{background:transparent!important} header,footer,.grain::after{display:none!important} img{opacity:0!important}',
  });
  await page.waitForTimeout(9000);
  const box = page.locator('[data-planet]').first();
  const png = await box.screenshot({ omitBackground: true });
  await sharp(png)
    .resize(640, 640)
    .webp({ quality: 86, alphaQuality: 90 })
    .toFile(new URL(`${id}.webp`, OUT).pathname);
  console.log('✓', id);
}
await browser.close();
