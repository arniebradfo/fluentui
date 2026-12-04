'use client';

import * as React from 'react';
import {
  renderCarouselNext,
  useCarouselNext,
  type CarouselNextProps,
} from '@fluentui/react-headless-components-preview/carousel';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import { styleDirectionButton } from '../CarouselDirectionButton/styleDirectionButton.js';

export const carouselNextClassNames = { root: 'fui-CarouselNext', button: 'fui-CarouselNext__button' } as const;

export const CarouselNext: ForwardRefComponent<CarouselNextProps> = React.forwardRef<HTMLDivElement, CarouselNextProps>(
  (props, ref) => {
    const state = useCarouselNext(props, ref);
    styleDirectionButton(state, carouselNextClassNames);
    return renderCarouselNext(state);
  },
);

CarouselNext.displayName = 'CarouselNext';
