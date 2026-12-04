import * as React from 'react';
import { fireEvent, render, within } from '@testing-library/react';
import type { ExtractSlotProps, SlotRenderFunction } from '@fluentui/react-utilities';
import { Calendar, type CalendarSlots } from './index';

const today = new Date(2026, 7, 12);

describe('styled Calendar', () => {
  it('styles the native panel slot and preserves its ref and render function', () => {
    const rootRef = React.createRef<HTMLDivElement>();
    const dayRef = React.createRef<HTMLDivElement>();
    const renderDay: SlotRenderFunction<ExtractSlotProps<CalendarSlots['dayPicker']>> = (Component, props) => (
      <Component {...props} data-testid="custom-day" />
    );
    const { container, getByRole } = render(
      <Calendar
        ref={rootRef}
        today={today}
        value={today}
        dayPicker={{
          ref: dayRef,
          className: 'consumer-day',
          children: renderDay,
        }}
        previousButton={{ children: null }}
        nextButton={{ children: 'Next' }}
      />,
    );

    expect(rootRef.current).toBe(container.firstElementChild);
    expect(dayRef.current).toHaveAttribute('data-testid', 'custom-day');
    expect(dayRef.current).toHaveClass('fui-CalendarDay', 'CalendarDay', 'consumer-day');
    expect(dayRef.current?.className.endsWith('consumer-day')).toBe(true);
    const selected = getByRole('button', { name: 'August 12, 2026' }).closest('td');
    expect(selected).toHaveAttribute('tabindex', '0');
    expect(selected).toHaveAttribute('data-selected', '');
    expect(selected).toHaveAttribute('data-today', '');
    const day = within(dayRef.current!);
    expect(day.getByRole('button', { name: /previous month/i })).toBeEmptyDOMElement();
    expect(day.getByRole('button', { name: /next month/i })).toHaveTextContent('Next');
  });

  it('preserves range interaction when a caller extends an individual cell', () => {
    const onSelectDate = jest.fn();
    const { container, getByRole, getByTestId } = render(
      <Calendar
        today={today}
        value={today}
        monthPicker={null}
        daysToSelectInDayView={3}
        onSelectDate={onSelectDate}
        renderCell={(props, cell, defaultRender) =>
          defaultRender(
            cell.type === 'day' && cell.originalDate?.getDate() === 17
              ? { ...props, button: { ...props.button, ...{ 'data-testid': 'target-day' } } }
              : props,
          )
        }
      />,
    );
    expect(getByRole('grid')).toHaveAttribute('aria-multiselectable', 'true');
    expect(container.querySelectorAll('td[data-selected]')).toHaveLength(3);

    const day = getByTestId('target-day');
    fireEvent.mouseOver(day);
    fireEvent.mouseDown(day);
    expect(container.querySelectorAll('td[data-range-hovered]')).toHaveLength(3);
    expect(container.querySelectorAll('td[data-range-pressed]')).toHaveLength(3);
    fireEvent.click(day);
    expect(onSelectDate).toHaveBeenCalledTimes(1);
    expect(onSelectDate.mock.calls[0][1].selectedDateRange).toEqual([
      new Date(2026, 7, 17),
      new Date(2026, 7, 18),
      new Date(2026, 7, 19),
    ]);
  });

  it('preserves semantic selection and opt-in highlights when the month panel switches to years', () => {
    const { container, rerender } = render(<Calendar today={today} value={today} />);
    const month = () => container.querySelector('.fui-CalendarMonth');
    expect(month()?.querySelector('[data-current][data-selected]')).not.toBeNull();
    expect(month()).not.toHaveAttribute('data-highlight-selected');

    rerender(<Calendar today={today} value={today} highlightCurrentMonth highlightSelectedMonth />);
    expect(month()).toHaveAttribute('data-highlight-current', '');
    expect(month()).toHaveAttribute('data-highlight-selected', '');
    fireEvent.click(month()!.querySelector('button.fui-CalendarMonth__heading')!);
    const year = container.querySelector('.fui-CalendarYear');
    expect(year).toHaveAttribute('data-highlight-current', '');
    expect(year).toHaveAttribute('data-highlight-selected', '');
    expect(year?.querySelector('[data-current][data-selected]')).not.toBeNull();
  });
});
