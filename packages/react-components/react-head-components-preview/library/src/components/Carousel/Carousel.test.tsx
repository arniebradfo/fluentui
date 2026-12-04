import * as React from 'react';
import { fireEvent, render, within } from '@testing-library/react';
import type { SlotRenderFunction } from '@fluentui/react-utilities';
import {
  Carousel,
  CarouselAutoplayButton,
  CarouselCard,
  CarouselNav,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from './index.js';

describe('styled Carousel', () => {
  it('styles the headless default tabs and forwards distinct wrapper and button refs', () => {
    const wrapperRef = React.createRef<HTMLDivElement>();
    const buttonRef = React.createRef<HTMLButtonElement>();
    const onActiveIndexChange = jest.fn();
    const renderNext: SlotRenderFunction<React.ComponentPropsWithRef<'button'>> = (Component, props) => (
      <Component {...props} data-testid="custom-next">
        <span aria-hidden>Next icon</span>
      </Component>
    );
    const { getByRole, getByTestId } = render(
      <Carousel aria-label="Featured items" onActiveIndexChange={onActiveIndexChange}>
        <CarouselPrevious />
        <CarouselViewport>
          <CarouselCard>First item</CarouselCard>
          <CarouselCard>Second item</CarouselCard>
        </CarouselViewport>
        <CarouselNav />
        <CarouselNext
          ref={wrapperRef}
          button={{ ref: buttonRef, 'aria-label': 'Next item', className: 'custom-next', children: renderNext }}
        />
      </Carousel>,
    );

    const navigation = getByRole('tablist');
    const first = within(navigation).getByRole('tab', { name: 'Page 1 of 2', selected: true });
    const second = within(navigation).getByRole('tab', { name: 'Page 2 of 2' });
    expect(first.querySelector('[data-carousel-indicator]')).toHaveClass('fui-CarouselNavButton__indicator');

    const next = getByTestId('custom-next');
    expect(buttonRef.current).toBe(next);
    expect(wrapperRef.current).toContainElement(next);
    expect(next).toHaveClass('fui-CarouselNext__button', 'custom-next');
    expect(getByRole('button', { name: 'Next item' })).toBe(next);
    expect(next).toHaveTextContent('Next icon');
    fireEvent.click(next);

    expect(second).toHaveAttribute('aria-selected', 'true');
    expect(getByRole('tabpanel', { name: 'Page 2 of 2' })).toHaveTextContent('Second item');
    expect(onActiveIndexChange).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.objectContaining({ index: 1, reason: 'next' }),
    );
  });

  it('keeps localized Play and Pause names with the stock icons without adding toggle semantics', () => {
    const { getByRole } = render(
      <Carousel aria-label="Featured items" circular>
        <CarouselAutoplayButton playLabel="Start rotation" pauseLabel="Stop rotation" />
        <CarouselViewport>
          <CarouselCard>First item</CarouselCard>
          <CarouselCard>Second item</CarouselCard>
        </CarouselViewport>
        <CarouselNav />
      </Carousel>,
    );

    const playback = getByRole('button', { name: 'Start rotation' });
    const playGlyph = playback.querySelector('svg path')?.getAttribute('d');
    expect(playGlyph).toBeTruthy();
    expect(playback).not.toHaveAttribute('aria-pressed');
    fireEvent.click(playback);

    expect(getByRole('button', { name: 'Stop rotation' })).toBe(playback);
    expect(playback.querySelector('svg path')?.getAttribute('d')).not.toBe(playGlyph);
    expect(playback).not.toHaveAttribute('aria-pressed');
  });
});
