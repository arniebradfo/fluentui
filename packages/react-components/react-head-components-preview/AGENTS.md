# React Head Components Preview

## Fix shared issues at the source

- Trace the defect to the token, shared CSS recipe, or component that owns it.
  Fix it there, not where the symptom first appears.
- Do not add a component-specific workaround for a shared defect. If the fix
  is out of scope, leave the shared behavior as-is. Put a short TODO next to
  the source with the affected state and the expected result.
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
