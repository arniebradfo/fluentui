'use client';

import * as React from 'react';
import {
  renderCarouselAutoplayButton,
  useCarouselAutoplayButton,
  useCarouselContext,
  type CarouselAutoplayButtonProps,
} from '@fluentui/react-headless-components-preview/carousel';
import { PauseCircleRegular } from '@fluentui/react-icons/headless/svg/pause-circle';
import { PlayCircleRegular } from '@fluentui/react-icons/headless/svg/play-circle';
import { slot, type ForwardRefComponent } from '@fluentui/react-utilities';
import { Button } from '../../Button/Button.js';
import styles from '../CarouselControls.module.css';

export const carouselAutoplayButtonClassNames = { root: 'fui-CarouselAutoplayButton' } as const;

export const CarouselAutoplayButton: ForwardRefComponent<CarouselAutoplayButtonProps> = React.forwardRef<
  HTMLButtonElement,
  CarouselAutoplayButtonProps
>((props, ref) => {
  const { playing } = useCarouselContext();
  const state = useCarouselAutoplayButton(props, ref);
  const root = state.root;
  if (root.icon === undefined && typeof root.children === 'string') {
    // Keep the headless localized action name when using v9's icon-only design.
    root['aria-label'] = root.children;
    root.children = undefined;
    root.icon = playing ? <PauseCircleRegular aria-hidden /> : <PlayCircleRegular aria-hidden />;
  }
  root.className = [carouselAutoplayButtonClassNames.root, styles.CarouselControl, root.className]
    .filter(Boolean)
    .join(' ');
  state.root = slot.always(root, { elementType: Button });
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- The headless renderer asserts the slot component.
  state.components.root = Button;
  return renderCarouselAutoplayButton(state);
});

CarouselAutoplayButton.displayName = 'CarouselAutoplayButton';
