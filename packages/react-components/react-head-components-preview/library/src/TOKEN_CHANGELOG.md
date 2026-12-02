# CSS token changelog

Use this guide to move Fluent v9 styles to the preview's [CSS theme](./tokens.css).
It covers changes since the first CSS export (`2a0190a90a`), which used the
stock token names and values. It does not change `@fluentui/react-theme` or
the `theme` object accepted by the optional
[inline theme provider](./components/Provider/FluentProvider.tsx).

## Current preview

### Rename or replace these references

Update both `var()` reads and any declarations that override the old name in
your CSS theme. If two old tokens had different values in your custom theme,
keep a separate app token for the role you still want to style independently.

| Old CSS token                       | Use instead                        | What changed                                    |
| ----------------------------------- | ---------------------------------- | ----------------------------------------------- |
| `--curveEasyEase`                   | `--curveEasyEaseMin`               | Same curve, renamed to pair with `EasyEaseMax`. |
| `--colorNeutralForegroundInverted2` | `--colorNeutralForegroundInverted` | Toast now uses the shared inverted text color.  |
| `--colorBrandStroke2Contrast`       | `--colorBrandStroke2`              | Spinner now uses the shared brand stroke color. |

For styles in the CSS theme scope, replace legacy `tokens.*` references to
removed or renamed tokens with the corresponding CSS custom property reference.
The [theme exports](./theme.ts) still expose the stock v9 token object. For
example, use `var(--curveEasyEaseMin)` in CSS; there is no
`tokens.curveEasyEaseMin` in that object.

### Removed names with a matching default

These are optional substitutions, not aliases in the preview. The listed
defaults match in light and dark. Keep an app-owned token if you need to
override one of these roles independently.

| Removed CSS token                          | Matching CSS token                       |
| ------------------------------------------ | ---------------------------------------- |
| `--colorNeutralForeground3BrandHover`      | `--colorNeutralForeground2BrandHover`    |
| `--colorNeutralForeground3BrandPressed`    | `--colorNeutralForeground2BrandPressed`  |
| `--colorNeutralForeground3BrandSelected`   | `--colorNeutralForeground2BrandSelected` |
| `--colorNeutralForeground5`                | `--colorNeutralForeground3`              |
| `--colorNeutralForeground5Hover`           | `--colorNeutralForeground2Hover`         |
| `--colorNeutralForeground5Pressed`         | `--colorNeutralForeground2Pressed`       |
| `--colorNeutralForeground5Selected`        | `--colorNeutralForeground2Selected`      |
| `--colorNeutralForegroundInvertedHover`    | `--colorNeutralForegroundInverted`       |
| `--colorNeutralForegroundInvertedPressed`  | `--colorNeutralForegroundInverted`       |
| `--colorNeutralForegroundInvertedSelected` | `--colorNeutralForegroundInverted`       |
| `--colorNeutralStrokeOnBrand2Hover`        | `--colorNeutralStrokeOnBrand2`           |
| `--colorNeutralStrokeOnBrand2Pressed`      | `--colorNeutralStrokeOnBrand2`           |
| `--colorNeutralStrokeOnBrand2Selected`     | `--colorNeutralStrokeOnBrand2`           |
| `--colorBrandBackground3Static`            | `--colorBrandRamp60`                     |
| `--colorBrandBackground4Static`            | `--colorBrandRamp40`                     |

`--colorNeutralStrokeOnBrand2` itself remains. Do not replace it with
`--colorNeutralStrokeOnBrand`: the former stays white in dark mode, while the
latter is dark gray.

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

### Shared inputs for names that stayed

Keep using the role names in component CSS. Set a shared input on the theme
wrapper to change every role that reads it, or override a role directly to
change only that role.

- **Spacing:** Both axes read one scale. For example, set `--spacingS` to change
  both `--spacingHorizontalS` and `--spacingVerticalS`. The axis names still work
  and can be overridden separately.
- **Brand:** Brand roles read the fixed ramp `--colorBrandRamp10` through
  `--colorBrandRamp160` in steps of ten. Light maps the primary fill and hover
  to steps 80 and 70. Dark reverses those assignments. Keep using
  `--colorBrandBackground` and `--colorBrandBackgroundHover` for those roles.
- **Foreground states:** Neutral foreground 1 uses its resting color for hover,
  pressed, and selected states. Those states on foreground 2 read foreground 1;
  those on foreground 3 read foreground 2.
- **Status and named palettes:** All existing roles remain available. Some
  share a value through `var()`. For example, `--colorStatusDangerBorder1` reads
  `--colorStatusDangerBackground2` in light mode and
  `--colorStatusDangerBackground3` in dark mode.
- **Shadows:** Keep using `--shadow2`, `--shadow4`, `--shadow8`, `--shadow16`,
  `--shadow28`, and `--shadow64`. They share `--shadowColorChannels` and reuse
  the ambient and key layers. Change a whole shadow token to customize one
  level, or change a layer color to update the levels that share it.

### Theme names and color values

- Replace `data-fluent-theme="web-light"` with `data-fluent-theme="light"` and
  `data-fluent-theme="web-dark"` with `data-fluent-theme="dark"`. Light is the
  default. The stylesheet no longer includes `teams-light`, `teams-dark`,
  `teams-light-v21`, `teams-dark-v21`, or `teams-high-contrast`. This does not
  disable OS forced colors.
- Literal colors are now OKLCH. Neutral background levels 1-3 keep fixed
  hover, pressed, and selected values; changing a resting color does not
  recalculate those states. Ten of those state values differ by one sRGB step
  from the original defaults.

## Avatar, SwatchPicker, and Spinner colors

- Replace `--colorBrandBackgroundStatic` with `--colorBrandBackground` for a
  theme-aware brand fill. Brand Avatar pairs it with `--colorNeutralForegroundOnBrand`.
  The CSS light fill is unchanged; dark now uses ramp step 70 instead of 80.
- `--colorBrandStroke2Hover` and `--colorBrandStroke2Pressed` are removed.
  SwatchPicker uses the system `Highlight` for hover, press, and selection rings
  in forced colors. For ordinary app styles, use an existing brand stroke or
  keep a separate app color if you need the exact old shade.
- `--colorNeutralStrokeAlpha` and the earlier name `--colorNeutralStrokeAlpha2`
  are no longer in the CSS theme. Inverted Spinner derives its track from its
  arc color at 20% opacity. If your app needs an independent tint, keep it under
  an app-owned name. In stock v9, `Alpha` and `Alpha2` had different values.

The optional inline theme provider still accepts v9 theme objects, but preview
Avatar, Spinner, and Toast no longer read the replaced color roles. Override
the replacement roles in your theme or style the specific component instead.
If you apply `teamsHighContrastTheme` without OS forced colors, its old Toast
and primary Spinner colors may no longer contrast. To retain those pairs in
that theme object, copy `colorNeutralForegroundInverted2` to
`colorNeutralForegroundInverted` and `colorBrandStroke2Contrast` to
`colorBrandStroke2`. OS forced colors work independently of the theme object.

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
