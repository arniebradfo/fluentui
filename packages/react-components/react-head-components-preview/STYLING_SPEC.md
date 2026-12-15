# Level 3 requirements: visual dimensions

Working draft. Candidate values and open questions are not final.

## Goal

A **dimension** is a shared choice about one aspect of a component's visuals. Make many useful combinations possible with a small, predictable set of prop values and CSS custom properties. A primary button and an outlined input should be able to use the same intent and size without looking or behaving alike.

This work is for the Level 3 CSS Modules preview. Use [Level 2](./CHANGELOG.md#level-2-css-simplification) as the comparison point. Keep the React components and their existing behavior, including keyboard interaction, focus, and accessibility. Do not port the reference library's HTML API or Tailwind classes.

## Dimensions

- **Intent** (`intent`): Chooses the semantic palette. Use the same top-level prop across components, including MessageBar. Setting an intent creates a scoped palette, or **sub-theme**. Descendants inherit the nearest intent unless they set their own. Without a scoped intent, use the base theme.
  - `info`: Grayscle Informational.
  - `brand`: Accent Uses the theme's brand palette.
  - `success`: Green Positive result or confirmation.
  - `caution`: Yellow (maybe not)
  - `warning`: Orange Caution or attention needed.
  - `danger`: Red (not `error`): Error or destructive action.
- **Appearance** (`appearance`): Chooses how a component uses the palette, not its hue or size. The following values are candidates for the shared vocabulary unless marked as the default. Maybe there are different appearances for different components
  - `secondary` (default): The component's standard look. There is no value named `default`. Its possible that we have a lot of appearances or combos of them because each component may not be able to uniformly support all or even a subset.
  - `primary`: Strong emphasis.
  - `outline`: Emphasis through a visible border.
  - `subtle`: Low emphasis.
  - `transparent`: No background fill at rest.
  - `tint`: Lightly colored background.
  - `filled-ligher` - inputs, cards? (or should it just be a bg color setting manually?)
  - `filled-darker` - same
- **Size** (`size`): Sets component scale, such as height, padding, text, and icon size. Whether size inherits is open.
  - `small`
  - `medium`
  - `large`
- **Interaction state**: Comes from the component and the browser. Do not add a public `state` prop.
  - **Rest**: Base styling with no hover or press.
  - **Hover**: While the pointer is over the component.
  - **Pressed**: While the component is being activated, not a persistent toggle state.
  - **Selected**: Persistent selection where the component supports it. A selected item can still be hovered, pressed, or focused.
  - `selected` boolean
- Shape
  - `square`
  - `round`
  - `circular` (maybe `pill` is better - research industry convention?)
- Inverted - `inverted` mode from light to dark?
- Primary / On Intent / Solid / Knockout - another "sub-theme" but may not be worth it - like a primary button, but the whole UI from that point downwards - would be like white foreground (or dark depending on the primary color contrast) This would be for teaching Popover and other Button like elements only. Teaching Popover could just use the intent="primary" sub-theme. A **solid intent surface** is a possible shared pattern, also called a knockout or primary surface. It uses a strong intent background and a contrasting foreground, often white or black. A primary Button may only need the colors for itself. A solid TeachingPopover may need text, icons, and nested controls to adapt to the surface. Decide whether this is an appearance recipe, an inheritable surface setting, or both. It is not a new intent or a switch to the opposite mode. Check contrast in both modes, including focus and controls on the solid surface.

### Shared requirements

- **API:** Expose visual choices as ordinary component props, not a `visual` object or a utility class API.
- **Component support:** Normalize names and meanings, but map each component case by case. Not every component needs every option. For example, `secondary` can keep the normal frame of an input and the normal fill of a button. An Avatar's exact diameter and named identity color need not become density and intent.
- **Independence:** Changing intent must not resize a control. Changing size must not change its emphasis. Reuse CSS color and geometry roles that mean the same thing instead of defining a variable for every combination.
- **Behavior:** Keep existing state and semantics. For example, keep Checkbox's `checked` prop, including `checked="mixed"` where supported. Do not use `selected` as a styling flag for checked controls.

### Open design questions

- **Intent vocabulary:** Choose between `error` and `danger`. Map existing values such as Badge's `informative`, `severe`, and `warning` without silently changing their meaning.
- **Intent scopes:** Decide how to set intent on a layout container and how a nested scope returns to the base palette. A closer intent should win without affecting siblings or switching light and dark modes. Check overlays whose DOM placement differs from their React parent.
- **MessageBar:** Decide what happens when MessageBar has no local `intent` inside a sub-theme. An inherited palette must not accidentally change announcement priority or make a message look like a different severity from its icon.
- **Size inheritance:** If size inherits, an explicit `medium` should override an inherited `small`. Decide how this interacts with family defaults, such as Field size for Input.
- **Selection API:** Where selection is part of a component's behavior, decide whether it needs a public `selected` boolean or already gets selection from its parent.

### Default Props

- we should be able to set the default prop value for some of these appearances
- button.shape as circular by default for example

## Tokens

### Token Primitives

Okay, another goal here is to use the smallest number of tokens to produce the full suite of necessary variables. So we'll have primitive tokens that mix together in different ways to modify a final variable setting. Similarly to the primary goal of the dimensions for these appearance or visual properties of components, we want the smallest number of variables to produce the full set of required tokens. There could be that we're still setting required tokens at a base level, though, so you can override them if necessary with more specific colors. (We're going to try to make it work this way. However, it's possible that we might give up on this and just have or do it partially.)

**Example**
BG or other color and step vars are combined to make
BG1
BG1hover = BG1 + stepHover
BG2hover = BG2 + stepHover
FGAccent
FGAccentHover = FGAccent + stepHover

and other colors could be made ad-hoc by combining semantic primitives

### loosly tailwind naming conventions

... Maybe ...

### var ramps

sets of 10? or tshirt sizes? maybe copy tailwind again?
10 for all colors - based on tailwind, but named to fluent color names like plum or whatever

### Nested corner radii

Make the corner radius of an inset child predictable from the parent's radius and the space between their edges. Treat this as a geometry rule, not a new public dimension for now.

For regular circular corners with a uniform inset, a starting rule is `inner radius = max(0, outer radius - inset)`. That gives an inner radius of 8 px for a 12 px outer radius and 4 px inset. Define which edges measure the inset, how borders count, and what to do with uneven spacing or pill shapes before choosing a shared token or CSS rule.

## Review scenarios

- Put a primary Button, an outlined Input, and a tinted Badge in one intent scope. They should share a palette but keep distinct appearances. Nest a different intent and check that siblings keep the outer palette.
- Set intent on MessageBar and let its action buttons inherit it. Check the message icon and announcement as well as the colors.
- Compare a hovered selected Tab with a checked or mixed Checkbox. Keep their different behavior and semantics even if they reuse some state colors.
- Compare a primary Button and a solid TeachingPopover with a nested action in light and dark modes. If size inheritance is adopted, also check a `medium` override in a `small` scope.

## Then a "themer" app will help define a theme

- update color primitives
- update component default props
- show examples of most common components
