# Prompt Library — Component & UX Patterns

## Card anatomy (current)
Top accent stripe (::before pseudo) > Title (h3, bold, ellipsis overflow) > Preview (p, 3-line clamp, muted) > Delete button (align-self: flex-end, danger outline style)

## Interaction conventions
- Hover: box-shadow deepens + translateY(-2px) lift on cards
- Button active: scale(0.97) micro-press
- Focus: 3px primary-coloured box-shadow ring, outline:none
- Transitions: 0.2s ease on most properties

## Accessibility already in place
- aria-label on delete button (`Delete prompt: {title}`)
- `.sr-only` utility exists
- Semantic HTML: header, main, section, article, h1/h2/h3 hierarchy correct

## Star rating — UX review conducted 2026-03-04
- Plan reviewed, key UX issues documented in feature plan review
- CSS row-reverse trick required for sibling-selector hover preview
- Clear-by-reclicking (toggle to 0) missing from plan — important UX expectation
- "Rate this prompt" label needs to persist as sr-only text after rating for screen readers
- Star placement at card bottom-left is appropriate given flex-column card layout
