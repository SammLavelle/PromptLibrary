# Feature Plan: 5-Star Rating Component

**Feature Request:** "Add a 5-star rating component to rate prompt effectiveness"

---

## 1. User Story

As a user, I want to rate prompts with 1–5 stars so I can track which prompts are most effective and help others identify high-quality prompts at a glance.

---

## 2. Technical Requirements

- Render 5 clickable star icons on each prompt card
- Store rating per prompt in localStorage (keyed by prompt ID)
- Display average rating if multiple ratings are supported, or the user's own rating
- Allow users to update their rating by clicking a different star
- Show star count/rating value alongside the visual stars

---

## 3. Code Structure

```javascript
// Data model update
prompt = {
  id: 'prompt-123',
  title: 'Marketing Email Generator',
  content: '...',
  rating: 0,        // New field: 0 = unrated, 1–5 = star rating
  ratedAt: null     // New field: timestamp of last rating
}

// Set rating function
function setRating(promptId, stars) {
  const prompt = prompts.find(p => p.id === promptId);
  prompt.rating = stars;
  prompt.ratedAt = new Date().toISOString();
  saveToStorage(prompts);
  renderStars(promptId, stars);
}

// Render stars into a container element
function renderStars(promptId, currentRating) {
  const container = document.querySelector(`[data-id="${promptId}"] .star-rating`);
  container.innerHTML = '';

  for (let i = 1; i <= 5; i++) {
    const star = document.createElement('span');
    star.classList.add('star');
    if (i <= currentRating) star.classList.add('star--filled');
    star.dataset.value = i;
    star.addEventListener('click', () => setRating(promptId, i));
    container.appendChild(star);
  }
}
```

---

## 4. UI/UX Considerations

- Place the star component at the bottom of each prompt card, left-aligned
- Use filled (★) vs outlined (☆) stars for clear filled/unfilled state
- Highlight stars on hover up to the hovered star (preview effect)
- Animate the star fill on click (brief scale pulse)
- Show a subtle label like "Rate this prompt" for unrated prompts, replaced by the numeric value (e.g., "4 / 5") once rated
- Add a "Top Rated" sort option in the navigation/filter bar

---

## 5. Architect Review

**Reviewed:** 2026-03-04

### Feasibility: ✅ High

The codebase is a clean, single-page vanilla JS app. The existing patterns (BEM CSS, `data-id` on cards, localStorage array of prompt objects, full re-render via `renderCards()`) are all straightforward to extend. No blockers.

### Effort Estimate: **Small — ~2–3 hours**

| Task | Effort |
|---|---|
| Extend prompt schema (`rating`, `ratedAt`) | 10 min |
| `setRating()` + `renderStars()` functions in `app.js` | 30 min |
| Integrate star container into `createCard()` | 20 min |
| CSS for stars (filled/unfilled, hover preview, pulse animation) | 45 min |
| "Top Rated" sort option in filter bar | 30 min |
| Testing & polish | 30 min |

### Issues & Risks

1. **`renderStars` approach is inefficient.** The plan calls `renderStars` after `setRating`, but `setRating` also calls `saveToStorage` which (based on the current pattern) may trigger a full `renderCards()`. Calling `renderStars` separately after a full re-render would be a no-op at best, or cause a double-render at worst. **Fix:** Either skip the `renderStars` call and rely on `renderCards()` re-render, or update just the star container in-place without a full re-render.

2. **"Average rating" is out of scope.** The user story mentions average ratings ("help others identify high-quality prompts"), but this is a single-user localStorage app — there's no server and no other users. The plan should drop average rating and scope this to personal ratings only.

3. **`ratedAt` field has no declared use.** The schema adds a timestamp but nothing in the plan consumes it. Keep it if future sorting by "recently rated" is planned; otherwise drop it to avoid dead data.

4. **Hover preview needs CSS-only implementation.** The hover highlight ("highlight stars up to hovered star") cannot be done cleanly with a forward sibling selector in CSS. Use a flexbox `row-reverse` trick (render stars right-to-left, reverse with flex) so the `~` general sibling selector works for hover state. This is a known pattern and low risk, but worth flagging so it isn't missed.

### Recommendations

- Resolve the render strategy conflict (point 1) before starting implementation.
- Drop average rating from requirements — it's not achievable without a backend.
- The `row-reverse` star trick should be documented in a CSS comment when implemented.
- Consider allowing a click on the currently active star to clear the rating (toggle to 0), which is a common UX expectation.

---

## 6. UX Design Review

**Reviewed:** 2026-03-04

**Summary:** The core interaction model is sound. Main gaps are accessibility, error-prevention for accidental overwrites, ambiguous unrated states, and a discoverability problem with "Top Rated" sorting. None are blockers, but several will cause real friction if unaddressed.

### Critical Issues (must fix)

**1. Stars are not keyboard accessible**

`<span>` elements with click listeners have no keyboard role, cannot be tabbed to, and cannot be activated with Enter/Space. Violates WCAG 2.1 SC 2.1.1.

**Fix:** Use `<button>` elements per star, or implement the `role="radiogroup"` / `role="radio"` pattern — semantically correct for "pick one value from a set." Add `aria-label="Rate 3 out of 5 stars"` per star.

**2. No undo for accidental rating overwrites**

Clicking a lower star silently overwrites a deliberate rating. No escape hatch exists. Violates Nielsen heuristic #5 (error prevention) and #3 (user control and freedom).

**Fix:** Clicking the currently selected star should clear the rating (toggle to 0). This is already noted by the architect as a suggestion — it should be a firm requirement.

### Improvements (should fix)

**3. Label context lost after rating**

Replacing "Rate this prompt" with "4 / 5" removes the control's description for screen reader users who land on the card after rating. Keep a persistent label ("Your rating") alongside the numeric value. A `<fieldset>` + `<legend>` structure handles this naturally.

**4. Unrated cards: five outlined stars is visual noise**

A grid where every unrated card shows ☆☆☆☆☆ competes with the actual card content and increases the chance of accidental interaction (Fitts's Law).

**Fix:** For unrated prompts, show only a muted single-star icon or "Rate this prompt" text link. Expand to the full 5-star row on hover/focus (progressive disclosure).

**5. "Top Rated" sort has no empty state**

If fewer than two prompts are rated, the sort is meaningless with no explanation.

**Fix:** Either disable "Top Rated" with a tooltip ("Rate some prompts first"), or display an inline nudge when the sort produces a sparse result. Unrated prompts should sort below rated ones, not vanish.

**6. Star hover conflicts with card hover lift**

`.prompt-card:hover` applies `translateY(-2px)`. Hovering stars to preview a rating fires both effects simultaneously, creating visual instability.

**Fix:** Add `.prompt-card:has(.star-rating:hover) { transform: none; }` to suppress the card lift while the star row is being interacted with.

### Suggestions (nice to have)

- **"4 / 5" label is verbose** for a card grid. "4★" or filled stars with a numeric tooltip on hover is more scannable.
- **`ratedAt` timestamp** — either commit to a "Recently Rated" sort (which justifies it) or drop it. Dead schema fields become maintenance debt. A decision should be recorded before build starts.
- **Pulse animation must respect `prefers-reduced-motion`** — wrap in `@media (prefers-reduced-motion: no-preference)`. One line of CSS; sets the pattern for the codebase.

### What Works Well

- Filled vs outlined stars (★/☆) is the correct and universally understood metaphor.
- Card-bottom placement keeps title and preview dominant — correct information hierarchy.
- Hover preview up to hovered star matches strong user mental models from review interfaces.
- The architect's `row-reverse` CSS trick is the right approach; the inline CSS comment is essential so future maintainers understand the inverted DOM order.
