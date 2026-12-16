# Level 3 styling spec

Working draft. Candidate values and open questions are not final.

This is a prior art work for reference - https://github.com/coreai-microsoft/fluent-css

## Goals and scope

- **Visual combinations:** Make as many useful combinations as possible with a small, predictable set of prop values and CSS custom properties. A primary button and an outlined input can share an intent and size while keeping their own appearance and behavior.
- **Fluent v9 compatibility:** Stay reasonably compatible with Fluent React v9. Keep familiar props, values, and defaults where they still mean the same thing. Preserve component behavior, including keyboard interaction, focus, and accessibility. Document intentional differences rather than promising a drop-in replacement or pixel parity.
- **Scope:** This work is for the Level 3 CSS Modules preview. Use [Level 2](./CHANGELOG.md#level-2-css-simplification) as the comparison point. Do not port the reference library's HTML API or Tailwind classes.

## Dimensions

A **dimension** is a shared choice about one aspect of a component's visuals.

- **Intent** (`intent`): Chooses the semantic palette. Use the same top-level prop across components, including MessageBar. Setting an intent creates a scoped palette, or **sub-theme**. Descendants inherit the nearest intent unless they set their own. Without a scoped intent, use the base theme.
  - `info`: Grayscale for informational content.
  - `brand`: Uses the theme's brand accent.
  - `success`: Green for a positive result or confirmation.
  - `caution` (candidate): Yellow for caution. Decide whether this needs to be separate from `warning`.
  - `warning`: Orange for situations that need attention.
  - `danger`: Red for errors and destructive actions. `danger` is the shared name; whether to accept v9's `error` as an alias is open.
- **Appearance** (`appearance`): Chooses how a component uses the palette, not the hue or size. Components support the values that make sense for them. The list is provisional except for the `secondary` default.
  - `secondary` (default): The component's standard look. There is no value named `default`.
  - `primary`: Strong emphasis.
  - `outline`: Emphasis through a visible border.
  - `subtle`: Low emphasis.
  - `transparent`: No background fill at rest.
  - `tint`: A softly colored background.
  - `filled-lighter`, `filled-darker`: Candidate fills for inputs or cards. Decide whether to keep them as appearances or let a theme or caller set the surface color directly.
- **Size** (`size`): Sets component scale, such as height, padding, text, and icon size. Whether size inherits is open.
  - `small`
  - `medium`
  - `large`
- **Interaction state**: Comes from the component and the browser. Do not add a public `state` prop.
  - **Rest**: Base styling with no hover or press.
  - **Hover**: While the pointer is over the component.
  - **Pressed**: While the component is being activated, not a persistent toggle state.
  - **Selected**: Persistent selection where the component supports it. A selected item can still be hovered, pressed, or focused.
- **Shape** (`shape`, candidate): Controls the outline of the component. Use the same names for the same geometry where possible.
  - `square`: Square corners.
  - `round`: Rounded corners. Compare the name with v9's `rounded`.
  - `circular` or `pill`: Fully rounded. Check current usage before choosing a name, especially for controls that are not as wide as they are tall.

### Shared requirements

- **API:** Expose visual choices as ordinary component props, not a `visual` object or a utility class API.
- **Component support:** Normalize names and meanings, but map each component case by case. Not every component needs every option. For example, `secondary` can keep the normal frame of an input and the normal fill of a button. An Avatar's exact diameter and named identity color need not become density and intent.
- **Independence:** Changing intent must not resize a control. Changing size must not change its emphasis. Reuse CSS color and geometry roles that mean the same thing instead of defining a variable for every combination.
- **Behavior:** Keep existing state and semantics. For example, keep Checkbox's `checked` prop, including `checked="mixed"` where supported. Do not use `selected` as a styling flag for checked controls.

### Open design questions

- **Intent compatibility:** Decide whether to accept `error` as an alias for `danger` on components that use `error` in v9. Map existing values such as Badge's `informative`, `severe`, and `warning` without silently changing their meaning.
- **Intent scopes:** Decide how to set intent on a layout container and how a nested scope returns to the base palette. A closer intent should win without affecting siblings or switching light and dark modes. Check overlays whose DOM placement differs from their React parent.
- **MessageBar:** Decide what happens when MessageBar has no local `intent` inside a sub-theme. An inherited palette must not accidentally change announcement priority or make a message look like a different severity from its icon.
- **Size inheritance:** If size inherits, an explicit `medium` should override an inherited `small`. Decide how this interacts with family defaults, such as Field size for Input.
- **Selection API:** Where selection is part of a component's behavior, decide whether it needs a public `selected` boolean or already gets selection from its parent.

### ToggleButton: primary checked appearance

- Rename `isAccessible` to `primaryToggle`. The boolean requests a primary visual treatment when the toggle is checked; it does not change checked behavior or accessibility semantics.
- Make `primaryToggle={true}` mutually exclusive with `appearance="primary"`. Use `appearance="primary"` for a control that is primary at rest, or `primaryToggle` for one that becomes primary when checked.

### Theme defaults

Let a theme set selected defaults per component. For example, a theme could make Button's default `shape` `circular`. An explicit prop still takes precedence. Decide which props a theme can set.

## Surface treatments

- **Translucent interaction fills:** Consider translucent colors for states such as hover and press on appearances with no resting fill, such as `outline` and `transparent`. Decide whether `tint` can use the same treatment. Keep interactive Card state fills opaque so their colors do not depend on what is behind the card.
- **Inverted mode:** Consider an explicit way for a surface to use the opposite light or dark mode. Decide whether this stays a mode override or needs a shared prop across components.
- **Solid intent surface:** A candidate treatment, also called **on-intent**, **primary**, or **knockout**, that pairs a strong intent fill with a contrasting foreground. A primary Button may only need that pair for itself; a solid TeachingPopover may need its text, icons, and controls to adapt. Decide whether a shared appearance or an inheritable surface treatment is worth adding. Check foreground and focus contrast in both modes.
- **TeachingPopover alternative:** Try `intent="primary"` as a simpler sub-theme for reproducing its current Fluent styling. Treat this as an alternative to a general solid-surface API, not a decision to add `primary` to the shared intent vocabulary.

## Tokens

### Primitives and semantic tokens

- **Primitives** are inputs a theme can set, such as color ramps, resting surface steps, and adjustments for hover, press, and selection. Reuse these inputs instead of maintaining an independent value for every combination.
- **Semantic tokens** are the final values components use, such as a neutral surface fill or an accent foreground on hover. Derive them from primitives where the result works across the supported uses. Keep direct defaults and overrides where a recipe would make it harder to get the intended color or contrast. The design can use both derived and explicit values.

#### Example: derive state colors from resting steps

Suppose `BG1` and `BG2` start at 12 and 10 on an example dark-mode lightness scale. Shared adjustments could produce these outputs:

| Output        | Inputs                       | Example lightness |
| ------------- | ---------------------------- | ----------------- |
| `BG1Hover`    | `BG1` + hover step (`+6`)    | 18                |
| `BG2Hover`    | `BG2` + hover step (`+6`)    | 16                |
| `BG1Pressed`  | `BG1` + pressed step (`-3`)  | 9                 |
| `BG1Selected` | `BG1` + selected step (`+3`) | 15                |

The same approach can derive an accent foreground on hover from its resting color and a state adjustment. The example does not set the final values, select a color space, or require the same offset for every role. Compare the separation of stacked surfaces and the contrast of their text in both modes. A gap of two ramp steps is a candidate to test, not a guarantee of contrast.

### Rejected trial: shared brand foreground states

Experiment `9904c3c8c35291316fc377cb4e637635e7dbfc76` tried one brand foreground for each of rest, hover, pressed, and selected. The goal was to replace the numbered and neutral-to-brand foreground roles without changing the existing fills. The trial used brand ramp steps 70/80/40/60 in light mode and 110/120/110/120 in dark mode.

The light hover pair failed for normal text in Calendar and the selected subtle-circular Tab: ramp 80 on tint 150 gave **4.14:1**, below the **4.5:1** minimum. The revised pressed pair, ramp 40 on tint 130, passed at **6.52:1**. The hover color still passed for icons, so the trial kept resting ink on the labels and used the shared hover ink only on the icons. That exception defeated the goal of one foreground per state across surfaces.

The trial was reverted. Keep the existing foreground roles for now. Check text and icon contrast on the actual fill for every state in both modes before combining roles again.

### Naming and ramps

- Prefer existing Fluent token names and meanings, especially where the preview still shares them with v9. Keep theme overrides working where practical. Change tokens only as needed for a specific Level 3 goal and document how to migrate.
- Put size suffixes last. Use numeric counts for repeated `X`s, such as `2XS`, `2XL`, and `3XL`. Keep the existing spacing and radius values.
- Use `SMinus` and `MMinus` for spacing steps just below `S` and `M`.
- Use `XS` through `6XL` for font-size tokens. Keep the existing values and component props.
- Use `None` and `XS` through `2XL` for complete shadows and key geometry. Use `Near` and `Wide` for ambient geometry.
- Use the default pixel width as the suffix for stroke-width tokens: `--strokeWidth1` through `--strokeWidth4`.
- Use the current color ramps as the starting point. Do not require a new shade count or numbering scheme. Keep familiar Fluent palette names such as `plum`.
- Target `--colorBrandBackgroundSelected` for removal. Audit the checked ToggleButton and open MenuButton treatments that share [ButtonOnAppearance](./library/src/components/Button/ButtonOnAppearance.module.css), and settle their replacement colors before deleting the token.
- The [Tailwind token naming study](./TAILWIND_TOKEN_NAMING.md) is shelved. Its before-and-after tables are a reference, not the current naming plan.

### Optional v9 compatibility

Explore two opt-in ways to reuse existing Fluent v9 styles and themes. Keep both separate from the default Level 3 theme.

- **Legacy token map:** Map old v9 token names to equivalent Level 3 tokens, using the [CSS token changelog](./library/src/TOKEN_CHANGELOG.md) as a starting point. Consider CSS aliases for styles that read the old names. Document tokens with no safe equivalent.
- **Theme conversion utility:** Try converting a v9 JavaScript `Theme` object into CSS custom property overrides for a Level 3 theme. Reuse the token map where possible and report values the utility cannot carry over.

### Nested corner radii

Make the corner radius of an inset child predictable from the parent's radius and the space between their edges. Treat this as a geometry rule, not a new public dimension for now.

For regular circular corners with a uniform inset, a starting rule is `inner radius = max(0, outer radius - inset)`. That gives an inner radius of 8 px for a 12 px outer radius and 4 px inset. Define which edges measure the inset, how borders count, and what to do with uneven spacing or pill shapes before choosing a shared token or CSS rule.

## Review scenarios

- Put a primary Button, an outlined Input, and a tinted Badge in one intent scope. They should share a palette but keep distinct appearances. Nest a different intent and check that siblings keep the outer palette.
- Set intent on MessageBar and let its action buttons inherit it. Check the message icon and announcement as well as the colors.
- Compare a hovered selected Tab with a checked or mixed Checkbox. Keep their different behavior and semantics even if they reuse some state colors.
- Compare a primary Button and a solid TeachingPopover with a nested action in light and dark modes. If size inheritance is adopted, also check a `medium` override in a `small` scope.
- Compare translucent hover on an outlined control with the opaque hover fill of an interactive Card. Check readability on the surfaces each supports.

## Theme editor

A future theme editor should let people adjust color primitives and component prop defaults, then see the results on common components and the docs as a whole, and save/export the theme
