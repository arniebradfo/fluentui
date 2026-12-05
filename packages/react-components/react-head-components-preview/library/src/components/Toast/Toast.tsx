'use client';

import * as React from 'react';
import {
  renderToast,
  useToast,
  type ToastProps as HeadlessToastProps,
} from '@fluentui/react-headless-components-preview/toast';
import { BackgroundAppearanceProvider, type BackgroundAppearanceContextValue } from '@fluentui/react-shared-contexts';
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
  /** Visual appearance of the toast. `inverted` uses the opposite CSS theme. */
  appearance?: BackgroundAppearanceContextValue;
};

export const Toast: ForwardRefComponent<ToastProps> = React.forwardRef<HTMLDivElement, ToastProps>(
  ({ appearance, ...props }, ref) => {
    const mode = useFluentThemeModeInverted(appearance === 'inverted');
    const state = useToast(props, ref);
    Object.assign(state.root, {
      'data-appearance': appearance,
      ...(mode && { 'data-fluent-theme': mode }),
    });
    state.root.className = [toastClassNames.root, styles.Toast, mode && 'fluent-css-theme', state.root.className]
      .filter(Boolean)
      .join(' ');

    // The local CSS palette already accounts for inversion. Don't invert child styles again.
    return (
      <BackgroundAppearanceProvider value={mode ? undefined : appearance}>
        {renderToast(state)}
      </BackgroundAppearanceProvider>
    );
  },
);

Toast.displayName = 'Toast';
