# Feature Plan: Prompt Notes

## 1. User Story

As a user, I want to add a personal note to each prompt card so I can record tips, context, or results without editing the prompt itself.

---

## 2. Technical Requirements

- Add a `notes` field (string, default `''`) to each prompt object in localStorage
- Each card gets a collapsible notes section below the content preview
- A single `<textarea>` inside the notes section is used to add/edit the note
- A "Save Note" `<button>` writes the current textarea value to storage — no auto-save
- A "Delete Note" `<button>` clears the note (sets to `''`) and saves — only visible when a note exists
- Migration: `loadPrompts()` must default `notes` to `''` on existing records (same pattern as `isFavorite`)

---

## 3. Code Structure

```javascript
// Data model — notes is the only new field
prompt = {
  id: 'prompt-123',
  title: 'Marketing Email Generator',
  content: '...',
  isFavorite: false,
  notes: ''           // New field — empty string means no note
}

// Save note — reads textarea value, updates prompt in storage, re-renders
function handleSaveNote(id) {
  const prompts = loadPrompts();
  const prompt = prompts.find(p => p.id === id);
  const textarea = document.querySelector(`[data-id="${id}"] .prompt-card__notes-input`);
  prompt.notes = textarea.value.trim();
  savePrompts(prompts);
  renderCards();
}

// Delete note — clears notes field, saves, re-renders
function handleDeleteNote(id) {
  const prompts = loadPrompts();
  const prompt = prompts.find(p => p.id === id);
  prompt.notes = '';
  savePrompts(prompts);
  renderCards();
}
```

---

## 4. UI/UX Considerations

- **Placement:** Notes section sits between the content preview and the card footer. It does not displace the favourite/delete buttons.
- **Collapsed by default:** A "Notes ▾" `<button>` toggles visibility of the textarea and action buttons. Cards with an existing note open expanded by default so saved content is not hidden.
- **Action buttons:** "Save Note" and "Delete Note" sit on a row below the textarea. "Delete Note" is only rendered when `prompt.notes` is non-empty.
- **No inline editing of the prompt itself** — the notes field is separate from `content`.
- **Accessibility:** The toggle `<button>` uses `aria-expanded="true/false"`. The `<textarea>` has an associated `<label>` (visually hidden is fine). "Save Note" and "Delete Note" include `aria-label` with the prompt title for screen reader context.
- **Empty state:** No special empty state needed — the collapsed toggle button communicates that notes are available but empty.
