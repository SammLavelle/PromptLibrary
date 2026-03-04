# Project Design Tokens

## Colors (from styles.css :root)
- `--color-bg`: #f7f9f4 (soft sage white)
- `--color-surface`: #ffffff
- `--color-primary`: #6aab6e (fresh green) — ~2.9:1 on white, NOT AA safe for text
- `--color-primary-hover`: #519a56 — ~4.0:1 on white, borderline AA for large text only
- `--color-primary-dark`: #2e6e32 — ~5.6:1 on white, AA safe for normal text
- `--color-accent`: #f4a7b9 (blossom pink)
- `--color-danger`: #e07070 — ~3.1:1 on white (fails AA for normal text, passes for large text / UI components at 3:1)
- `--color-danger-hover`: #c95c5c — ~4.5:1 on white (passes AA for normal text)
- `--color-text`: #2e3a2f (dark green-black) — high contrast on white/bg
- `--color-text-muted`: #7a917b — needs manual contrast check on #f7f9f4 (~3.4:1, fails AA for normal text)
- `--color-border`: #d8e8d9

## Typography
- `--font-base`: 'Segoe UI', system-ui, sans-serif
- `--text-sm`: 0.85rem (13.6px)
- `--text-base`: 1rem (16px)
- `--text-lg`: 1.25rem
- `--text-xl`: 1.75rem
- `--text-2xl`: 2.25rem

## Spacing (4px base grid)
- `--space-xs`: 0.25rem (4px)
- `--space-sm`: 0.5rem (8px)
- `--space-md`: 1rem (16px)
- `--space-lg`: 1.5rem (24px)
- `--space-xl`: 2rem (32px)
- `--space-2xl`: 3rem (48px)

## Radius
- `--radius-sm`: 6px
- `--radius-md`: 12px
- `--radius-lg`: 18px

## Shadows
- `--shadow-card`: 0 2px 12px rgba(106,171,110,0.10)
- `--shadow-card-hover`: 0 6px 22px rgba(106,171,110,0.18)

## Focus Ring Pattern (established)
- `outline: 2px solid var(--color-primary)` + `outline-offset: 2px` via `:focus-visible`
- Used on: `.filter-bar__btn`, `.prompt-card__favourite`
- Note: primary green (#6aab6e) as outline color on white surface ~2.9:1 — borderline, technically 3:1 needed for non-text UI

## Textarea Focus Pattern
- `outline: none` + `border-color: var(--color-primary)` + `box-shadow: 0 0 0 3px rgba(106,171,110,0.18)` — custom focus ring that suppresses native outline
