# React Head Components Preview changelog

Each section records what that level adds to the one below it. See the
[branch stack](./AGENTS.md#branch-stack) for the update order.

## Level 3: CSS rework

Compared with `react-head-components-2-css-simplification`:

- Renames spacing and radius token suffixes from `XXS`, `XXL`, and `XXXL` to `2XS`, `2XL`, and `3XL`, and replaces `SNudge` and `MNudge` with `SMinus` and `MMinus`. Values are unchanged. See the [token changelog](./library/src/TOKEN_CHANGELOG.md#level-3-size-suffixes) for the full list.
- Renames the ten [font-size tokens](./library/src/TOKEN_CHANGELOG.md#level-3-font-size-tokens) to use `XS` through `6XL`, without changing their values or component props.
- Renames [shadow tokens](./library/src/TOKEN_CHANGELOG.md#level-3-shadow-tokens) to use `XS` through `2XL` and adds `None`. Ambient shadow sizes remain `Near` and `Wide`. The layer colors are `--colorShadowAmbient` and `--colorShadowKey`.
- Renames [stroke-width tokens](./library/src/TOKEN_CHANGELOG.md#level-3-stroke-width-tokens) to `--strokeWidth1` through `--strokeWidth4` without changing their values.

## Level 2: CSS simplification

Compared with `react-head-components-1-css-modules-parity`:

- Extracts [shared CSS recipes](./README.md#shared-style-recipes) for focus rings,
  field frames and appearances, overlays, selection markers, and other repeated
  styles. Components still own their slots, positioning rules, and selectors
  that depend on their specific markup.
- Uses the shared keyboard focus outline for buttons and tabs and removes the separate [focus companion token](./library/src/TOKEN_CHANGELOG.md#focus-strokes).
- Renames the [main focus color](./library/src/TOKEN_CHANGELOG.md#focus-strokes) to `--colorFocusStroke` without changing its values.
- Moves token values from provider-written variables to
  [CSS theme scopes](./README.md#theme-and-mode-setup). Only the palette changes
  when a nested scope changes mode. The shared design settings still inherit.
  The new theme uses OKLCH colors, a shared brand ramp and shadow inputs, a
  single spacing scale, and typography spacing derived from font size. See the
  [token changelog](./library/src/TOKEN_CHANGELOG.md) for renames and replacements.
- Unifies the compound brand background, foreground, and stroke colors under [`--colorBrandCompound`](./library/src/TOKEN_CHANGELOG.md#compound-brand-tokens), with hover and pressed variants. The standalone brand stroke and primary brand fill remain separate.
- Removes five [foreground and stroke tokens](./library/src/TOKEN_CHANGELOG.md#surface-contrast). Joined seams follow their action's foreground, circular Tabs use the shared focus colors, and subtle ghost and outline Badges inherit the surrounding text color. Success, warning, and danger Badges use status colors in every appearance. Severe Badges keep the dark-orange palette. The disabled color swatch shadow uses the shared shadow channels.
- Solid surfaces, checked marks, and the default disabled color swatch glyph use `contrast-color()` with `--colorContrastForegroundFallback` as the fixed fallback. The support check stays next to the fallback and reads the resting background, not the hover or pressed background.
- Replaces the preview `FluentProvider`'s `theme` prop with `mode` and drops
  the re-exported JS theme objects and factories. Skeleton and SkeletonItem
  are always translucent. Spinner and Link use the surrounding colors.
  Inverted Toast, Tooltip, Popover, and TeachingPopover use a local CSS mode
  scope instead of separate inverted token sets. Toast no longer accepts
  `appearance="brand"`. ProgressBar uses `intent` and accepts `color` as a
  deprecated alias.
- Aligns the default listbox position and width for Dropdown, Combobox, and
  TagPicker. Multiselect Option markers use Checkbox states, and selected
  Calendar dates have an outline. TeachingPopover wraps to its default width
  unless fixed-width content requires more space. Toolbars use the same
  size-based padding in both orientations. These are not requirements for
  the level 1 reference.
- Adds [style recipe demos](./stories/src/StylePrimitives.stories.tsx),
  [stock v9 comparisons](./stories/src/PrimitiveComparisons.stories.tsx),
  and a [theme scope demo](./stories/src/ThemeScope.stories.tsx). Use the level 1
  branch to separate an intentional change from a baseline regression.

## Level 1: CSS Modules parity

Compared with `master`:

- Adds a private source catalog that applies CSS Modules, Fluent defaults,
  and default icons to the v9 headless components. Stock v9 stays unchanged.
  The catalog is a visual reference, not a drop-in replacement for the stock
  v9 API or a guarantee of exact pixels.
- Groups the source by component family. Use family entrypoints to limit
  retained CSS and read the module's source references when checking a style
  against Griffel. The optional `FluentProvider` sets CSS variables from a
  v9 theme object, and the component rules use the `fluent-components` layer.
- Follows headless behavior and markup, including native top-layer overlays
  and `:focus-visible`. The catalog follows the newer Calendar, picker, and
  Drawer contracts where they differ from v9. It supports the published
  headless `0.5.0` pin for the source copy. Carousel needs newer workspace
  headless code, so the copy leaves it out.
- Adds a [raw-source build and public dependency checks](./README.md#public-npm-consumer)
  and [paired stock-v9 visual comparisons](./README.md#paired-v9-visual-review).
  Check those examples and the documented differences before changing the
  baseline. The comparisons cover a subset of the catalog.
