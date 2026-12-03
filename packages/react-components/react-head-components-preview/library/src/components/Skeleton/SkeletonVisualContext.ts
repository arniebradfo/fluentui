'use client';

import * as React from 'react';

export type SkeletonItemSize =
  | 8
  | 12
  | 14
  | 16
  | 20
  | 22
  | 24
  | 28
  | 32
  | 36
  | 40
  | 48
  | 52
  | 56
  | 64
  | 72
  | 92
  | 96
  | 120
  | 128;

/**
 * The v9 `appearance` prop was removed from preview Skeleton and SkeletonItem.
 * Both are always translucent; omit `appearance` when migrating.
 */
export interface SkeletonVisualOptions {
  /** @deprecated Omit this prop. Skeleton and SkeletonItem are always translucent. */
  appearance?: never;
  /** Animation for this item or group. Inherits from the group, otherwise 'wave'. */
  animation?: 'wave' | 'pulse';
  /** Item height in pixels; circles and squares also use it as their width. Defaults to 16. */
  size?: SkeletonItemSize;
  /** Item shape. Inherits from the group, otherwise 'rectangle'. */
  shape?: 'circle' | 'square' | 'rectangle';
}

// The public headless context facade publishes these choices but has no visual-context reader.
export const SkeletonVisualContext = React.createContext<Omit<SkeletonVisualOptions, 'appearance'> | undefined>(
  undefined,
);
