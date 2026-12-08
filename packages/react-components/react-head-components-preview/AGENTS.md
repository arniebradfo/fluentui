# React Head Components Preview

## Theme and mode

- A **theme** defines the design on top of the base styles and tokens. It can
  change colors, typography, spacing, radii, stroke widths, and motion. Each
  theme supports both light and dark modes.
- A **mode** selects the light or dark palette of the same theme. The `system`
  setting follows the OS preference and resolves to one of those modes.
- Say **light mode** and **dark mode**, not "light theme" or "dark theme".
  An inverted overlay selects the opposite mode, not a different theme.

## CSS names

- Use `fui-` for preview-owned cascade layers and global CSS classes, and
  `--fui-` for internal component properties. Keep shared design token names
  and properties supplied by headless unchanged.

## Public props

- When renaming a prop, keep its option names and default behavior unless the
  request changes them. For a backwards-compatible rename, keep the old prop
  as a deprecated alias. Prefer the new prop when both are set.

## Fix shared issues at the source

- Trace the defect to the token, shared CSS recipe, or component that owns it.
  Fix it there, not where the symptom first appears.
- Do not add a component-specific workaround for a shared defect. If the fix
  is out of scope, leave the shared behavior as-is. Put a short TODO next to
  the source with the affected state and the expected result.
- Keep `tokens.css` component-agnostic. Do not list individual components as
  exceptions to shared rules.
- When changing a shared rule, verify the reported case and other
  representative consumers.
- Change how nested themes inherit non-color tokens as a group. Do not make
  one token family a special case for inverted overlays.

## Browser support

Prefer one modern CSS rule. Add a fallback only if a browser the preview
intends to support needs it.

## Improve these instructions

When review exposes a mistake that could recur, add or refine a short rule here
that would have prevented it. Keep details about individual bugs next to the
code that needs to change.
