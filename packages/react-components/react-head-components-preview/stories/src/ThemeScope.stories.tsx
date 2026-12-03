import * as React from 'react';
import {
  Button,
  Input,
  Popover,
  PopoverSurface,
  PopoverTrigger,
  TeachingPopover,
  TeachingPopoverSurface,
  TeachingPopoverTitle,
  TeachingPopoverTrigger,
  Tooltip,
  tokens,
} from '../../library/src';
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
      <p>These overlay surfaces use the opposite theme. The triggers keep the page theme.</p>
      <Popover appearance="inverted" withArrow>
        <PopoverTrigger>
          <Button>Open {surfaceMode} popover</Button>
        </PopoverTrigger>
        <PopoverSurface aria-label="Locally themed popover">
          <Input aria-label="Popover input" placeholder="Uses the local theme" />
          <Button appearance="primary">Preview action</Button>
        </PopoverSurface>
      </Popover>
      <TeachingPopover appearance="inverted" withArrow>
        <TeachingPopoverTrigger>
          <Button>Open teaching tip</Button>
        </TeachingPopoverTrigger>
        <TeachingPopoverSurface aria-label="Locally themed teaching popover">
          <TeachingPopoverTitle>Teaching tip</TeachingPopoverTitle>
        </TeachingPopoverSurface>
      </TeachingPopover>
      <Tooltip appearance="inverted" content="Locally themed tooltip" relationship="description" withArrow>
        <Button>Hover for tip</Button>
      </Tooltip>
    </FluentProvider>
  );
};
