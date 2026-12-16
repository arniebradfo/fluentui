const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const { normalizeComputedColors } = require('../../../library/scripts/browser/computed-colors.cjs');

const index = JSON.parse(readFileSync(path.resolve(__dirname, '../../dist/storybook/index.json'), 'utf8'));
const stories = Object.values(index.entries).filter(entry => entry.type === 'story');
async function readStyles(locator, keys) {
  const values = await locator.evaluateAll(
    (nodes, names) =>
      nodes.map(node => {
        const css = node.ownerDocument.defaultView.getComputedStyle(node);
        return Object.fromEntries(names.map(key => [key, css[key]]));
      }),
    keys,
  );
  return normalizeComputedColors(locator.page(), values);
}

for (const story of stories) {
  test(`renders ${story.id}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') {
        const text = message.text();
        if (text.startsWith('Failed to load resource:')) {
          console.warn(`Demo asset unavailable in ${story.id}: ${text}`);
        } else {
          errors.push(text);
        }
      }
    });
    await page.goto(`/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story`);
    await expect(page.locator('#storybook-root .fui-theme').first()).toBeVisible();
    await expect(page.locator('.sb-errordisplay')).toBeHidden();
    expect(errors).toEqual([]);
  });
}

for (const mode of ['light', 'dark']) {
  test(`preview buttons use CSS in ${mode} mode without changing stock v9`, async ({ page }) => {
    await page.goto(`/iframe.html?id=css-modules-visual-comparison--${mode}&viewMode=story`);
    const candidateRoot = page.getByTestId('candidate');
    const candidate = candidateRoot.getByRole('button', { name: 'Primary button' });
    const stock = page.getByTestId('stock').getByRole('button', { name: 'Primary button' });
    await expect(candidate).toBeVisible();
    const [before] = await readStyles(stock, ['backgroundColor']);
    await expect.poll(() => readStyles(candidate, ['backgroundColor'])).toEqual([before]);
    await expect(candidateRoot).toHaveAttribute('data-fui-mode', mode);

    const [{ color }] = await readStyles(candidateRoot, ['color']);
    expect(color).not.toBe(before.backgroundColor);
    await page.addStyleTag({
      content: '[data-testid="candidate"] { --colorBrandBackground: var(--colorNeutralForeground1); }',
    });
    await expect.poll(() => readStyles(candidate, ['backgroundColor'])).toEqual([{ backgroundColor: color }]);
    await expect.poll(() => readStyles(stock, ['backgroundColor'])).toEqual([before]);
  });
}

test('typography follows each font size without changing stock v9', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-visual-comparison--light&viewMode=story');
  const candidate = page.getByTestId('candidate');
  const stock = page.getByTestId('stock');
  await expect(candidate).toHaveCSS('line-height', '20px');
  await expect(stock.getByRole('button', { name: 'Primary button' })).toHaveCSS('letter-spacing', 'normal');

  const sizes = [10, 12, 14, 16, 17, 18, 20, 24, 28, 32, 40, 68];
  const { heights, tracking } = await candidate.evaluate((scope, fontSizes) => {
    const doc = scope.ownerDocument;
    const view = doc.defaultView;
    const metrics = fontSizes.map(fontSize => {
      const sample = doc.createElement('span');
      sample.style.fontSize = `${fontSize}px`;
      scope.append(sample);
      const { lineHeight, letterSpacing } = view.getComputedStyle(sample);
      sample.remove();
      return [parseFloat(lineHeight), parseFloat(letterSpacing)];
    });
    return {
      heights: metrics.map(([height]) => height),
      tracking: metrics.slice(0, 7).map(([, spacing]) => spacing),
    };
  }, sizes);

  expect(heights).toEqual([14, 16, 20, 22, 24, 26, 28, 32, 36, 40, 52, 92]);
  const expectedTracking = [0.66, 0.624, 0.532, 0.384, 0.289, 0.18, 0.2];
  tracking.forEach((spacing, i) => expect(spacing).toBeCloseTo(expectedTracking[i], 3));

  const button = candidate.getByRole('button', { name: 'Primary button' });
  await expect(button).toHaveCSS('line-height', '20px');
  await page.addStyleTag({ content: '[data-testid="candidate"] button { line-height: 2; letter-spacing: normal; }' });
  await expect(button).toHaveCSS('line-height', '28px');
  await expect(button).toHaveCSS('letter-spacing', 'normal');
});

test('the typography comparison resizes both samples but only the preview adjusts line height', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-primitive-comparisons--responsive-typography&viewMode=story');
  const stock = page.getByTestId('resized-typography-stock').locator('.fui-Text');
  const candidate = page.getByTestId('resized-typography-candidate').locator('.fui-Text');
  await expect(stock).toHaveCSS('line-height', '20px');
  await expect(candidate).toHaveCSS('line-height', '32px');

  const size = page.getByRole('slider', { name: 'Custom font size' });
  await size.press('ArrowRight');
  await expect(stock).toHaveCSS('font-size', '25px');
  await expect(candidate).toHaveCSS('font-size', '25px');
  await expect(stock).toHaveCSS('line-height', '20px');
  await expect(candidate).toHaveCSS('line-height', '34px');
});

test('the typography controls adjust only the preview and can be reset', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-primitive-comparisons--responsive-typography&viewMode=story');
  const stock = page.getByTestId('resized-typography-stock').locator('.fui-Text');
  const scale = page.getByTestId('typography-scale-candidate');
  const small = scale.locator('.fui-Text[data-size="300"]');
  const large = scale.locator('.fui-Text[data-size="500"]');
  const readSpacing = sample =>
    sample.evaluate(node => parseFloat(node.ownerDocument.defaultView.getComputedStyle(node).letterSpacing));
  const initialSmall = await readSpacing(small);
  const initialLarge = await readSpacing(large);

  await page.getByRole('slider', { name: 'Line height scale' }).press('ArrowRight');
  await expect(small).toHaveCSS('line-height', '21px');
  expect(await readSpacing(small)).toBe(initialSmall);

  const spacingScale = page.getByRole('slider', { name: 'Letter spacing scale' });
  await spacingScale.press('ArrowRight');
  await expect.poll(() => readSpacing(small)).toBeCloseTo(initialSmall * 1.1, 3);
  await expect.poll(() => readSpacing(large)).toBeCloseTo(initialLarge * 1.1, 3);

  await page.getByRole('slider', { name: 'Small-text spacing ramp' }).press('Home');
  await expect.poll(() => readSpacing(small)).toBeCloseTo(0.154, 3);
  expect(await readSpacing(large)).toBeCloseTo(initialLarge * 1.1, 3);
  await expect(small).toHaveCSS('line-height', '21px');
  await expect(stock).toHaveCSS('line-height', '20px');
  await expect(stock).toHaveCSS('letter-spacing', 'normal');

  await spacingScale.press('Home');
  await expect(small).toHaveCSS('letter-spacing', /^(?:0px|normal)$/);
  await expect(large).toHaveCSS('letter-spacing', /^(?:0px|normal)$/);

  await page.getByRole('button', { name: 'Reset spacing' }).click();
  await expect(small).toHaveCSS('line-height', '20px');
  await expect.poll(() => readSpacing(small)).toBe(initialSmall);
  await expect.poll(() => readSpacing(large)).toBe(initialLarge);
});

async function sampleColor(locator, color, mode) {
  const computed = await locator.evaluate(
    (element, { color, mode }) => {
      const doc = element.ownerDocument;
      const probe = doc.createElement('span');
      probe.hidden = true;
      if (mode) {
        probe.className = 'fui-theme';
        probe.dataset.fuiMode = mode;
      }
      probe.style.color = color;
      probe.style.forcedColorAdjust = 'none';
      element.append(probe);
      const result = doc.defaultView.getComputedStyle(probe).color;
      probe.remove();
      return result;
    },
    { color, mode },
  );
  return normalizeComputedColors(locator.page(), computed);
}

for (const mode of ['light', 'dark']) {
  test(`brand foreground comparisons show the before and after palette in ${mode} mode`, async ({ page }) => {
    const root = page.getByTestId('brand-foreground-comparison');
    const dark = mode === 'dark';
    const readSamples = async (side, property) =>
      (await readStyles(root.locator(`[data-testid$="-${side}"]`), [property])).map(style => style[property]);
    const sampleRamp = steps => Promise.all(steps.map(step => sampleColor(root, `var(--colorBrandRamp${step})`)));

    await page.goto(
      `/iframe.html?id=css-modules-primitive-comparisons--brand-foreground-colors&viewMode=story&globals=theme:${mode}`,
    );
    await expect(root).toHaveAttribute('data-fui-mode', mode);
    const shared = dark ? [110, 120, 110, 120] : [70, 80, 40, 60];
    expect(await readSamples('before', 'color')).toEqual(
      await sampleRamp(dark ? [100, 100, 90, 100] : [80, 80, 70, 80]),
    );
    expect(await readSamples('after', 'color')).toEqual(await sampleRamp(shared));

    await page.goto(
      `/iframe.html?id=css-modules-primitive-comparisons--brand-foreground-tint-trial&viewMode=story&globals=theme:${mode}`,
    );
    await expect(root).toHaveAttribute('data-fui-mode', mode);
    expect(await readSamples('before', 'color')).toEqual(
      await sampleRamp(dark ? [110, 130, 160, 110] : [70, 60, 30, 70]),
    );
    expect(await readSamples('after', 'color')).toEqual(await sampleRamp(shared));
    const fills = await sampleRamp(dark ? [20, 40, 10, 20] : [160, 150, 130, 160]);
    expect(await readSamples('before', 'backgroundColor')).toEqual(fills);
    expect(await readSamples('after', 'backgroundColor')).toEqual(fills);
  });
}

test('brand foreground tint trial shows hover, press, and synchronized selection on live controls', async ({
  page,
}) => {
  await page.goto(
    '/iframe.html?id=css-modules-primitive-comparisons--brand-foreground-tint-trial&viewMode=story&globals=theme:light',
  );
  const root = page.getByTestId('brand-foreground-comparison');
  const existing = root.getByTestId('existing-tint-controls');
  const trial = root.getByTestId('trial-tint-controls');
  const existingToggle = existing.getByRole('button', { name: 'Tinted toggle' });
  const trialToggle = trial.getByRole('button', { name: 'Tinted toggle' });
  const normalSize = await root.evaluate(node =>
    node.ownerDocument.defaultView.getComputedStyle(node).getPropertyValue('--fontSizeM').trim(),
  );
  const sampleRamp = step => sampleColor(root, `var(--colorBrandRamp${step})`);
  const expectPair = async (control, ink, fill) => {
    const color = await sampleRamp(ink);
    const backgroundColor = await sampleRamp(fill);
    await expect.poll(() => readStyles(control, ['color', 'backgroundColor'])).toEqual([{ color, backgroundColor }]);
  };
  const expectIcon = async (icon, step) => {
    const color = await sampleRamp(step);
    await expect.poll(() => readStyles(icon, ['color'])).toEqual([{ color }]);
  };

  const toggleIcon = trialToggle.locator('.fui-ToggleButton__icon');
  await expect(trialToggle).toHaveCSS('font-size', normalSize);
  await trialToggle.hover();
  await expectPair(trialToggle, 70, 150);
  await expectIcon(toggleIcon, 80);
  await page.mouse.down();
  try {
    await expectPair(trialToggle, 40, 130);
    await expectIcon(toggleIcon, 40);
  } finally {
    await page.mouse.up();
  }
  await page.mouse.move(0, 0);
  await expect(trialToggle).toHaveAttribute('aria-pressed', 'true');
  await expect(existingToggle).toHaveAttribute('aria-pressed', 'true');
  await expectPair(trialToggle, 60, 160);
  await expectPair(existingToggle, 70, 160);

  const trialDetails = trial.getByRole('tab', { name: 'Details' });
  const existingDetails = existing.getByRole('tab', { name: 'Details' });
  await trialDetails.click();
  await page.mouse.move(0, 0);
  await expect(trialDetails).toHaveAttribute('aria-selected', 'true');
  await expect(existingDetails).toHaveAttribute('aria-selected', 'true');
  await expect(trialDetails.locator('.fui-Tab__content')).toHaveCSS('font-size', normalSize);
  await expectPair(trialDetails, 60, 160);
  await expectPair(existingDetails, 70, 160);

  const tabIcon = trialDetails.locator('.fui-Tab__icon');
  await trialDetails.hover();
  await expectPair(trialDetails, 60, 150);
  await expectIcon(tabIcon, 80);
  await page.mouse.down();
  try {
    await expectPair(trialDetails, 40, 130);
    await expectIcon(tabIcon, 40);
  } finally {
    await page.mouse.up();
  }
});

test('brand foreground comparisons keep the old dark pressed ink on the transparent icon only', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=css-modules-primitive-comparisons--brand-foreground-tint-trial&viewMode=story&globals=theme:dark',
  );
  const root = page.getByTestId('brand-foreground-comparison');
  const toggle = root.getByTestId('existing-tint-controls').getByRole('button', { name: 'Transparent' });
  const labelInk = await sampleColor(root, 'var(--colorBrandRamp110)');
  const iconInk = await sampleColor(root, 'var(--colorBrandRamp90)');

  await toggle.hover();
  await page.mouse.down();
  try {
    await expect.poll(() => readStyles(toggle, ['color'])).toEqual([{ color: labelInk }]);
    await expect
      .poll(() => readStyles(toggle.locator('.fui-ToggleButton__icon'), ['color']))
      .toEqual([{ color: iconInk }]);
  } finally {
    await page.mouse.up();
  }
});

test('plain CSS mode scopes only paint a canvas when opted in', async ({ page }) => {
  await page.setContent(`
    <div class="fui-theme" data-fui-mode="dark" data-testid="outer-mode">
      <main class="fui-canvas">
        Text on the canvas
        <div class="fui-theme" data-fui-mode="light" data-testid="inner-mode">Text in a different mode</div>
      </main>
    </div>
  `);
  await page.addStyleTag({ path: path.resolve(__dirname, '../../../library/src/tokens.css') });
  await page.addStyleTag({ path: path.resolve(__dirname, '../../../library/src/styles/Canvas.css') });

  const outer = page.getByTestId('outer-mode');
  const inner = page.getByTestId('inner-mode');
  const canvas = page.getByRole('main');
  await expect(outer).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(inner).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  const [{ backgroundColor, color }] = await readStyles(canvas, ['backgroundColor', 'color']);
  expect(backgroundColor).toBe(await sampleColor(outer, 'var(--colorNeutralBackground1)'));
  expect(color).toBe(await sampleColor(outer, 'var(--colorNeutralForeground1)'));
  expect(await readStyles(inner, ['color'])).toEqual([{ color }]);
  expect(await sampleColor(inner, 'var(--colorNeutralBackground1)')).not.toBe(backgroundColor);
  await expect(canvas).toHaveCSS('font-size', '14px');
});

test('brand popover navigation uses system colors instead of the brand fallback in forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.setContent(`
    <div class="fui-theme" style="--colorBrandBackground: #eee; --colorContrastForegroundFallback: orange">
      <div class="PopoverSurface" data-appearance="brand" data-testid="brand-surface">
        <button class="Button TeachingPopoverCarouselFooterButton" data-appearance="secondary" data-brand-nav="next" data-brand-background>Next</button>
        <button class="Button TeachingPopoverCarouselFooterButton" data-appearance="secondary" data-brand-nav="prev" data-brand-background>Previous</button>
      </div>
    </div>
  `);
  for (const file of [
    'tokens.css',
    'components/Popover/PopoverSurface/PopoverSurface.module.css',
    'components/Button/Button.module.css',
    'components/TeachingPopover/TeachingPopover.module.css',
  ]) {
    await page.addStyleTag({ path: path.resolve(__dirname, '../../../library/src', file) });
  }

  const surface = page.getByTestId('brand-surface');
  const canvas = await sampleColor(surface, 'Canvas');
  const canvasText = await sampleColor(surface, 'CanvasText');
  const highlightText = await sampleColor(surface, 'HighlightText');
  const highlight = await sampleColor(surface, 'Highlight');
  expect(await readStyles(surface, ['backgroundColor', 'color'])).toEqual([
    { backgroundColor: canvas, color: canvasText },
  ]);

  for (const name of ['Next', 'Previous']) {
    const action = surface.getByRole('button', { name });
    await action.hover();
    await expect
      .poll(() => readStyles(action, ['backgroundColor', 'color']))
      .toEqual([{ backgroundColor: highlightText, color: highlight }]);
  }
});

test('descendant scrollbars are thin and use their local mode colors', async ({ page }) => {
  await page.setContent(`
    <div class="fui-theme" data-fui-mode="dark" data-testid="dark-mode">
      <div><div class="scroller" data-testid="dark-scroll">Dark content</div></div>
      <div class="fui-theme" data-fui-mode="light" data-testid="light-mode">
        <div><div class="scroller" data-testid="light-scroll">Light content</div></div>
      </div>
    </div>
    <div class="scroller" data-testid="unscoped-scroll">Unscoped content</div>
  `);
  await page.addStyleTag({ path: path.resolve(__dirname, '../../../library/src/tokens.css') });
  await page.addStyleTag({ content: '.scroller { height: 1px; overflow: scroll; }' });

  const scrollbarColor = locator =>
    locator.evaluate(node => node.ownerDocument.defaultView.getComputedStyle(node).scrollbarColor);
  const darkColor = await scrollbarColor(page.getByTestId('dark-mode'));
  const lightColor = await scrollbarColor(page.getByTestId('light-mode'));
  expect(darkColor).not.toBe(lightColor);
  for (const [mode, color] of [
    ['dark', darkColor],
    ['light', lightColor],
  ]) {
    const scroller = page.getByTestId(`${mode}-scroll`);
    await expect(scroller).toHaveCSS('scrollbar-width', 'thin');
    await expect(scroller).toHaveCSS('scrollbar-color', color);
  }
  await expect(page.getByTestId('unscoped-scroll')).toHaveCSS('scrollbar-width', 'auto');
  await expect(page.getByTestId('unscoped-scroll')).toHaveCSS('scrollbar-color', 'auto');

  await page.emulateMedia({ forcedColors: 'active' });
  await expect(page.getByTestId('dark-scroll')).toHaveCSS('scrollbar-color', 'auto');
});

test('inverted overlays switch surface modes without changing their triggers', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-theme-scope--local-popover-theme&viewMode=story');
  for (const dark of [false, true]) {
    await page.getByLabel('Dark mode').setChecked(dark);
    const mode = dark ? 'light' : 'dark';
    const popover = page.getByRole('group', { name: 'Locally themed popover' });
    const teaching = page.getByRole('group', { name: 'Locally themed teaching popover' });
    const tip = page.getByRole('tooltip', { name: 'Locally themed tooltip' });
    const popoverTrigger = page.getByRole('button', { name: `Open ${mode} popover` });
    const teachingTrigger = page.getByRole('button', { name: 'Open teaching tip' });
    const tipTrigger = page.getByRole('button', { name: 'Hover for tip' });

    for (const [trigger, surface] of [
      [popoverTrigger, popover],
      [teachingTrigger, teaching],
      [tipTrigger, tip],
    ]) {
      if (surface === tip) {
        await trigger.hover();
      } else {
        await trigger.click();
      }

      await expect(surface).toBeVisible();
      await expect(surface).toHaveAttribute('data-fui-mode', mode);
      await expect(surface).not.toHaveClass(/\bfui-canvas\b/);
      expect(await trigger.evaluate(node => node.closest('.fui-theme')?.getAttribute('data-fui-mode'))).toBe(
        dark ? 'dark' : 'light',
      );
      const [surfaceColors] = await readStyles(surface, ['backgroundColor', 'color']);
      expect(surfaceColors.backgroundColor).toBe(await sampleColor(surface, 'var(--colorNeutralBackground1)'));
      expect(surfaceColors.color).toBe(await sampleColor(surface, 'var(--colorNeutralForeground1)'));
      expect(await readStyles(surface.locator('[data-arrow]'), ['backgroundColor'])).toEqual([
        { backgroundColor: surfaceColors.backgroundColor },
      ]);
      if (surface === popover) {
        expect(await readStyles(surface.getByRole('textbox'), ['color'])).toEqual([{ color: surfaceColors.color }]);
      }
      if (surface === tip) {
        const fontSize = await surface.evaluate(node => getComputedStyle(node).getPropertyValue('--fontSizeS'));
        await expect(surface).toHaveCSS('font-size', fontSize.trim());
        await expect(surface).toHaveCSS('line-height', '16px');
        await page.mouse.move(0, 0);
      } else {
        await page.keyboard.press('Escape');
        await expect(surface).toBeHidden();
      }
    }
  }
});

test('TeachingPopover keeps its default width for long text and grows for fixed-width content', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-style-primitives--overlay-surfaces&viewMode=story');
  await page.getByRole('button', { name: 'Open teaching popover' }).click();
  const surface = page.getByRole('group', { name: 'Teaching popover' });
  const text = surface.getByText('This text wraps', { exact: false });
  await expect(surface).toHaveCSS('width', '320px');

  await text.evaluate(node => {
    node.style.width = '400px';
  });
  await expect.poll(async () => (await surface.boundingBox())?.width).toBeGreaterThan(400);

  await text.evaluate(node => node.style.removeProperty('width'));
  await page.setViewportSize({ width: 280, height: 720 });
  await expect.poll(async () => (await surface.boundingBox())?.width).toBeLessThanOrEqual(280);
});

test('vertical Toolbar uses the padding for each size', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-collections--vertical-toolbar-sizes&viewMode=story');
  for (const [size, padding] of [
    ['small', '0px 4px'],
    ['medium', '4px 8px'],
    ['large', '4px 20px'],
  ]) {
    const toolbar = page.getByRole('toolbar', { name: `${size} vertical toolbar` });
    await expect(toolbar).toHaveCSS('flex-direction', 'column');
    await expect(toolbar).toHaveCSS('padding', padding);
  }
});

test('nested mode scopes and inverted overlays keep the theme settings', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-theme-scope--local-popover-theme&viewMode=story&globals=theme:light');
  const theme = page.locator('#storybook-root .fui-theme').first();
  const nested = page.getByTestId('mode-scope');
  const trigger = nested.getByRole('button', { name: 'Hover for tip' });
  const tooltip = page.getByRole('tooltip', { name: 'Locally themed tooltip' });
  const overrides = {
    '--fontFamilySans': 'var(--fontFamilySerif)',
    '--fontSizeS': 'var(--fontSizeM)',
    '--lineHeightScale': '1.125',
    '--spacingL': 'var(--spacing3XL)',
    '--borderRadiusM': 'var(--borderRadiusXL)',
    '--strokeWidth1': 'var(--strokeWidth2)',
    '--durationNormal': 'var(--durationSlow)',
    '--curveEasyEaseMin': 'var(--curveLinear)',
    '--shadowKeyGeometryL': 'var(--shadowKeyGeometryM)',
    '--colorBrandRamp70': 'var(--colorBrandRamp120)',
    '--colorBrandRamp80': 'var(--colorBrandRamp130)',
  };

  await expect(theme).toHaveAttribute('data-fui-mode', 'light');
  await theme.evaluate((node, values) => {
    for (const [property, value] of Object.entries(values)) {
      node.style.setProperty(property, value);
    }
    node.style.fontWeight = 'var(--fontWeightBold)';
  }, overrides);

  const readSettings = scope =>
    scope.evaluate(
      (node, properties) => {
        const css = node.ownerDocument.defaultView.getComputedStyle(node);
        return Object.fromEntries(properties.map(name => [name, css.getPropertyValue(name).trim()]));
      },
      [...Object.keys(overrides), '--fontFamilyBase'],
    );
  const settings = await readSettings(theme);
  const [{ fontFamily, fontWeight }] = await readStyles(theme, ['fontFamily', 'fontWeight']);
  expect(fontFamily).toContain('Segoe Serif');
  const lightCanvas = await sampleColor(theme, 'var(--colorNeutralBackground1)');

  for (const dark of [false, true]) {
    await nested.getByLabel('Dark mode').setChecked(dark);
    await trigger.hover();

    for (const [scope, isDark] of [
      [nested, dark],
      [tooltip, !dark],
    ]) {
      await expect(scope).toHaveAttribute('data-fui-mode', isDark ? 'dark' : 'light');
      expect(await readSettings(scope)).toEqual(settings);
      const brand = await sampleColor(scope, 'var(--colorBrandBackground)');
      expect(brand).toBe(await sampleColor(theme, isDark ? 'var(--colorBrandRamp70)' : 'var(--colorBrandRamp80)'));
      const [{ backgroundColor }] = await readStyles(scope, ['backgroundColor']);
      if (isDark) {
        expect(backgroundColor).not.toBe(lightCanvas);
      } else {
        expect(backgroundColor).toBe(lightCanvas);
      }
    }
    await expect(nested).toHaveCSS('font-weight', fontWeight);
    await expect(nested).toHaveCSS('padding-top', settings['--spacingL']);
    await expect(tooltip).toHaveCSS('font-family', fontFamily);
    await expect(tooltip).toHaveCSS('font-size', settings['--fontSizeS']);
    await expect(tooltip).toHaveCSS('line-height', '22.5px');
    await expect(tooltip).toHaveCSS('border-top-left-radius', settings['--borderRadiusM']);
    await expect(tooltip).toHaveCSS('border-top-width', settings['--strokeWidth1']);
    await page.mouse.move(0, 0);
    await expect(tooltip).toBeHidden();
  }
});

for (const mode of ['light', 'dark']) {
  test(`inverted toasts give their contents the opposite palette on a ${mode} page`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode, forcedColors: 'none', reducedMotion: 'reduce' });
    await page.goto(
      `/iframe.html?id=css-modules-primitive-comparisons--inverted-toast&viewMode=story&globals=theme:${mode}`,
    );
    const stock = page.getByTestId('inverted-toast-stock');
    const preview = page.getByTestId('inverted-toast-candidate');
    for (const panel of [stock, preview]) {
      await panel.getByRole('button', { name: 'Show four toasts' }).click();
      await expect(panel.locator('.fui-Toast')).toHaveCount(4);
    }

    await expect(preview).toHaveAttribute('data-fui-mode', mode);
    const surfaceMode = mode === 'light' ? 'dark' : 'light';
    const toast = intent => preview.locator(`.fui-Toast[data-intent="${intent}"]`);
    const stockToast = intent => stock.locator('.fui-Toast').filter({ has: page.getByText(intent, { exact: true }) });
    for (const intent of ['info', 'success', 'warning', 'error']) {
      const current = toast(intent);
      await expect(current).toHaveAttribute('data-fui-mode', surfaceMode);
      const surfaceStyles = ['backgroundColor', 'color', 'fontWeight'];
      expect(await readStyles(current, surfaceStyles)).toEqual(await readStyles(stockToast(intent), surfaceStyles));
      if (intent !== 'info') {
        expect(await readStyles(current.locator('.fui-ToastTitle__media'), ['color'])).toEqual(
          await readStyles(stockToast(intent).locator('.fui-ToastTitle__media'), ['color']),
        );
      }
    }

    const info = toast('info');
    const secondary = await sampleColor(info, 'var(--colorNeutralForeground2)');
    for (const selector of ['.fui-ToastTitle__media', '.fui-ToastBody__subtitle']) {
      expect(await readStyles(info.locator(selector), ['color'])).toEqual([{ color: secondary }]);
    }
    const button = info.getByRole('button', { name: 'Dismiss' });
    const localFill = await sampleColor(info, 'var(--colorBrandBackground)');
    expect(await readStyles(button, ['backgroundColor'])).toEqual([{ backgroundColor: localFill }]);
    expect(localFill).not.toBe(await sampleColor(preview, 'var(--colorBrandBackground)'));

    const link = info.getByRole('link', { name: 'Details' });
    expect(await readStyles(link, ['color'])).toEqual([
      { color: await sampleColor(info, 'var(--colorBrandForegroundLink)') },
    ]);
    await link.hover();
    expect(await readStyles(link, ['color'])).toEqual([
      { color: await sampleColor(info, 'var(--colorBrandForegroundLinkHover)') },
    ]);
    const pressedColor = await sampleColor(preview, 'var(--colorBrandForegroundLinkPressed)', surfaceMode);
    await page.mouse.down();
    try {
      expect(await readStyles(link, ['color'])).toEqual([{ color: pressedColor }]);
    } finally {
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
    await page.keyboard.press('Tab');
    await link.focus();
    await expect(link).toHaveCSS('text-decoration-style', 'double');
    expect(await readStyles(link, ['textDecorationColor'])).toEqual([
      { textDecorationColor: await sampleColor(info, 'var(--colorStrokeFocus2)') },
    ]);

    await page.emulateMedia({ forcedColors: 'active' });
    await expect(link).toHaveCSS('text-decoration-style', 'double');
    expect(await readStyles(link, ['textDecorationColor'])).toEqual([
      { textDecorationColor: await sampleColor(info, 'CanvasText') },
    ]);
  });
}

for (const mode of ['light', 'dark']) {
  test(`token review: brand Avatar uses the ${mode} primary fill for initials and the fallback icon`, async ({
    page,
  }) => {
    await page.goto(
      `/iframe.html?id=css-modules-primitive-comparisons--brand-avatar&viewMode=story&globals=theme:${mode}`,
    );
    const candidate = page.getByTestId('brand-avatar-candidate');
    const stock = page.getByTestId('brand-avatar-stock');
    const slots = '.fui-Avatar__initials, .fui-Avatar__icon';
    await expect(candidate).toHaveAttribute('data-fui-mode', mode);
    await expect(candidate.locator(slots)).toHaveCount(2);
    const brand = {
      backgroundColor: await sampleColor(candidate, 'var(--colorBrandBackground)'),
      color: await sampleColor(candidate, 'var(--colorContrastForegroundFallback)'),
    };
    const properties = ['backgroundColor', 'color'];
    expect(await readStyles(candidate.locator(slots), properties)).toEqual([brand, brand]);

    const stockColors = await readStyles(stock.locator(slots), properties);
    if (mode === 'light') {
      expect(stockColors).toEqual([brand, brand]);
    } else {
      expect(stockColors).toHaveLength(2);
      expect(stockColors.every(({ backgroundColor }) => backgroundColor !== brand.backgroundColor)).toBe(true);
    }
  });

  test(`Spinner uses the local palette on a ${mode} page`, async ({ page }) => {
    await page.goto(
      `/iframe.html?id=css-modules-primitive-comparisons--themed-spinner&viewMode=story&globals=theme:${mode}`,
    );
    const panel = page.getByTestId('themed-spinner-candidate');
    const spinner = panel.locator('.fui-Spinner__spinner');
    const stock = page.getByTestId('themed-spinner-stock').locator('.fui-Spinner__spinner');
    await expect(panel).toHaveAttribute('data-fui-mode', mode === 'light' ? 'dark' : 'light');
    await expect(spinner).toBeVisible();
    await expect(panel.getByRole('progressbar')).not.toHaveAttribute('data-appearance');
    const properties = ['backgroundColor', 'color'];
    expect(await readStyles(spinner, properties)).toEqual(await readStyles(stock, properties));
    expect(await readStyles(panel.getByText('Loading content'), ['color'])).toEqual([
      { color: await sampleColor(panel, 'var(--colorNeutralForeground1)') },
    ]);

    await page.emulateMedia({ forcedColors: 'active' });
    expect(await readStyles(spinner, properties)).toEqual([
      {
        backgroundColor: await sampleColor(panel, 'HighlightText'),
        color: await sampleColor(panel, 'Highlight'),
      },
    ]);
  });
}

test('token review: filled swatches use the system highlight in forced colors and keep keyboard focus distinct', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/iframe.html?id=css-modules-primitive-comparisons--swatch-forced-colors&viewMode=story');

  for (const size of ['medium', 'extra-small']) {
    const panel = page.getByTestId(`swatches-${size}-candidate`);
    const color = panel.getByRole('radio', { name: 'Brand color' });
    const image = panel.getByRole('radio', { name: 'Checker image' });
    await expect(color).toHaveAttribute('aria-checked', 'true');
    const highlight = await sampleColor(panel, 'Highlight');
    const readRing = async swatch => {
      const [{ boxShadow }] = await readStyles(swatch, ['boxShadow']);
      return boxShadow;
    };
    const selectedRing = await readRing(color);
    expect(selectedRing).toMatch(new RegExp(`^${highlight}.*#[a-f0-9]{8}`));

    for (const swatch of [color, image]) {
      await swatch.hover();
      expect(await readRing(swatch)).toContain(highlight);
      await page.mouse.down();
      try {
        expect(await readRing(swatch)).toContain(highlight);
      } finally {
        await page.mouse.move(0, 0);
        await page.mouse.up();
      }
    }

    await image.click();
    await expect(image).toHaveAttribute('aria-checked', 'true');
    await page.mouse.move(0, 0);
    await page.keyboard.press('Tab');
    await color.focus();
    expect(await color.evaluate(element => element.matches(':focus-visible'))).toBe(true);
    const focus = await sampleColor(panel, 'var(--colorStrokeFocus2)');
    expect(await readRing(color)).toContain(focus);
    expect(await readRing(color)).not.toContain(highlight);
  }
});

test('the default disabled swatch glyph contrasts with opaque colors and has an edge on other fills', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=css-modules-primitive-comparisons--swatches&viewMode=story&globals=theme:dark');
  const swatch = page.getByTestId('swatches-medium-candidate').getByRole('radio', { name: 'Unavailable color' });
  const mark = swatch.locator('.fui-ColorSwatch__disabledIcon');
  const glyph = mark.locator('svg');
  const setFill = fill =>
    swatch.evaluate((node, value) => node.style.setProperty('--fui-SwatchPicker--color', value), fill);

  await expect(swatch).toBeDisabled();
  await expect(glyph).toHaveCSS('color', 'rgb(0, 0, 0)');
  await setFill('#000');
  await expect(glyph).toHaveCSS('color', 'rgb(255, 255, 255)');

  await setFill('linear-gradient(black, white)');
  const fallbackColor = await sampleColor(swatch, 'var(--colorContrastForegroundFallback)');
  await expect.poll(() => readStyles(glyph, ['color'])).toEqual([{ color: fallbackColor }]);
  await expect(glyph).toHaveCSS('stroke', 'rgb(0, 0, 0)');

  await page.emulateMedia({ forcedColors: 'active' });
  const systemInk = await sampleColor(mark, 'GrayText');
  expect(await readStyles(glyph, ['color'])).toEqual([{ color: systemInk }]);
  await expect(glyph).toHaveCSS('stroke', 'none');
});

test('the primary SplitButton keeps its resting ink and seam on hover and press', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=css-modules-primitive-comparisons--joined-and-compact-controls&viewMode=story&globals=theme:dark',
  );
  const panel = page.getByTestId('joined-split-button-candidate');
  const action = panel.locator('.fui-SplitButton__primaryActionButton');
  await expect(panel).toHaveAttribute('data-fui-mode', 'dark');
  await expect(action).toBeVisible();
  await action.evaluate(node => {
    node.style.setProperty('--colorBrandBackground', '#eee');
    node.style.setProperty('--colorBrandBackgroundHover', '#121212');
    node.style.setProperty('--colorBrandBackgroundPressed', '#ccc');
  });
  const hasMatchingSeam = async () => {
    const [{ borderInlineEndColor, color }] = await readStyles(action, ['borderInlineEndColor', 'color']);
    return borderInlineEndColor === color;
  };
  await expect(action).toHaveCSS('color', 'rgb(0, 0, 0)');
  await expect.poll(hasMatchingSeam).toBe(true);
  await action.hover();
  await expect(action).toHaveCSS('background-color', 'rgb(18, 18, 18)');
  await expect(action).toHaveCSS('color', 'rgb(0, 0, 0)');
  await expect.poll(hasMatchingSeam).toBe(true);
  await page.mouse.down();
  try {
    await expect(action).toHaveCSS('background-color', 'rgb(204, 204, 204)');
    await expect(action).toHaveCSS('color', 'rgb(0, 0, 0)');
    await expect.poll(hasMatchingSeam).toBe(true);
  } finally {
    await page.mouse.move(0, 0);
    await page.mouse.up();
  }
});

test('the filled warning Badge uses dark ink without changing its status fill', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-identity-and-status--warning-badge&viewMode=story');
  const badge = page.getByText('Warning', { exact: true });
  const fill = await sampleColor(badge, 'var(--colorStatusWarningBackground3)');
  await expect(badge).toHaveCSS('color', 'rgb(0, 0, 0)');
  await expect.poll(() => readStyles(badge, ['backgroundColor'])).toEqual([{ backgroundColor: fill }]);
});

test('ghost, outline, and tint warning Badges use the warning status palette', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-identity-and-status--warning-badge&viewMode=story');
  await page.addStyleTag({
    content: `.fui-theme {
      --colorStatusWarningForeground3: #123456;
      --colorStatusWarningBorder2: #456789;
      --colorStatusWarningBackground1: #f0eee0;
      --colorStatusWarningForeground1: #203040;
      --colorStatusWarningBorder1: #304050;
    }`,
  });
  const ghost = page.getByText('Warning (ghost)', { exact: true });
  const outline = page.getByText('Warning (outline)', { exact: true });
  const tint = page.getByText('Warning (tint)', { exact: true });

  await expect(ghost).toHaveCSS('color', 'rgb(18, 52, 86)');
  await expect(outline).toHaveCSS('color', 'rgb(18, 52, 86)');
  await expect(outline).toHaveCSS('border-top-color', 'rgb(69, 103, 137)');
  await expect(tint).toHaveCSS('background-color', 'rgb(240, 238, 224)');
  await expect(tint).toHaveCSS('color', 'rgb(32, 48, 64)');
  await expect(tint).toHaveCSS('border-top-color', 'rgb(48, 64, 80)');
});

test('default rating glyphs fill their item boxes', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-style-primitives--focus-outlines&viewMode=story');
  const rating = page.getByRole('radiogroup', { name: 'Interactive rating' });
  const items = rating.locator('.fui-RatingItem');
  await expect(items).toHaveCount(5);
  const dimensions = await items.evaluateAll(nodes =>
    nodes.map(item => ({
      item: item.getBoundingClientRect().width,
      icon: item.querySelector('svg').getBoundingClientRect().width,
    })),
  );
  for (const { item, icon } of dimensions) {
    expect(icon).toBe(item);
  }
});

test('multiselect options draw the v9 checkbox marker without nesting a control', async ({ page }) => {
  await page.goto('/iframe.html?id=css-modules-primitive-comparisons--checkbox-and-option&viewMode=story');
  const stock = page.getByTestId('multiselect-options-stock');
  const candidate = page.getByTestId('multiselect-options-candidate');
  const stockPear = stock.getByRole('menuitemcheckbox', { name: 'Pear' });
  const pear = candidate.getByRole('menuitemcheckbox', { name: 'Pear' });

  await expect(pear).toBeVisible();
  await expect(candidate.locator('input')).toHaveCount(0);
  for (const option of [stockPear, pear]) {
    await expect(option).toHaveAttribute('aria-checked', 'false');
    await option.click();
    await expect(option).toHaveAttribute('aria-checked', 'true');
  }
  await page.mouse.move(0, 0);

  const marker = option => option.locator('.fui-Option__checkIcon');
  const properties = ['width', 'height', 'backgroundColor', 'borderRadius', 'borderTopColor', 'color'];
  await expect(marker(pear)).toHaveAttribute('aria-hidden', 'true');
  expect(await readStyles(marker(pear), properties)).toEqual(await readStyles(marker(stockPear), properties));
});

test('checked Checkbox and option marks keep their resting foreground through hover and press', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=css-modules-primitive-comparisons--checkbox-and-option&viewMode=story&globals=theme:light',
  );
  await page.addStyleTag({
    content: `[data-testid="checkboxes-candidate"], [data-testid="multiselect-options-candidate"] {
      --colorBrandCompound: #fff;
      --colorBrandCompoundHover: #121212;
      --colorBrandCompoundPressed: #eee;
      --colorContrastForegroundFallback: orange;
    }`,
  });
  const checkbox = page
    .getByTestId('checkboxes-candidate')
    .locator('.fui-Checkbox')
    .filter({ has: page.getByRole('checkbox', { name: 'Apple', exact: true }) });
  const option = page.getByTestId('multiselect-options-candidate').getByRole('menuitemcheckbox', { name: 'Apple' });

  for (const [target, marker] of [
    [checkbox, checkbox.locator('.fui-Checkbox__indicator')],
    [option, option.locator('.fui-Option__checkIcon')],
  ]) {
    await expect(marker).toHaveCSS('color', 'rgb(0, 0, 0)');
    await target.hover();
    await expect(marker).toHaveCSS('background-color', 'rgb(18, 18, 18)');
    await expect(marker).toHaveCSS('color', 'rgb(0, 0, 0)');
    await page.mouse.down();
    try {
      await expect(marker).toHaveCSS('background-color', 'rgb(238, 238, 238)');
      await expect(marker).toHaveCSS('color', 'rgb(0, 0, 0)');
    } finally {
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
  }

  await page.emulateMedia({ forcedColors: 'active', colorScheme: 'dark' });
  const systemInk = await sampleColor(checkbox, 'CanvasText');
  const glyph = checkbox.locator('.fui-Checkbox__indicator svg path');
  await expect.poll(() => readStyles(glyph, ['fill'])).toEqual([{ fill: systemInk }]);
});

test('checked List and Tree marks keep their resting foreground when pressed', async ({ page }) => {
  await page.goto(
    '/iframe.html?id=css-modules-primitive-comparisons--checked-list-items&viewMode=story&globals=theme:light',
  );
  await page.addStyleTag({
    content: `[data-testid="checked-list-candidate"], [data-testid="checked-tree-candidate"] {
      --colorBrandCompound: #121212;
      --colorBrandCompoundHover: #121212;
      --colorBrandCompoundPressed: #eee;
    }`,
  });
  for (const [pane, selector] of [
    ['checked-list-candidate', '.fui-ListItem__checkmark'],
    ['checked-tree-candidate', '.fui-TreeItemLayout__selector'],
  ]) {
    const marker = page.getByTestId(pane).locator(`${selector}:checked:enabled`);
    await marker.hover();
    await page.mouse.down();
    try {
      await expect(marker).toHaveCSS('background-color', 'rgb(238, 238, 238)');
      await expect
        .poll(() =>
          marker.evaluate(node => node.ownerDocument.defaultView.getComputedStyle(node, '::after').backgroundColor),
        )
        .toBe('rgb(255, 255, 255)');
    } finally {
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
  }
});

for (const theme of ['light', 'dark']) {
  test(`multiselect option markers match Checkbox on hover and press in ${theme} theme`, async ({ page }) => {
    await page.goto(
      `/iframe.html?id=css-modules-primitive-comparisons--checkbox-and-option&viewMode=story&globals=theme:${theme}`,
    );
    const checkboxes = page.getByTestId('checkboxes-candidate');
    const options = page.getByTestId('multiselect-options-candidate');
    const readMarker = marker => readStyles(marker, ['borderTopColor', 'backgroundColor']);
    const sample = async (target, marker) => {
      await target.hover();
      const hover = await readMarker(marker);
      await page.mouse.down();
      const press = await readMarker(marker);
      // Release outside the row so the press does not change selection.
      await page.mouse.move(0, 0);
      await page.mouse.up();
      return { hover, press };
    };

    for (const [name, checked] of [
      ['Apple', true],
      ['Pear', false],
    ]) {
      const input = checkboxes.getByRole('checkbox', { name, exact: true });
      const checkbox = checkboxes
        .locator('.fui-Checkbox')
        .filter({ has: page.getByRole('checkbox', { name, exact: true }) });
      const option = options.getByRole('menuitemcheckbox', { name, exact: true });
      await expect(input).toBeChecked({ checked });
      await expect(option).toHaveAttribute('aria-checked', String(checked));
      const expected = await sample(checkbox, checkbox.locator('.fui-Checkbox__indicator'));
      expect.soft(await sample(option, option.locator('.fui-Option__checkIcon')), name).toEqual(expected);
    }
  });
}

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`NavDrawer uses Drawer scroll separators with reduced motion ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/iframe.html?id=css-modules-primitive-comparisons--drawer-scroll-separators&viewMode=story');
    const drawer = page.getByTestId('drawer-candidate');
    const nav = page.getByTestId('nav-drawer-candidate');
    const readLine = (edge, pseudo) =>
      edge.evaluate((node, selector) => {
        const { backgroundColor, height, opacity, transitionDuration, transitionProperty } = getComputedStyle(
          node,
          selector,
        );
        return { backgroundColor, height, opacity, transitionDuration, transitionProperty };
      }, pseudo);

    for (const [state, headerOpacity, footerOpacity] of [
      ['top', '0', '1'],
      ['middle', '1', '1'],
      ['bottom', '1', '0'],
      ['top', '0', '1'],
    ]) {
      await page.getByRole('button', { name: `Scroll to ${state}` }).click();
      for (const [edge, pseudo, opacity] of [
        ['Header', '::after', headerOpacity],
        ['Footer', '::before', footerOpacity],
      ]) {
        const drawerEdge = drawer.locator(`.fui-Drawer${edge}`);
        const navEdge = nav.locator(`.fui-NavDrawer${edge}`);
        await expect(drawerEdge).toHaveAttribute('data-scroll-state', state);
        await expect(navEdge).toHaveAttribute('data-scroll-state', state);
        await expect.poll(async () => (await readLine(drawerEdge, pseudo)).opacity).toBe(opacity);
        const drawerLine = await readLine(drawerEdge, pseudo);
        expect(drawerLine.transitionProperty).toBe('opacity');
        expect(Number.parseFloat(drawerLine.transitionDuration) > 0).toBe(reducedMotion === 'no-preference');
        await expect.poll(() => readLine(navEdge, pseudo)).toEqual(drawerLine);
      }
    }
  });
}

for (const variant of ['light', 'dark', 'right-to-left']) {
  test(`matches representative stock visuals: ${variant}`, async ({ page }) => {
    await page.goto(`/iframe.html?id=css-modules-visual-comparison--${variant}&viewMode=story`);
    const stock = page.getByTestId('stock');
    const candidate = page.getByTestId('candidate');
    await expect(candidate).toBeVisible();
    for (const [selector, properties] of [
      ['.fui-Button', ['backgroundColor', 'color', 'borderRadius', 'fontSize', 'fontWeight', 'padding']],
      ['.fui-Input', ['backgroundColor', 'borderBottomColor', 'borderRadius', 'fontSize', 'minHeight']],
      ['.fui-Checkbox__indicator', ['backgroundColor', 'borderColor', 'width', 'height']],
      ['.fui-Avatar', ['backgroundColor', 'color', 'borderRadius', 'width', 'height']],
    ]) {
      const expected = await readStyles(stock.locator(selector), properties);
      const actual = await readStyles(candidate.locator(selector), properties);
      expect(actual, `${variant}: ${selector}`).toEqual(expected);
    }
  });
}

async function readTabColors(tab) {
  const values = await tab.evaluate(root => {
    for (const animation of root.getAnimations({ subtree: true })) {
      animation.finish();
    }
    const content = root.querySelector('.fui-Tab__content');
    const icon = root.querySelector('.fui-Tab__icon');
    if (!content || !icon) {
      throw new Error('The tab color regression requires both content and icon slots.');
    }
    return {
      background: getComputedStyle(root).backgroundColor,
      content: getComputedStyle(content).color,
      icon: getComputedStyle(icon).color,
    };
  });
  return normalizeComputedColors(tab.page(), values);
}

for (const variant of ['light', 'dark', 'right-to-left']) {
  for (const forcedColors of ['active', 'none']) {
    test(`matches selected tab hover colors: ${variant}, forced colors ${forcedColors}`, async ({ page }) => {
      await page.emulateMedia({ forcedColors });
      await page.goto(`/iframe.html?id=css-modules-visual-comparison--${variant}&viewMode=story`);
      for (const name of ['Selected tab', 'Disabled selected tab']) {
        const stock = page.getByTestId('stock').getByRole('tab', { name, exact: true });
        const candidate = page.getByTestId('candidate').getByRole('tab', { name, exact: true });
        await expect(candidate).toHaveAttribute('data-selected', '');
        await page.mouse.move(0, 0);
        const resting = await readTabColors(stock);
        expect(await readTabColors(candidate)).toEqual(resting);
        await stock.hover();
        const hovered = await readTabColors(stock);
        await candidate.hover();
        expect(await readTabColors(candidate)).toEqual(hovered);
        if (forcedColors === 'active' && name === 'Selected tab') {
          expect(hovered).not.toEqual(resting);
        } else if (name === 'Disabled selected tab') {
          expect(hovered).toEqual(resting);
        }
        await page.mouse.move(0, 0);
        expect(await readTabColors(candidate)).toEqual(resting);
      }
    });
  }
}

test('matches stock split-menu separators in multiline RTL groups', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/iframe.html?id=css-modules-native-overlays--split-separator-comparison&viewMode=story');
  for (const group of ['plain-split', 'multiline-split']) {
    const readSeparator = root => {
      const style = getComputedStyle(root);
      return {
        separatorHeight: getComputedStyle(root, '::before').height,
        direction: style.direction,
      };
    };
    const stock = page.getByTestId('stock-split').getByTestId(group).getByRole('menuitem').nth(1);
    const candidate = page.getByTestId('candidate-split').getByTestId(group).getByRole('menuitem').nth(1);
    await expect(candidate).toBeVisible();
    if (group === 'multiline-split') {
      await expect(page.getByTestId('stock-split').getByTestId(group).locator('.fui-MenuItem__subText')).toBeVisible();
      await expect(
        page.getByTestId('candidate-split').getByTestId(group).locator('.fui-MenuItem__subText'),
      ).toBeVisible();
    }
    const expected = await stock.evaluate(readSeparator);
    expect(expected.direction).toBe('rtl');
    expect(await candidate.evaluate(readSeparator), group).toEqual(expected);
  }
  expect(errors).toEqual([]);
});

test('matches stock NavDivider and bundled-icon selection', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/iframe.html?id=css-modules-navigation--stock-style-regressions&viewMode=story');
  const stock = page.getByTestId('stock-navigation');
  const candidate = page.getByTestId('candidate-navigation');
  await expect(candidate).toBeVisible();
  await expect(stock.locator('.fui-NavDivider')).toHaveCount(2);
  await expect(candidate.locator('.fui-NavDivider')).toHaveCount(2);
  const readDivider = roots =>
    roots.map(root => ({
      color: getComputedStyle(root).color,
      weight: getComputedStyle(root).fontWeight,
      before: getComputedStyle(root, '::before').borderTopColor,
      after: getComputedStyle(root, '::after').borderTopColor,
    }));
  const dividerStyles = async root =>
    normalizeComputedColors(page, await root.locator('.fui-NavDivider').evaluateAll(readDivider));
  expect(await dividerStyles(candidate)).toEqual(await dividerStyles(stock));

  const readIcon = async item => {
    const icons = await item.evaluate(root => {
      const iconSlot = root.querySelector('.fui-NavItem__icon, .fui-NavCategoryItem__icon');
      if (!iconSlot) {
        throw new Error('The Nav icon regression requires an actual icon slot.');
      }
      for (const animation of iconSlot.getAnimations({ subtree: true })) {
        animation.finish();
      }
      return [...iconSlot.querySelectorAll('svg.fui-Icon-filled, svg.fui-Icon-regular')]
        .filter(icon => {
          const style = getComputedStyle(icon);
          return style.display !== 'none' && style.visibility === 'visible' && Number(style.opacity) > 0;
        })
        .map(icon => ({
          kind: icon.classList.contains('fui-Icon-filled') ? 'filled' : 'regular',
          color: getComputedStyle(icon).color,
        }));
    });
    return normalizeComputedColors(page, icons);
  };
  const compareIcon = async (name, kind) => {
    const expected = await readIcon(stock.getByRole('button', { name, exact: true }));
    expect(expected).toHaveLength(1);
    expect(expected[0].kind).toBe(kind);
    expect(await readIcon(candidate.getByRole('button', { name, exact: true }))).toEqual(expected);
  };
  const clickBoth = async name => {
    await stock.getByRole('button', { name, exact: true }).click();
    await candidate.getByRole('button', { name, exact: true }).click();
  };

  await compareIcon('Icon target', 'regular');
  await compareIcon('Icon category', 'regular');
  await clickBoth('Icon target');
  await compareIcon('Icon target', 'filled');
  const selected = candidate.getByRole('button', { name: 'Icon target', exact: true });
  const { markerHeight, lineHeight } = await selected.evaluate(node => {
    const view = node.ownerDocument.defaultView;
    return {
      markerHeight: view.getComputedStyle(node, '::after').height,
      lineHeight: view.getComputedStyle(node).lineHeight,
    };
  });
  expect(markerHeight).toBe(lineHeight);
  await clickBoth('Other item');
  await compareIcon('Icon target', 'regular');
  await clickBoth('Icon category');
  await compareIcon('Icon category', 'regular');
  await clickBoth('Nested item');
  await clickBoth('Icon category');
  await expect(candidate.getByRole('button', { name: 'Icon category', exact: true })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await compareIcon('Icon category', 'filled');
  await clickBoth('Icon category');
  await compareIcon('Icon category', 'regular');
  await clickBoth('Icon category');
  await compareIcon('Icon category', 'filled');
  await clickBoth('Other item');
  await compareIcon('Icon category', 'regular');
  expect(errors).toEqual([]);
});

test('matches stock NavDrawer exposed edges and intrinsic footer controls', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/iframe.html?id=css-modules-navigation--stock-style-regressions&viewMode=story');
  const stock = page.getByTestId('stock-navigation');
  const candidate = page.getByTestId('candidate-navigation');
  await expect(candidate).toBeVisible();
  for (const fixture of ['body-only', 'header-body', 'body-footer']) {
    const bodyStyles = root =>
      readStyles(root.getByTestId(fixture).locator('.fui-NavDrawerBody'), ['paddingTop', 'paddingBottom']);
    const expected = await bodyStyles(stock);
    const actual = await bodyStyles(candidate);
    expect(expected).toHaveLength(1);
    expect(actual, fixture).toEqual(expected);
  }
  const readFooter = root => {
    for (const animation of root.getAnimations({ subtree: true })) {
      animation.finish();
    }
    const footer = root.querySelector('.fui-NavDrawerFooter');
    const button = footer.querySelector('.fui-Button');
    const item = footer.querySelector('.fui-NavItem');
    const style = getComputedStyle(footer);
    const buttonWidth = button.getBoundingClientRect().width;
    const text = button.ownerDocument.createRange();
    text.selectNodeContents(button);
    return {
      alignItems: style.alignItems,
      buttonWidth,
      buttonWidthWithoutText: buttonWidth - text.getBoundingClientRect().width,
      itemWidth: item.getBoundingClientRect().width,
      contentWidth: footer.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
    };
  };
  const expected = await stock.getByTestId('body-footer').evaluate(readFooter);
  const actual = await candidate.getByTestId('body-footer').evaluate(readFooter);
  expect(actual.alignItems).toBe(expected.alignItems);
  expect(actual.buttonWidthWithoutText).toBeCloseTo(expected.buttonWidthWithoutText, 1);
  for (const footer of [expected, actual]) {
    expect(footer.buttonWidth).toBeLessThan(footer.contentWidth);
    expect(footer.itemWidth).toBe(footer.contentWidth);
  }
  expect(errors).toEqual([]);
});

test('matches stock Toaster offsets and native caller overrides', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/iframe.html?id=css-modules-visual-comparison--toast-position-offsets&viewMode=story');
  const allPositions = ['top-start', 'top', 'top-end', 'bottom-start', 'bottom', 'bottom-end'];
  const stockStacks = page.locator('[data-testid="stock-toast-stack"][data-toaster-position]');
  const candidateStacks = page.locator('[data-testid="candidate-toast-stack"][data-toaster-position]');
  const readOffsets = (root, position) => {
    const style = getComputedStyle(root);
    const start = style.direction === 'rtl' ? 'right' : 'left';
    const end = style.direction === 'rtl' ? 'left' : 'right';
    const centered = position === 'top' || position === 'bottom';
    return {
      position: style.position,
      direction: style.direction,
      vertical: style[position.startsWith('top') ? 'top' : 'bottom'],
      horizontal: style[centered ? 'left' : position.endsWith('start') ? start : end],
      transform: centered ? style.transform : undefined,
    };
  };
  for (const direction of ['ltr', 'rtl']) {
    await page.getByRole('checkbox', { name: 'Right-to-left' }).setChecked(direction === 'rtl');
    for (const mode of ['default', 'zero', 'per-position', 'caller']) {
      await page.getByLabel('Toast offset configuration').selectOption(mode);
      const positions = mode === 'caller' ? ['top-start'] : allPositions;
      const expected = {};
      await page.getByRole('button', { name: 'Show stock toasts', exact: true }).click();
      await expect(stockStacks).toHaveCount(positions.length);
      for (const position of positions) {
        const stack = page.locator(`[data-testid="stock-toast-stack"][data-toaster-position="${position}"]`);
        await expect(stack).toBeVisible();
        expected[position] = await stack.evaluate(readOffsets, position);
        expect(expected[position].direction).toBe(direction);
      }
      await page.getByRole('button', { name: 'Dismiss stock toasts', exact: true }).click();
      await expect(stockStacks).toHaveCount(0);

      await page.getByRole('button', { name: 'Show candidate toasts', exact: true }).click();
      await expect(candidateStacks).toHaveCount(positions.length);
      for (const position of positions) {
        const stack = page.locator(`[data-testid="candidate-toast-stack"][data-toaster-position="${position}"]`);
        await expect(stack).toBeVisible();
        await expect(stack).toHaveAttribute('popover', 'manual');
        expect(await stack.evaluate(readOffsets, position), `${direction}: ${mode}: ${position}`).toEqual(
          expected[position],
        );
      }
      await page.getByRole('button', { name: 'Dismiss candidate toasts', exact: true }).click();
      await expect(candidateStacks).toHaveCount(0);
    }
  }
  expect(errors).toEqual([]);
});
