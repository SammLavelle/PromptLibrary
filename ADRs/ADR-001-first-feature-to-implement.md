# ADR-001: First Feature to Implement — Prompt Favourites vs. 5-Star Rating

## Status

Accepted

## Date

2026-03-04

---

## Context

The Prompt Library is a single-page vanilla JS app (HTML, CSS, JavaScript, no build step) that lets a user save and manage AI prompts. Persistence is via localStorage. There is no backend, no authentication, and no multi-user support. The UI is a card grid; CSS follows BEM naming and an Inverted Triangle structure.

Two features have been proposed, each reviewed by a senior architect and a UX designer:

- **Feature A: 5-Star Rating Component** — rate each prompt 1–5 stars, stored in localStorage, with a "Top Rated" sort option.
- **Feature B: Prompt Favourites** — boolean heart-toggle per card, stored in localStorage, with a "Favourites" filter tab.

Both features are feasible on the existing stack. The question is which to implement first.

---

## Options Considered

### Option A: 5-Star Rating Component

| Dimension | Summary |
|---|---|
| User value | Lets the user track prompt effectiveness over time. A meaningful personal-productivity feature for a library that may grow to tens or hundreds of prompts. |
| Effort | ~2–3 hours (architect estimate) |
| UX readiness | Moderate. Two critical issues must be resolved before build: keyboard accessibility (WCAG 2.1 SC 2.1.1 violation with `<span>` elements) and click-to-deselect (no undo for accidental overwrites). Four further improvements flagged as "should fix." |
| Open issues | 6 issues total (2 critical, 4 should-fix, 3 nice-to-have). Key unresolved design questions: whether `ratedAt` is kept or dropped, what the empty-state for "Top Rated" looks like, how to suppress card-hover lift conflict. Render strategy conflict (`renderStars` vs `renderCards`) must be resolved before a line of code is written. |
| Risk | Higher. More interactive states, more CSS complexity (row-reverse hover trick), more edge cases (unrated sort order, progressive disclosure for unrated cards). Pulse animation needs `prefers-reduced-motion` guard. The user story as written overpromises — "help others identify high-quality prompts" is not achievable without a backend. |

### Option B: Prompt Favourites

| Dimension | Summary |
|---|---|
| User value | Lets the user surface their most-used prompts instantly without scrolling. Solves a concrete navigation problem that becomes acute as the library grows. Clear, well-understood interaction model (favouriting is a known pattern). |
| Effort | ~1.5–2 hours (architect estimate) |
| UX readiness | Higher. Two critical issues flagged, but both are placement/structural decisions (icon location, filter bar home) with explicit, agreed fixes already specified in the review. No ambiguity about what "done" looks like. |
| Open issues | 5 issues total (2 critical, 3 should-fix, 3 nice-to-have). All critical issues have prescribed fixes. No render-strategy conflicts. Schema is clean after stripping copy-paste artefacts. |
| Risk | Lower. Boolean toggle is the simplest possible data model. `renderCards()` already handles full re-renders. Filter logic is a straightforward array filter at render time. Accepting filter-state reset on refresh is sound for v1 and avoids sessionStorage complexity. |

---

## Decision

**Implement Feature B: Prompt Favourites first.**

---

## Rationale

The comparison across every dimension favours Favourites:

**1. Lower effort with a cleaner implementation path.**
Favourites is estimated at 1.5–2 hours versus 2–3 hours for Rating. More importantly, Favourites has no unresolved architectural questions at the start of implementation. The render-strategy conflict in the Rating plan (whether to call `renderStars` in-place or rely on a full `renderCards` re-render) must be resolved before implementation begins — it is not just a detail, it affects the fundamental update loop. Favourites has no equivalent blocker.

**2. Pre-specified critical fixes.**
Both features carry two critical UX issues that must be resolved before shipping. The difference is that Favourites' critical fixes are already fully specified: move the icon to the card footer row; place the filter bar above `.card-grid` with "All" and "Favourites" buttons. A developer can act on these immediately. The Rating feature's critical fix for keyboard accessibility (adopt `role="radiogroup"` / `role="radio"` or `<button>` per star) requires a structural decision about the DOM that ripples into the CSS hover implementation. It is solvable but requires more upfront design resolution.

**3. Simpler data model with no dead fields.**
Favourites adds a single boolean field: `isFavorite: false`. The Rating plan adds `rating` and `ratedAt`. The `ratedAt` field has no declared consumer in the current plan — the architect and UX reviewer both flagged it as a decision that must be made before build. Dead schema fields become maintenance debt in a codebase with no schema migration path (localStorage, no backend).

**4. The core user story is fully achievable without a backend.**
The Rating feature's stated user story includes "help others identify high-quality prompts at a glance" — this is not deliverable. The app has one user and no server. The user story requires scoping down before implementation, which adds pre-work. The Favourites user story ("quickly access my most-used prompts") is precisely what the feature delivers as specified.

**5. Established design token coverage.**
The filled heart state maps directly to `--color-accent` (`#f4a7b9`), a token already in the design system. No new tokens are needed. This keeps the implementation self-contained.

**6. Sequencing logic.**
The architect review for Favourites flags an icon conflict: "don't use stars — stars are taken by the rating feature." This note is written from the assumption that Rating ships first. If Favourites ships first, that conflict does not yet exist and the icon choice (heart) remains unambiguous regardless of future Rating implementation. Implementing Favourites first has no adverse sequencing effect on Rating; implementing Rating first creates a minor constraint on Favourites.

---

## Consequences

**Implementing Favourites first:**

- Delivers a working, shippable feature in approximately 1.5–2 hours with all critical issues resolved per the specified fixes.
- Establishes a filter control bar above `.card-grid` as a reusable UI pattern. The Rating feature's "Top Rated" sort option can be integrated into this same control bar when it ships, creating consistent chrome.
- The `<button>` pattern for the heart icon (noted as a must in the UX review) sets a codebase precedent that directly benefits the Rating feature's keyboard accessibility requirement — star elements should follow the same `<button>` pattern.
- Leaves Rating in a deferred state. Before Rating is picked up, the team must resolve: (a) render strategy (`renderStars` in-place vs. full `renderCards` re-render), (b) the purpose or removal of `ratedAt`, (c) progressive disclosure strategy for unrated cards, and (d) the user story correction to remove multi-user language.

**Deferring Rating:**

- Rating is not abandoned. It remains a valid next feature. The work done on Favourites (filter bar, `<button>` pattern, animation tokens) directly reduces the effort of Rating when it is scheduled.
- The deferred status should be recorded in `FeaturePlans/5StarRating.md` so the open issues are not re-litigated from scratch in the next planning cycle.
