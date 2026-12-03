'use client';

import type * as React from 'react';
import {
  Tooltip as HeadlessTooltip,
  renderTooltip,
  useTooltip,
  type TooltipProps as HeadlessTooltipProps,
} from '@fluentui/react-headless-components-preview/tooltip';
import { applyTooltipContentStyles, type TooltipAppearance } from './TooltipStyles.js';
import { useFluentThemeModeInverted } from '../Provider/FluentThemeContext.js';

export { tooltipClassNames } from './TooltipStyles.js';
export type { TooltipAppearance } from './TooltipStyles.js';
export type {
  OnVisibleChangeData,
  TooltipSlots,
  TooltipState,
  TooltipTriggerProps,
} from '@fluentui/react-headless-components-preview/tooltip';

export type TooltipProps = HeadlessTooltipProps & {
  appearance?: TooltipAppearance;
};

export const Tooltip: {
  (props: TooltipProps): React.ReactElement;
  displayName: string;
} = Object.assign((props: TooltipProps): React.ReactElement => {
  const { appearance = 'normal', ...behaviorProps } = props;
  const mode = useFluentThemeModeInverted(appearance === 'inverted');
  const state = useTooltip(behaviorProps);
  applyTooltipContentStyles(state.content, appearance);
  if (mode) {
    Object.assign(state.content, { 'data-fluent-theme': mode });
    state.content.className = `fluent-css-theme ${state.content.className}`;
  }
  return renderTooltip(state);
}, HeadlessTooltip);
