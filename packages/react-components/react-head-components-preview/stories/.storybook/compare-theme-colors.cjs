const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const postcss = require('postcss');
const { normalizeComputedColors } = require('../../library/scripts/browser/computed-colors.cjs');

const budget = 1; // 100 × Euclidean distance in OKLab, not a contrast threshold.
const modes = ['light', 'dark'];
const themePath = path.resolve(__dirname, '../../library/src/tokens.css');
const neutral = (role, level, state) => `--colorNeutral${role}${level}${state}`;
const tokenRenames = new Map([
  ['--colorNeutralBackground6', '--colorNeutralBackgroundMuted'],
  ['--colorStrokeFocus2', '--colorFocusStroke'],
  ['--colorTransparentBackgroundHover', '--colorTransparentBackground'],
  ['--colorTransparentBackgroundPressed', '--colorTransparentBackground'],
  ['--colorTransparentBackgroundSelected', '--colorTransparentBackground'],
  ['--colorCompoundBrandBackground', '--colorBrandCompound'],
  ['--colorCompoundBrandBackgroundHover', '--colorBrandCompoundHover'],
  ['--colorCompoundBrandBackgroundPressed', '--colorBrandCompoundPressed'],
  ['--colorCompoundBrandForeground1', '--colorBrandCompound'],
  ['--colorCompoundBrandForeground1Hover', '--colorBrandCompoundHover'],
  ['--colorCompoundBrandForeground1Pressed', '--colorBrandCompoundPressed'],
  ['--colorCompoundBrandStroke', '--colorBrandCompound'],
  ['--colorCompoundBrandStrokeHover', '--colorBrandCompoundHover'],
  ['--colorCompoundBrandStrokePressed', '--colorBrandCompoundPressed'],
  ['--colorBrandStroke1Hover', '--colorBrandCompoundHover'],
  ['--colorBrandStroke1Pressed', '--colorBrandCompoundPressed'],
  ...[1, 2, 3].flatMap(level =>
    ['Hover', 'Pressed', 'Selected'].map(state => [
      neutral('Foreground', level, state),
      neutral('Foreground', Math.max(1, level - 1), ''),
    ]),
  ),
  ['--colorNeutralForeground2Link', '--colorNeutralForeground2'],
  ['--colorNeutralForeground2LinkHover', '--colorNeutralForeground1'],
  ['--colorNeutralForeground2LinkPressed', '--colorNeutralForeground1'],
  ['--colorNeutralForeground2LinkSelected', '--colorNeutralForeground1'],
  ['--colorBrandForegroundLinkSelected', '--colorBrandForegroundLink'],
  ['--colorNeutralForegroundOnBrand', '--colorContrastForegroundFallback'],
  ['--colorNeutralShadowAmbient', '--colorShadowAmbient'],
  ['--colorNeutralShadowKey', '--colorShadowKey'],
  ['--shadow2', '--shadowXS'],
  ['--shadow4', '--shadowS'],
  ['--shadow8', '--shadowM'],
  ['--shadow16', '--shadowL'],
  ['--shadow28', '--shadowXL'],
  ['--shadow64', '--shadow2XL'],
]);
const extraMeasuredTokens = new Set(['--shadowNone', ...tokenRenames.values()]);
const removedColorTokens = new Set([
  '--colorNeutralBackground5',
  '--colorStrokeFocus1',
  '--colorNeutralForeground1Static',
  '--colorNeutralForegroundInverted',
  '--colorNeutralForegroundStaticInverted',
  '--colorNeutralStrokeOnBrand',
  '--colorNeutralStrokeOnBrand2',
]);

function measuredTokens(css) {
  const tokens = new Set();
  postcss.parse(css).walkDecls(({ prop }) => {
    if (/^(--color|--shadow\d+(?:Brand)?$)/.test(prop) || extraMeasuredTokens.has(prop)) {
      tokens.add(prop);
    }
  });
  return [...tokens];
}

async function renderTheme(page, css, tokens) {
  // Match the selectors in each stylesheet, including historical baselines.
  const modeSelector = css.match(
    /\.(fui-theme|fui-css-theme|fluent-css-theme)\[(data-fui-mode|data-fluent-mode|data-fluent-theme)=/,
  );
  if (!modeSelector) {
    throw new Error('The theme stylesheet has no recognized mode selector.');
  }
  const [, scopeClass, modeAttribute] = modeSelector;
  await page.setContent(modes.map(mode => `<div class="${scopeClass}" ${modeAttribute}="${mode}"></div>`).join(''));
  await page.addStyleTag({ content: css });

  const resolved = await page.locator(`.${scopeClass}`).evaluateAll(
    (scopes, { names, attribute }) => {
      const doc = scopes[0].ownerDocument;
      const browser = doc.defaultView;

      return Object.fromEntries(
        scopes.map(scope => {
          const mode = scope.getAttribute(attribute);
          const probe = doc.createElement('span');
          scope.append(probe);
          const styles = browser.getComputedStyle(probe);
          const results = names.map(name => {
            const value = styles.getPropertyValue(name).trim();
            const property = name.startsWith('--color') ? 'background-color' : 'box-shadow';
            if (!browser.CSS.supports(property, value)) {
              throw new Error(`${mode}: ${name} is missing or invalid for ${property}: ${value}`);
            }
            probe.style.setProperty(property, `var(${name})`);
            return [name, styles.getPropertyValue(property)];
          });
          return [mode, Object.fromEntries(results)];
        }),
      );
    },
    { names: tokens, attribute: modeAttribute },
  );

  const normalized = await normalizeComputedColors(page, resolved);
  for (const [mode, values] of Object.entries(normalized)) {
    for (const [name, value] of Object.entries(values)) {
      if (name.startsWith('--color')) {
        if (!/^#[\da-f]{8}$/.test(value)) {
          throw new Error(`${mode}: could not convert ${name} to sRGB hex: ${value}`);
        }
        values[name] = value
          .slice(1)
          .match(/../g)
          .map(pair => Number.parseInt(pair, 16));
      }
    }
  }
  return normalized;
}

function linear(value) {
  const s = value / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function okLab(rgb) {
  const [r, g, b] = rgb.map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function hex(rgba) {
  const channels = rgba[3] === 255 ? rgba.slice(0, 3) : rgba;
  return `#${channels.map(channel => channel.toString(16).padStart(2, '0')).join('')}`;
}

function contrast(foreground, background) {
  const luminance = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
  const [dark, light] = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

async function main() {
  const [revision, candidateFile = themePath] = process.argv.slice(2);
  if (!revision) {
    throw new Error('Usage: compare-theme-colors.cjs <baseline-git-revision> [candidate-css-path]');
  }
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  const baseline = execFileSync('git', ['--no-pager', 'show', `${revision}:${path.relative(root, themePath)}`], {
    encoding: 'utf8',
  });
  const candidate = fs.readFileSync(candidateFile, 'utf8');
  const candidateTokens = new Set(measuredTokens(candidate));
  const removed = [];
  const names = measuredTokens(baseline).filter(name => {
    if (removedColorTokens.has(name) && !candidateTokens.has(name)) {
      removed.push(name);
      return false;
    }
    return true;
  });
  const candidateNames = new Map(
    names.map(name => [name, candidateTokens.has(name) ? name : tokenRenames.get(name) ?? name]),
  );
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const before = await renderTheme(page, baseline, names);
    const after = await renderTheme(page, candidate, [...new Set(candidateNames.values())]);
    const changes = [];
    const failures = [];
    let pairs = 0;
    let greatestContrastDrop = 0;
    for (const mode of modes) {
      for (const name of names) {
        const a = before[mode][name];
        const b = after[mode][candidateNames.get(name)];
        if (typeof a === 'string') {
          if (a !== b) {
            failures.push(`${mode} ${name}: ${a} -> ${b}`);
          }
          continue;
        }
        if (hex(a) === hex(b)) {
          continue;
        }
        const candidateLab = okLab(b);
        const delta = Math.hypot(...okLab(a).map((value, i) => value - candidateLab[i])) * 100;
        changes.push({ mode, token: name, before: hex(a), after: hex(b), delta });
        if (delta > budget || a[3] !== 255 || b[3] !== 255) {
          failures.push(`${mode} ${name}: outside the opaque color budget`);
        }
      }
      for (const state of ['', 'Hover', 'Pressed', 'Selected']) {
        for (const text of [1, 2, 3]) {
          for (const surface of [1, 2, 3]) {
            const fg = neutral('Foreground', text, state);
            const bg = neutral('Background', surface, state);
            if (!Object.hasOwn(before[mode], fg) || !Object.hasOwn(before[mode], bg)) {
              continue;
            }
            const a = contrast(before[mode][fg], before[mode][bg]);
            const b = contrast(after[mode][candidateNames.get(fg)], after[mode][candidateNames.get(bg)]);
            greatestContrastDrop = Math.max(greatestContrastDrop, a - b);
            if (a >= 4.5 && b < 4.5) {
              failures.push(`${mode} ${fg} on ${bg}: contrast dropped from ${a.toFixed(2)} to ${b.toFixed(2)}:1`);
            }
            pairs++;
          }
        }
      }
    }

    console.log(
      `Chromium ${browser.version()} | light and dark | opaque color budget: ${budget} on the scaled OKLab distance`,
    );
    console.log('mode,token,before,after,deltaEok_times_100');
    for (const { mode, token, before: a, after: b, delta } of changes.sort((a, b) => b.delta - a.delta)) {
      console.log(`${mode},${token},${a},${b},${delta.toFixed(3)}`);
    }
    for (const name of removed) {
      console.log(`Removed color token with no direct replacement: ${name}`);
    }
    console.log(`${names.length * modes.length} color and shadow checks; ${changes.length} rendered color changes.`);
    console.log(`${pairs} neutral contrast pairs; largest contrast loss ${greatestContrastDrop.toFixed(3)}.`);
    if (failures.length) {
      throw new Error(failures.join('\n'));
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
