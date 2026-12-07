import * as React from 'react';
import type { Decorator } from '@storybook/react';
import { polyfillBodyAndObserve } from '@microsoft/focusgroup-polyfill/shadowless';
import { tokens } from '../../library/src/theme';
import { FluentProvider } from '../../library/src/provider';
import * as rootPreview from '../../../../../.storybook/preview';
import './preview.css';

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
    <FluentProvider
      mode={context.globals.theme === 'dark' ? 'dark' : 'light'}
      dir={context.globals.direction === 'rtl' ? 'rtl' : 'ltr'}
      style={{ padding: tokens.spacingVerticalL }}
    >
      <Story />
    </FluentProvider>
  ),
];

export const parameters = {
  ...rootPreview.parameters,
  docs: { ...rootPreview.parameters.docs, source: { type: 'code' } },
};
