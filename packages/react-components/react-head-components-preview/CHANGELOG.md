# React Head Components Preview changelog

Each section records what that level adds to the one below it. See the
[branch stack](./AGENTS.md#branch-stack) for the update order.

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
