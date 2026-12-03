import * as React from 'react';
import {
  FluentProvider as StockProvider,
  Skeleton as StockSkeleton,
  SkeletonItem as StockItem,
  tokens,
  webDarkTheme,
  webLightTheme,
} from '@fluentui/react-components';
import { Skeleton, SkeletonItem } from '../../library/src';
import { FluentProvider } from '../../library/src/provider';

export default { title: 'CSS Modules/Skeleton' };

const panel: React.CSSProperties = { padding: tokens.spacingVerticalL, minWidth: 0 };
const animations = ['wave', 'pulse'] as const;

export const ForegroundTintComparison = () => {
  const [dark, setDark] = React.useState(false);
  const [tinted, setTinted] = React.useState(false);
  const surface: React.CSSProperties = tinted ? { backgroundColor: tokens.colorBrandBackground2 } : {};
  return (
    <>
      <label>
        <input type="checkbox" checked={dark} onChange={event => setDark(event.currentTarget.checked)} />
        Dark theme
      </label>
      <label>
        <input type="checkbox" checked={tinted} onChange={event => setTinted(event.currentTarget.checked)} />
        Tinted surface
      </label>
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: tokens.spacingHorizontalM }}
      >
        <StockProvider theme={dark ? webDarkTheme : webLightTheme} style={{ ...panel, ...surface }}>
          <strong>Fluent v9 (Griffel)</strong>
          {animations.map(animation => (
            <section key={animation}>
              <p>Translucent {animation}</p>
              <StockSkeleton animation={animation} appearance="translucent">
                <StockItem />
              </StockSkeleton>
            </section>
          ))}
        </StockProvider>
        <FluentProvider mode={dark ? 'dark' : 'light'} style={{ ...panel, ...surface }}>
          <strong>CSS Modules (Foreground1)</strong>
          {animations.map(animation => (
            <section key={animation}>
              <p>Translucent {animation}</p>
              <Skeleton animation={animation}>
                <SkeletonItem />
              </Skeleton>
            </section>
          ))}
        </FluentProvider>
      </div>
    </>
  );
};
