'use client';

import * as React from 'react';
import {
  renderCombobox,
  useCombobox,
  useComboboxContextValues,
  type ComboboxProps as HeadlessComboboxProps,
} from '@fluentui/react-headless-components-preview/combobox';
import { useFieldContext } from '@fluentui/react-headless-components-preview/field';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import { resolvePickerPositioning } from '../Dropdown/Listbox/resolvePickerPositioning.js';
import type { OptionPickerVisualProps } from './OptionPickerVisuals.js';
import { styleCombobox } from './styleCombobox.js';

export { useComboboxFilter } from '@fluentui/react-headless-components-preview/combobox';
export type { ComboboxSlots } from '@fluentui/react-headless-components-preview/combobox';

export type ComboboxProps = HeadlessComboboxProps & OptionPickerVisualProps;
export type ComboboxOpenChangeData = Parameters<NonNullable<HeadlessComboboxProps['onOpenChange']>>[1];
export type ComboboxOpenEvent = Parameters<NonNullable<HeadlessComboboxProps['onOpenChange']>>[0];
export type ComboboxActiveOptionChangeData = Parameters<NonNullable<HeadlessComboboxProps['onActiveOptionChange']>>[1];

export const comboboxClassNames = {
  root: 'fui-Combobox',
  input: 'fui-Combobox__input',
  expandIcon: 'fui-Combobox__expandIcon',
  clearIcon: 'fui-Combobox__clearIcon',
  listbox: 'fui-Combobox__listbox',
} as const;

export const Combobox: ForwardRefComponent<ComboboxProps> = React.forwardRef<HTMLInputElement, ComboboxProps>(
  ({ appearance = 'outline', size: sizeProp, ...props }, ref) => {
    const field = useFieldContext();
    const size = sizeProp ?? field?.size ?? 'medium';
    const state = useCombobox({ ...props, positioning: resolvePickerPositioning(props.positioning) }, ref);
    styleCombobox(state, props.listbox, { appearance, size }, comboboxClassNames);
    return renderCombobox(state, useComboboxContextValues(state));
  },
);

Combobox.displayName = 'Combobox';
