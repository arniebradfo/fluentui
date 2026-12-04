'use client';

import * as React from 'react';
import {
  renderCarouselNav,
  useCarouselNav,
  type CarouselNavProps as HeadlessCarouselNavProps,
} from '@fluentui/react-headless-components-preview/carousel';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import { CarouselNavButton } from '../CarouselNavButton/CarouselNavButton.js';
import styles from '../Carousel.module.css';

export type CarouselNavProps = HeadlessCarouselNavProps & {
  /** Visual emphasis of the selected page indicator. */
  appearance?: 'brand';
};

export const carouselNavClassNames = { root: 'fui-CarouselNav' } as const;

export const CarouselNav: ForwardRefComponent<CarouselNavProps> = React.forwardRef<HTMLDivElement, CarouselNavProps>(
  ({ appearance, children = <CarouselNavButton />, ...props }, ref) => {
    const state = useCarouselNav({ ...props, children }, ref);
    Object.assign(state.root, { 'data-appearance': appearance });
    state.root.className = [carouselNavClassNames.root, styles.CarouselNav, state.root.className]
      .filter(Boolean)
      .join(' ');
    return renderCarouselNav(state);
  },
);

CarouselNav.displayName = 'CarouselNav';
