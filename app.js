/* =============================================
   Prompt Library — app.js
   Handles: save, load, delete, render
   Storage: localStorage key "promptLibrary"
   ============================================= */

const STORAGE_KEY = 'promptLibrary';

/* --- DOM references --- */
const form        = document.getElementById('promptForm');
const titleInput  = document.getElementById('promptTitle');
const contentInput= document.getElementById('promptContent');
const cardGrid    = document.getElementById('cardGrid');
const emptyState  = document.getElementById('emptyState');

/* -----------------------------------------------
   Storage helpers
----------------------------------------------- */

/** Read the prompts array from localStorage. Returns [] if empty. */
function loadPrompts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

/** Write the prompts array to localStorage. */
function savePrompts(prompts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
}

/* -----------------------------------------------
   Rendering
----------------------------------------------- */

/**
 * Build a card element for a single prompt object.
 * @param {{ id: string, title: string, content: string }} prompt
 * @returns {HTMLElement}
 */
function createCard(prompt) {
  /* Outer card */
  const card = document.createElement('article');
  card.className = 'prompt-card';
  card.dataset.id = prompt.id;   /* store id for quick lookup on delete */

  /* Title */
  const title = document.createElement('h3');
  title.className = 'prompt-card__title';
  title.textContent = prompt.title;

  /* Content preview — first ~80 characters */
  const preview = document.createElement('p');
  preview.className = 'prompt-card__preview';
  preview.textContent = prompt.content;   /* CSS clamps to 3 lines */

  /* Delete button */
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'prompt-card__delete';
  deleteBtn.textContent = 'Delete';
  deleteBtn.setAttribute('aria-label', `Delete prompt: ${prompt.title}`);
  deleteBtn.addEventListener('click', () => handleDelete(prompt.id));

  card.append(title, preview, deleteBtn);
  return card;
}

/**
 * Re-render the full card grid from storage.
 * Shows or hides the empty-state message as appropriate.
 */
function renderCards() {
  const prompts = loadPrompts();

  /* Remove all existing cards (but keep the empty-state element in the DOM) */
  Array.from(cardGrid.querySelectorAll('.prompt-card')).forEach(el => el.remove());

  if (prompts.length === 0) {
    /* Show empty state */
    emptyState.style.display = 'block';
    return;
  }

  /* Hide empty state and render a card for each prompt */
  emptyState.style.display = 'none';
  prompts.forEach(prompt => cardGrid.appendChild(createCard(prompt)));
}

/* -----------------------------------------------
   Event handlers
----------------------------------------------- */

/**
 * Handle form submission: validate, create prompt, save, re-render.
 * @param {SubmitEvent} e
 */
function handleSubmit(e) {
  e.preventDefault();

  const title   = titleInput.value.trim();
  const content = contentInput.value.trim();

  /* Guard: both fields are required (HTML validation also covers this) */
  if (!title || !content) return;

  /* Build a new prompt object with a unique timestamp-based id */
  const newPrompt = {
    id:      Date.now().toString(),
    title,
    content,
  };

  /* Persist to localStorage */
  const prompts = loadPrompts();
  prompts.push(newPrompt);
  savePrompts(prompts);

  /* Clear the form fields */
  form.reset();

  /* Update the UI */
  renderCards();
}

/**
 * Handle delete: remove prompt by id from storage, re-render.
 * @param {string} id
 */
function handleDelete(id) {
  const prompts = loadPrompts();

  /* Filter out the prompt with the matching id */
  const updated = prompts.filter(p => p.id !== id);
  savePrompts(updated);

  /* Update the UI */
  renderCards();
}

/* -----------------------------------------------
   Initialisation
----------------------------------------------- */

/* Attach submit listener */
form.addEventListener('submit', handleSubmit);

/* Render any prompts already in localStorage on page load */
renderCards();
