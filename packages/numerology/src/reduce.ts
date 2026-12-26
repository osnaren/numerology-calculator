import type { RootNumber } from '@naazhi/core';
import type { Reduction } from './types';

export function digitSum(n: number): number {
  let sum = 0;
  let rest = Math.abs(Math.trunc(n));
  while (rest > 0) {
    sum += rest % 10;
    rest = Math.floor(rest / 10);
  }
  return sum;
}

/**
 * Reduce a number by repeated digit sums until one digit is left, recording every step.
 * Zero means "nothing counted" and gives a null root.
 */
export function reduce(n: number, masterNumbers: readonly number[] = []): Reduction {
  const steps = [n];
  let master: number | null = masterNumbers.includes(n) ? n : null;
  let current = n;
  while (current > 9) {
    current = digitSum(current);
    steps.push(current);
    if (master === null && masterNumbers.includes(current)) master = current;
  }
  return { steps, root: current === 0 ? null : (current as RootNumber), master };
}
