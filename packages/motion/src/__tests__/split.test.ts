import { describe, expect, it } from 'vitest';
import { graphemes, words } from '../split';

describe('graphemes', () => {
  it('keeps Tamil syllables whole', () => {
    expect(graphemes('நாழி')).toEqual(['நா', 'ழி']);
    expect(graphemes('முருகன்')).toEqual(['மு', 'ரு', 'க', 'ன்']);
  });
  it('splits Latin letters', () => {
    expect(graphemes('Sun')).toEqual(['S', 'u', 'n']);
  });
});

describe('words', () => {
  it('keeps spaces as their own parts', () => {
    expect(words('the nine grahas')).toEqual(['the', ' ', 'nine', ' ', 'grahas']);
  });
});
