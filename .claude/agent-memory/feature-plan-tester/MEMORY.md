# Feature Plan Tester — Agent Memory

## Project Structure
- Stack: HTML + CSS + JS only, no frameworks or build tools
- CSS follows Inverted Triangle (Settings → Base → Layout → Components → Utilities)
- BEM classnames throughout: `.block`, `.block__element`, `.block--modifier`
- JS and CSS are always in separate files; no inline scripts or styles in HTML
- Storage: localStorage only, key `"promptLibrary"`, no backend

## Key File Paths
- Feature plans: `FeaturePlans/*.md`
- Code reviews: `CodeReviews/*.md` (create folder if missing)
- Main files: `index.html`, `app.js`, `styles.css`

## Review Patterns & Common Gaps

### Animation + State Race Conditions
- Deferring re-renders to `animationend` is a recurring pattern in this codebase.
  It introduces a race condition when users click rapidly before the animation ends.
  Always check for this when an event listener is attached inside a click handler.

### Spec Pseudocode vs Implementation Naming
- Feature plans include pseudocode with specific function names (e.g. `saveToStorage`).
  Implementations often rename these (e.g. `savePrompts`). Flag as trivial deviation, not a bug.

### Filter / Active State Colour Ambiguity
- Specs tend to say "styled with --color-X" without specifying if that means text, background, or border.
  Always flag this as an ambiguity rather than a failure.

### Data Model Migration
- New fields added to localStorage records should include a migration/normalisation step
  (spreading defaults before stored values). This codebase handles it in `loadPrompts()`.
  Check that new features follow this pattern.

### Accessibility Checklist for Interactive Elements
- Toggle buttons need: `<button>` element, `aria-pressed`, dynamic `aria-label`
- This project has met all three in the Favourites implementation — set as the expected baseline.

## Workflow Preferences
- Read feature plan + all changed files in parallel before beginning review
- Check if output folder exists before writing (create if missing)
- Write review as structured markdown with: Summary, Requirements Checklist table, Issues Found, Overall Assessment
- Issues should include: What / Where (file + line) / Impact / Suggestion
- Distinguish blockers from minor/trivial issues explicitly
