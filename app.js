/* ==========================================================================
   Prompt Library – app.js
   Handles: loading from localStorage, saving new prompts, deleting prompts,
   and rendering the prompt list.
   ========================================================================== */

const STORAGE_KEY = 'promptLibrary_prompts';

/* ---------- DOM references ------------------------------------------------ */
const form          = document.getElementById('promptForm');
const titleInput    = document.getElementById('promptTitle');
const contentInput  = document.getElementById('promptContent');
const promptList    = document.getElementById('promptList');
const emptyMessage  = document.getElementById('emptyMessage');


/* ---------- Data helpers --------------------------------------------------- */

/** Read prompts array from localStorage. Returns [] if nothing stored. */
function loadPrompts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

/** Persist the prompts array to localStorage. */
function savePrompts(prompts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
}

/** Add a new prompt object to the list and persist it. */
function addPrompt(title, content) {
  const prompts = loadPrompts();

  /* Build a simple prompt object with a unique id and creation timestamp */
  const prompt = {
    id:        crypto.randomUUID(),
    title:     title.trim(),
    content:   content.trim(),
    createdAt: new Date().toISOString(),
  };

  prompts.unshift(prompt); /* prepend so newest appears first */
  savePrompts(prompts);
  return prompt;
}

/** Remove a prompt by id and persist the updated list. */
function deletePrompt(id) {
  const prompts = loadPrompts().filter(p => p.id !== id);
  savePrompts(prompts);
}


/* ---------- Rendering ------------------------------------------------------ */

/** Format an ISO date string into a readable label, e.g. "3 Mar 2026, 14:05" */
function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    day:    'numeric',
    month:  'short',
    year:   'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  });
}

/**
 * Build and return a <li> element for a single prompt.
 * Uses BEM class names matching the CSS component: prompt-card.
 */
function createPromptCard(prompt) {
  const li = document.createElement('li');

  /* BEM block */
  li.className = 'prompt-card';
  li.dataset.id = prompt.id; /* store id for deletion */

  li.innerHTML = `
    <div class="prompt-card__header">
      <h3 class="prompt-card__title">${escapeHtml(prompt.title)}</h3>
      <button
        class="btn btn--ghost-danger prompt-card__delete"
        aria-label="Delete prompt: ${escapeHtml(prompt.title)}"
        data-id="${prompt.id}"
      >Delete</button>
    </div>
    <p class="prompt-card__body">${escapeHtml(prompt.content)}</p>
    <p class="prompt-card__meta">Saved ${formatDate(prompt.createdAt)}</p>
  `;

  return li;
}

/** Render the full prompt list from localStorage into the DOM. */
function renderPrompts() {
  const prompts = loadPrompts();

  /* Clear existing cards */
  promptList.innerHTML = '';

  if (prompts.length === 0) {
    /* Show the "no prompts" message and bail out */
    emptyMessage.classList.remove('library__empty--hidden');
    return;
  }

  /* Hide the empty-state message */
  emptyMessage.classList.add('library__empty--hidden');

  /* Append a card for each prompt */
  prompts.forEach(prompt => {
    promptList.appendChild(createPromptCard(prompt));
  });
}

/**
 * Escape special HTML characters to prevent XSS when injecting
 * user-supplied text via innerHTML.
 */
function escapeHtml(str) {
  return str
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#039;');
}


/* ---------- Event listeners ------------------------------------------------ */

/** Handle form submission – validate, save, re-render, reset. */
form.addEventListener('submit', function (e) {
  e.preventDefault(); /* prevent page reload */

  const title   = titleInput.value;
  const content = contentInput.value;

  if (!title || !content) return; /* browser validation covers this, but be safe */

  addPrompt(title, content);
  renderPrompts();
  form.reset(); /* clear inputs after saving */
  titleInput.focus(); /* return focus to first field */
});

/**
 * Handle delete via event delegation on the list container.
 * One listener covers all current and future cards.
 */
promptList.addEventListener('click', function (e) {
  const deleteBtn = e.target.closest('.prompt-card__delete');
  if (!deleteBtn) return; /* click was not on a delete button */

  const id = deleteBtn.dataset.id;
  deletePrompt(id);
  renderPrompts();
});


/* ---------- Initialise ----------------------------------------------------- */

/* Render saved prompts when the page first loads */
renderPrompts();
