# Feature Plan: Prompt Favourites

## 1. User Story

As a user, I want to mark prompts as favourites so I can quickly access my most-used prompts without scrolling through the entire library.

## 2. Technical Requirements

- Add a heart icon `<button>` to each prompt card, inline in the card footer row, left of the Delete button
- Store favourite status in localStorage only (app has no backend)
- Add a filter control bar above `.card-grid` with "All" (default) and "Favourites" toggle buttons
- Visual indicator when a prompt is favourited: filled heart (`♥`) in `--color-accent` vs outlined heart (`♡`) in `--color-text-muted`
- Filter state resets on page refresh — no sessionStorage persistence in v1

## 3. Code Structure

```javascript
// Data model — isFavorite is the only new field
prompt = {
  id: 'prompt-123',
  title: 'Marketing Email Generator',
  content: '...',
  isFavorite: false  // New field
}

// Toggle favourite — calls renderCards(), consistent with the delete handler pattern
function toggleFavorite(promptId) {
  const prompt = prompts.find(p => p.id === promptId);
  prompt.isFavorite = !prompt.isFavorite;
  saveToStorage(prompts);
  renderCards();
}
```

## 4. UI/UX Considerations

- **Icon placement:** Heart `<button>` inline in the card footer row, left of the Delete button. Keeps layout in normal flow; do not use `position: absolute` on the card.
- **Icon:** Heart only (`♥` / `♡`). Stars are reserved for the 5-star rating feature.
- **Filled state colour:** `--color-accent` (`#f4a7b9`, blossom pink). Outlined state: `--color-text-muted`.
- **Toggle animation:** `transform: scale(1.2)` pop on click to confirm state change.
- **Filter bar:** Two toggle buttons — "All" (default active) and "Favourites" — placed immediately above `.card-grid`, inside `.library-section`, between the section heading and the grid. Active state styled with `--color-primary`.
- **Empty states — two distinct messages:**
  - All-prompts view, no prompts saved: existing `#emptyState` message, unchanged.
  - Favourites filter active, no favourited prompts: "No favourites yet. Click ♡ on any prompt to save it here."
- **Accessibility:** Heart must be a `<button>` element (not `<span>`) for keyboard (`Enter`/`Space`) support. Set `aria-label` dynamically: "Add [title] to favourites" or "Remove [title] from favourites" based on `isFavorite`. Add `aria-pressed="true"` / `aria-pressed="false"` — this is a toggle button.