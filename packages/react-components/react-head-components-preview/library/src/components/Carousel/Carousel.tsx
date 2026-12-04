'use client';

import * as React from 'react';
import {
  renderCarousel,
  useCarousel,
  useCarouselContextValues,
  type CarouselProps as HeadlessCarouselProps,
} from '@fluentui/react-headless-components-preview/carousel';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import styles from './Carousel.module.css';

export type CarouselProps = HeadlessCarouselProps & {
  /** Visual treatment of the slides. @default 'flat' */
  appearance?: 'flat' | 'elevated';
};

export const carouselClassNames = { root: 'fui-Carousel' } as const;

export const Carousel: ForwardRefComponent<CarouselProps> = React.forwardRef<HTMLDivElement, CarouselProps>(
  ({ appearance = 'flat', ...props }, ref) => {
    const state = useCarousel(props, ref);
    Object.assign(state.root, { 'data-appearance': appearance });
    state.root.className = [carouselClassNames.root, styles.Carousel, state.root.className].filter(Boolean).join(' ');
    return renderCarousel(state, useCarouselContextValues(state));
  },
);

Carousel.displayName = 'Carousel';
