import { createRegistry } from '@naazhi/core';
import { chaldean } from './chaldean';
import { pythagorean } from './pythagorean';

export { chaldean, pythagorean };

/** Every system the app can offer. Chaldean stays the default. */
export const numerologySystems = createRegistry([chaldean, pythagorean], 'chaldean');
export type NumerologySystemId = (typeof numerologySystems.ids)[number];
