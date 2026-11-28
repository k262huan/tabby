# Tabby — Shared Expenses

Tabby is a mobile-first shared expense tracker for trips, dinners, and everyday plans. This repository contains the functional MVP built with the Manus web-db-user starter (React, Express, tRPC, and Drizzle).

## MVP highlights

- Manus OAuth sign-in, logout, and profile/settings affordances.
- Group creation, member lists, invitation links, and join-code flow.
- Expense entry with equal or custom participant splits and validation.
- Derived balances that include repayments without double-counting.
- Chronological expense history with category/member filters.
- Repayment tracking and seeded Japan Trip demonstration data.
- Responsive desktop sidebar and mobile bottom navigation.

The current MVP persists the active workspace in browser storage keyed to the signed-in user so the full interaction can be tested immediately. The managed database and starter auth contracts remain configured for a future server-backed workspace model.

## Development

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations.
- `pnpm db:push`: generate and apply intentional schema changes.
- `pnpm check` / `pnpm test`: typecheck and application tests.

Platform configuration is readable and editable through `webdev.config`. Private runtime values remain server-side, and the managed `/manus-storage/` namespace is reserved for platform assets.

## Current limits

Workspace data stays in this browser, even after sign-in; it is not backed up or synchronized between devices. Invitation links only resolve groups already in that local workspace. Real collaboration requires server-backed groups, memberships, expenses, and repayments. Search, notifications, photo upload, and money transfers are not implemented. History supports browser printing / saving as PDF, not a structured data export. Currency is currently CAD.

Balances include repayments in the direction that reduces the sender's debt and the recipient's receivable. Overview debt and receivable totals sum each group's position separately, while the focus card shows only its selected group's balance.
