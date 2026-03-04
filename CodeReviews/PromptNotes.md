# UI & Accessibility Review — Prompt Notes Feature

**Reviewed against:** `FeaturePlans/PromptNotes.md`
**Files reviewed:** `app.js`, `styles.css`
**Date:** 2026-03-04

---

## Summary

The implementation is well-structured and follows the project's established patterns closely. ARIA usage for the collapsible is correct, the label association for the textarea is properly wired, and BEM naming is applied consistently. However, there are two accessibility violations that must be fixed before shipping: missing `:focus-visible` styles on the Save Note and Delete Note buttons, and a hard-coded `2px` vertical padding value that falls below the minimum touch target size requirement. Two contrast ratios also require manual verification.

---

## Accessibility Issues

### Critical — Missing focus styles on Save Note and Delete Note buttons

The `.prompt-card__notes-save` and `.prompt-card__notes-delete` rules define `:hover` states but have no `:focus-visible` rule. Every other interactive element in this project has an explicit `:focus-visible` declaration. These two buttons are the only exceptions. Keyboard-only users will tab into them with no visible focus indicator — a WCAG 2.4.7 (Focus Visible, AA) violation.

- **File:** `styles.css`
- **Fix:**
```css
.prompt-card__notes-save:focus-visible,
.prompt-card__notes-delete:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

---

### Critical — Touch target size below 44×44px minimum

All three new buttons use `padding: 2px ...`. With `--text-sm` (~13.6px) and line-height 1.6, computed button height is ~26px — well short of the 44px minimum (WCAG 2.5.5 / 2.5.8).

- **File:** `styles.css`
- **Fix:**
```css
/* Toggle button — guaranteed 44px tap target */
.prompt-card__notes-toggle {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  padding: 0 var(--space-sm);
}

/* Action buttons */
.prompt-card__notes-save,
.prompt-card__notes-delete {
  padding: var(--space-xs) var(--space-md);
  min-height: 36px;
}
```

---

### Warning — `aria-controls` absent on disclosure button

`notesToggle` sets `aria-expanded` correctly but does not reference the body with `aria-controls`. Recommended per WAI-ARIA Authoring Practices.

- **File:** `app.js`
- **Fix:**
```javascript
notesBody.id = `notes-body-${prompt.id}`;
notesToggle.setAttribute('aria-controls', `notes-body-${prompt.id}`);
```

---

### Warning — `outline: none` on textarea without guaranteed replacement visibility

`outline: none` on `.prompt-card__notes-input:focus` is replaced by a very low-opacity box-shadow (`rgba(106,171,110,0.18)`). The shadow may be imperceptible on the card background.

- **File:** `styles.css`
- **Fix:** Switch to `:focus-visible` and increase opacity:
```css
.prompt-card__notes-input:focus-visible {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(106, 171, 110, 0.40);
}
```

---

### Warning — Contrast ratios require manual verification

1. **Toggle button default:** `--color-text-muted` (#7a917b) on `--color-bg` (#f7f9f4) — estimated ~3.4:1, likely **fails AA** for normal text at `--text-sm`.
2. **Delete Note hover:** `--color-danger` (#e07070) background with `#fff` text — estimated ~3.1:1, **fails AA** (4.5:1 required). `--color-danger-hover` (#c95c5c) reaches ~4.5:1 and is unused.

---

### Warning — No `prefers-reduced-motion` guard (project-wide gap)

Card hover `transform: translateY(-2px)` is more noticeable on taller expanded note cards. Wrap transform/transition rules in `@media (prefers-reduced-motion: no-preference)`.

---

## Visual Design Issues

### Warning — Hard-coded `2px` vertical padding violates spacing scale

`padding: 2px var(--space-md)` introduces a magic number not in the token system (`--space-xs` is the smallest at 4px). Replace with `var(--space-xs)` minimum.

---

### Warning — `--color-danger-hover` token defined but unused

`.prompt-card__notes-delete:hover` uses `var(--color-danger)` instead of `var(--color-danger-hover)`. Using the hover token would also fix the contrast issue.

```css
.prompt-card__notes-delete:hover {
  background: var(--color-danger-hover); /* was var(--color-danger) */
  color: #fff;
}
```

---

### Warning — Box-shadow focus ring uses inline rgba instead of a token

`rgba(106,171,110,0.18)` is hard-coded in two places (main form textarea and notes textarea). A `--focus-ring-shadow` token would make this maintainable.

---

### Suggestion — Toggle chevron uses Unicode characters, not SVG

`▾` / `▴` in `::after` can render inconsistently across platforms. The project uses inline SVG for other icons (e.g. heart). Consider a CSS `rotate()` transform on a single SVG chevron.

---

## Spec Compliance

| Requirement | Status | Notes |
|---|---|---|
| `notes` field in data model (default `''`) | Pass | `handleSubmit` and migration spread both correct |
| Collapsible section between preview and footer | Pass | DOM append order is correct |
| Collapsed by default; expanded if note exists | Pass | `hasNote` drives `aria-expanded` and `hidden` correctly |
| Toggle uses `aria-expanded` | Pass | Set on creation, updated correctly on click |
| `<textarea>` has associated `<label>` | Pass | `htmlFor` linked via unique `notes-${prompt.id}` |
| "Save Note" / "Delete Note" have `aria-label` with title | Pass | Both set correctly |
| "Delete Note" only when note exists | Partial | Rendered in DOM but toggled via `hidden` — functionally equivalent, AT-safe |
| No auto-save | Pass | Only fires on explicit click |
| Migration defaults `notes` to `''` | Pass | Spread pattern is correct and future-proof |
| `handleSaveNote` / `handleDeleteNote` implemented | Pass | Present and correctly structured |

---

## Bug — Toggle does nothing (root cause identified post-review)

`.prompt-card__notes-body` has `display: flex` in CSS, which has higher specificity than the browser's built-in `[hidden] { display: none }` rule. The `hidden` attribute is silently overridden, so the body is always visible and toggling has no visible effect.

- **Fix:** Add `.prompt-card__notes-body[hidden] { display: none; }` immediately after the base rule.

---

## Recommendations (Priority Order)

1. **Add `:focus-visible` to Save Note and Delete Note buttons** — only clear WCAG AA violation introduced by this diff
2. **Replace `2px` with `var(--space-xs)` + set `min-height`** — fixes spacing token inconsistency and touch target in one change
3. **Use `var(--color-danger-hover)` on delete hover background** — fixes contrast and puts an existing token to work
4. **Verify `--color-text-muted` on `--color-bg` ratio** — if ~3.4:1 (likely), shift toggle text to `--color-text`
5. **Add `aria-controls` to notes toggle** — low effort, improves AT compatibility
6. **Switch textarea to `:focus-visible` + increase ring opacity** — reduces unnecessary ring on mouse click
7. **Add `prefers-reduced-motion` media query** — project-wide gap, apply to all transforms and transitions

---

## What Is Done Well

- `aria-expanded` wired correctly on creation and toggle — reads live attribute, avoids stale state
- Label-input association via `htmlFor`/`id` done right for dynamically built cards
- BEM naming applied consistently throughout (`prompt-card__notes-*`)
- Migration spread pattern correct and future-proof: `{ isFavorite: false, notes: '', ...p }`
- `hidden` attribute used instead of CSS class — correctly removes content from accessibility tree when collapsed
- Inline comments thorough and consistent with project standard
- New CSS placed in the correct ITCSS layer (Components, section 4)
