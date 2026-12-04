'use client';

import * as React from 'react';
import { Option as HeadlessOption, type OptionProps } from '@fluentui/react-headless-components-preview/combobox';
import { useFieldContext } from '@fluentui/react-headless-components-preview/field';
import {
  renderTimePicker,
  useTimePicker,
  useTimePickerContextValues,
  type TimePickerProps as HeadlessTimePickerProps,
} from '@fluentui/react-headless-components-preview/time-picker';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import type { OptionPickerVisualProps } from '../Combobox/OptionPickerVisuals.js';
import { styleCombobox } from '../Combobox/styleCombobox.js';
import { Option } from '../Dropdown/Option/Option.js';
import styles from './TimePicker.module.css';

export type TimePickerProps = HeadlessTimePickerProps & OptionPickerVisualProps;

export const timePickerClassNames = {
  root: 'fui-TimePicker',
  input: 'fui-TimePicker__input',
  expandIcon: 'fui-TimePicker__expandIcon',
  clearIcon: 'fui-TimePicker__clearIcon',
  listbox: 'fui-TimePicker__listbox',
} as const;

export const TimePicker: ForwardRefComponent<TimePickerProps> = React.forwardRef<HTMLInputElement, TimePickerProps>(
  ({ appearance = 'outline', size: sizeProp, ...props }, ref) => {
    const field = useFieldContext();
    const size = sizeProp ?? field?.size ?? 'medium';
    const state = useTimePicker(props, ref);

    if (state.listbox) {
      // Reuse styled Option for generated times, leaving keys, values and caller content intact.
      state.listbox.children = React.Children.map(state.listbox.children, child =>
        React.isValidElement<OptionProps>(child) && child.type === HeadlessOption ? <Option {...child.props} /> : child,
      );
      state.listbox.className = [styles.TimePicker__listbox, state.listbox.className].filter(Boolean).join(' ');
    }
    styleCombobox(state, props.listbox, { appearance, size }, timePickerClassNames);
    return renderTimePicker(state, useTimePickerContextValues(state));
  },
);

TimePicker.displayName = 'TimePicker';
