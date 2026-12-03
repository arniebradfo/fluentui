import * as React from 'react';
import { Button, Input, Popover, PopoverSurface, PopoverTrigger, tokens } from '../../library/src';
import { FluentProvider } from '../../library/src/provider';

export default { title: 'CSS Modules/Theme scope' };

export const LocalPopoverTheme = () => {
  const [mode, setMode] = React.useState<'light' | 'dark'>('light');
  const surfaceMode = mode === 'light' ? 'dark' : 'light';

  return (
    <FluentProvider mode={mode} style={{ padding: tokens.spacingVerticalL }}>
      <label>
        <input
          type="checkbox"
          checked={mode === 'dark'}
          onChange={event => setMode(event.currentTarget.checked ? 'dark' : 'light')}
        />
        Dark page theme
      </label>
      <p>The app sets the opposite theme on the popover surface, not on its trigger.</p>
      <Popover withArrow>
        <PopoverTrigger>
          <Button>Open {surfaceMode} popover</Button>
        </PopoverTrigger>
        <PopoverSurface
          aria-label="Locally themed popover"
          className="fluent-css-theme"
          data-fluent-theme={surfaceMode}
        >
          <Input aria-label="Popover input" placeholder="Uses the local theme" />
          <Button appearance="primary">Preview action</Button>
        </PopoverSurface>
      </Popover>
    </FluentProvider>
  );
};
