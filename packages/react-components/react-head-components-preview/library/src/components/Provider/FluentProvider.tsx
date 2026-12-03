'use client';

import * as React from 'react';
import { Provider, type ProviderProps } from '@fluentui/react-headless-components-preview/provider';
import { useFluent_unstable } from '@fluentui/react-shared-contexts';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import styles from './FluentProvider.module.css';
import '../../tokens.css';
import '../../Icon.css';

type ResolvedMode = 'light' | 'dark';
export type FluentThemeMode = ResolvedMode | 'system';
const ThemeContext = React.createContext<ResolvedMode | undefined>(undefined);
export const useFluentThemeMode = () => React.useContext(ThemeContext);

export type FluentProviderProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'dir'> &
  Pick<ProviderProps, 'dir' | 'targetDocument'> & {
    /** Inherits the nearest provider's mode; defaults to system at the root. */
    mode?: FluentThemeMode;
    /** Notifies after mount and whenever the effective mode changes. */
    onResolvedModeChange?: (mode: ResolvedMode) => void;
  };

export const fluentProviderClassNames = { root: 'fui-FluentProvider' } as const;

export const FluentProvider: ForwardRefComponent<FluentProviderProps> = React.forwardRef(
  ({ children, className, dir: dirProp, targetDocument, mode, onResolvedModeChange, ...props }, ref) => {
    const parentMode = useFluentThemeMode();
    const parentContext = useFluent_unstable();
    const dir = dirProp ?? parentContext.dir;
    const requestedMode = mode ?? parentMode ?? 'system';
    const view = (targetDocument ?? parentContext.targetDocument)?.defaultView;
    const preference = React.useMemo(
      () => (requestedMode === 'system' ? view?.matchMedia?.('(prefers-color-scheme: dark)') : undefined),
      [requestedMode, view],
    );
    const subscribe = React.useCallback(
      (notify: () => void) => {
        preference?.addEventListener('change', notify);
        return () => preference?.removeEventListener('change', notify);
      },
      [preference],
    );
    const systemDark = React.useSyncExternalStore(
      subscribe,
      () => preference?.matches ?? false,
      () => false,
    );
    const resolvedMode = requestedMode === 'system' ? (systemDark ? 'dark' : 'light') : requestedMode;
    const lastNotifiedMode = React.useRef<ResolvedMode | undefined>(undefined);
    React.useEffect(() => {
      if (onResolvedModeChange && lastNotifiedMode.current !== resolvedMode) {
        lastNotifiedMode.current = resolvedMode;
        onResolvedModeChange(resolvedMode);
      }
    }, [onResolvedModeChange, resolvedMode]);

    return (
      <Provider dir={dir} targetDocument={targetDocument}>
        <ThemeContext.Provider value={resolvedMode}>
          <div
            {...props}
            ref={ref}
            dir={dir}
            data-fluent-theme={resolvedMode}
            className={[
              fluentProviderClassNames.root,
              styles.FluentProvider,
              mode === undefined && parentMode ? undefined : 'fluent-css-theme',
              className,
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {children}
          </div>
        </ThemeContext.Provider>
      </Provider>
    );
  },
);

FluentProvider.displayName = 'FluentProvider';
