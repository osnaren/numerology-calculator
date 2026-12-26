import { GRAHA_IDS } from '@naazhi/core';
import { describe, expect, it } from 'vitest';
import { ALL_TEXTURES, frameRadius, GRAHA_LOOKS } from '../looks';

describe('graha looks', () => {
  it('describes every graha', () => {
    for (const id of GRAHA_IDS) expect(GRAHA_LOOKS[id]).toBeDefined();
  });

  it('frames ringed and glowing bodies wider than bare globes', () => {
    expect(frameRadius('sani')).toBeGreaterThan(frameRadius('guru'));
    expect(frameRadius('suriyan')).toBeGreaterThan(frameRadius('chandran'));
  });

  it('lists each texture once, all under /textures/planets', () => {
    expect(new Set(ALL_TEXTURES).size).toBe(ALL_TEXTURES.length);
    for (const url of ALL_TEXTURES) expect(url).toMatch(/^\/textures\/planets\/[a-z-]+\.webp$/);
  });
});
