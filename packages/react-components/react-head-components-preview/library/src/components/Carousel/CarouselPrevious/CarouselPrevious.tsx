'use client';

import * as React from 'react';
import {
  renderCarouselPrevious,
  useCarouselPrevious,
  type CarouselPreviousProps,
} from '@fluentui/react-headless-components-preview/carousel';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import { styleDirectionButton } from '../CarouselDirectionButton/styleDirectionButton.js';

export const carouselPreviousClassNames = {
  root: 'fui-CarouselPrevious',
  button: 'fui-CarouselPrevious__button',
} as const;

export const CarouselPrevious: ForwardRefComponent<CarouselPreviousProps> = React.forwardRef<
  HTMLDivElement,
  CarouselPreviousProps
>((props, ref) => {
  const state = useCarouselPrevious(props, ref);
  styleDirectionButton(state, carouselPreviousClassNames);
  return renderCarouselPrevious(state);
});

CarouselPrevious.displayName = 'CarouselPrevious';
