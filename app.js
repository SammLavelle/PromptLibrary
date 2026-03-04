/* =============================================
   Prompt Library — app.js
   Handles: save, load, delete, favourite, render, filter
   Storage: localStorage key "promptLibrary"
   ============================================= */

const STORAGE_KEY = 'promptLibrary';

/* --- SVG heart icons — inline SVG ensures consistent rendering across platforms (N1) ---
   aria-hidden="true" keeps them decorative; aria-label on the button provides the accessible name */
const HEART_FILLED  = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
const HEART_OUTLINE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;

/* --- DOM references --- */
const form        = document.getElementById('promptForm');
const titleInput  = document.getElementById('promptTitle');
const contentInput= document.getElementById('promptContent');
const cardGrid    = document.getElementById('cardGrid');
const emptyState  = document.getElementById('emptyState');
const filterBar   = document.getElementById('filterBar');

/* --- Filter state: resets to 'all' on page refresh (no persistence in v1) --- */
let activeFilter = 'all';

/* -----------------------------------------------
   Storage helpers
----------------------------------------------- */

/** Read prompts from localStorage. Normalises legacy data that lacks isFavorite or notes. */
function loadPrompts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const prompts = raw ? JSON.parse(raw) : [];
  /* Migration: ensure isFavorite and notes exist on prompts saved before these features */
  return prompts.map(p => ({ isFavorite: false, notes: '', ...p }));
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
 * @param {{ id: string, title: string, content: string, isFavorite: boolean }} prompt
 * @returns {HTMLElement}
 */
function createCard(prompt) {
  /* Outer card — add --favourite modifier for card-level visual signal (N2) */
  const card = document.createElement('article');
  card.className = 'prompt-card' + (prompt.isFavorite ? ' prompt-card--favourite' : '');
  card.dataset.id = prompt.id;

  /* Title */
  const title = document.createElement('h3');
  title.className = 'prompt-card__title';
  title.textContent = prompt.title;

  /* Content preview — CSS clamps to 3 lines */
  const preview = document.createElement('p');
  preview.className = 'prompt-card__preview';
  preview.textContent = prompt.content;

  /* --- Footer row: favourite + delete --- */
  const footer = document.createElement('div');
  footer.className = 'prompt-card__footer';

  /* Favourite (heart) button */
  const favBtn = document.createElement('button');
  favBtn.className = 'prompt-card__favourite' +
    (prompt.isFavorite ? ' prompt-card__favourite--active' : '');
  /* SVG heart: filled when active, outlined when not (N1 — consistent cross-platform rendering) */
  favBtn.innerHTML = prompt.isFavorite ? HEART_FILLED : HEART_OUTLINE;
  /* Toggle button: aria-pressed reflects current favourited state */
  favBtn.setAttribute('aria-pressed', String(prompt.isFavorite));
  favBtn.setAttribute('aria-label',
    prompt.isFavorite
      ? `Remove ${prompt.title} from favourites`
      : `Add ${prompt.title} to favourites`
  );
  favBtn.addEventListener('click', () => handleFavourite(prompt.id, favBtn));

  /* Delete button */
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'prompt-card__delete';
  deleteBtn.textContent = 'Delete';
  deleteBtn.setAttribute('aria-label', `Delete prompt: ${prompt.title}`);
  deleteBtn.addEventListener('click', () => handleDelete(prompt.id));

  /* --- Notes section: collapsible, between preview and footer --- */
  const notesSection = document.createElement('div');
  notesSection.className = 'prompt-card__notes';

  /* Toggle button — aria-expanded reflects current open/closed state */
  const notesToggle = document.createElement('button');
  notesToggle.className = 'prompt-card__notes-toggle';
  /* Cards with an existing note open expanded by default so saved content is visible */
  const hasNote = Boolean(prompt.notes);
  notesToggle.setAttribute('aria-expanded', String(hasNote));
  /* aria-controls links toggle to its panel — improves AT navigation (WAI-ARIA Authoring Practices) */
  notesToggle.setAttribute('aria-controls', `notes-body-${prompt.id}`);
  notesToggle.textContent = 'Notes';

  /* Collapsible body — hidden attribute controls visibility */
  const notesBody = document.createElement('div');
  notesBody.className = 'prompt-card__notes-body';
  /* Unique id required for aria-controls on the toggle (WAI-ARIA Authoring Practices) */
  notesBody.id = `notes-body-${prompt.id}`;
  if (!hasNote) notesBody.hidden = true;

  /* Visually hidden label associates with the textarea for screen readers */
  const notesLabel = document.createElement('label');
  notesLabel.className = 'sr-only';
  notesLabel.htmlFor = `notes-${prompt.id}`;
  notesLabel.textContent = `Note for ${prompt.title}`;

  const notesInput = document.createElement('textarea');
  notesInput.className = 'prompt-card__notes-input';
  notesInput.id = `notes-${prompt.id}`;
  notesInput.rows = 3;
  notesInput.value = prompt.notes;
  notesInput.placeholder = 'Add a note…';

  /* Action buttons row */
  const notesActions = document.createElement('div');
  notesActions.className = 'prompt-card__notes-actions';

  const saveNoteBtn = document.createElement('button');
  saveNoteBtn.className = 'prompt-card__notes-save';
  saveNoteBtn.textContent = 'Save Note';
  saveNoteBtn.setAttribute('aria-label', `Save note for ${prompt.title}`);
  saveNoteBtn.addEventListener('click', () => handleSaveNote(prompt.id));

  /* Delete Note only rendered when a note already exists */
  const deleteNoteBtn = document.createElement('button');
  deleteNoteBtn.className = 'prompt-card__notes-delete';
  deleteNoteBtn.textContent = 'Delete Note';
  deleteNoteBtn.setAttribute('aria-label', `Delete note for ${prompt.title}`);
  deleteNoteBtn.hidden = !hasNote;
  deleteNoteBtn.addEventListener('click', () => handleDeleteNote(prompt.id));

  notesActions.append(saveNoteBtn, deleteNoteBtn);
  notesBody.append(notesLabel, notesInput, notesActions);

  /* Toggle click: flip aria-expanded and hidden on the body */
  notesToggle.addEventListener('click', () => {
    const isOpen = notesToggle.getAttribute('aria-expanded') === 'true';
    notesToggle.setAttribute('aria-expanded', String(!isOpen));
    notesBody.hidden = isOpen;
  });

  notesSection.append(notesToggle, notesBody);

  footer.append(favBtn, deleteBtn);
  card.append(title, preview, notesSection, footer);
  return card;
}

/**
 * Re-render the card grid, applying the active filter.
 * Shows the appropriate empty-state message when no cards match.
 */
function renderCards() {
  const allPrompts = loadPrompts();

  /* Remove all existing cards (keep empty-state element in DOM) */
  Array.from(cardGrid.querySelectorAll('.prompt-card')).forEach(el => el.remove());

  /* Update Favourites button with live count so users know if switching is worthwhile (N3) */
  const favouriteCount = allPrompts.filter(p => p.isFavorite).length;
  const favFilterBtn = filterBar.querySelector('[data-filter="favourites"]');
  favFilterBtn.textContent = favouriteCount > 0 ? `Favourites (${favouriteCount})` : 'Favourites';

  /* Apply active filter */
  const visible = activeFilter === 'favourites'
    ? allPrompts.filter(p => p.isFavorite)
    : allPrompts;

  if (visible.length === 0) {
    /* Two distinct empty-state messages depending on context.
       Favourites message directs user to switch view rather than pointing at off-screen elements (S2) */
    emptyState.textContent = activeFilter === 'favourites'
      ? 'No favourites yet. Switch to All to find prompts and click the heart to save them here.'
      : 'No prompts saved yet. Add one above!';
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';
  visible.forEach(prompt => cardGrid.appendChild(createCard(prompt)));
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

  if (!title || !content) return;

  /* New prompts start as unfavourited with an empty note */
  const newPrompt = {
    id:         Date.now().toString(),
    title,
    content,
    isFavorite: false,
    notes:      '',
  };

  const prompts = loadPrompts();
  prompts.push(newPrompt);
  savePrompts(prompts);

  form.reset();
  renderCards();
}

/**
 * Save the textarea value as the note for a prompt, then re-render.
 * @param {string} id
 */
function handleSaveNote(id) {
  const prompts = loadPrompts();
  const prompt  = prompts.find(p => p.id === id);
  if (!prompt) return;

  /* Read from the textarea on the matching card */
  const textarea = document.querySelector(`[data-id="${id}"] .prompt-card__notes-input`);
  prompt.notes = textarea ? textarea.value.trim() : '';
  savePrompts(prompts);
  renderCards();
}

/**
 * Clear the note for a prompt, save, re-render.
 * @param {string} id
 */
function handleDeleteNote(id) {
  const prompts = loadPrompts();
  const prompt  = prompts.find(p => p.id === id);
  if (!prompt) return;

  prompt.notes = '';
  savePrompts(prompts);
  renderCards();
}

/**
 * Handle delete: remove prompt by id from storage, re-render.
 * @param {string} id
 */
function handleDelete(id) {
  const prompts = loadPrompts();
  const updated = prompts.filter(p => p.id !== id);
  savePrompts(updated);
  renderCards();
}

/**
 * Toggle isFavorite on a prompt, save, re-render.
 * Plays a brief scale pop on the button to confirm the change.
 * @param {string} id
 * @param {HTMLButtonElement} btn  — the heart button element for the pop animation
 */
function handleFavourite(id, btn) {
  const prompts = loadPrompts();
  const prompt  = prompts.find(p => p.id === id);
  if (!prompt) return;

  prompt.isFavorite = !prompt.isFavorite;
  savePrompts(prompts);

  /* Disable the button during the animation to prevent a race condition
     where rapid double-clicks fire a second toggle before the first
     animationend re-render completes */
  btn.disabled = true;
  btn.classList.add('prompt-card__favourite--popping');
  btn.addEventListener('animationend', () => renderCards(), { once: true });
}

/**
 * Handle filter bar clicks: update activeFilter, toggle active class, re-render.
 * @param {MouseEvent} e
 */
function handleFilterClick(e) {
  const btn = e.target.closest('.filter-bar__btn');
  if (!btn) return;

  /* Update active button styling */
  filterBar.querySelectorAll('.filter-bar__btn').forEach(b =>
    b.classList.remove('filter-bar__btn--active')
  );
  btn.classList.add('filter-bar__btn--active');

  /* Store new filter and re-render */
  activeFilter = btn.dataset.filter;
  renderCards();
}

/* -----------------------------------------------
   Initialisation
----------------------------------------------- */

form.addEventListener('submit', handleSubmit);
filterBar.addEventListener('click', handleFilterClick);

/* Render any prompts already in localStorage on page load */
renderCards();
