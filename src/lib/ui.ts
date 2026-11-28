import type { CSSProperties } from 'react';

/** Stagger index for the .rise entrance animation. */
export const stagger = (n: number) => ({ '--i': n }) as CSSProperties;
