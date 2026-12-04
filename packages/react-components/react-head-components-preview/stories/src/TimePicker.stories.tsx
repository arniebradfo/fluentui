import * as React from 'react';
import { FluentProvider as StockProvider } from '@fluentui/react-components';
import { webLightTheme } from '@fluentui/react-theme';
import { TimePicker as StockTimePicker } from '@fluentui/react-timepicker-compat';
import { FluentProvider, TimePicker, tokens } from '../../library/src';

export default { title: 'CSS Modules/Time picker' };

const timeRange = {
  'aria-label': 'Start time',
  dateAnchor: new Date(2026, 6, 1),
  locale: 'en-GB',
  hourCycle: 'h23',
  startHour: 9,
  endHour: 17,
} as const;
const selected = new Date(2026, 6, 1, 10, 30);

export const StockComparison = () => (
  <div style={{ display: 'flex', gap: tokens.spacingHorizontalL }}>
    <StockProvider theme={webLightTheme} data-testid="stock-time-picker">
      <StockTimePicker {...timeRange} />
    </StockProvider>
    <FluentProvider mode="light" data-testid="candidate-time-picker">
      <TimePicker {...timeRange} />
    </FluentProvider>
  </div>
);

export const Clearable = () => (
  <TimePicker {...timeRange} clearable defaultValue={selected} data-testid="clearable-time-picker" />
);
