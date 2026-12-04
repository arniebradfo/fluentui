import * as React from 'react';
import type { CarouselNextState } from '@fluentui/react-headless-components-preview/carousel';
import { ChevronLeftRegular } from '@fluentui/react-icons/headless/svg/chevron-left';
import { ChevronRightRegular } from '@fluentui/react-icons/headless/svg/chevron-right';
import { buttonClassNames } from '../../Button/Button.js';
import buttonStyles from '../../Button/Button.module.css';
import styles from '../CarouselControls.module.css';

export function styleDirectionButton(state: CarouselNextState, classes: { root: string; button: string }): void {
  const { root, button, kind } = state;
  root.className = [classes.root, styles.CarouselDirectionButton, root.className].filter(Boolean).join(' ');
  button.className = [
    classes.button,
    buttonClassNames.root,
    buttonStyles.Button,
    styles.CarouselControl,
    button.className,
  ]
    .filter(Boolean)
    .join(' ');
  Object.assign(button, {
    'data-appearance': 'subtle',
    'data-size': 'medium',
    'data-shape': 'rounded',
    'data-icon-only': '',
    'data-disabled': button.disabled ? '' : undefined,
    'data-disabled-focusable': button['aria-disabled'] === true || button['aria-disabled'] === 'true' ? '' : undefined,
  });
  if (button.children === undefined) {
    const Chevron = kind === 'next' ? ChevronRightRegular : ChevronLeftRegular;
    button.children = (
      <span
        className={`${buttonClassNames.icon} ${buttonStyles.Button__icon} ${styles.CarouselControl__chevron}`}
        aria-hidden
      >
        <Chevron />
      </span>
    );
  }
}
