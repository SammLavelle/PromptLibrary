# Component Patterns

## Card Structure
- Outer: `<article class="prompt-card">` with `data-id`
- Children order: title (h3) → preview (p) → notes section (div) → footer (div)
- Cards re-render fully on every mutation (save/delete/favourite)
- BEM modifiers: `prompt-card--favourite`

## Button Patterns
- Destructive (outline): `background: transparent`, `color: var(--color-danger)`, `border: 1.5px solid var(--color-danger)`, hover fills with danger bg + white text
- Primary (filled): `background: var(--color-primary)`, `color: #fff`, hover uses `--color-primary-hover`
- Toggle/ghost: `background: transparent`, `border: 1.5px solid var(--color-border)`, hover shifts border to primary
- Focus style: `outline: 2px solid var(--color-primary); outline-offset: 2px` via `:focus-visible`

## Collapsible Pattern (Notes)
- Toggle: `<button aria-expanded="true/false">` — no `aria-controls` used
- Body: `<div hidden>` toggled via JS `element.hidden`
- Indicator: CSS `::after` pseudo-element with ▾/▴ Unicode characters (not SVG)
- Default state: expanded if `prompt.notes` is non-empty, collapsed otherwise

## Accessible Label Patterns
- Visually hidden labels: `.sr-only` utility (absolute, 1px, clip)
- Icon buttons: `aria-label` on button element
- Toggle buttons with state: `aria-pressed` for binary toggles (favourite), `aria-expanded` for disclosure
- `aria-label` includes prompt title for context: e.g. "Save note for {title}"

## Form Elements
- Labels always present, `for` attribute linked to input `id`
- Inputs: `outline: none` on focus + custom border + box-shadow ring

## Animation
- `fav-pop` keyframe animation on favourite toggle (0.2s scale)
- Card hover: `translateY(-2px)` + enhanced shadow
- `prefers-reduced-motion` NOT yet implemented (known gap)
