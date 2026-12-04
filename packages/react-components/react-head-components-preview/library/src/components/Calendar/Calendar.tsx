'use client';

import * as React from 'react';
import {
  renderCalendar,
  useCalendar,
  type CalendarPanelState,
  type CalendarProps as HeadlessCalendarProps,
} from '@fluentui/react-headless-components-preview/calendar';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import { ChevronDownRegular } from '@fluentui/react-icons/headless/svg/chevron-down';
import { ChevronUpRegular } from '@fluentui/react-icons/headless/svg/chevron-up';
import { DismissRegular } from '@fluentui/react-icons/headless/svg/dismiss';
import styles from './Calendar.module.css';

export type CalendarProps = HeadlessCalendarProps & {
  /** Highlight the displayed month or year. @default false */
  highlightCurrentMonth?: boolean;
  /** Highlight the selected month or year. @default false */
  highlightSelectedMonth?: boolean;
};

export const calendarClassNames = {
  root: 'fui-Calendar',
  liveRegion: 'fui-Calendar__liveRegion',
  divider: 'fui-Calendar__divider',
  goToTodayButton: 'fui-Calendar__goToTodayButton',
} as const;

function compose(slot: { className?: string } | null | undefined, className: string, style: string) {
  if (slot) {
    slot.className = [className, style, slot.className].filter(Boolean).join(' ');
  }
}

function stylePanel(panel: CalendarPanelState, highlightCurrent: boolean, highlightSelected: boolean) {
  const isDay = panel.view === 'day';
  const prefix = isDay ? 'fui-CalendarDay' : panel.view === 'month' ? 'fui-CalendarMonth' : 'fui-CalendarYear';
  const navigationButton = isDay ? styles.CalendarDay__navigationButton : styles.CalendarPicker__navigationButton;
  const step = isDay ? 'Month' : panel.view === 'month' ? 'Year' : 'Range';
  compose(panel.root, prefix, isDay ? styles.CalendarDay : styles.CalendarPicker);
  compose(panel.header, `${prefix}__header`, isDay ? styles.CalendarDay__header : styles.CalendarPicker__header);
  compose(panel.heading, `${prefix}__heading`, isDay ? styles.CalendarDay__heading : styles.CalendarPicker__heading);
  compose(
    panel.navigation,
    `${prefix}__navigation`,
    isDay ? styles.CalendarDay__navigation : styles.CalendarPicker__navigation,
  );
  compose(panel.previousButton, `${prefix}__previous${step}Button`, navigationButton);
  compose(panel.nextButton, `${prefix}__next${step}Button`, navigationButton);
  compose(panel.closeButton, `${prefix}__closeButton`, navigationButton);
  compose(panel.grid, `${prefix}__grid`, isDay ? styles.CalendarDay__grid : styles.CalendarPicker__grid);
  compose(panel.gridBody, `${prefix}__body`, styles.CalendarDay__body);

  if (!isDay) {
    compose(panel.headingLabel, `${prefix}__headingLabel`, styles.CalendarPicker__headingLabel);
    Object.assign(panel.root, {
      'data-highlight-current': highlightCurrent ? '' : undefined,
      'data-highlight-selected': highlightSelected ? '' : undefined,
    });
  }
  if (panel.previousButton.children === undefined) {
    panel.previousButton.children = <ChevronUpRegular aria-hidden />;
  }
  if (panel.nextButton.children === undefined) {
    panel.nextButton.children = <ChevronDownRegular aria-hidden />;
  }
  if (panel.closeButton && panel.closeButton.children === undefined) {
    panel.closeButton.children = <DismissRegular aria-hidden />;
  }
}

export const Calendar: ForwardRefComponent<CalendarProps> = React.forwardRef<HTMLDivElement, CalendarProps>(
  ({ highlightCurrentMonth = false, highlightSelectedMonth = false, ...props }, ref) => {
    const state = useCalendar(props, ref);

    Object.assign(state.root, {
      'data-side-by-side': state.panels.length === 2 ? '' : undefined,
    });
    compose(state.root, calendarClassNames.root, styles.Calendar);
    compose(state.liveRegion, calendarClassNames.liveRegion, styles.Calendar__liveRegion);
    compose(state.divider, calendarClassNames.divider, styles.Calendar__divider);
    compose(state.goToTodayButton, calendarClassNames.goToTodayButton, styles.Calendar__goToTodayButton);
    for (const panel of state.panels) {
      stylePanel(panel, highlightCurrentMonth, highlightSelectedMonth);
    }

    return renderCalendar(state);
  },
);

Calendar.displayName = 'Calendar';
