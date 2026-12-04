import * as React from 'react';
import { fireEvent, render, within } from '@testing-library/react';
import { Field } from '../Field/Field.js';
import { TimePicker } from './index.js';

const dateAnchor = new Date(2026, 6, 1);

describe('styled TimePicker', () => {
  it('keeps generated options styled and forwards selection, field size, and the input ref', () => {
    const ref = React.createRef<HTMLInputElement>();
    const onChange = jest.fn();
    const { getByRole } = render(
      <Field label="Start time" size="large">
        <TimePicker
          ref={ref}
          dateAnchor={dateAnchor}
          startHour={9}
          endHour={11}
          locale="en-GB"
          hourCycle="h23"
          defaultOpen
          onChange={onChange}
          listbox={{ className: 'consumer-listbox' }}
        />
      </Field>,
    );
    const input = getByRole('combobox', { name: 'Start time' });
    const listbox = getByRole('listbox');
    const option = within(listbox).getByRole('option', { name: '10:30' });
    expect(ref.current).toBe(input);
    expect(input).toHaveAttribute('data-size', 'large');
    expect(listbox).toHaveClass('Combobox__listbox', 'TimePicker__listbox', 'consumer-listbox');
    expect(option).toHaveClass('fui-Option');

    fireEvent.click(option);
    expect(input).toHaveValue('10:30');
    expect(onChange).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({ value: new Date(2026, 6, 1, 10, 30) }),
    );
  });
});
