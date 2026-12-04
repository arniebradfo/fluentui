import * as React from 'react';
import type { ComboboxSlots, ComboboxState } from '@fluentui/react-headless-components-preview/combobox';
import { ChevronDownRegular } from '@fluentui/react-icons/headless/svg/chevron-down';
import { DismissRegular } from '@fluentui/react-icons/headless/svg/dismiss';
import { resolveListboxSlot } from '../Dropdown/Listbox/Listbox.js';
import type { OptionPickerVisualProps } from './OptionPickerVisuals.js';
import styles from './Combobox.module.css';

export function styleCombobox(
  state: ComboboxState,
  listbox: ComboboxSlots['listbox'],
  { appearance, size }: Required<OptionPickerVisualProps>,
  classNames: Record<keyof ComboboxSlots, string>,
): void {
  state.listbox = resolveListboxSlot(listbox, state.listbox);
  if (state.expandIcon) {
    state.expandIcon.children ??= <ChevronDownRegular aria-hidden />;
  }
  if (state.clearIcon) {
    state.clearIcon.children ??= <DismissRegular aria-hidden />;
  }
  Object.assign(state.root, { 'data-appearance': appearance, 'data-size': size });
  Object.assign(state.input, { 'data-size': size });
  for (const [name, scopedClass] of [
    ['root', styles.Combobox],
    ['input', styles.Combobox__input],
    ['expandIcon', styles.Combobox__expandIcon],
    ['clearIcon', styles.Combobox__clearIcon],
    ['listbox', styles.Combobox__listbox],
  ] as const) {
    const resolved = state[name];
    if (resolved) {
      if (name !== 'root' && name !== 'input') {
        Object.assign(resolved, {
          'data-size': size,
          'data-disabled': state.input.disabled ? '' : undefined,
          'data-clearable': state.showClearIcon ? '' : undefined,
        });
      }
      resolved.className = [
        classNames[name],
        scopedClass,
        name === 'expandIcon' && state.showClearIcon && styles.Combobox__expandIconHidden,
        resolved.className,
      ]
        .filter(Boolean)
        .join(' ');
    }
  }
}
