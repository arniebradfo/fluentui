# CSS token changelog

Use this guide to move Fluent v9 styles to the preview's [CSS theme](./tokens.css).
It covers changes since the first CSS export (`2a0190a90a`), which used the
stock token names and values. It does not change stock v9.

## Current preview

### Level 3 size suffixes

Level 3 replaces repeated `X`s with a count and uses `Minus` for spacing steps just below a named size. Update both `var()` reads and custom theme overrides. Token values and stock v9 theme keys are unchanged. The preview does not supply aliases for the old names.

| Level 2 token        | Level 3 token       |
| -------------------- | ------------------- |
| `--spacingXXS`       | `--spacing2XS`      |
| `--spacingSNudge`    | `--spacingSMinus`   |
| `--spacingMNudge`    | `--spacingMMinus`   |
| `--spacingXXL`       | `--spacing2XL`      |
| `--spacingXXXL`      | `--spacing3XL`      |
| `--borderRadiusXXL`  | `--borderRadius2XL` |
| `--borderRadiusXXXL` | `--borderRadius3XL` |

### Level 3 font-size tokens

Use the Level 3 names for CSS reads and theme overrides. The pixel values and the numeric `Text` size prop are unchanged.

| Stock v9 CSS token   | Level 2 token    | Level 3 token   |
| -------------------- | ---------------- | --------------- |
| `--fontSizeBase100`  | `--fontSize100`  | `--fontSizeXS`  |
| `--fontSizeBase200`  | `--fontSize200`  | `--fontSizeS`   |
| `--fontSizeBase300`  | `--fontSize300`  | `--fontSizeM`   |
| `--fontSizeBase400`  | `--fontSize400`  | `--fontSizeL`   |
| `--fontSizeBase500`  | `--fontSize500`  | `--fontSizeXL`  |
| `--fontSizeBase600`  | `--fontSize600`  | `--fontSize2XL` |
| `--fontSizeHero700`  | `--fontSize700`  | `--fontSize3XL` |
| `--fontSizeHero800`  | `--fontSize800`  | `--fontSize4XL` |
| `--fontSizeHero900`  | `--fontSize900`  | `--fontSize5XL` |
| `--fontSizeHero1000` | `--fontSize1000` | `--fontSize6XL` |

### Level 3 shadow tokens

Use the new names in CSS reads and theme overrides. Existing geometry, colors, and opacity are unchanged. `--shadowNone` uses two transparent layers so the ambient and key layers can each transition from no visible shadow. Both use `--shadowKeyGeometryNone` for zero offsets and blur.

| Previous CSS token            | Current CSS token             |
| ----------------------------- | ----------------------------- |
| `--colorNeutralShadowAmbient` | `--colorShadowAmbient`        |
| `--colorNeutralShadowKey`     | `--colorShadowKey`            |
| `--shadow2`                   | `--shadowXS`                  |
| `--shadow4`                   | `--shadowS`                   |
| `--shadow8`                   | `--shadowM`                   |
| `--shadow16`                  | `--shadowL`                   |
| `--shadow28`                  | `--shadowXL`                  |
| `--shadow64`                  | `--shadow2XL`                 |
| `--shadowKey2Geometry`        | `--shadowKeyGeometryXS`       |
| `--shadowKey4Geometry`        | `--shadowKeyGeometryS`        |
| `--shadowKey8Geometry`        | `--shadowKeyGeometryM`        |
| `--shadowKey16Geometry`       | `--shadowKeyGeometryL`        |
| `--shadowKey28Geometry`       | `--shadowKeyGeometryXL`       |
| `--shadowKey64Geometry`       | `--shadowKeyGeometry2XL`      |
| `--shadowAmbientNearGeometry` | `--shadowAmbientGeometryNear` |
| `--shadowAmbientWideGeometry` | `--shadowAmbientGeometryWide` |

Complete shadows share `--shadowColorChannels` and reuse the ambient and key layers. Override a complete shadow to change one size, or override a layer color to change all sizes that use it.

### Level 3 stroke-width tokens

The numeric suffix gives the default width in pixels. Use the new names in CSS reads and theme overrides. Stock v9 theme keys are unchanged.

| Previous CSS token      | Level 3 token    | Default |
| ----------------------- | ---------------- | ------- |
| `--strokeWidthThin`     | `--strokeWidth1` | 1px     |
| `--strokeWidthThick`    | `--strokeWidth2` | 2px     |
| `--strokeWidthThicker`  | `--strokeWidth3` | 3px     |
| `--strokeWidthThickest` | `--strokeWidth4` | 4px     |

### Level 3 color precision

Literal OKLCH colors use at most one decimal place for lightness and hue and four for chroma. Alpha is unchanged.

### Level 3 muted background

Rename `--colorNeutralBackground6` to `--colorNeutralBackgroundMuted` in preview styles and theme overrides. This is a muted fill, not a step in the numbered surface scale. The light value is unchanged; dark lightness increases from about 32% to 36% to separate muted fills from the canvas.

`--colorNeutralBackground5` is removed. Filled informative Badges use `--colorNeutralBackgroundMuted`. The AlphaSlider checkerboard uses `--colorNeutralBackground4` to keep its darker squares distinct from the canvas in dark mode. Review **Muted Backgrounds** in the [comparison stories](../../stories/src/PrimitiveComparisons.stories.tsx).

### Focus strokes

Rename `--colorStrokeFocus2` to `--colorFocusStroke` in preview styles and theme overrides. The default color is unchanged.

Buttons use a single inset outline by default, and tabs use an outer outline. Primary buttons and selected filled-circular tabs offset the outline by one thin stroke to separate it from the brand background. The secondary `--colorStrokeFocus1` is removed. Filled swatches still use inset rings for their states, with a companion color derived from the ring where `contrast-color()` is supported and the neutral canvas as a fallback.

Accessible primary toggles use the selected brand background while checked, including on hover, instead of drawing an inset checked stroke.

### Compound brand tokens

The old compound foreground, background, and stroke tokens used the same colors. Use one token per state for CSS reads and theme overrides. The standalone `--colorBrandStroke1` and the primary and tinted brand fills are unchanged. If your theme gave the old compound roles different values, use app-owned tokens for the roles you still want to style independently.

| Previous CSS token                       | Use instead                   |
| ---------------------------------------- | ----------------------------- |
| `--colorCompoundBrandBackground`         | `--colorBrandCompound`        |
| `--colorCompoundBrandBackgroundHover`    | `--colorBrandCompoundHover`   |
| `--colorCompoundBrandBackgroundPressed`  | `--colorBrandCompoundPressed` |
| `--colorCompoundBrandForeground1`        | `--colorBrandCompound`        |
| `--colorCompoundBrandForeground1Hover`   | `--colorBrandCompoundHover`   |
| `--colorCompoundBrandForeground1Pressed` | `--colorBrandCompoundPressed` |
| `--colorCompoundBrandStroke`             | `--colorBrandCompound`        |
| `--colorCompoundBrandStrokeHover`        | `--colorBrandCompoundHover`   |
| `--colorCompoundBrandStrokePressed`      | `--colorBrandCompoundPressed` |

### Surface contrast

Rename `--colorNeutralForegroundOnBrand` to `--colorContrastForegroundFallback` in preview styles and theme overrides. The default color is unchanged.

These tokens are removed. If you overrode one of them, customize the affected component or its surrounding surface instead.

| Removed CSS token                        | What to use instead                                                                                                                                 |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--colorNeutralForeground1Static`        | Use `--colorContrastForegroundFallback` on the filled warning Badge. The disabled color swatch shadow uses `--shadowColorChannels` at full opacity. |
| `--colorNeutralForegroundInverted`       | Use `--colorContrastForegroundFallback` as the fixed fallback. It no longer flips to dark ink in dark mode.                                         |
| `--colorNeutralForegroundStaticInverted` | Inherit the surface foreground for subtle ghost and outline Badges.                                                                                 |
| `--colorNeutralStrokeOnBrand`            | Use `currentColor` for the primary SplitButton seam. Circular Tab now uses the shared focus outline.                                                |
| `--colorNeutralStrokeOnBrand2`           | Use `currentColor` for the selected InteractionTag seam, including its interaction states.                                                          |

`--colorContrastForegroundFallback` is the fixed fallback for solid fills and checked marks. Keep the [`contrast-color()`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/contrast-color) support check next to the fallback. Compute the foreground from the resting background and keep it through hover and press. Transparent content and marks on a popover use the surface foreground instead of computing contrast against transparency. Lighter fills, including the warning Badge and the compound fills in dark mode, rely on `contrast-color()` for readable marks. In forced colors, match the system foreground to the system background instead of returning to the theme fallback.

Success, warning, and danger Badges use the status palette for filled, ghost, outline, and tint appearances. Severe keeps the named dark-orange palette because it has no dedicated status tokens.

The default disabled ColorSwatch glyph also uses the supplied color and draws a contrasting edge for swatches without a known opaque backdrop. If the supplied value is not a CSS color, the glyph inherits `--colorContrastForegroundFallback`. Custom disabled glyphs do not get the automatic foreground or stroke.

The same migration applies to the old `--colorNeutralForegroundInverted2`, `--colorNeutralForegroundInvertedHover`, `--colorNeutralForegroundInvertedPressed`, and `--colorNeutralForegroundInvertedSelected` names. For ordinary text inside an inverted overlay, use the normal foreground roles from its local mode. Inverted overlay modes are unchanged.

### Transparent background states

Replace `--colorTransparentBackgroundHover`, `--colorTransparentBackgroundPressed`,
and `--colorTransparentBackgroundSelected` with `--colorTransparentBackground`.
The default color is unchanged in every state.

### Rename or replace these references

Update both `var()` reads and any declarations that override the old name in
your CSS theme. If two old tokens had different values in your custom theme,
keep a separate app token for the role you still want to style independently.

| Old CSS token                 | Use instead           | What changed                                    |
| ----------------------------- | --------------------- | ----------------------------------------------- |
| `--curveEasyEase`             | `--curveEasyEaseMin`  | Same curve, renamed to pair with `EasyEaseMax`. |
| `--colorBrandStroke2Contrast` | `--colorBrandStroke2` | Spinner now uses the shared brand stroke color. |

For styles in the CSS theme scope, replace legacy `tokens.*` references to
removed or renamed tokens with the corresponding CSS custom property reference.
The [theme exports](./theme.ts) still expose the stock v9 token object. For
example, use `var(--curveEasyEaseMin)` in CSS; there is no
`tokens.curveEasyEaseMin` in that object.

The spacing, font size, and radius renames keep the same default values.
The preview does not supply aliases for the old names.

- **Spacing:** Drop `Horizontal` or `Vertical`. For example, `--spacingHorizontalS` and `--spacingVerticalS` both become `--spacingS`, and `--spacingVerticalXXS` becomes `--spacing2XS`. If a custom theme used different values per axis, use an app-owned token for the difference.
- **Radius:** Use the same size suffixes as spacing: `Small` / `Medium` / `Large` become `S` / `M` / `L`, and `XLarge` through `6XLarge` become `XL` through `6XL`. `None` and `Circular` stay the same.

`--curveEasyEaseMid` adds a step between `Min` and `Max`. Existing transitions
keep their easing curves.

### Removed names with a matching default

These are optional substitutions, not aliases in the preview. The listed
defaults match in light and dark. Keep an app-owned token if you need to
override one of these roles independently.

| Removed CSS token                        | Matching CSS token                       |
| ---------------------------------------- | ---------------------------------------- |
| `--colorNeutralForeground1Hover`         | `--colorNeutralForeground1`              |
| `--colorNeutralForeground1Pressed`       | `--colorNeutralForeground1`              |
| `--colorNeutralForeground1Selected`      | `--colorNeutralForeground1`              |
| `--colorNeutralForeground2Hover`         | `--colorNeutralForeground1`              |
| `--colorNeutralForeground2Pressed`       | `--colorNeutralForeground1`              |
| `--colorNeutralForeground2Selected`      | `--colorNeutralForeground1`              |
| `--colorNeutralForeground3Hover`         | `--colorNeutralForeground2`              |
| `--colorNeutralForeground3Pressed`       | `--colorNeutralForeground2`              |
| `--colorNeutralForeground3Selected`      | `--colorNeutralForeground2`              |
| `--colorNeutralForeground2Link`          | `--colorNeutralForeground2`              |
| `--colorNeutralForeground2LinkHover`     | `--colorNeutralForeground1`              |
| `--colorNeutralForeground2LinkPressed`   | `--colorNeutralForeground1`              |
| `--colorNeutralForeground2LinkSelected`  | `--colorNeutralForeground1`              |
| `--colorBrandForegroundLinkSelected`     | `--colorBrandForegroundLink`             |
| `--colorNeutralForeground3BrandHover`    | `--colorNeutralForeground2BrandHover`    |
| `--colorNeutralForeground3BrandPressed`  | `--colorNeutralForeground2BrandPressed`  |
| `--colorNeutralForeground3BrandSelected` | `--colorNeutralForeground2BrandSelected` |
| `--colorNeutralForeground5`              | `--colorNeutralForeground3`              |
| `--colorNeutralForeground5Hover`         | `--colorNeutralForeground1`              |
| `--colorNeutralForeground5Pressed`       | `--colorNeutralForeground1`              |
| `--colorNeutralForeground5Selected`      | `--colorNeutralForeground1`              |
| `--colorBrandBackground3Static`          | `--colorBrandRamp60`                     |
| `--colorBrandBackground4Static`          | `--colorBrandRamp40`                     |

For neutral foreground levels 1–3, hover moves one emphasis step up, capped at
Foreground1. Use the mapped static roles for pressed and selected as well.

Subtle Link uses the shared foreground colors at rest, on hover, and while
pressed. It has no selected style. Brand Link colors are unchanged.

### Other deletions

There is no prescribed replacement for these names. Choose an active token
for the role, or define the old behavior in your app if you still need it.

- **Motion:** `--durationGentle`.
- **Elevation:** `--shadow2Brand`, `--shadow4Brand`, `--shadow8Brand`,
  `--shadow16Brand`, `--shadow28Brand`, `--shadow64Brand`,
  `--colorBrandShadowAmbient`, `--colorBrandShadowKey`,
  `--colorNeutralShadowAmbientLighter`, `--colorNeutralShadowAmbientDarker`,
  `--colorNeutralShadowKeyLighter`, `--colorNeutralShadowKeyDarker`.
- **Foreground:** `--colorNeutralForegroundInvertedDisabled`,
  `--colorBrandForegroundInvertedHover`, `--colorBrandForegroundInvertedPressed`.
- **Surfaces:** `--colorNeutralBackground5Hover`, `--colorNeutralBackground5Pressed`,
  `--colorNeutralBackground5Selected`, `--colorNeutralBackground7`,
  `--colorNeutralBackground7Hover`, `--colorNeutralBackground7Pressed`,
  `--colorNeutralBackground7Selected`, `--colorNeutralBackground8`,
  `--colorNeutralBackgroundAlpha`, `--colorNeutralBackgroundAlpha2`,
  `--colorNeutralBackgroundDisabled2`, `--colorNeutralBackgroundInvertedHover`,
  `--colorNeutralBackgroundInvertedPressed`, `--colorNeutralBackgroundInvertedSelected`,
  `--colorNeutralBackgroundInvertedDisabled`, `--colorNeutralCardBackground`,
  `--colorNeutralCardBackgroundHover`, `--colorNeutralCardBackgroundPressed`,
  `--colorNeutralCardBackgroundSelected`, `--colorNeutralCardBackgroundDisabled`,
  `--colorSubtleBackgroundInverted`, `--colorSubtleBackgroundInvertedHover`,
  `--colorSubtleBackgroundInvertedPressed`, `--colorSubtleBackgroundInvertedSelected`.
- **Borders and separators:** `--colorNeutralStroke4`, `--colorNeutralStroke4Hover`,
  `--colorNeutralStroke4Pressed`, `--colorNeutralStroke4Selected`,
  `--colorNeutralStrokeDisabled2`, `--colorNeutralStrokeInvertedDisabled`,
  `--colorNeutralStrokeSubtle`.
- **Scrollbars:** `--colorScrollbarOverlay`.
- **Danger fill states:** `--colorStatusDangerBackground3Hover`,
  `--colorStatusDangerBackground3Pressed`. The resting fill
  `--colorStatusDangerBackground3` remains.

Carousel replaces `--colorNeutralBackgroundAlpha` with a local mix of 50%
`--colorNeutralBackground1` and `transparent` for its navigation and resting
autoplay button.

### Responsive typography

One [theme rule](./tokens.css) computes line height and letter spacing on
each element inside `.fui-theme`. For example, a body sample resized
from 14px to 17px now uses a 24px line height instead of keeping 20px.
The extra letter spacing can change where text wraps.

The preview no longer defines `--lineHeightBase100` through `--lineHeightBase600`
or `--lineHeightHero700` through `--lineHeightHero1000`. Use the matching
`--fontSize*` token and remove the old `line-height` reference. The rule rounds
line height to the nearest 2px, matching the old heights at all ten defaults.

For layout that tracks the current element's line height, use `1lh`.
For fixed control geometry, use a size specific to that control. The
stock v9 `tokens` and `typographyStyles` exports are unchanged. Their
line-height references are not supplied by the preview CSS theme.

Three unitless theme settings preserve the current spacing at their defaults:

- `--lineHeightScale` (default `1`) scales line height after rounding.
  `1.05` changes a 20px line height to 21px.
- `--letterSpacingScale` (default `1`) scales all added letter spacing.
  `0` removes it.
- `--letterSpacingSmallRamp` (default `0.007`) adds this much spacing in `em`
  per pixel below 18px, before scaling. `0` keeps only the base spacing.

Use a positive line-height scale and non-negative letter-spacing values. Set
them on the theme wrapper or a subtree. A nested mode scope, including an
inverted overlay, inherits these values. Set `line-height` or
`letter-spacing` directly to override either default on an element.

The line-height rule uses [`round()`](https://developer.mozilla.org/docs/Web/CSS/Reference/Values/round)
(Chrome/Edge 125+, Firefox 118+, Safari 15.4+). The letter-spacing rule uses
[CSS length division](https://developer.mozilla.org/docs/Web/CSS/Guides/Values_and_units/Using_typed_arithmetic)
(Chrome/Edge 140+, Firefox 158+, Safari 26+). The preview does not add
fallbacks for these features.

In Storybook, open **CSS Modules / Primitive comparisons / Responsive
Typography** ([source](../../stories/src/PrimitiveComparisons.stories.tsx)) to
compare the standard scale, resize the same sample in both implementations,
and adjust the three preview settings.

### Shared inputs for names that stayed

Keep using the role names in component CSS. Set a shared input on the theme
wrapper to change every role that reads it, or override a role directly to
change only that role.

- **Font family:** `--fontFamilyBase` reads `--fontFamilySans` by default.
  Set `--fontFamilyBase: var(--fontFamilySerif)` on the theme wrapper to use
  the new serif stack as the UI font.
- **Brand:** Brand roles read the fixed ramp `--colorBrandRamp10` through
  `--colorBrandRamp160` in steps of ten. Light maps the primary fill and hover
  to steps 80 and 70. Dark reverses those assignments. Keep using
  `--colorBrandBackground` and `--colorBrandBackgroundHover` for those roles.
- **Foreground states:** Neutral foreground 1 uses its resting color for hover,
  pressed, and selected states. Those states on foreground 2 read foreground 1;
  those on foreground 3 read foreground 2.
- **Status and named palettes:** Related roles can share a value through `var()`.
  For example, `--colorStatusDangerBorder1` reads
  `--colorStatusDangerBackground2` in light mode and
  `--colorStatusDangerBackground3` in dark mode.

### Theme settings and mode palettes

A nested mode scope no longer resets the theme's typography, spacing, radii,
stroke widths, or motion. It also inherits the brand ramp and shadow inputs.
Override shadow geometry to change it in both modes; the complete shadow
tokens still use each mode's colors and opacity.

Each mode scope resets palette roles so a light-mode child does not inherit
dark-mode colors. To customize a color role inside nested scopes, set it on
the mode scopes where it should apply. To customize the brand ramp in both
modes, set it on the outer theme wrapper.

Canvas styling is opt-in. To set the default background, text color, and
base typography on plain HTML, load [`canvas.css`](./styles/Canvas.css)
and add `.fui-canvas` alongside `.fui-theme`.
`FluentProvider` does this automatically when it opens a mode scope.

### CSS namespace and mode names

Update these preview names in markup and styles:

| Previous name                             | Current name            |
| ----------------------------------------- | ----------------------- |
| `.fluent-css-theme` or `.fui-css-theme`   | `.fui-theme`            |
| `.fluent-css-canvas` or `.fui-css-canvas` | `.fui-canvas`           |
| `data-fluent-theme` or `data-fluent-mode` | `data-fui-mode`         |
| `fluent-token-defaults`                   | `fui-token-defaults`    |
| `fluent-components`                       | `fui-components`        |
| `--fluent-TreeItem--level`                | `--fui-TreeItem--level` |

Use `light` or `dark`, not `web-light` or `web-dark`. Light mode is the
default. The React `mode` prop is unchanged.

### Color values

- The stylesheet no longer includes `teams-light`, `teams-dark`,
  `teams-light-v21`, `teams-dark-v21`, or `teams-high-contrast`. This does not
  disable OS forced colors.
- Literal colors are now OKLCH. Neutral background levels 1-3 keep fixed
  hover, pressed, and selected values; changing a resting color does not
  recalculate those states. Ten of those state values differ by one sRGB step
  from the original defaults.
- In dark mode, `--colorBrandForegroundLinkPressed` uses `--colorBrandRamp100`
  to meet 4.5:1 contrast for normal text on `--colorNeutralBackground1`.
- In light mode, `--colorPaletteYellowForeground2` is darker for better
  contrast. `--colorPaletteYellowForeground1` keeps its previous color.

## Avatar, SwatchPicker, and Spinner colors

- Replace `--colorBrandBackgroundStatic` with `--colorBrandBackground` for a
  theme-aware brand fill. Brand Avatar derives its foreground from that fill and uses `--colorContrastForegroundFallback` when needed.
  The CSS light fill is unchanged; dark now uses ramp step 70 instead of 80.
- `--colorBrandStroke2Hover` and `--colorBrandStroke2Pressed` are removed.
  SwatchPicker uses the system `Highlight` for hover, press, and selection rings
  in forced colors. For ordinary app styles, use an existing brand stroke or
  keep a separate app color if you need the exact old shade.
- `--colorNeutralStrokeAlpha` and the earlier name `--colorNeutralStrokeAlpha2`
  are no longer in the CSS theme. Keep an app-owned token if you need an
  independent tint. In stock v9, `Alpha` and `Alpha2` had different values.

Override the replacement roles in CSS or style the specific component instead.
OS forced colors work independently of the selected theme mode.

## Inverted overlays

Inverted Popover, TeachingPopover, Tooltip, and Toast use the opposite of the
provider's mode on their existing surfaces. Only the surface and its DOM
contents change mode. The overlay does not change the React mode context.
`--colorNeutralBackgroundStatic` and `--colorNeutralBackgroundInverted` are
removed. In an inverted scope, use `--colorNeutralBackground1` for the surface.

Toast titles, body text, intent icons, and actions now use the normal roles
from the local theme. The subtitle and info icon use the secondary text color.

These status tokens were removed from both modes. Use the corresponding
`Foreground1` role in the opposite mode for the same default color:

- `--colorStatusSuccessForegroundInverted` → `--colorStatusSuccessForeground1`
- `--colorStatusWarningForegroundInverted` → `--colorStatusWarningForeground1`
- `--colorStatusDangerForegroundInverted` → `--colorStatusDangerForeground1`

The named palette tokens `--colorPaletteGreenForegroundInverted`,
`--colorPaletteRedForegroundInverted`, and `--colorPaletteYellowForegroundInverted`
were also removed. They have no exact replacement across both modes. If your
app needs those exact colors, keep them as app-owned tokens.

## Link backgrounds and Spinner appearance

- Link uses the surrounding CSS theme instead of a background appearance
  context. Removed `--colorBrandForegroundInverted` and the four brand-surface
  link tokens: `--colorNeutralForegroundInvertedLink`,
  `--colorNeutralForegroundInvertedLinkHover`,
  `--colorNeutralForegroundInvertedLinkPressed`, and
  `--colorNeutralForegroundInvertedLinkSelected`.
- Remove `appearance="brand"` from Toast. For links on a custom brand surface,
  set the normal link color roles in that surface's CSS. Inverted Toast still
  switches the local theme.
- Remove `appearance` from Spinner. Its arc and track read
  `--colorBrandStroke1` and `--colorBrandStroke2` from the surrounding theme.

## Skeleton fills

Removed `--colorNeutralStencil1`, `--colorNeutralStencil2`,
`--colorNeutralStencil1Alpha`, and the unused `--colorNeutralStencil2Alpha`
from the CSS theme. Skeleton now uses a single local fill: 25%
`--colorNeutralForeground1` mixed with `transparent`. Remove the `appearance`
prop from preview `Skeleton` and `SkeletonItem`: both are always translucent.
The `wave` and `pulse` animations are still available.

## Calendar, Tree, and transparent strokes

| Removed CSS roles                                                                                                                 | Use instead                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `--colorTransparentStrokeDisabled`, `--colorTransparentStrokeInteractive`                                                         | `--colorTransparentStroke`                                                                                                      |
| `--colorBrandBackgroundInverted` and its states                                                                                   | `--colorBrandBackground2` and its Hover/Pressed variants. Calendar uses the resting tint for selection.                         |
| `--colorBrandForegroundOnLight` and its states                                                                                    | `--colorBrandForeground2` and its Hover/Pressed variants. These follow the theme; they are not fixed colors on a light surface. |
| `--colorSubtleBackgroundLightAlphaHover`, `--colorSubtleBackgroundLightAlphaPressed`, `--colorSubtleBackgroundLightAlphaSelected` | The matching `--colorSubtleBackground` states. Tree still accepts `subtle-alpha`, but now renders it like `subtle`.             |
