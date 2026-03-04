# UX Design Reviewer — Memory

## Project: Prompt Library

- Single-page vanilla JS app (HTML + CSS + JS, no framework)
- CSS follows inverted triangle architecture (Settings > Base > Layout > Components > Utilities)
- BEM classnames throughout (e.g. `prompt-card__title`, `prompt-form__btn`)
- Spring colour palette: primary green `#6aab6e`, accent pink `#f4a7b9`, danger red `#e07070`
- Design tokens in `:root` custom properties — spacing, typography, radius, shadow all tokenised
- Card grid: `auto-fill, minmax(240px, 1fr)` responsive layout
- Cards use `display: flex; flex-direction: column` — delete button is `align-self: flex-end`
- Full re-render pattern: `renderCards()` wipes and rebuilds the entire grid on every state change
- No routing, no server, no multi-user — strictly single-user localStorage

## Key files
- `c:\Users\SamLavelle\Documents\Projects\Experiments\PromptLibrary\index.html`
- `c:\Users\SamLavelle\Documents\Projects\Experiments\PromptLibrary\app.js`
- `c:\Users\SamLavelle\Documents\Projects\Experiments\PromptLibrary\styles.css`

## Patterns to preserve in reviews
- Any new component CSS goes in section 4 (Components), tokens in section 1 (Settings)
- Interactive elements need hover + active/focus states consistent with existing button patterns
- Accessibility: `.sr-only` utility class already exists for screen-reader-only text
- Touch targets: existing buttons use `var(--space-sm) var(--space-md)` padding — flag anything smaller
- Heart button currently uses only `var(--space-xs)` padding — known undersized target, not yet fixed
- Known WCAG AA gap: white on --color-primary (~2.8:1) fails 4.5:1 at text-sm; affects filter bar active state
- No :focus-visible on card or filter buttons — only form inputs have custom focus rings

## See also
- `patterns.md` — detailed component and layout patterns
