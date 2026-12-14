import * as headless from '@fluentui/react-headless-components-preview/tag-picker';
import type { TagPickerContextValue } from '@fluentui/react-headless-components-preview/tag-picker';

type UseTagPickerContext = <T>(selector: (context: TagPickerContextValue) => T) => T;

// Master dropped the suffix, but the public 0.5.0 pin still exports the old name.
const contextExports: Partial<Record<'useTagPickerContext' | 'useTagPickerContext_unstable', UseTagPickerContext>> =
  headless;
const contextHook = contextExports.useTagPickerContext ?? contextExports.useTagPickerContext_unstable;
if (typeof contextHook !== 'function') {
  throw new Error('The installed headless TagPicker does not export a context hook.');
}

export const useTagPickerContext: UseTagPickerContext = contextHook;
