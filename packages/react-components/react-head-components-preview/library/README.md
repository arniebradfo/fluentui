# Fluent CSS Modules source recipes

Experimental Fluent visuals on public
`@fluentui/react-headless-components-preview@0.5.0` behavior. This package is
private and is not a production-ready v9 replacement.

The goals are a stock-v9 appearance that looks the same to a person and simple,
editable source. Small reviewed visual differences are acceptable when exact
matching would add complexity. Keep API changes small where practical, without
recreating obsolete behavior or styling engines.

Copy the [source](./src) into your application and install the public runtime
dependencies listed in [package.json](./package.json), plus React and React DOM.
Retain the accompanying repository MIT license, including its copyright and
permission notice, when copying or adapting the source.

```tsx
import { Button } from './src/button';
import { FluentProvider } from './src/provider';

export const Example = () => (
  <FluentProvider mode="light" dir="ltr">
    <Button appearance="primary">Save</Button>
  </FluentProvider>
);
```

These are raw TypeScript/TSX and CSS Modules, not precompiled JavaScript. Keep
referenced sibling components and helpers. Your bundler must support CSS
Modules, nesting, `composes` and cascade layers. TypeScript also needs the usual
`*.module.css` declarations.

Each kebab-case entrypoint re-exports an indexed family under
`src/components/<Family>/`. Subcomponents have their own folders and indexes;
their implementation, CSS and adjacent tests stay together. Shared family CSS
and helpers can remain at the family root.

Copy the relevant entrypoint and family folders, including referenced shared
dependencies. Keep any stylesheets referenced by `composes`, even when they
are outside the component family you copy.
For a copied package, preserve `sideEffects: ["**/*.css"]` from the manifest so
bundlers can remove unused implementation modules without discarding used CSS.
Family isolation does not imply declaration-level pruning inside shared CSS.
Prefer the family entrypoints: a compatibility-root import can retain the
catalog's stylesheets even when only one component is used.

CSS provenance comments point to the checked-in Fluent style, headless behavior
and applicable headless Storybook CSS sources in the original workspace.
The story styles demonstrate current DOM and native-browser requirements, not
necessarily the stock v9 appearance. Those source-reference links are for working
in that checkout; they are not runtime imports or additional files to copy.
Preserve the source's structural `transparent` values. In particular,
`colorTransparentStroke` becomes visible in high-contrast themes and is not an
alias for an always-transparent border or focus outline.

The source uses `.js` relative specifiers. Webpack source consumers need:

```js
module.exports = {
  resolve: {
    extensionAlias: { '.js': ['.js', '.ts', '.tsx'] },
  },
};
```

Other bundlers can resolve these specifiers to TypeScript themselves. SSR builds
must use matching server/client CSS Module identifiers.

## Theme setup

Edit the OKLCH colors in [tokens.css](./src/tokens.css) to change the theme. Light is the default.
See the [token changelog](./src/TOKEN_CHANGELOG.md) for renames, replacements,
and removed names when moving Fluent v9 styles to this CSS theme.
For literal colors, use up to three decimal places for lightness as a percentage,
five for chroma, and two for hue. Keep alpha at its existing precision.
Set `data-fui-mode="dark"` on a `.fui-theme` wrapper for dark mode.
A nested `.fui-theme` selects its own palette without resetting the
shared design settings. It selects light mode if no attribute is set. Use a
plain descendant for local overrides without selecting a mode. The headless
`Provider` adds no DOM element; set `dir` on the wrapper as well as on the
provider.

To use the canvas styles without React, load [tokens.css](./src/tokens.css)
and [Canvas.css](./src/styles/Canvas.css), then add the opt-in canvas class:

```html
<main class="fui-theme fui-canvas" data-fui-mode="dark">...</main>
```

`.fui-canvas` sets the background and text colors. An outermost canvas
also sets base typography. A nested canvas inherits typography. A mode scope
without this class does not paint a canvas or set base typography.

Scrollable elements in a theme scope use thin scrollbars with
`--colorNeutralForeground3` from their active mode for the thumb and a
transparent track. The page scrollbar stays unchanged unless the theme scope is
on `html`. In forced colors, the browser chooses the scrollbar colors.

Line height and letter spacing follow each element's font size in the theme
scope. Set `font-size` and let the theme handle both, or override `line-height`
and `letter-spacing` in your CSS. The default line-height scale matches the
previous values. Use `--lineHeightScale` and `--letterSpacingScale` to tighten
or loosen spacing, and `--letterSpacingSmallRamp` to adjust the extra spacing
below 18px. Nested mode scopes and inverted overlays inherit these settings.
See [Responsive typography](./src/TOKEN_CHANGELOG.md#responsive-typography)
for defaults and examples.

The status and named palette sets are available for app styles, even when no
preview component reads a particular role. Dark mode uses the shared values
unless it overrides them. When removing a token, remove its dark override too.

Neutral background levels 1-3 have fixed OKLCH values for hover, pressed, and
selected states in both modes. Other roles that share a color can point to
the same token. For example, neutral foreground states reuse existing
foreground colors, and light and dark brand roles select steps from one
brand ramp. Shadows share geometry and color channels, with separate opacity
for each layer.

Use `--spacing*` for gap, padding, or margin on either axis. For typography,
use the `--fontSize100` through `--fontSize1000` scale. The default
`--fontFamilyBase` reads `--fontFamilySans`; set
`--fontFamilyBase: var(--fontFamilySerif)` on the theme wrapper to switch stacks.
Set shared inputs such as `--fontFamilySans` on the outermost theme wrapper.
A descendant override does not recompute an inherited alias. Override the
role directly for a local change. Brand and shadow roles resolve in each
mode scope from the inherited inputs.

The CSS files are also available at the `tokens.css`, `canvas.css`, and
`icons.css` package subpaths. `FluentProvider` imports all three and adds
`.fui-canvas` when it opens a mode scope. Set `mode` to `light`, `dark`,
or `system`. Omit it to inherit the nearest provider's mode or follow the
system at the root. A nested provider
with an explicit `mode` selects its palette and still inherits shared design
settings and surrounding text styles. System renders in light mode on the
server and resolves the browser preference after hydration. The provider
writes the resolved mode (`light` or `dark`) to `data-fui-mode`.
`onResolvedModeChange` reports the effective mode; the app owns persistence
and controls direction through `dir`.

`Toast appearance="inverted"` applies the opposite mode to the toast and its
contents without changing the rest of the toast stack. Use `FluentProvider`
for automatic inversion: a plain CSS mode scope does not set the React mode
context that inverted overlays read.
Link and Spinner read the surrounding CSS theme. Set the link color tokens on
a custom brand surface if it needs different link colors.

## CSS and browser behavior

Component rules use the `fui-components` layer. Unlayered consumer CSS
overrides that layer; class-name string order is not CSS precedence.
Bundled-icon visibility rules are unlayered to override the icon package's
unlayered display utilities. Custom visibility overrides must also account for
their selector specificity.

Initialize focusgroup support before rendering when the browser needs it. See
the public headless [browser support](https://storybooks.fluentui.dev/headless/llms/overview-browser-support.txt)
and [polyfill guidance](https://storybooks.fluentui.dev/headless/llms/overview-polyfills-fallbacks.txt).
The library does not install global polyfills.

DatePicker's `size` selects its Fluent visual size, including editable mode.
Use numeric `input.size` for the editable input's native character-width hint.
Calendar's day, month and year views are managed by `Calendar`; customize them
through its slots and `renderCell`/`renderRow`/`renderWeekdayCell` callbacks.
Import TimePicker from `src/time-picker` and use the headless `value`,
`defaultValue` and `onChange` API.
TagPicker exposes `useTagPickerContext` and retains
`useTagPickerContext_unstable` as an alias. For nested controls in selectable
Cards, the published headless pin still requires a caller-supplied
`shouldRestrictTriggerAction` predicate.

Use `intent` to set the determinate ProgressBar fill: `brand`, `error`,
`warning`, or `success`. The deprecated `color` prop still accepts the same
values. If both props are set, `intent` wins. If neither is set, the bar
inherits Field validation or uses the brand fill when there is no validation.
Set `intent="brand"` to use the brand fill regardless of Field validation.
Custom selectors should use `data-intent` instead of `data-color`.

Use the current headless contracts, not assumptions about legacy v9 DOM.
Focus indicators use native `:focus-visible`, not v9's Tabster visibility marker.
Programmatically focused native overlays can therefore show an indicator in
states where stock v9 does not. Do not remove visible keyboard focus to force
identical screenshots.
Table/DataGrid and FlatTree are not available in the catalog. The workspace's
`/carousel` entry requires unreleased headless code, so `dist/source` omits it.
If you copy manually, skip `src/carousel.ts` and `src/components/Carousel/`.
No styled fallback is supplied for these families. Text preset exports and
full motion/arrow parity are not included. Complete browser, accessibility
and design-system review is still required.
