import * as React from 'react';
import type { ForwardRefComponent } from '@fluentui/react-utilities';
import { Provider } from '../../library/src/provider';
import '../../library/src/tokens.css';
import '../../library/src/Icon.css';

type CssThemeScopeProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'dir'> & {
  dir?: 'ltr' | 'rtl';
  mode?: 'web-light' | 'web-dark';
};

export const CssThemeScope: ForwardRefComponent<CssThemeScopeProps> = React.forwardRef(
  ({ dir, mode = 'web-light', className, ...props }, ref) => (
    <Provider dir={dir}>
      <div
        {...props}
        ref={ref}
        className={className ? `fluent-css-theme ${className}` : 'fluent-css-theme'}
        data-fluent-theme={mode}
        dir={dir}
      />
    </Provider>
  ),
);
CssThemeScope.displayName = 'CssThemeScope';
