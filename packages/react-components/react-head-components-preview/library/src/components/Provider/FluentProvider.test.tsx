import * as React from 'react';
import { act, render, screen } from '@testing-library/react';
import { useFluent_unstable } from '@fluentui/react-shared-contexts';
import { webLightTheme } from '@fluentui/react-theme';
import { renderToString } from 'react-dom/server';
import { FluentProvider } from './FluentProvider';

describe('FluentProvider', () => {
  it('follows system changes without changing an explicitly scoped mode', () => {
    let matches = true;
    const preference = new EventTarget();
    const { container } = render(<div />);
    const view = container.ownerDocument.defaultView;
    if (!view) {
      throw new Error('Expected a browser view');
    }
    const original = Object.getOwnPropertyDescriptor(view, 'matchMedia');
    Object.defineProperty(view, 'matchMedia', {
      configurable: true,
      value: () => Object.defineProperty(preference, 'matches', { configurable: true, get: () => matches }),
    });
    const onResolvedModeChange = jest.fn();
    try {
      const { unmount } = render(
        <FluentProvider data-testid="system" onResolvedModeChange={onResolvedModeChange}>
          <FluentProvider mode="light" data-testid="explicit" />
        </FluentProvider>,
      );
      expect(screen.getByTestId('system')).toHaveAttribute('data-fluent-mode', 'dark');
      act(() => {
        matches = false;
        preference.dispatchEvent(new Event('change'));
      });
      expect(screen.getByTestId('system')).toHaveAttribute('data-fluent-mode', 'light');
      expect(screen.getByTestId('explicit')).toHaveAttribute('data-fluent-mode', 'light');
      expect(onResolvedModeChange.mock.calls).toEqual([['dark'], ['light']]);
      unmount();
    } finally {
      if (original) {
        Object.defineProperty(view, 'matchMedia', original);
      } else {
        Reflect.deleteProperty(view, 'matchMedia');
      }
    }
  });
  it('inherits the parent mode without starting a new CSS theme scope', () => {
    render(
      <FluentProvider mode="dark">
        <FluentProvider data-testid="nested" />
      </FluentProvider>,
    );

    const root = screen.getByTestId('nested');
    expect(root).toHaveAttribute('data-fluent-mode', 'dark');
    expect(root).not.toHaveClass('fluent-css-theme');
    expect(root).not.toHaveClass('fluent-css-canvas');
  });

  it('preserves the root ref and caller class and style overrides', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <FluentProvider
        ref={ref}
        data-testid="root"
        className="consumer"
        style={{ color: webLightTheme.colorBrandForeground1 }}
      />,
    );

    expect(ref.current).toBe(screen.getByTestId('root'));
    expect(ref.current).toHaveClass('consumer');
    expect(ref.current).toHaveStyle({ color: webLightTheme.colorBrandForeground1 });
  });

  it('shares direction and target document with public headless hooks', () => {
    let context: ReturnType<typeof useFluent_unstable> | undefined;
    const ReadContext = () => {
      context = useFluent_unstable();
      return null;
    };
    const { container } = render(<div />);
    const targetDocument = container.ownerDocument.implementation.createHTMLDocument();
    render(
      <FluentProvider dir="rtl" targetDocument={targetDocument} data-testid="root">
        <ReadContext />
        <FluentProvider data-testid="nested" />
      </FluentProvider>,
    );

    expect(context?.dir).toBe('rtl');
    expect(context?.targetDocument).toBe(targetDocument);
    expect(screen.getByTestId('root')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByTestId('nested')).toHaveAttribute('dir', 'rtl');
  });

  it('renders a deterministic light scope for system mode on the server', () => {
    const html = renderToString(<FluentProvider>Server content</FluentProvider>);
    expect(html).toContain('data-fluent-mode="light"');
    expect(html).not.toContain('--colorNeutralBackground1:');
    expect(html).toContain('Server content');
  });

  it('ignores a legacy theme object without forwarding it to the wrapper', () => {
    render(
      // @ts-expect-error Theme objects are no longer accepted by the preview.
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- Exercise a legacy caller.
      <FluentProvider mode="light" theme={webLightTheme} data-testid="root" />,
    );

    const root = screen.getByTestId('root');
    expect(root).toHaveAttribute('data-fluent-mode', 'light');
    expect(root).not.toHaveAttribute('theme');
  });
});
