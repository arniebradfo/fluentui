'use client';

import * as React from 'react';
import {
  renderCarouselViewport,
  useCarouselViewport,
  type CarouselViewportProps,
} from '@fluentui/react-headless-components-preview/carousel';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import styles from '../Carousel.module.css';

export const carouselViewportClassNames = { root: 'fui-CarouselViewport' } as const;

export const CarouselViewport: ForwardRefComponent<CarouselViewportProps> = React.forwardRef<
  HTMLDivElement,
  CarouselViewportProps
>((props, ref) => {
  const state = useCarouselViewport(props, ref);
  state.root.className = [carouselViewportClassNames.root, styles.CarouselViewport, state.root.className]
    .filter(Boolean)
    .join(' ');
  return renderCarouselViewport(state);
});

CarouselViewport.displayName = 'CarouselViewport';
