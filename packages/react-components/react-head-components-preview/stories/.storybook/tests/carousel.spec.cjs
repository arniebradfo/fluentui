const { test, expect } = require('@playwright/test');
const { normalizeComputedColors } = require('../../../library/scripts/browser/computed-colors.cjs');

const openCarousel = (page, story) => page.goto(`/iframe.html?id=css-modules-carousel--${story}&viewMode=story`);

test('Carousel matches stock v9 inline controls, indicators and card geometry', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openCarousel(page, 'stock-comparison');
  const measurements = {};
  for (const implementation of ['stock', 'candidate']) {
    const fixture = page.getByTestId(`${implementation}-carousel`);
    const tab = fixture.getByRole('tab', { name: 'Page 1 of 4', selected: true });
    await expect(tab).toBeVisible();
    await fixture.getByRole('button', { name: 'Play' }).hover();
    await page.mouse.move(0, 0);
    measurements[implementation] = await fixture.locator('.fui-Carousel').evaluate((root, stock) => {
      const card = root.querySelector('.fui-CarouselCard').getBoundingClientRect();
      const readControl = label => {
        const node = root.querySelector(`button[aria-label="${label}"]`);
        const rect = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        return {
          width: rect.width,
          height: rect.height,
          top: rect.top - card.bottom,
          left: rect.left - card.left,
          borderRadius: style.borderRadius,
          backgroundColor: style.backgroundColor,
          color: style.color,
          glyph: node.querySelector('svg path').getAttribute('d'),
        };
      };
      const readIndicator = selected => {
        const tab = root.querySelector(`[role="tab"][aria-selected="${selected}"]`);
        const style = stock ? getComputedStyle(tab, '::after') : getComputedStyle(tab.firstElementChild);
        return {
          width: style.width,
          height: style.height,
          backgroundColor: style.backgroundColor,
          opacity: style.opacity,
        };
      };
      return {
        card: { width: card.width, height: card.height },
        previous: readControl('Previous'),
        next: readControl('Next'),
        autoplay: readControl('Play'),
        selected: readIndicator(true),
        unselected: readIndicator(false),
      };
    }, implementation === 'stock');
  }
  expect(await normalizeComputedColors(page, measurements.candidate)).toEqual(
    await normalizeComputedColors(page, measurements.stock),
  );
});

test('Carousel keeps grouped RTL pages and controls stable through native keyboard navigation', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({ forcedColors: 'active' });
  await openCarousel(page, 'grouped-rtl');

  const region = page.getByRole('region', { name: 'Project stages' });
  const first = region.getByRole('tab', { name: 'Page 1 of 2' });
  const second = region.getByRole('tab', { name: 'Page 2 of 2' });
  const next = region.getByRole('button', { name: 'Next' });
  const previous = region.getByRole('button', { name: 'Previous' });
  const hiddenPrevious = region.locator('[data-carousel-button="previous"]');
  const activePage = region.getByRole('tabpanel');
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect(hiddenPrevious).toBeHidden();
  const reservedWidth = await hiddenPrevious.evaluate(node => node.getBoundingClientRect().width);
  expect(reservedWidth).toBeGreaterThan(0);
  await expect(next.locator('svg').locator('..')).toHaveCSS('transform', 'matrix(-1, 0, 0, 1, 0, 0)');
  await expect(activePage).toHaveText('Plan the projectChoose a design');
  await expect(activePage.getByRole('group')).toHaveCount(2);
  const indicator = first.locator('[data-carousel-indicator]');
  await expect(indicator).toHaveCSS('forced-color-adjust', 'none');

  await first.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(second).toBeFocused();
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await expect(region.locator('[data-group-size]')).toHaveAttribute('aria-busy', 'false');
  await expect(activePage).toHaveText('Build the prototypeCollect feedback');
  await expect(next).toHaveCount(0);
  await expect(previous).toBeVisible();
  expect(await hiddenPrevious.evaluate(node => node.getBoundingClientRect().width)).toBe(reservedWidth);
  expect(errors).toEqual([]);
});

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`Carousel respects the motion preference (${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await openCarousel(page, 'grouped-rtl');

    const region = page.getByRole('region', { name: 'Project stages' });
    const viewport = region.locator('[data-group-size]');
    await viewport.evaluate(node => {
      node.addEventListener('animationstart', event => {
        if (event.target.parentElement === node && event.target.hasAttribute('data-carousel-page')) {
          node.setAttribute('data-testid-page-animated', '');
        }
      });
    });

    await region.getByRole('button', { name: 'Next' }).click();
    await expect(region.getByRole('tab', { name: 'Page 2 of 2' })).toHaveAttribute('aria-selected', 'true');
    await expect(viewport).toHaveAttribute('aria-busy', 'false');
    expect(await viewport.getAttribute('data-testid-page-animated')).toBe(reducedMotion === 'reduce' ? null : '');
  });
}
