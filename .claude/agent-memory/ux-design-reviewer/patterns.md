# Prompt Library — Component & UX Patterns

## Card anatomy (current — post-Favourites feature)
Top accent stripe (::before pseudo) > Title (h3, bold, ellipsis overflow) > Preview (p, 3-line clamp, muted) > Footer row (flex, justify-content: flex-end): heart toggle button (left) + delete button (right)

## Interaction conventions
- Hover: box-shadow deepens + translateY(-2px) lift on cards
- Button active: scale(0.97) micro-press
- Focus: 3px primary-coloured box-shadow ring, outline:none
- Transitions: 0.2s ease on most properties

## Accessibility already in place
- aria-label on delete button (`Delete prompt: {title}`)
- aria-label + aria-pressed on heart toggle button (dynamically set per prompt title and state)
- `.sr-only` utility exists
- Semantic HTML: header, main, section, article, h1/h2/h3 hierarchy correct
- Known WCAG AA failure: white text on --color-primary (#6aab6e) is ~2.8:1 contrast (needs 4.5:1 at text-sm). Affects active filter button. Not yet fixed.
- No :focus-visible styles on card buttons (heart, delete) or filter bar buttons — only form inputs have custom focus rings

## Favourites feature — UX review conducted 2026-03-04
- Filter bar (All/Favourites) lives between section heading and card grid — correct placement
- Heart button uses Unicode glyphs (♥/♡) — cross-platform rendering risk on Android/older Windows
- Heart button touch target is undersized: padding: var(--space-xs) only = ~26x26px, needs 44x44px
- Hover and active state on heart are visually identical (both use --color-accent) — must differentiate
- Empty state copy is contextual and instructional — good pattern to replicate
- filter-bar div has no role="group" or aria-label — screen readers lack grouping context
- Active filter button: background solid fill with white text = good active signal, but fails contrast
- --color-primary-subtle token added to :root for hover tint states

## Star rating — UX review conducted 2026-03-04
- Plan reviewed, key UX issues documented in feature plan review
- CSS row-reverse trick required for sibling-selector hover preview
- Clear-by-reclicking (toggle to 0) missing from plan — important UX expectation
- "Rate this prompt" label needs to persist as sr-only text after rating for screen readers
- Star placement at card bottom-left is appropriate given flex-column card layout
