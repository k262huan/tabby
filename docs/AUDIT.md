# Tabby — Phase 0 audit

Date: 2026-11-29. Baseline: `440123f` on `main`; audit branch: `codex/phase-0-audit`. The baseline commit preserves the app before this audit. No application code or database records were changed by this phase.

## Outcome and evidence boundaries

Tabby is a working local demonstration of shared expense entry, equal/custom splits, group views, and repayment logging. It is not yet the multi-user MVP in the PRD. Retain its React interface and Express/tRPC services; add persistence and authorization incrementally.

The supplied [PRD](PRD.md) ends mid-sentence in FR-06. FR-01 through FR-05 and the available FR-06 text were reviewed directly. Later requirements below are mapped from the user-provided [task list](TASKLIST.md), not from unseen PRD sections. Full PRD coverage cannot be certified until the remaining text is supplied.

Local OAuth/database configuration is absent. Production settings, existing database records, real account access, deployment health, and service costs have not been verified. No migrations, paid services, or production mutations were performed.

## Architecture and reusable assets

| Layer | Existing implementation | Reuse / change |
|---|---|---|
| Frontend | React 19, TypeScript, Vite, Wouter | Preserve framework and routes; incrementally extract views from `client/src/pages/Home.tsx` |
| Styling | Tailwind 4 plus custom `client/src/index.css`, Lucide icons, Radix UI primitives | Preserve mint/coral/oat visual identity, cards, forms, avatars, desktop rail and mobile dock |
| Client state | React state and user-keyed localStorage in `client/src/lib/tabby.ts` | Keep explicit demo mode; replace authenticated workspace persistence with authorized API queries |
| API | Express + tRPC + Zod + React Query | Extend existing router and error handling; require authenticated identity and membership for financial operations |
| Auth | Manus OAuth, signed project-bound sessions, secure HttpOnly cookies, optional preview bearer token | Existing identity is reusable, but email/password/reset requirements are not implemented |
| Database | Drizzle + mysql2; only `users` table and initial migration | Add relational financial entities after confirming database/provider choice and existing data |
| Deployment | Express/Docker server plus Vercel `api/[...path].ts`, health endpoint, SPA rewrites | Preserve hosting path; check Vercel settings and callback environment before release |
| Tests | Vitest; platform/auth and six domain regression tests | Extend with integer-money, authorization, transaction/concurrency and browser tests |

Routes `/`, `/groups`, `/group/:id`, `/join/:code`, `/history`, `/settlements`, `/profile`, `/add-expense` all render Home; `/404` and unmatched routes render NotFound. Home contains most product state, forms, modal handling, and page components (roughly 2,400 lines).

Backend surface: `/api/health`, `/api/platform/config.js`, `/api/oauth/callback`, and `/api/trpc`. tRPC exposes `auth.me`, `auth.logout`, `system.health`, and admin-only `system.notifyOwner`. No financial or membership API exists. `system.notifyOwner` is a platform-owner notification helper, not user payment notifications.

Reusable product elements: expense form and share preview, group cards and member lists, history rows/filters, profile form, balance helpers, equal-cent allocation, empty states, responsive CSS. Improve the custom Modal using the existing accessible dialog primitives rather than maintaining a separate incomplete dialog system.

Starter scaffolding not used by active product routes includes ComponentShowcase, DashboardLayout, AIChatBox and Map. Recharts appears in the UI chart helper, not the main expense workflow. AI/image/audio/storage helpers are not current product features. Treat dependency removals as a separate measured cleanup; no packages were deleted in this audit.

## Requirement gap matrix

“Partially implemented” means some code/UI exists, not that the complete requirement passes acceptance.

| Requirement | Existing implementation | Status | Required changes |
|---|---|---|---|
| FR-01 Authentication | Manus OAuth plumbing; logout regression test | Implemented but not aligned with PRD | Email/password registration/login/reset; real two-account tests; durable sessions and private shared data |
| FR-02 Home dashboard | Local debt/receivable totals, focus group, recent expenses and Add Expense | Partially implemented | Explicit overall net, person balances, pending confirmations, direct Create Group and person navigation; currency isolation |
| FR-03 Group management | Local name/emoji creation, members, expenses and group net balances | Partially implemented | Persisted membership/admin roles; format/type/currency/description; edit/archive with outstanding-balance warning |
| FR-04 Invitations | Local code lookup and host-based link copying | Implemented but not aligned with PRD | Server invite records, expiry/revocation, authenticated acceptance, unique membership and return-to-invite after login |
| FR-05 Expense entry | Local add/edit/delete, default payer/participants/date, required category, client validation | Partially implemented | Server validation and authorization, optional category/notes, currency, audit history, duplicate protection and exact monetary storage |
| FR-06 Splitting | Equal-cent allocation and exact/custom amounts | Partially implemented | Percentage splits, fraction-of-cent handling, persisted per-user splits, full unseen acceptance criteria |
| Automatic balances (task phase 6) | Corrected repayment signs and derived group nets | Partially implemented | Shared server calculation, confirmed-only payments, minor units/fixed precision, zero-sum guarantees and currency separation |
| Simplified settlements (phase 6.2) | Shows member net balances, manual sender/recipient entry | Missing | Deterministic debtor-creditor allocation preserving net positions and pending reservations |
| Person balances (phase 7) | Workspace-wide net and per-group totals only | Missing | Pairwise authorized obligations by person/currency with opposite directions separately visible |
| Cross-group settlements (phase 8) | Settlement has one groupId | Missing | Batch plus per-group allocations, partial amounts, same sender/recipient/currency validation and reservation handling |
| Payment confirmation (phase 9) | Recording immediately affects balances | Implemented but not aligned with PRD | Pending/confirmed/rejected/cancelled lifecycle; recipient-only atomic confirmation; approved corrections |
| Settlement tracking (phases 9–10) | Local repayment list, every record labelled settled | Partially implemented | Batch/payment method/status/history; confirmed allocation history per group; no duplicate overall entries |
| Expense history (phase 5.8) | Local chronological rows with category/member filters and edit modal | Partially implemented | Shared persistent history, actor/change trail and details; further search/date filters later |
| Notifications (phase 10.3) | Local transient action feedback only | Missing | Recipient-scoped durable notifications, unread counts, links and duplicate prevention |
| User profile (FR-01 / phase 2) | Local name/email edits and generated initials | Partially implemented | Persistent profile, picture storage, preferred currency, account deletion request |
| Responsive design (phase 3) | Desktop sidebar and mobile bottom navigation | Implemented but requires improvements | Profile access on mobile, labelled controls, dialog keyboard handling, fuller device/accessibility verification |

Premium, receipt scanning, conversion, AI analytics, live payments and advertising remain deferred. CAD formatting is hardcoded and no currency is stored on financial records. Do not aggregate multiple currencies in future dashboards.

## Verified baseline

- TypeScript: `node node_modules/typescript/bin/tsc --noEmit` passed.
- Tests: `node node_modules/vitest/vitest.mjs run` passed, 13 tests in three files. Coverage includes partial/full repayment signs, group isolation, edits/deletes, cent-safe equal splits, links, logout and selected platform/session checks.
- Production build: Vite client and esbuild server passed. Vite warns that the classic `/api/platform/config.js` script is not bundled as a module; the build emits that config asset. This is not a failed build.
- Local production server started on port 3100. Missing Manus OAuth configuration is reported; demo use remains available.
- Browser: demo overview rendered; a $10 “Phase 0 audit test” expense saved and survived reload. Overall debt changed $109.50 → $102.00 and focus-group debt $85.50 → $78.00, consistent with a four-person equal split paid by the current user. Only localhost demo storage was affected; that named test record remains there.
- Layout spot checks: desktop 1280×900 and mobile groups 390×844; mobile cards and bottom navigation render. This is not a complete accessibility or all-route regression pass.
- Tracked-file pattern scan found no matching private-key blocks, GitHub token patterns, AWS access keys or quoted secret assignments. No tracked `.env` files or local `.env*` files were found. Public runtime config uses a named whitelist; its tests exclude server credentials. This is a limited scan, not certification of history, deployed settings or all possible secret formats.
- Dependencies were installed previously. The local pnpm wrapper had attempted reinstall/build approval handling; direct installed tool entry points were used successfully for this audit. Docker pins pnpm 10.18.0. Reproduce with the pinned version before changing package-manager configuration.

## Prioritized defects and risks

### High: data integrity and missing trust boundaries

1. **Repayments bypass confirmation.** `handleSaveSettlement` inserts an immediately effective local record. No recipient identity/status/transaction model exists. Implement the phase 8–9 lifecycle before real shared use; do not silently treat legacy demo repayments as confirmed live records.
2. **Amounts can retain fractional cents.** `handleSaveExpense` rounds the expense total but stores raw custom shares; `sharesTotal` validates rounded shares while `calculateMemberNet` subtracts raw shares. Reproduced with amount 1.01 and shares 0.335 / 0.335 / 0.33: validation total is 1.01, calculated nets are 0.68 / -0.33 / -0.33, whose sum is 0.02 instead of zero. Canonicalize all values to integer minor units and test invariant preservation.
3. **Local state is not private shared storage.** All domain operations trust client-held IDs and state. Anyone using the same browser profile can inspect local data; there is no shared server authorization to test. New APIs must derive user identity from the session and verify membership, roles and financial bounds independently.
4. **Repayment validation lacks obligation limits.** Positive amount and different sender/recipient are checked, but not eligibility, available debt or pending reservation amounts. Use server-side transaction checks and idempotency constraints.

### Medium: reliability and usability

5. **Default date uses UTC.** `todayValue()` uses `toISOString().slice(0, 10)`. Browser observation at local November 29 showed November 28 in the new-expense form. Generate the user's local calendar date.
6. **Stored data is not schema-validated.** `loadWorkspace` trusts syntactically valid JSON via a type assertion. Missing arrays/fields can break rendering; `saveWorkspace` has no storage-failure handling. Add versioned validation/recovery, quota/error feedback and a deliberate migration strategy.
7. **Profile validation feedback is not displayed.** `saveProfile` sets formError, but ProfileView does not receive/render it. Empty/invalid saves need visible feedback.
8. **Invalid group IDs silently fall back.** The selected-group lookup falls back to the first group; `/group/not-a-real-id` can show an unrelated group. Show explicit not-found/unauthorized states.
9. **Mobile profile access is absent.** Desktop profile navigation is hidden at the mobile breakpoint; the mobile dock only includes overview/groups/history/settlements/add. The groups label reads “My”. Add a clear Profile destination and label Groups correctly.
10. **Dialog accessibility is incomplete.** Custom Modal has aria-modal but no labelled title association, focus trap, return focus or Escape handler. Reuse existing dialog primitives; check unnamed icon buttons and keyboard interaction of group cards.
11. **Residual invite messaging is optimistic.** The group-page callout still says join a friend's group despite local-only behavior. Real invitation implementation should replace this temporary affordance consistently.
12. **Auth failure visibility is weak.** Missing config makes `startLogin` throw; useAuth error state is not surfaced in Home. `createContext` converts all authentication errors to an anonymous state, obscuring infrastructure failures. Distinguish unavailable service from logged out without exposing secrets.

### Security review limits / future safeguards

Session verification restricts signing algorithm and project ID, and OAuth compares a nonce cookie. Positive controls are present but live end-to-end auth is unverified. Review session revocation, origin/CSRF protection for future financial mutations, rate limits, object-level permissions, upload restrictions and audit trails before launch. The preview bearer token is JavaScript-accessible; avoid expanding that pattern into unnecessary long-lived token storage.

`.gitignore` covers several common env filenames but not every `.env.*` variant. Expand coverage before adding environment examples/configuration. The development debug collector records network/session data; assess redaction and exposure before using real accounts. The storage proxy helper has no per-object authorization and is not registered by current app entry points; do not enable it for private receipts/avatars without access-policy review.

No dependency advisory database or penetration test was run. No claim of “secure” or “no vulnerabilities” is made.

## Environment and deployment inventory

| Variable | Purpose | Exposure |
|---|---|---|
| DATABASE_URL | Current MySQL connection and Drizzle migrations | Server secret |
| MANUS_PROJECT_ID | OAuth/session project binding | Public identifier |
| MANUS_JWT_SECRET | App session signing | Server secret |
| MANUS_OAUTH_API_URL | OAuth exchange/user lookup | Server configuration |
| MANUS_OAUTH_PORTAL_URL | Browser login destination | Public configuration |
| OWNER_OPEN_ID | Optional owner/admin assignment | Server configuration |
| MANUS_API_URL | Optional Manus helper services | Exposed in named public config too |
| MANUS_API_KEY | Optional storage/AI/notification helpers | Server secret |
| MANUS_API_BROWSER_KEY | Optional browser service access | Intentionally public; scope appropriately |
| PORT / NODE_ENV | Server port and environment | Runtime configuration |

No required auth/database variables are configured in this local process. Supabase configuration and client packages are absent. Existing Vercel project settings, environment values and database inventory must be inspected with authorized access before migration/release. Never paste secret values into documentation.

## Least-disruptive implementation proposal

1. **Resolve prerequisites:** obtain missing PRD sections; confirm access to existing auth/database and whether any real users/records exist. Inventory hosting configuration and backups. Keep baseline `440123f` available and continue on a development branch.
2. **Choose the persistence/auth path before migration:** default to retaining React, Express, tRPC and Drizzle. The current SQL dialect is MySQL; Supabase would be an explicit PostgreSQL/auth migration, not just adding an API key. The task list makes Supabase conditional. If retaining Manus cannot satisfy email/password/reset, approve an identity-provider migration with a mapping for existing users first. No paid service or provider switch is assumed.
3. **Foundation and shared identity:** add durable profiles and authorized group membership/invitations; prove two independent accounts can share only their authorized groups. Extract a workspace data-access boundary from Home; preserve existing cards/forms/styles and demo mode.
4. **Financial ledger:** add validated expenses/splits with integer minor units, currency, actor/version metadata, idempotent mutations and deterministic settlement obligations. Move authoritative calculations to shared/server domain code; client previews use the same semantics. Add zero-sum, percentage, exclusion and edit/delete tests.
5. **Settlement lifecycle:** add batches, allocations/reservations and status history. Pending amounts reserve availability but do not reduce confirmed debt. Recipient confirmation locks/revalidates all allocations and applies one atomic transaction; reject/cancel releases reservations. Handle edits while pending and approved reversals explicitly.
6. **Person overview and notifications:** aggregate eligible obligations by sender, recipient and currency while preserving opposite directions and original groups. Wire existing dashboard/history to real data; add person detail and confirmation screens.
7. **Regression and release:** two-user tests, unauthorized access tests, concurrent submit/confirm tests, migration rollback rehearsal, mobile/keyboard checks and Vercel preview verification before merging production changes. Defer premium work.

Proposed additive entities: profiles (linked to users), groups, group_members, group_invitations, expenses, expense_splits, settlement_batches, settlement_allocations, settlement_status_history, notifications; plus appropriate version/audit and reservation records. Enforce foreign keys, unique membership/invite/idempotency constraints, positive and bounded amounts, state transitions, and indexes on membership, group/date, sender/recipient/currency/status. Exact DDL depends on the provider decision and existing records. No migration is applied during Phase 0.

Local demo data must never be silently imported into live finances. An explicit validated import can be designed later. Preserve current user identifiers or provide an explicit identity mapping when changing auth. Keep existing user records until migration is verified and reversible.

## Phase 0 handoff

Audit and proposed sequence are ready for review. Phase 0 is **partially complete**, not fully accepted: the full PRD is missing; live auth/database/production checks remain unverified; the provider/migration plan needs confirmation before major changes. Existing code and records remain preserved. Proceed with these concrete decisions rather than rebuilding the UI or claiming later phases are complete.
