'use client';

import * as React from 'react';
import {
  renderToast,
  useToast,
  type ToastProps as HeadlessToastProps,
} from '@fluentui/react-headless-components-preview/toast';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import { useFluentThemeModeInverted } from '../Provider/FluentThemeContext.js';
import styles from './Toast.module.css';

export type {
  ToastChangeData,
  ToastChangeHandler,
  ToastId,
  ToastImperativeRef,
  ToastIntent,
  ToastPoliteness,
  ToastPosition,
  ToastSlots,
  ToastState,
  ToastStatus,
} from '@fluentui/react-headless-components-preview/toast';

export const toastClassNames = { root: 'fui-Toast' } as const;

export type ToastProps = HeadlessToastProps & {
  /** Uses the opposite CSS theme. Omit to use the surrounding theme. */
  appearance?: 'inverted';
};

export const Toast: ForwardRefComponent<ToastProps> = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ appearance, ...props }, ref) => {
    const mode = useFluentThemeModeInverted(appearance === 'inverted');
    const state = useToast(props, ref);
    Object.assign(state.root, {
      'data-appearance': mode ? 'inverted' : undefined,
      ...(mode && { 'data-fluent-theme': mode }),
    });
    state.root.className = [toastClassNames.root, styles.Toast, mode && 'fluent-css-theme', state.root.className]
      .filter(Boolean)
      .join(' ');

    return renderToast(state);
  },
);

Toast.displayName = 'Toast';
