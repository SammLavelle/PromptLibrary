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
