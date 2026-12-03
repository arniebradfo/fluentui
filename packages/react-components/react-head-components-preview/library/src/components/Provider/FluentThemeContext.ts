'use client';

import * as React from 'react';

export type ResolvedMode = 'light' | 'dark';
export const FluentThemeContext = React.createContext<ResolvedMode | undefined>(undefined);
export const useFluentThemeMode = (): ResolvedMode | undefined => React.useContext(FluentThemeContext);

/** Invert the provider's mode on the overlay surface in CSS, without a new React theme scope. */
export function useFluentThemeModeInverted(inverted: boolean): ResolvedMode | undefined {
  const mode = useFluentThemeMode();
  return inverted ? (mode === 'dark' ? 'light' : 'dark') : undefined;
}
