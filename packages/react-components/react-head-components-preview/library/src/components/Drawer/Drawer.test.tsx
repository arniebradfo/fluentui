import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Dialog } from '../Dialog/Dialog';
import { DialogSurface } from '../Dialog/DialogSurface/DialogSurface';
import { Drawer } from './Drawer';
import { DrawerBody } from './DrawerBody/DrawerBody';
import { DrawerFooter } from './DrawerFooter/DrawerFooter';
import { DrawerHeader } from './DrawerHeader/DrawerHeader';
import { DrawerHeaderNavigation } from './DrawerHeaderNavigation/DrawerHeaderNavigation';
import { DrawerHeaderTitle } from './DrawerHeaderTitle/DrawerHeaderTitle';
import { InlineDrawer } from './InlineDrawer/InlineDrawer';
import { OverlayDrawer } from './OverlayDrawer/OverlayDrawer';

describe('styled native Drawer', () => {
  it('keeps inline composition, heading slot refs and caller styling', () => {
    const drawerRef = React.createRef<HTMLElement>();
    const headingRef = React.createRef<HTMLHeadingElement>();
    const bodyRef = React.createRef<HTMLDivElement>();

    render(
      <Drawer type="inline" open ref={drawerRef} aria-label="Inline panel" className="consumer-drawer">
        <DrawerHeader>
          <DrawerHeaderNavigation>Navigation</DrawerHeaderNavigation>
          <DrawerHeaderTitle heading={{ ref: headingRef }} action={null}>
            Panel heading
          </DrawerHeaderTitle>
        </DrawerHeader>
        <DrawerBody ref={bodyRef} style={{ overflow: 'visible' }}>
          Content
        </DrawerBody>
        <DrawerFooter>Footer</DrawerFooter>
      </Drawer>,
    );

    const drawer = screen.getByLabelText('Inline panel');
    expect(drawerRef.current).toBe(drawer);
    expect(drawer.className.endsWith('consumer-drawer')).toBe(true);
    expect(headingRef.current).toBe(screen.getByRole('heading', { name: 'Panel heading' }));
    expect(bodyRef.current).toHaveStyle({ overflow: 'visible' });
    expect(drawer.querySelector('.fui-DrawerHeaderTitle__action')).toBeNull();
  });

  it('passes the styled inline variant and its ref to the root render function', () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <Drawer type="inline" ref={ref} open size="large" className="consumer-drawer">
        {(Component, props) => {
          expect(Component).toBe(InlineDrawer);
          return (
            <section aria-label="Custom wrapper">
              <Component {...props}>Drawer content</Component>
            </section>
          );
        }}
      </Drawer>,
    );

    const drawer = screen.getByText('Drawer content');
    expect(screen.getByRole('region', { name: 'Custom wrapper' })).toContainElement(drawer);
    expect(ref.current).toBe(drawer);
    expect(drawer).toHaveClass('fui-Drawer', 'fui-InlineDrawer', 'consumer-drawer');
    expect(drawer).toHaveAttribute('data-size', 'large');
  });

  it('keeps a closed mounted inline drawer inert and restores it when opened', () => {
    const { rerender } = render(
      <Drawer type="inline" unmountOnClose={false}>
        Drawer content
      </Drawer>,
    );
    const drawer = screen.getByText('Drawer content');
    expect(drawer).toHaveAttribute('inert');
    expect(drawer).toHaveAttribute('aria-hidden', 'true');

    rerender(
      <Drawer type="inline" open unmountOnClose={false}>
        Drawer content
      </Drawer>,
    );
    expect(screen.getByText('Drawer content')).toBe(drawer);
    expect(drawer).not.toHaveAttribute('inert');
    expect(drawer).not.toHaveAttribute('aria-hidden');
  });

  it('marks a nested overlay backdrop without replacing its native dialog or event boundary', () => {
    const drawerRef = React.createRef<HTMLDialogElement>();
    const onOuterOpenChange = jest.fn();
    const onDrawerOpenChange = jest.fn();

    render(
      <Dialog open onOpenChange={onOuterOpenChange}>
        <DialogSurface aria-label="Outer">
          <OverlayDrawer open ref={drawerRef} onOpenChange={onDrawerOpenChange}>
            <DrawerHeader>
              <DrawerHeaderTitle>Nested panel</DrawerHeaderTitle>
            </DrawerHeader>
            <DrawerBody>Content</DrawerBody>
          </OverlayDrawer>
        </DialogSurface>
      </Dialog>,
    );

    const drawer = screen.getByRole('dialog', { name: 'Nested panel' });
    expect(drawerRef.current).toBe(drawer);
    expect(drawer.tagName).toBe('DIALOG');
    expect(drawer).toHaveAttribute('open');
    expect(drawer).toHaveAttribute('data-dialog-nested');
    expect(screen.getByRole('dialog', { name: 'Outer' })).not.toHaveAttribute('data-dialog-nested');

    fireEvent.keyDown(drawer, { key: 'Escape' });
    expect(onDrawerOpenChange).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ type: 'escapeKeyDown', open: false }),
    );
    expect(onOuterOpenChange).not.toHaveBeenCalled();
  });
});
