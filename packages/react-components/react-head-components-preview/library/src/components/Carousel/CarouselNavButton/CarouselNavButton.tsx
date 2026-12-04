'use client';

import * as React from 'react';
import {
  renderCarouselNavButton,
  useCarouselNavButton,
  type CarouselNavButtonProps,
} from '@fluentui/react-headless-components-preview/carousel';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import styles from './CarouselNavButton.module.css';

export const carouselNavButtonClassNames = {
  root: 'fui-CarouselNavButton',
  indicator: 'fui-CarouselNavButton__indicator',
} as const;

export const CarouselNavButton: ForwardRefComponent<CarouselNavButtonProps> = React.forwardRef<
  HTMLButtonElement,
  CarouselNavButtonProps
>((props, ref) => {
  const state = useCarouselNavButton(props, ref);
  state.root.className = [carouselNavButtonClassNames.root, styles.CarouselNavButton, state.root.className]
    .filter(Boolean)
    .join(' ');
  state.indicator.className = [
    carouselNavButtonClassNames.indicator,
    styles.CarouselNavButton__indicator,
    state.indicator.className,
  ]
    .filter(Boolean)
    .join(' ');
  return renderCarouselNavButton(state);
});

CarouselNavButton.displayName = 'CarouselNavButton';
