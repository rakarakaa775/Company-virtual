# Vendrith AI Design System Foundation

**Status:** Implemented baseline (P0-07)
**Scope:** Tokens, typography, color semantics, and reusable UI primitives.

## Visual direction

The interface uses a restrained dark command-center palette: deep navy canvas and surfaces, cool neutral text, and a teal brand accent. The system favors clear hierarchy, subtle borders, compact labels, and readable spacing over decorative effects.

This is the foundation for the approved professional dashboard. It does not implement the Virtual Office or imply live agent activity.

## Design tokens

Tokens are defined in `app/globals.css` and exposed to Tailwind v4 through `@theme inline`.

- **Canvas:** `--color-canvas`, `--color-canvas-raised`
- **Surfaces:** `--color-surface`, `--color-surface-raised`, `--color-surface-hover`
- **Borders:** `--color-border`, `--color-border-subtle`
- **Text:** `--color-foreground`, `--color-muted`, `--color-subtle`
- **Brand:** `--color-brand`, `--color-brand-strong`, `--color-brand-ink`
- **Semantic:** `--color-info`, `--color-success`, `--color-warning`, `--color-danger`
- **Typography:** UI and monospace font stacks; no remote font download is required.
- **Shape/elevation:** control, card, panel, and pill radii; restrained panel/card shadows.
- **Spacing:** documented 4px-base scale from 4px through 48px.

## Typography

Use the system UI stack for reliable rendering across local and CI environments. Headings use tight tracking and semibold weights; body text uses a comfortable line height; metadata uses smaller sizes and restrained uppercase/monospace styling. Do not introduce remote font dependencies without an explicit need.

## Reusable primitives

- `Card`: semantic article surface with consistent border, background, radius, and padding.
- `Badge`: compact status/metadata label with neutral, info, success, and warning tones.
- `SectionHeading`: consistent section title, optional eyebrow, and supporting description.

Import primitives from `components/ui`. Keep domain-specific layout in the relevant page or feature; promote a component only when it has a stable reusable purpose.

## Accessibility and motion

- Preserve semantic headings, navigation labels, and article regions.
- Use visible keyboard focus with `:focus-visible`.
- Respect `prefers-reduced-motion`.
- Maintain text/background contrast when adding new semantic colors.
- Never use color as the only carrier of status.

## Boundaries

P0-07 establishes presentation foundations only. It does not add data services, provider connections, authentication, operational actions, 3D rendering, or fabricated activity indicators.
