# Tabby MVP implementation plan

## Scope and approach

Tabby is a mobile-first shared-expense workspace for small groups. The starter's Manus OAuth flow remains the sign-in/sign-up surface. The first MVP keeps the product fast to try: the authenticated user's profile is paired with realistic local demo data and all group, expense, split, and settlement changes are persisted in browser storage under the current user key. This avoids introducing unneeded backend complexity while keeping the calculations deterministic and the experience demonstrable in Preview.

The core calculation model stores each expense as a payer, participants, category, and explicit per-member shares. A member's net is `payments made + settlements received - expense shares - settlements sent`; positive means the group owes them and negative means they owe the group. Equal splits are generated in cents with remainder-safe allocation, and custom splits are accepted only when the allocated cents equal the total cents. All derived balances are recomputed from the current expense and settlement collections, so edits and deletes cannot double-count.

## Project structure

- `client/src/pages/Home.tsx` owns the authenticated shell, dashboard, group details, expense entry, history, settlements, and profile/settings views.
- `client/src/lib/tabby.ts` contains domain types, seed data, local persistence, currency helpers, and pure balance/split calculations.
- `client/src/App.tsx` provides the route shell and starter providers.
- `client/src/index.css` defines the Tabby visual system and responsive layout.
- `public/manus-routes.json` declares the user-facing route set.
- `drizzle/schema.ts` and the starter managed database remain intact for future server persistence; the MVP does not add destructive schema changes.

## Design direction

Three candidate styles: Quiet editorial ledger (0.06); Soft utility dashboard (0.04); Playful travel journal (0.08).

Chosen: **Soft utility dashboard**.

- **Design movement:** calm fintech utility with warm editorial accents rather than cold enterprise finance.
- **Core principles:** make the next action obvious; show money directionally; keep dense information airy; use familiar language for first-time users.
- **Color philosophy:** ink navy anchors trust, mint marks money owed to you, warm coral flags money you owe, and oat surfaces make the product feel welcoming for young adults.
- **Layout paradigm:** a roomy app shell with a persistent left rail on desktop and a compact bottom dock on mobile; content is layered in cards with one strong primary action instead of a dense grid.
- **Signature elements:** mint “in your favor” badges, coral “you owe” badges, and small trip-poster group marks using emoji as lightweight visual handles.
- **Interaction philosophy:** every mutation gives immediate feedback, validation is placed beside the relevant field, and modals behave like short, focused tasks.
- **Animation:** use subtle 150–220ms fades and lift-on-hover only; avoid motion that distracts from amounts.
- **Typography system:** system sans for clarity, with extra-bold display numerals and compact uppercase eyebrow labels for hierarchy.
- **Brand essence:** “The friendly way to settle up after real life.” Personality: clear, warm, practical.
- **Brand voice:** headlines are direct and reassuring; CTAs are verbs. Example lines: “Keep the good part of the trip.” and “Add the expense before it gets forgotten.”
- **Wordmark & logo:** a rounded “T” monogram inside a soft mint pill, paired with a lowercase wordmark.
- **Signature brand color:** `#8DE7C2` mint, used sparingly so positive balances feel ownable.

## Required behavior

All eight requested MVP features are represented in the shell: Manus login/profile, group creation, invite-link copy/join affordances, expense entry with equal/custom splits and validation, derived balances, chronological/filterable history, and repayment tracking. Japan Trip seed data is available immediately. Optional production-grade multi-device sync and real email invitations remain outside this first pass.
