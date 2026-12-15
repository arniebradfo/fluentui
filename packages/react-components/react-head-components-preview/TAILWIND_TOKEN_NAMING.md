# Tailwind token naming study

**Status: Shelved.** This checkpoint preserves the Tailwind naming experiment for possible future use. The mappings were not implemented and are not the current Level 3 plan. See the [styling spec](./STYLING_SPEC.md) for the narrower scope and Fluent v9 compatibility goals.

The tables record the 367 distinct custom properties in the [Level 2 baseline](./CHANGELOG.md#level-2-css-simplification), counting dark-mode overrides once. A row can recommend a new name, reuse an existing value, or have no direct map. Component-local variables, headless properties, and v9 tokens the preview no longer defines are out of scope.

## Approach explored

Borrow the names and scale patterns, not the toolchain. Use ordinary CSS custom properties and CSS Modules, with no `@theme` or Tailwind utilities. Use the [Tailwind v4 namespace reference](https://tailwindcss.com/docs/theme#theme-variable-namespaces) and [shipped v4.1 theme](https://github.com/tailwindlabs/tailwindcss/blob/v4.1.0/packages/tailwindcss/theme.css) to tell stock names from Fluent additions.

- **Use stock scale names where they fit.** A name like `--text-xs` or `--shadow-sm` can describe the corresponding position on the Fluent scale without copying Tailwind's value.
- **Use `--color-<hue>-<shade>` for palette inputs.** Follow the [eleven Tailwind color steps](https://tailwindcss.com/docs/colors) from `50` (lightest) to `950` (darkest) for brand. Keep Fluent hue names such as `plum` when adding ramps.
- **Name shared color roles for what they paint.** Tailwind's `text-*`, `bg-*`, and `border-*` utilities all read the same `--color-*` palette. It does not ship separate text, background, or border palettes. Where Fluent needs a mode-aware or themeable role, use a custom alias such as `--color-text-muted`, `--color-background`, or `--color-border`. `--text-*` is for font size, not text color.
- **Use different names for roles and shades.** A role can pick a different shade by mode, intent, or state. Keep names like `--color-background-intent-brand-solid-hover` separate from `--color-brand-500`. Put the state last when a distinct state token is needed. A `danger` intent can change hue; a `red` Badge or `plum` Avatar asks for that hue.

## Before and after

### Typography

Tailwind's [font-size scale](https://tailwindcss.com/docs/font-size) starts at `xs`. There is no stock `text-2xs`. Start Fluent's smallest size at `xs` and use consecutive names through `6xl`. The two value columns show where the scales differ. The names do not commit us to Tailwind's sizes, `rem` units, or line heights.

| Before           | After         | Fluent today | Tailwind at a 16px root |
| ---------------- | ------------- | ------------ | ----------------------- |
| `--fontSize100`  | `--text-xs`   | 10px         | 12px                    |
| `--fontSize200`  | `--text-sm`   | 12px         | 14px                    |
| `--fontSize300`  | `--text-base` | 14px         | 16px                    |
| `--fontSize400`  | `--text-lg`   | 16px         | 18px                    |
| `--fontSize500`  | `--text-xl`   | 20px         | 20px                    |
| `--fontSize600`  | `--text-2xl`  | 24px         | 24px                    |
| `--fontSize700`  | `--text-3xl`  | 28px         | 30px                    |
| `--fontSize800`  | `--text-4xl`  | 32px         | 36px                    |
| `--fontSize900`  | `--text-5xl`  | 40px         | 48px                    |
| `--fontSize1000` | `--text-6xl`  | 68px         | 60px                    |

Reuse Tailwind's [font family](https://tailwindcss.com/docs/font-family) and [font weight](https://tailwindcss.com/docs/font-weight) names with Fluent's defaults. `--font-numeric` is a Fluent addition. Tailwind offers [line height](https://tailwindcss.com/docs/line-height) and [letter spacing](https://tailwindcss.com/docs/letter-spacing) scales, not Fluent's responsive formula inputs. Keep those names as Fluent extensions, separate from `--text-<size>--line-height`.

| Before                     | After                        | Current default or role                   |
| -------------------------- | ---------------------------- | ----------------------------------------- |
| `--fontFamilyBase`         | `--default-font-family`      | UI font, aliases the sans stack           |
| `--fontFamilySans`         | `--font-sans`                | Fluent sans-serif stack                   |
| `--fontFamilySerif`        | `--font-serif`               | Fluent serif stack                        |
| `--fontFamilyMonospace`    | `--font-mono`                | Fluent fixed-width stack                  |
| `--fontFamilyNumeric`      | `--font-numeric`             | Bahnschrift with the UI font fallback     |
| `--fontWeightRegular`      | `--font-weight-normal`       | 400                                       |
| `--fontWeightMedium`       | `--font-weight-medium`       | 500                                       |
| `--fontWeightSemibold`     | `--font-weight-semibold`     | 600                                       |
| `--fontWeightBold`         | `--font-weight-bold`         | 700                                       |
| `--lineHeightScale`        | `--leading-scale`            | 1, multiplier for computed line height    |
| `--letterSpacingScale`     | `--tracking-scale`           | 1, multiplier for computed letter spacing |
| `--letterSpacingSmallRamp` | `--tracking-small-text-ramp` | 0.007, extra tracking per px below 18px   |

### Spacing

`--spacing` is Tailwind's term for the shared unit behind [padding](https://tailwindcss.com/docs/padding#customizing-your-theme), [margin](https://tailwindcss.com/docs/margin), and [gaps](https://tailwindcss.com/docs/gap). The utility names use the CSS property and a multiplier, such as `p-1.5`. `_` is a [compiler lookup fallback for custom keys](https://github.com/tailwindlabs/tailwindcss/blob/v4.1.0/packages/tailwindcss/src/theme.ts#L155-L167), not the standard spacing scale.

Use one `--spacing` input. Start it at Fluent's current 4px step; Tailwind's default is `0.25rem`. Use decimal multipliers in plain CSS, not separate `_5` variables. The expressions below keep the current defaults but no longer allow a theme to override each step independently.

| Before            | After in CSS                 | Tailwind padding example | Fluent today |
| ----------------- | ---------------------------- | ------------------------ | ------------ |
| `--spacingNone`   | `0`                          | `p-0`                    | 0            |
| `--spacingXXS`    | `calc(var(--spacing) * 0.5)` | `p-0.5`                  | 2px          |
| `--spacingXS`     | `var(--spacing)`             | `p-1`                    | 4px          |
| `--spacingSNudge` | `calc(var(--spacing) * 1.5)` | `p-1.5`                  | 6px          |
| `--spacingS`      | `calc(var(--spacing) * 2)`   | `p-2`                    | 8px          |
| `--spacingMNudge` | `calc(var(--spacing) * 2.5)` | `p-2.5`                  | 10px         |
| `--spacingM`      | `calc(var(--spacing) * 3)`   | `p-3`                    | 12px         |
| `--spacingL`      | `calc(var(--spacing) * 4)`   | `p-4`                    | 16px         |
| `--spacingXL`     | `calc(var(--spacing) * 5)`   | `p-5`                    | 20px         |
| `--spacingXXL`    | `calc(var(--spacing) * 6)`   | `p-6`                    | 24px         |
| `--spacingXXXL`   | `calc(var(--spacing) * 8)`   | `p-8`                    | 32px         |

### Radii and border widths

Match the stock [radius names](https://tailwindcss.com/docs/border-radius) from 2px to 32px at a 16px root, not the old t-shirt labels. For example, Fluent's 4px `M` becomes Tailwind's `sm`. Tailwind's `rounded-none` and `rounded-full` use CSS values directly; `--radius-none` and `--radius-full` are Fluent variables. `--radius-5xl` extends the scale at 40px. Keep the existing circular value.

Tailwind's [border widths](https://tailwindcss.com/docs/border-width) use `border` for 1px and numbers such as `border-2` for 2px. Tailwind uses [`stroke-*`](https://tailwindcss.com/docs/stroke-width) for SVG, not component borders. Use `--border-width-<number>` if we keep the shared widths overridable. These are Fluent additions, not Tailwind variables. A focus outline can reuse the value without changing its CSS property.

| Before                   | After              | Current default |
| ------------------------ | ------------------ | --------------- |
| `--borderRadiusNone`     | `--radius-none`    | 0               |
| `--borderRadiusS`        | `--radius-xs`      | 2px             |
| `--borderRadiusM`        | `--radius-sm`      | 4px             |
| `--borderRadiusL`        | `--radius-md`      | 6px             |
| `--borderRadiusXL`       | `--radius-lg`      | 8px             |
| `--borderRadiusXXL`      | `--radius-xl`      | 12px            |
| `--borderRadiusXXXL`     | `--radius-2xl`     | 16px            |
| `--borderRadius4XL`      | `--radius-3xl`     | 24px            |
| `--borderRadius5XL`      | `--radius-4xl`     | 32px            |
| `--borderRadius6XL`      | `--radius-5xl`     | 40px            |
| `--borderRadiusCircular` | `--radius-full`    | 10000px         |
| `--strokeWidthThin`      | `--border-width-1` | 1px             |
| `--strokeWidthThick`     | `--border-width-2` | 2px             |
| `--strokeWidthThicker`   | `--border-width-3` | 3px             |
| `--strokeWidthThickest`  | `--border-width-4` | 4px             |

### Motion

Use the millisecond suffixes of Tailwind's [transition duration](https://tailwindcss.com/docs/transition-duration) utilities. `--duration-200` is a Fluent addition, not a replacement for Tailwind's `--default-transition-duration`. Use the [transition timing function](https://tailwindcss.com/docs/transition-timing-function) namespace `--ease-*` with `in`, `out`, and `in-out` families. Keep the variants and curves; the stock Tailwind curves are different.

| Before                 | After               |
| ---------------------- | ------------------- |
| `--durationUltraFast`  | `--duration-50`     |
| `--durationFaster`     | `--duration-100`    |
| `--durationFast`       | `--duration-150`    |
| `--durationNormal`     | `--duration-200`    |
| `--durationSlow`       | `--duration-300`    |
| `--durationSlower`     | `--duration-400`    |
| `--durationUltraSlow`  | `--duration-500`    |
| `--curveLinear`        | `--ease-linear`     |
| `--curveAccelerateMin` | `--ease-in-min`     |
| `--curveAccelerateMid` | `--ease-in-mid`     |
| `--curveAccelerateMax` | `--ease-in-max`     |
| `--curveDecelerateMin` | `--ease-out-min`    |
| `--curveDecelerateMid` | `--ease-out-mid`    |
| `--curveDecelerateMax` | `--ease-out-max`    |
| `--curveEasyEaseMin`   | `--ease-in-out-min` |
| `--curveEasyEaseMid`   | `--ease-in-out-mid` |
| `--curveEasyEaseMax`   | `--ease-in-out-max` |

### Shadows

Use `--shadow-*` for the whole family. Complete shadows use Tailwind's [box-shadow size names](https://tailwindcss.com/docs/box-shadow) from `xs` to `2xl`, not its shadow recipes. Tailwind supports [shadow colors](https://tailwindcss.com/docs/box-shadow#setting-the-shadow-color), but the separate ambient and key colors and geometry below are Fluent recipe inputs. Give each key geometry the same size label as the complete shadow that uses it.

| Before                        | After                            |
| ----------------------------- | -------------------------------- |
| `--shadowColorChannels`       | `--shadow-color-channels`        |
| `--colorNeutralShadowAmbient` | `--shadow-ambient-color`         |
| `--shadowAmbientNearGeometry` | `--shadow-ambient-geometry-near` |
| `--shadowAmbientWideGeometry` | `--shadow-ambient-geometry-wide` |
| `--colorNeutralShadowKey`     | `--shadow-key-color`             |
| `--shadowKey2Geometry`        | `--shadow-key-geometry-xs`       |
| `--shadowKey4Geometry`        | `--shadow-key-geometry-sm`       |
| `--shadowKey8Geometry`        | `--shadow-key-geometry-md`       |
| `--shadowKey16Geometry`       | `--shadow-key-geometry-lg`       |
| `--shadowKey28Geometry`       | `--shadow-key-geometry-xl`       |
| `--shadowKey64Geometry`       | `--shadow-key-geometry-2xl`      |
| `--shadow2`                   | `--shadow-xs`                    |
| `--shadow4`                   | `--shadow-sm`                    |
| `--shadow8`                   | `--shadow-md`                    |
| `--shadow16`                  | `--shadow-lg`                    |
| `--shadow28`                  | `--shadow-xl`                    |
| `--shadow64`                  | `--shadow-2xl`                   |

### Brand ramp

Use exactly the [Tailwind color scale](https://tailwindcss.com/docs/colors): `50`, `100`, `200`, `300`, `400`, `500`, `600`, `700`, `800`, `900`, `950`. No intermediate labels. `brand` is a [custom palette name](https://tailwindcss.com/docs/colors#customizing-your-colors), not a built-in Tailwind hue.

This starting map reverses Fluent's 16-step numbering, keeps the two endpoints, and puts the current light-mode accent at `500`. It keeps steps such as `60` and `110` that the current theme uses often. The old colors in the table are candidates, not final ramp values. Where there is no direct map, choose a shade for each affected role and check contrast and state differences in both modes. Do not automatically replace each missing step with the nearest number.

| Before                | After                                            |
| --------------------- | ------------------------------------------------ |
| `--colorBrandRamp160` | `--color-brand-50`                               |
| `--colorBrandRamp150` | `--color-brand-100`                              |
| `--colorBrandRamp140` | No direct map; review the light-mode tint border |
| `--colorBrandRamp130` | `--color-brand-200`                              |
| `--colorBrandRamp120` | No direct map; no current reads in the theme     |
| `--colorBrandRamp110` | `--color-brand-300`                              |
| `--colorBrandRamp100` | `--color-brand-400`                              |
| `--colorBrandRamp90`  | No direct map; review dark-mode pressed colors   |
| `--colorBrandRamp80`  | `--color-brand-500`                              |
| `--colorBrandRamp70`  | `--color-brand-600`                              |
| `--colorBrandRamp60`  | `--color-brand-700`                              |
| `--colorBrandRamp50`  | No direct map; review the dark-mode tint border  |
| `--colorBrandRamp40`  | `--color-brand-800`                              |
| `--colorBrandRamp30`  | No direct map; review light-mode pressed text    |
| `--colorBrandRamp20`  | `--color-brand-900`                              |
| `--colorBrandRamp10`  | `--color-brand-950`                              |

### Focus and links

Tailwind styles focus with [rings](https://tailwindcss.com/docs/box-shadow#adding-a-ring), [outline colors](https://tailwindcss.com/docs/outline-color), and [focus variants](https://tailwindcss.com/docs/hover-focus-and-other-states#hover-focus-and-active). Keep the usual focus ring and its contrasting companion separate. For links, Tailwind uses ordinary [text color](https://tailwindcss.com/docs/color) utilities and state variants, not a separate link palette. Reuse shared text roles when the current link default is already an alias. `selected` does not mean `visited`.

| Before                                  | After                             |
| --------------------------------------- | --------------------------------- |
| `--colorStrokeFocus1`                   | `--color-focus-ring-companion`    |
| `--colorStrokeFocus2`                   | `--color-focus-ring`              |
| `--colorBrandForegroundLink`            | `--color-text-link-brand`         |
| `--colorBrandForegroundLinkHover`       | `--color-text-link-brand-hover`   |
| `--colorBrandForegroundLinkPressed`     | `--color-text-link-brand-pressed` |
| `--colorBrandForegroundLinkSelected`    | Reuse `--color-text-link-brand`   |
| `--colorNeutralForeground2Link`         | Reuse `--color-text-muted`        |
| `--colorNeutralForeground2LinkHover`    | Reuse `--color-text`              |
| `--colorNeutralForeground2LinkPressed`  | Reuse `--color-text`              |
| `--colorNeutralForeground2LinkSelected` | Reuse `--color-text`              |

### Text colors

Tailwind's [text color](https://tailwindcss.com/docs/color) uses palette shades, for example `text-gray-900` for strong text and `text-gray-600` for quieter text. A [dark-mode variant](https://tailwindcss.com/docs/dark-mode) can pick another shade. Fluent can choose those values in its theme and expose a few shared roles for text and icons. Use `text` rather than `neutral-foreground`; `neutral` is a Tailwind palette name, not a text role.

The rows marked **Reuse** do not need another declaration. Use the same token for unchanged interaction colors, and pick a different role or shade only when the state changes the color. That follows Tailwind's [state variants](https://tailwindcss.com/docs/hover-focus-and-other-states) more closely than storing a color for every state.

| Before                                   | After                               |
| ---------------------------------------- | ----------------------------------- |
| `--colorNeutralForeground1`              | `--color-text`                      |
| `--colorNeutralForeground1Hover`         | Reuse `--color-text`                |
| `--colorNeutralForeground1Pressed`       | Reuse `--color-text`                |
| `--colorNeutralForeground1Selected`      | Reuse `--color-text`                |
| `--colorNeutralForeground1Static`        | `--color-text-static-dark`          |
| `--colorNeutralForeground2`              | `--color-text-muted`                |
| `--colorNeutralForeground2Hover`         | Reuse `--color-text`                |
| `--colorNeutralForeground2Pressed`       | Reuse `--color-text`                |
| `--colorNeutralForeground2Selected`      | Reuse `--color-text`                |
| `--colorNeutralForeground2BrandHover`    | Reuse `--color-text-intent-brand`   |
| `--colorNeutralForeground2BrandPressed`  | `--color-text-intent-brand-pressed` |
| `--colorNeutralForeground2BrandSelected` | Reuse `--color-text-intent-brand`   |
| `--colorNeutralForeground3`              | `--color-text-subtle`               |
| `--colorNeutralForeground3Hover`         | Reuse `--color-text-muted`          |
| `--colorNeutralForeground3Pressed`       | Reuse `--color-text-muted`          |
| `--colorNeutralForeground3Selected`      | Reuse `--color-text-muted`          |
| `--colorNeutralForeground4`              | `--color-text-faint`                |
| `--colorNeutralForegroundInverted`       | `--color-text-inverse`              |
| `--colorNeutralForegroundStaticInverted` | Reuse fixed `--color-white`         |

### Background colors

Tailwind calls this [background color](https://tailwindcss.com/docs/background-color). Classes like `bg-white` and `bg-gray-100` use the shared palette; there is no stock `surface` scale. Use `--color-background` for the default role, then keep numbers for the other existing roles until we can fold them into fewer recipes. The numbers are not shade steps: background 6 is lighter than background 1 in dark mode.

Tailwind's `bg-transparent` is the CSS keyword `transparent`, not a theme variable. Use the keyword where the preview is already fully transparent by default. Keep distinct interaction colors where needed. Whether to use [color opacity](https://tailwindcss.com/docs/colors#adjusting-opacity) on some interactions is a separate choice.

| Before                                 | After                                |
| -------------------------------------- | ------------------------------------ |
| `--colorNeutralBackground1`            | `--color-background-1`               |
| `--colorNeutralBackground1Hover`       | `--color-background-1-hover`         |
| `--colorNeutralBackground1Pressed`     | `--color-background-1-pressed`       |
| `--colorNeutralBackground1Selected`    | `--color-background-1-selected`      |
| `--colorNeutralBackground2`            | `--color-background-2`               |
| `--colorNeutralBackground2Hover`       | `--color-background-2-hover`         |
| `--colorNeutralBackground2Pressed`     | `--color-background-2-pressed`       |
| `--colorNeutralBackground2Selected`    | `--color-background-2-selected`      |
| `--colorNeutralBackground3`            | `--color-background-3`               |
| `--colorNeutralBackground3Hover`       | `--color-background-3-hover`         |
| `--colorNeutralBackground3Pressed`     | `--color-background-3-pressed`       |
| `--colorNeutralBackground3Selected`    | `--color-background-3-selected`      |
| `--colorNeutralBackground4`            | `--color-background-4`               |
| `--colorNeutralBackground4Hover`       | `--color-background-4-hover`         |
| `--colorNeutralBackground4Pressed`     | `--color-background-4-pressed`       |
| `--colorNeutralBackground4Selected`    | `--color-background-4-selected`      |
| `--colorNeutralBackground5`            | `--color-background-5`               |
| `--colorNeutralBackground6`            | `--color-background-6`               |
| `--colorSubtleBackground`              | CSS `transparent`                    |
| `--colorSubtleBackgroundHover`         | `--color-background-subtle-hover`    |
| `--colorSubtleBackgroundPressed`       | `--color-background-subtle-pressed`  |
| `--colorSubtleBackgroundSelected`      | `--color-background-subtle-selected` |
| `--colorTransparentBackground`         | CSS `transparent`                    |
| `--colorTransparentBackgroundHover`    | CSS `transparent`                    |
| `--colorTransparentBackgroundPressed`  | CSS `transparent`                    |
| `--colorTransparentBackgroundSelected` | CSS `transparent`                    |
| `--colorBackgroundOverlay`             | `--color-background-backdrop`        |

### Border colors

Tailwind's [border color](https://tailwindcss.com/docs/border-color) utilities use palette shades such as `border-gray-200` or keywords such as `border-transparent`. Use `border` for these shared roles instead of `stroke`, which Tailwind uses for [SVG paint](https://tailwindcss.com/docs/stroke). Use `strong` in place of `Accessible`: it describes a more visible edge without promising contrast on every background.

| Before                                   | After                            |
| ---------------------------------------- | -------------------------------- |
| `--colorNeutralStroke1`                  | `--color-border`                 |
| `--colorNeutralStroke1Hover`             | `--color-border-hover`           |
| `--colorNeutralStroke1Pressed`           | `--color-border-pressed`         |
| `--colorNeutralStroke1Selected`          | `--color-border-selected`        |
| `--colorNeutralStroke2`                  | `--color-border-2`               |
| `--colorNeutralStroke3`                  | `--color-border-3`               |
| `--colorNeutralStrokeAccessible`         | `--color-border-strong`          |
| `--colorNeutralStrokeAccessibleHover`    | `--color-border-strong-hover`    |
| `--colorNeutralStrokeAccessiblePressed`  | `--color-border-strong-pressed`  |
| `--colorNeutralStrokeAccessibleSelected` | `--color-border-strong-selected` |
| `--colorTransparentStroke`               | CSS `transparent`                |

### Disabled state

Tailwind shows [applying opacity in the disabled state](https://tailwindcss.com/docs/opacity#applying-conditionally). Try one Fluent setting such as `--opacity-disabled` instead of maintaining three disabled colors. It is not a stock Tailwind variable and has no proposed value yet. Test where opacity should apply so focus cues remain visible and forced-colors mode still distinguishes disabled controls. Do not change keyboard or disabled behavior.

| Before                             | After                                      |
| ---------------------------------- | ------------------------------------------ |
| `--colorNeutralForegroundDisabled` | No direct map; try shared disabled opacity |
| `--colorNeutralBackgroundDisabled` | No direct map; try shared disabled opacity |
| `--colorNeutralStrokeDisabled`     | No direct map; try shared disabled opacity |

### Brand roles

Tailwind uses the same [custom color palette](https://tailwindcss.com/docs/colors#customizing-your-colors) for `text-*`, `bg-*`, and `border-*`. For example, `bg-brand-500` could choose a shade directly, and `hover:bg-brand-600` could change it on hover. Fluent's intent roles let a theme make those decisions instead of requiring a shade choice at every use. Keep the roles for text and borders on a strong brand background separate from the background itself.

| Before                                   | After                                             |
| ---------------------------------------- | ------------------------------------------------- |
| `--colorNeutralForegroundOnBrand`        | `--color-text-on-brand`                           |
| `--colorNeutralStrokeOnBrand`            | `--color-border-on-brand`                         |
| `--colorNeutralStrokeOnBrand2`           | `--color-border-on-brand-static`                  |
| `--colorBrandForeground1`                | `--color-text-intent-brand`                       |
| `--colorBrandForeground2`                | `--color-text-intent-brand-2`                     |
| `--colorBrandForeground2Hover`           | `--color-text-intent-brand-2-hover`               |
| `--colorBrandForeground2Pressed`         | `--color-text-intent-brand-2-pressed`             |
| `--colorCompoundBrandForeground1`        | `--color-text-intent-brand-control`               |
| `--colorCompoundBrandForeground1Hover`   | `--color-text-intent-brand-control-hover`         |
| `--colorCompoundBrandForeground1Pressed` | `--color-text-intent-brand-control-pressed`       |
| `--colorBrandBackground`                 | `--color-background-intent-brand-solid`           |
| `--colorBrandBackgroundHover`            | `--color-background-intent-brand-solid-hover`     |
| `--colorBrandBackgroundPressed`          | `--color-background-intent-brand-solid-pressed`   |
| `--colorBrandBackgroundSelected`         | `--color-background-intent-brand-solid-selected`  |
| `--colorBrandBackground2`                | `--color-background-intent-brand-tint`            |
| `--colorBrandBackground2Hover`           | `--color-background-intent-brand-tint-hover`      |
| `--colorBrandBackground2Pressed`         | `--color-background-intent-brand-tint-pressed`    |
| `--colorCompoundBrandBackground`         | `--color-background-intent-brand-control`         |
| `--colorCompoundBrandBackgroundHover`    | `--color-background-intent-brand-control-hover`   |
| `--colorCompoundBrandBackgroundPressed`  | `--color-background-intent-brand-control-pressed` |
| `--colorBrandStroke1`                    | `--color-border-intent-brand-1`                   |
| `--colorBrandStroke2`                    | `--color-border-intent-brand-2`                   |
| `--colorCompoundBrandStroke`             | `--color-border-intent-brand-control`             |
| `--colorCompoundBrandStrokeHover`        | `--color-border-intent-brand-control-hover`       |
| `--colorCompoundBrandStrokePressed`      | `--color-border-intent-brand-control-pressed`     |

### Intent colors

Tailwind provides [palette colors](https://tailwindcss.com/docs/colors#using-color-utilities), not a built-in `success`, `warning`, or `danger` intent API. Use the spec's `intent` vocabulary and the same `background`, `text`, and `border` roles as above. Equal role numbers do not promise contrast as a pair. `BorderActive` describes an indicator such as a ring, not a Tailwind [`active:` variant](https://tailwindcss.com/docs/hover-focus-and-other-states#hover-focus-and-active). This map does not add `info` or `caution` colors.

| Before                             | After                                 |
| ---------------------------------- | ------------------------------------- |
| `--colorStatusSuccessBackground1`  | `--color-background-intent-success-1` |
| `--colorStatusSuccessBackground2`  | `--color-background-intent-success-2` |
| `--colorStatusSuccessBackground3`  | `--color-background-intent-success-3` |
| `--colorStatusSuccessForeground1`  | `--color-text-intent-success-1`       |
| `--colorStatusSuccessForeground2`  | `--color-text-intent-success-2`       |
| `--colorStatusSuccessForeground3`  | `--color-text-intent-success-3`       |
| `--colorStatusSuccessBorder1`      | `--color-border-intent-success-1`     |
| `--colorStatusSuccessBorder2`      | `--color-border-intent-success-2`     |
| `--colorStatusSuccessBorderActive` | `--color-indicator-intent-success`    |
| `--colorStatusWarningBackground1`  | `--color-background-intent-warning-1` |
| `--colorStatusWarningBackground2`  | `--color-background-intent-warning-2` |
| `--colorStatusWarningBackground3`  | `--color-background-intent-warning-3` |
| `--colorStatusWarningForeground1`  | `--color-text-intent-warning-1`       |
| `--colorStatusWarningForeground2`  | `--color-text-intent-warning-2`       |
| `--colorStatusWarningForeground3`  | `--color-text-intent-warning-3`       |
| `--colorStatusWarningBorder1`      | `--color-border-intent-warning-1`     |
| `--colorStatusWarningBorder2`      | `--color-border-intent-warning-2`     |
| `--colorStatusWarningBorderActive` | `--color-indicator-intent-warning`    |
| `--colorStatusDangerBackground1`   | `--color-background-intent-danger-1`  |
| `--colorStatusDangerBackground2`   | `--color-background-intent-danger-2`  |
| `--colorStatusDangerBackground3`   | `--color-background-intent-danger-3`  |
| `--colorStatusDangerForeground1`   | `--color-text-intent-danger-1`        |
| `--colorStatusDangerForeground2`   | `--color-text-intent-danger-2`        |
| `--colorStatusDangerForeground3`   | `--color-text-intent-danger-3`        |
| `--colorStatusDangerBorder1`       | `--color-border-intent-danger-1`      |
| `--colorStatusDangerBorder2`       | `--color-border-intent-danger-2`      |
| `--colorStatusDangerBorderActive`  | `--color-indicator-intent-danger`     |

### Named hue roles

Tailwind's [color palettes](https://tailwindcss.com/docs/colors) name fixed shades, such as `--color-red-200`. Keep `palette-<hue>` in the role names below because they can pick different shades by mode. For example, a Badge can select a red background and text without taking on the `danger` intent. Where a role needs no independent override, a later recipe can select shades directly.

| Before                                 | After                                      |
| -------------------------------------- | ------------------------------------------ |
| `--colorPaletteBerryBackground1`       | `--color-background-palette-berry-1`       |
| `--colorPaletteBerryBackground2`       | `--color-background-palette-berry-2`       |
| `--colorPaletteBerryBackground3`       | `--color-background-palette-berry-3`       |
| `--colorPaletteBerryForeground1`       | `--color-text-palette-berry-1`             |
| `--colorPaletteBerryForeground2`       | `--color-text-palette-berry-2`             |
| `--colorPaletteBerryForeground3`       | `--color-text-palette-berry-3`             |
| `--colorPaletteBerryBorder1`           | `--color-border-palette-berry-1`           |
| `--colorPaletteBerryBorder2`           | `--color-border-palette-berry-2`           |
| `--colorPaletteBerryBorderActive`      | `--color-indicator-palette-berry`          |
| `--colorPaletteDarkOrangeBackground1`  | `--color-background-palette-dark-orange-1` |
| `--colorPaletteDarkOrangeBackground2`  | `--color-background-palette-dark-orange-2` |
| `--colorPaletteDarkOrangeBackground3`  | `--color-background-palette-dark-orange-3` |
| `--colorPaletteDarkOrangeForeground1`  | `--color-text-palette-dark-orange-1`       |
| `--colorPaletteDarkOrangeForeground2`  | `--color-text-palette-dark-orange-2`       |
| `--colorPaletteDarkOrangeForeground3`  | `--color-text-palette-dark-orange-3`       |
| `--colorPaletteDarkOrangeBorder1`      | `--color-border-palette-dark-orange-1`     |
| `--colorPaletteDarkOrangeBorder2`      | `--color-border-palette-dark-orange-2`     |
| `--colorPaletteDarkOrangeBorderActive` | `--color-indicator-palette-dark-orange`    |
| `--colorPaletteGreenBackground1`       | `--color-background-palette-green-1`       |
| `--colorPaletteGreenBackground2`       | `--color-background-palette-green-2`       |
| `--colorPaletteGreenBackground3`       | `--color-background-palette-green-3`       |
| `--colorPaletteGreenForeground1`       | `--color-text-palette-green-1`             |
| `--colorPaletteGreenForeground2`       | `--color-text-palette-green-2`             |
| `--colorPaletteGreenForeground3`       | `--color-text-palette-green-3`             |
| `--colorPaletteGreenBorder1`           | `--color-border-palette-green-1`           |
| `--colorPaletteGreenBorder2`           | `--color-border-palette-green-2`           |
| `--colorPaletteGreenBorderActive`      | `--color-indicator-palette-green`          |
| `--colorPaletteLightGreenBackground1`  | `--color-background-palette-light-green-1` |
| `--colorPaletteLightGreenBackground2`  | `--color-background-palette-light-green-2` |
| `--colorPaletteLightGreenBackground3`  | `--color-background-palette-light-green-3` |
| `--colorPaletteLightGreenForeground1`  | `--color-text-palette-light-green-1`       |
| `--colorPaletteLightGreenForeground2`  | `--color-text-palette-light-green-2`       |
| `--colorPaletteLightGreenForeground3`  | `--color-text-palette-light-green-3`       |
| `--colorPaletteLightGreenBorder1`      | `--color-border-palette-light-green-1`     |
| `--colorPaletteLightGreenBorder2`      | `--color-border-palette-light-green-2`     |
| `--colorPaletteLightGreenBorderActive` | `--color-indicator-palette-light-green`    |
| `--colorPaletteMarigoldBackground1`    | `--color-background-palette-marigold-1`    |
| `--colorPaletteMarigoldBackground2`    | `--color-background-palette-marigold-2`    |
| `--colorPaletteMarigoldBackground3`    | `--color-background-palette-marigold-3`    |
| `--colorPaletteMarigoldForeground1`    | `--color-text-palette-marigold-1`          |
| `--colorPaletteMarigoldForeground2`    | `--color-text-palette-marigold-2`          |
| `--colorPaletteMarigoldForeground3`    | `--color-text-palette-marigold-3`          |
| `--colorPaletteMarigoldBorder1`        | `--color-border-palette-marigold-1`        |
| `--colorPaletteMarigoldBorder2`        | `--color-border-palette-marigold-2`        |
| `--colorPaletteMarigoldBorderActive`   | `--color-indicator-palette-marigold`       |
| `--colorPaletteRedBackground1`         | `--color-background-palette-red-1`         |
| `--colorPaletteRedBackground2`         | `--color-background-palette-red-2`         |
| `--colorPaletteRedBackground3`         | `--color-background-palette-red-3`         |
| `--colorPaletteRedForeground1`         | `--color-text-palette-red-1`               |
| `--colorPaletteRedForeground2`         | `--color-text-palette-red-2`               |
| `--colorPaletteRedForeground3`         | `--color-text-palette-red-3`               |
| `--colorPaletteRedBorder1`             | `--color-border-palette-red-1`             |
| `--colorPaletteRedBorder2`             | `--color-border-palette-red-2`             |
| `--colorPaletteRedBorderActive`        | `--color-indicator-palette-red`            |
| `--colorPaletteYellowBackground1`      | `--color-background-palette-yellow-1`      |
| `--colorPaletteYellowBackground2`      | `--color-background-palette-yellow-2`      |
| `--colorPaletteYellowBackground3`      | `--color-background-palette-yellow-3`      |
| `--colorPaletteYellowForeground1`      | `--color-text-palette-yellow-1`            |
| `--colorPaletteYellowForeground2`      | `--color-text-palette-yellow-2`            |
| `--colorPaletteYellowForeground3`      | `--color-text-palette-yellow-3`            |
| `--colorPaletteYellowBorder1`          | `--color-border-palette-yellow-1`          |
| `--colorPaletteYellowBorder2`          | `--color-border-palette-yellow-2`          |
| `--colorPaletteYellowBorderActive`     | `--color-indicator-palette-yellow`         |

### Persona hues

Tailwind's [dark-mode color variants](https://tailwindcss.com/docs/colors#targeting-dark-mode) use different shades for light and dark. Keep that distinction for Avatar's background, initials or icon, and activity indicator. The current blue background and text exchange shades in dark mode, so a single fixed `--color-blue-<shade>` cannot replace either role.

| Before                                 | After                                     |
| -------------------------------------- | ----------------------------------------- |
| `--colorPaletteAnchorBackground2`      | `--color-background-palette-anchor-2`     |
| `--colorPaletteAnchorForeground2`      | `--color-text-palette-anchor-2`           |
| `--colorPaletteAnchorBorderActive`     | `--color-indicator-palette-anchor`        |
| `--colorPaletteBeigeBackground2`       | `--color-background-palette-beige-2`      |
| `--colorPaletteBeigeForeground2`       | `--color-text-palette-beige-2`            |
| `--colorPaletteBeigeBorderActive`      | `--color-indicator-palette-beige`         |
| `--colorPaletteBlueBackground2`        | `--color-background-palette-blue-2`       |
| `--colorPaletteBlueForeground2`        | `--color-text-palette-blue-2`             |
| `--colorPaletteBlueBorderActive`       | `--color-indicator-palette-blue`          |
| `--colorPaletteBrassBackground2`       | `--color-background-palette-brass-2`      |
| `--colorPaletteBrassForeground2`       | `--color-text-palette-brass-2`            |
| `--colorPaletteBrassBorderActive`      | `--color-indicator-palette-brass`         |
| `--colorPaletteBrownBackground2`       | `--color-background-palette-brown-2`      |
| `--colorPaletteBrownForeground2`       | `--color-text-palette-brown-2`            |
| `--colorPaletteBrownBorderActive`      | `--color-indicator-palette-brown`         |
| `--colorPaletteCornflowerBackground2`  | `--color-background-palette-cornflower-2` |
| `--colorPaletteCornflowerForeground2`  | `--color-text-palette-cornflower-2`       |
| `--colorPaletteCornflowerBorderActive` | `--color-indicator-palette-cornflower`    |
| `--colorPaletteCranberryBackground2`   | `--color-background-palette-cranberry-2`  |
| `--colorPaletteCranberryForeground2`   | `--color-text-palette-cranberry-2`        |
| `--colorPaletteCranberryBorderActive`  | `--color-indicator-palette-cranberry`     |
| `--colorPaletteDarkGreenBackground2`   | `--color-background-palette-dark-green-2` |
| `--colorPaletteDarkGreenForeground2`   | `--color-text-palette-dark-green-2`       |
| `--colorPaletteDarkGreenBorderActive`  | `--color-indicator-palette-dark-green`    |
| `--colorPaletteDarkRedBackground2`     | `--color-background-palette-dark-red-2`   |
| `--colorPaletteDarkRedForeground2`     | `--color-text-palette-dark-red-2`         |
| `--colorPaletteDarkRedBorderActive`    | `--color-indicator-palette-dark-red`      |
| `--colorPaletteForestBackground2`      | `--color-background-palette-forest-2`     |
| `--colorPaletteForestForeground2`      | `--color-text-palette-forest-2`           |
| `--colorPaletteForestBorderActive`     | `--color-indicator-palette-forest`        |
| `--colorPaletteGoldBackground2`        | `--color-background-palette-gold-2`       |
| `--colorPaletteGoldForeground2`        | `--color-text-palette-gold-2`             |
| `--colorPaletteGoldBorderActive`       | `--color-indicator-palette-gold`          |
| `--colorPaletteGrapeBackground2`       | `--color-background-palette-grape-2`      |
| `--colorPaletteGrapeForeground2`       | `--color-text-palette-grape-2`            |
| `--colorPaletteGrapeBorderActive`      | `--color-indicator-palette-grape`         |
| `--colorPaletteLavenderBackground2`    | `--color-background-palette-lavender-2`   |
| `--colorPaletteLavenderForeground2`    | `--color-text-palette-lavender-2`         |
| `--colorPaletteLavenderBorderActive`   | `--color-indicator-palette-lavender`      |
| `--colorPaletteLightTealBackground2`   | `--color-background-palette-light-teal-2` |
| `--colorPaletteLightTealForeground2`   | `--color-text-palette-light-teal-2`       |
| `--colorPaletteLightTealBorderActive`  | `--color-indicator-palette-light-teal`    |
| `--colorPaletteLilacBackground2`       | `--color-background-palette-lilac-2`      |
| `--colorPaletteLilacForeground2`       | `--color-text-palette-lilac-2`            |
| `--colorPaletteLilacBorderActive`      | `--color-indicator-palette-lilac`         |
| `--colorPaletteMagentaBackground2`     | `--color-background-palette-magenta-2`    |
| `--colorPaletteMagentaForeground2`     | `--color-text-palette-magenta-2`          |
| `--colorPaletteMagentaBorderActive`    | `--color-indicator-palette-magenta`       |
| `--colorPaletteMinkBackground2`        | `--color-background-palette-mink-2`       |
| `--colorPaletteMinkForeground2`        | `--color-text-palette-mink-2`             |
| `--colorPaletteMinkBorderActive`       | `--color-indicator-palette-mink`          |
| `--colorPaletteNavyBackground2`        | `--color-background-palette-navy-2`       |
| `--colorPaletteNavyForeground2`        | `--color-text-palette-navy-2`             |
| `--colorPaletteNavyBorderActive`       | `--color-indicator-palette-navy`          |
| `--colorPalettePeachBackground2`       | `--color-background-palette-peach-2`      |
| `--colorPalettePeachForeground2`       | `--color-text-palette-peach-2`            |
| `--colorPalettePeachBorderActive`      | `--color-indicator-palette-peach`         |
| `--colorPalettePinkBackground2`        | `--color-background-palette-pink-2`       |
| `--colorPalettePinkForeground2`        | `--color-text-palette-pink-2`             |
| `--colorPalettePinkBorderActive`       | `--color-indicator-palette-pink`          |
| `--colorPalettePlatinumBackground2`    | `--color-background-palette-platinum-2`   |
| `--colorPalettePlatinumForeground2`    | `--color-text-palette-platinum-2`         |
| `--colorPalettePlatinumBorderActive`   | `--color-indicator-palette-platinum`      |
| `--colorPalettePlumBackground2`        | `--color-background-palette-plum-2`       |
| `--colorPalettePlumForeground2`        | `--color-text-palette-plum-2`             |
| `--colorPalettePlumBorderActive`       | `--color-indicator-palette-plum`          |
| `--colorPalettePumpkinBackground2`     | `--color-background-palette-pumpkin-2`    |
| `--colorPalettePumpkinForeground2`     | `--color-text-palette-pumpkin-2`          |
| `--colorPalettePumpkinBorderActive`    | `--color-indicator-palette-pumpkin`       |
| `--colorPalettePurpleBackground2`      | `--color-background-palette-purple-2`     |
| `--colorPalettePurpleForeground2`      | `--color-text-palette-purple-2`           |
| `--colorPalettePurpleBorderActive`     | `--color-indicator-palette-purple`        |
| `--colorPaletteRoyalBlueBackground2`   | `--color-background-palette-royal-blue-2` |
| `--colorPaletteRoyalBlueForeground2`   | `--color-text-palette-royal-blue-2`       |
| `--colorPaletteRoyalBlueBorderActive`  | `--color-indicator-palette-royal-blue`    |
| `--colorPaletteSeafoamBackground2`     | `--color-background-palette-seafoam-2`    |
| `--colorPaletteSeafoamForeground2`     | `--color-text-palette-seafoam-2`          |
| `--colorPaletteSeafoamBorderActive`    | `--color-indicator-palette-seafoam`       |
| `--colorPaletteSteelBackground2`       | `--color-background-palette-steel-2`      |
| `--colorPaletteSteelForeground2`       | `--color-text-palette-steel-2`            |
| `--colorPaletteSteelBorderActive`      | `--color-indicator-palette-steel`         |
| `--colorPaletteTealBackground2`        | `--color-background-palette-teal-2`       |
| `--colorPaletteTealForeground2`        | `--color-text-palette-teal-2`             |
| `--colorPaletteTealBorderActive`       | `--color-indicator-palette-teal`          |

## If we revisit this study

- **Validate visual changes:** Review the eleven brand shades, shared spacing input, and disabled opacity in both modes. Removing a token can also remove an independent theme override, even if the defaults were the same.
- **Inherited intent:** A later scope could bind `--color-text-intent` to the chosen palette. CSS [resolves a custom property reference where it is declared](https://tailwindcss.com/docs/theme#referencing-other-variables). A child that changes a shade alone does not recalculate an inherited alias. Define role bindings at the scopes that change them.
- **Coexistence with Tailwind:** A reused [theme variable name](https://tailwindcss.com/docs/theme#using-your-theme-variables) such as `--text-sm` can affect Tailwind utilities inside the Fluent theme. CSS Modules scope class names, not custom properties. If both systems need independent values in the same subtree, keep the syntax but use a prefix for shared Fluent tokens, such as `--fluent-text-sm`.
- **Legacy compatibility:** Start a separate v9 map with the [token changelog](./library/src/TOKEN_CHANGELOG.md). For example, v9 `--borderRadiusMedium` first becomes `--borderRadiusM`, which this draft maps to `--radius-sm`. Report old values that have no direct map rather than silently collapsing independent overrides.
