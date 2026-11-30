import * as React from 'react';
import type { Decorator } from '@storybook/react';
import { polyfillBodyAndObserve } from '@microsoft/focusgroup-polyfill/shadowless';
import { tokens } from '../../library/src/theme';
import { CssThemeScope } from '../src/CssThemeScope';
import * as rootPreview from '../../../../../.storybook/preview';

polyfillBodyAndObserve();

export const globalTypes = {
  theme: {
    description: 'Fluent theme',
    toolbar: { icon: 'paintbrush', items: ['light', 'dark'] },
  },
  direction: {
    description: 'Text direction',
    toolbar: { icon: 'paragraph', items: ['ltr', 'rtl'] },
  },
};

export const initialGlobals = { theme: 'light', direction: 'ltr' };

export const decorators: Decorator[] = [
  ...rootPreview.decorators,
  (Story, context) => (
    <CssThemeScope
      mode={context.globals.theme === 'dark' ? 'web-dark' : 'web-light'}
      dir={context.globals.direction === 'rtl' ? 'rtl' : 'ltr'}
      style={{ padding: tokens.spacingVerticalL }}
    >
      <Story />
    </CssThemeScope>
  ),
];

export const parameters = {
  ...rootPreview.parameters,
  docs: { ...rootPreview.parameters.docs, source: { type: 'code' } },
};
