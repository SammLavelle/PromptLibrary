# UI & Accessibility Reviewer — Project Memory

## Project Overview
- **Stack:** HTML, CSS, JavaScript only (no frameworks)
- **CSS Architecture:** ITCSS (Settings → Base/Reset → Layout → Components → Utilities)
- **Naming Convention:** BEM — `.block__element--modifier`
- **File:** `index.html`, `styles.css`, `app.js`
- **Details:** See `project-tokens.md` for design tokens and `patterns.md` for component patterns

## Key Files
- `C:\Users\SamLavelle\Documents\Projects\Experiments\PromptLibrary\index.html`
- `C:\Users\SamLavelle\Documents\Projects\Experiments\PromptLibrary\styles.css`
- `C:\Users\SamLavelle\Documents\Projects\Experiments\PromptLibrary\app.js`

## Recurring Issues Found
- Magic number `2px` used for vertical padding on action buttons (notes-toggle, notes-save, notes-delete) — should be `var(--space-xs)`
- `outline: none` on textarea focus suppresses native focus ring — mitigated only if border+box-shadow replacement is sufficiently visible
- `--color-primary` (#6aab6e) fails WCAG AA contrast (~2.9:1) against white — NOT safe as a standalone focus outline color on white backgrounds; project uses `--color-primary-dark` (#2e6e32) for text-on-primary contexts
- `.prompt-card__notes-toggle` and `.prompt-card__notes-delete`/`.prompt-card__notes-save` missing `:focus-visible` styles (save and delete buttons entirely absent)
- `aria-controls` not used on the collapsible toggle — acceptable but noted
- `prefers-reduced-motion` not applied to card hover transform or fav-pop animation

## Links to Detail Files
- `project-tokens.md` — all CSS custom properties
- `patterns.md` — component patterns and BEM structure
