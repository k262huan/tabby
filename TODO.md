# Tabby MVP TODO

## Authentication and profile

- [ ] Allow users to sign up, log in, and log out through the starter Manus OAuth flow.
- [ ] Display the signed-in user's name and email, and provide a profile/settings view with a local profile picture/initials treatment.
- [ ] Display the user's personal dashboard after logging in, while keeping a usable logged-out login prompt.

## Groups and invitations

- [ ] Allow users to create named expense groups and immediately show them in My Groups.
- [ ] Display each group's member list, member counts, current balances, and shared expenses.
- [ ] Generate an invitation link for a group, support copying it, and provide a join-group affordance for an existing group link.

## Expense entry and splitting

- [ ] Add an expense with description, total amount, date, payer, group, participants, and a category from food, transportation, accommodation, shopping, or entertainment.
- [ ] Support equal splitting among selected members.
- [ ] Support custom per-member amounts and validate that allocated amounts equal the original total before saving.
- [ ] Clearly display each participant's share and show validation errors for missing or invalid values.

## Balances and history

- [ ] Automatically calculate who owes and who is owed from expenses and repayments without double-counting.
- [ ] Recompute balances after adding, editing, or deleting an expense.
- [ ] Show a chronological expense history with description, amount, date, payer, participants, category, and a detail view.
- [ ] Provide filters by category and group member where practical.

## Settlements

- [ ] Record repayments with amount, sender, recipient, date, and group.
- [ ] Update outstanding balances after a repayment is recorded.
- [ ] Show outstanding and settled states plus repayment history.

## Seed data and delivery

- [ ] Populate a Japan Trip group with four members and hotel, dinner, train, shopping, and convenience store expenses with different payers and split arrangements.
- [ ] Keep the layout responsive and easy to use on a mobile viewport.
- [ ] Keep data persistent where possible and preserve the starter managed database/auth configuration for future server-backed storage.
- [ ] Verify diagnostics, typecheck, build, route manifest, and push completed changes to the existing `tabby` repository.
