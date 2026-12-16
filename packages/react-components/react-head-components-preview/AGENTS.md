# React Head Components Preview

## Branch stack

| Level | Branch                                       | Purpose                                                |
| ----- | -------------------------------------------- | ------------------------------------------------------ |
| 0     | `master`                                     | Stock Fluent UI and the upstream headless source.      |
| 1     | `react-head-components-1-css-modules-parity` | CSS Modules reference. Match stock v9 where practical. |
| 2     | `react-head-components-2-css-simplification` | Shared CSS recipes, a smaller token set, and demos.    |
| 3     | `react-head-components-3-css-rework`         | Larger changes to how the CSS works.                   |

Use the [changelog](./CHANGELOG.md) to see what each level adds. Keep level 1
as the visual reference for the higher levels. Do not copy simplifications
or experiments back into it. Add future levels as `react-head-components-<n>-<purpose>`
on top of the previous level.

## Updating the stack

Land a shared fix on the lowest level it belongs to. Merge changes upward,
one level at a time. Do not merge a higher level into a lower one or squash
these merges. The Git history should show that every level contains its parent.

After the fork's `origin/master` has the upstream commits you want, run from
a clean worktree:

```sh
git fetch origin
git switch master
git merge --ff-only origin/master
git switch react-head-components-1-css-modules-parity
git merge --no-edit master
git switch react-head-components-2-css-simplification
git merge --no-edit react-head-components-1-css-modules-parity
git switch react-head-components-3-css-rework
git merge --no-edit react-head-components-2-css-simplification
```

Resolve each conflict on the receiving branch before moving to the next level.
Use `git log <lower>..<higher>` and `git diff <lower>...<higher>` with adjacent
branch names to review a level's changes. Run the relevant
[verification checks](./README.md#development-and-verification) for each affected
level before moving on.

## Level 3 guidance

Use the [styling spec](./STYLING_SPEC.md) for current decisions. The [Tailwind token naming study](./TAILWIND_TOKEN_NAMING.md) is shelved. Do not use its tables as a migration plan.

## Level 2 guidance

See [theme setup](./README.md#theme-and-mode-setup) for how the styles load and
[shared style recipes](./README.md#shared-style-recipes) for which module owns a
rule. Use the [token changelog](./library/src/TOKEN_CHANGELOG.md) when bringing
styles forward from level 1.

### Theme and mode

- A **theme** defines the design on top of the base styles and tokens. It can
  change colors, typography, spacing, radii, stroke widths, and motion. Each
  theme supports both light and dark modes.
- A **mode** selects the light or dark palette of the same theme. The `system`
  setting follows the OS preference and resolves to one of those modes.
- Say **light mode** and **dark mode**, not "light theme" or "dark theme".
  An inverted overlay selects the opposite mode, not a different theme.

### CSS names

- Use `fui-` for preview-owned cascade layers and global CSS classes, and
  `--fui-` for internal component properties. Keep shared design token names
  and properties supplied by headless unchanged.
- Use `background` in names for background colors. Reserve `fill` for SVG paint
  and non-color uses such as sizing.

### Public props

- When renaming a prop, keep its option names and default behavior unless the
  request changes them. For a backwards-compatible rename, keep the old prop
  as a deprecated alias. Prefer the new prop when both are set.

### Fix shared issues at the source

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

### Browser support

Prefer one modern CSS rule. Add a fallback only if a browser the preview
intends to support needs it.

### Improve these instructions

When review exposes a mistake that could recur, add or refine a short rule here
that would have prevented it. Keep details about individual bugs next to the
code that needs to change.
