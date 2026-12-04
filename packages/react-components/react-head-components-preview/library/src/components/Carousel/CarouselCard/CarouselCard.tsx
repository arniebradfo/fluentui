'use client';

import * as React from 'react';
import {
  renderCarouselCard,
  useCarouselCard,
  type CarouselCardProps,
} from '@fluentui/react-headless-components-preview/carousel';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import styles from '../Carousel.module.css';

export const carouselCardClassNames = { root: 'fui-CarouselCard' } as const;

export const CarouselCard: ForwardRefComponent<CarouselCardProps> = React.forwardRef<HTMLDivElement, CarouselCardProps>(
  (props, ref) => {
    const state = useCarouselCard(props, ref);
    state.root.className = [carouselCardClassNames.root, styles.CarouselCard, state.root.className]
      .filter(Boolean)
      .join(' ');
    return renderCarouselCard(state);
  },
);

CarouselCard.displayName = 'CarouselCard';
