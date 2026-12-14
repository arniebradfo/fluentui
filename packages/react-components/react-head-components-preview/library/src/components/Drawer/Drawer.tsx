'use client';

import * as React from 'react';
import {
  useMergedRefs,
  type DistributiveOmit,
  type ForwardRefComponent,
  type SlotRenderFunction,
} from '@fluentui/react-utilities';
import { InlineDrawer } from './InlineDrawer/InlineDrawer.js';
import { OverlayDrawer } from './OverlayDrawer/OverlayDrawer.js';

export {
  DrawerProvider,
  useDrawerContext,
  useDrawerContextValue,
} from '@fluentui/react-headless-components-preview/drawer';
export type { DrawerContextValue, DrawerSlots, DrawerState } from '@fluentui/react-headless-components-preview/drawer';

export type DrawerSize = 'small' | 'medium' | 'large' | 'full';
type DrawerVariantProps<Props> = DistributiveOmit<Props, 'children'> & {
  /** Content or a render function for the styled drawer variant. */
  children?: React.ReactNode | SlotRenderFunction<Props>;
};

export type DrawerProps =
  | (DrawerVariantProps<React.ComponentProps<typeof OverlayDrawer>> & { type?: 'overlay' })
  | (DrawerVariantProps<React.ComponentProps<typeof InlineDrawer>> & { type: 'inline' });

export const drawerClassNames = { root: 'fui-Drawer' } as const;

export const Drawer: ForwardRefComponent<DrawerProps> = React.forwardRef<HTMLElement, DrawerProps>((props, ref) => {
  const mergedRef = useMergedRefs(ref);
  const className = [drawerClassNames.root, props.className].filter(Boolean).join(' ');
  if (props.type === 'inline') {
    const { type: _type, children, ...inlineProps } = props;
    const root = { ...inlineProps, ref: mergedRef, className };
    return typeof children === 'function' ? (
      <>{children(InlineDrawer, root)}</>
    ) : (
      <InlineDrawer {...root}>{children}</InlineDrawer>
    );
  }
  const { type: _type, children, ...overlayProps } = props;
  const root = { ...overlayProps, ref: mergedRef, className };
  return typeof children === 'function' ? (
    <>{children(OverlayDrawer, root)}</>
  ) : (
    <OverlayDrawer {...root}>{children}</OverlayDrawer>
  );
});

Drawer.displayName = 'Drawer';
