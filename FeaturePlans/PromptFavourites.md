Implementation Plan:

1. **User Story**: As a user, I want to mark prompts as favorites so I can quickly access my most-used prompts without scrolling through the entire library.
2. **Technical Requirements**:
    - Add a heart/bookmark icon to each prompt card
    - Store favorite status in localStorage or database
    - Create a filter to show only favorited prompts
    - Visual indicator when a prompt is favorited (filled vs outlined icon)
3. **Code Structure**:

javascript
// Data model update
prompt = {
  id: 'prompt-123',
  title: 'Marketing Email Generator',
  content: '...',
  isFavorite: false,  // New field
  createdAt: '2024-01-15',
  rating: 4.5
}

// Toggle favorite function
function toggleFavorite(promptId) {
  const prompt = prompts.find(p => p.id === promptId);
  prompt.isFavorite = !prompt.isFavorite;
  saveToStorage(prompts);
  updateUI();
}

4. **UI/UX Considerations**:
    - Place favorite icon in consistent location (top-right of card)
    - Use intuitive icons (heart or star)
    - Provide visual feedback on click (animation/color change)
    - Add "Favorites" filter tab in navigation

---

## 5. Architect Review

**Reviewed:** 2026-03-04

### Feasibility: ✅ High

Simpler than the 5-star rating feature. A boolean toggle stored in localStorage with a filter applied at render time is a minimal change to the existing pattern. No blockers.

### Effort Estimate: **Small — ~1.5–2 hours**

| Task | Effort |
|---|---|
| Extend prompt schema (`isFavorite`) | 5 min |
| `toggleFavorite()` function in `app.js` | 15 min |
| Heart icon + click handler in `createCard()` | 20 min |
| CSS for icon states (filled/outlined, hover, toggle animation) | 30 min |
| "Favorites" filter tab + filter logic in `renderCards()` | 30 min |
| Testing & polish | 15 min |

### Issues & Risks

1. **`updateUI()` does not exist.** The plan references `updateUI()` but the codebase uses `renderCards()`. Use `renderCards()` directly, consistent with the delete handler pattern.

2. **Icon conflict with the rating feature.** The plan lists "heart or star" as icon options — but if the 5-star rating feature ships first, stars are taken. Use a heart icon (`♥` / `♡`) to avoid visual confusion between favouriting and rating.

3. **Schema has undeclared fields.** The plan's data model includes `createdAt` and `rating` fields that don't exist in the current schema and aren't part of this feature. These are either copy-paste artefacts or undeclared cross-feature dependencies. Strip them from this plan and track them in their own feature plans.

4. **"localStorage or database" is not a real choice here.** The app has no backend. Drop the database option from the requirements to avoid ambiguity.

5. **Filter state is not persisted.** If the user has the "Favorites" filter active and refreshes the page, the filter resets. Decide upfront whether to persist the active filter to `sessionStorage` or accept the reset. Accepting the reset is the simpler and recommended approach for v1.

### Recommendations

- Use heart icon (`♥`) to differentiate from the star rating feature.
- Call `renderCards()` not `updateUI()`.
- Clean up the schema in the plan — remove `createdAt` and `rating` fields; `isFavorite: false` is the only new field needed.
- Scope v1 to localStorage only; no filter state persistence.
- Consider whether an empty-state message ("No favourites yet — click ♡ on a prompt to save it") is needed when the Favorites filter is active with no results.

---

## 6. UX Design Review

**Reviewed:** 2026-03-04

**Summary:** Well-scoped and directionally correct. The core toggle-and-filter pattern is right for this app. Key gaps: the icon placement creates a layout conflict that isn't called out, the "filter tab" has no defined home in the current page structure, and the empty state and accessible naming need full specification before build.

### Critical Issues (must fix)

**1. Top-right icon placement conflicts with the existing card layout**

The card uses `flex-direction: column` with a top accent stripe (`::before`). A top-right icon requires `position: absolute` on the icon and `position: relative` on the card — a structural change not called out in the plan. Overlaying an interactive element on the accent stripe creates an imprecise tap target, especially on mobile.

**Fix:** Two options: (a) `position: absolute; top: var(--space-sm); right: var(--space-sm)` with explicit z-ordering over the stripe; or (b) place the heart inline in the card footer row, left of the Delete button. Option (b) is lower risk — keeps layout in normal flow and groups card-level actions together (Gestalt proximity).

**2. "Favourites filter tab" has no defined home in the page structure**

The page has no navigation or tab bar — it has a header and two `<section>` elements. Calling for a "tab" without specifying where it lives means the implementer designs the filter chrome from scratch without guidance.

**Fix:** Add a filter control bar immediately above `.card-grid`, inside `.library-section`, between the section heading and the grid. It should contain two toggle buttons: "All" (default) and "Favourites". Style the active state with `--color-primary`.

### Improvements (should fix)

**3. Empty state needs full specification — two distinct states required**

The all-prompts empty state ("No prompts saved yet") and the favourites empty state are different situations. Using the same message for both is confusing.

**Fix:** The existing `#emptyState` handles the all-prompts case. Add a separate message for the Favourites filter: "No favourites yet. Click ♡ on any prompt to save it here." Include the outlined heart character so users recognise it as the icon on the cards.

**4. Filled state colour must be explicitly defined**

"Animation/color change" is under-specified. If the filled state is visually weak, users will doubt whether their click registered (Nielsen heuristic #1).

**Fix:** Filled (favourited) state: `--color-accent` (`#f4a7b9`, blossom pink) — already in the token set and semantically correct for a heart. Outlined state: `--color-text-muted`. On toggle: a brief `transform: scale(1.2)` pop communicates the state change without being distracting.

**5. Accessible label must update dynamically on toggle**

The plan does not specify that `aria-label` should change to reflect current state. After favouriting, "Add to favourites" is no longer accurate.

**Fix:** On render/toggle, set `aria-label` to either "Add [title] to favourites" or "Remove [title] from favourites" based on `isFavorite`. Add `aria-pressed="true/false"` — this is a toggle button and `aria-pressed` is the correct ARIA pattern for it.

### Suggestions (nice to have)

- **Favourites count badge** on the filter button (e.g., "Favourites (3)") lets users see how many they have without switching views. Skip for v1; adds render complexity on every toggle.
- **"Also save as favourite" checkbox on the add form** reduces friction for users who know a prompt is high-priority at creation time. Skip for v1; re-evaluate if usage patterns suggest it.
- **Confirm heart is a `<button>` element**, not a `<span>` with a click listener. This gives keyboard (`Enter`/`Space`) and screen reader support for free, consistent with the existing Delete button pattern.

### What Works Well

- Boolean toggle + localStorage filter is the correct minimal implementation for a single-user, no-backend app.
- Heart icon correctly avoids semantic collision with the star rating feature.
- Accepting filter state reset on refresh is sound v1 judgement — persisting filter state creates confusion for returning users.
- `--color-accent` pink is already in the token set and requires no new design tokens for the filled heart state.
- The `aria-label` pattern on the Delete button is a solid baseline to extend dynamically for the heart button.