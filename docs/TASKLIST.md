# Tabby — Development Task List

**Reference Document:** PRD.md  
**Project:** Tabby  
**Development Approach:** Extend the existing codebase  
**Budget:** $0 initial additional cash expenditure  
**Priority:** Functional MVP before advanced features

---

# 1. Development Instructions

This project already contains an existing codebase developed by a team member. The objective is to continue developing the existing application according to PRD.md rather than rebuilding Tabby from scratch.

Before making any changes:

- Review the entire existing codebase.
- Understand the current application architecture.
- Identify existing functionality and interface components.
- Compare the existing implementation against PRD.md.
- Preserve working features, layouts, and components wherever possible.
- Reuse existing code before creating new components.
- Avoid unnecessary changes to the existing technology stack.
- Do not delete existing functionality without justification.
- Do not overwrite existing database records.
- Do not introduce paid services without approval.
- Complete and test each development stage before proceeding.
- Update this task list as development progresses.

If an existing implementation conflicts with the PRD, document the conflict and determine the least disruptive way to resolve it.

## Task Status Legend

- [ ] Not started or not yet verified
- [x] Completed and tested

Additional status labels:

- IN PROGRESS
- PARTIALLY IMPLEMENTED
- BLOCKED
- NEEDS REVIEW

A task should only be marked as completed after its functionality has been verified.

---

# Phase 0 — Existing Codebase Review

**Priority: Critical**

Complete this phase before implementing new features.

## 0.1 Repository Setup

- [x] Access the existing Tabby GitHub repository.
- [x] Clone or import the existing repository into the development environment.
- [x] Identify the current development branch.
- [x] Preserve the original codebase through a backup branch or commit.
- [x] Create a separate development branch for new implementation.
- [x] Review the existing README and documentation.
- [x] Review existing commit history.
- [x] Install required dependencies.
- [x] Identify required environment variables.
- [x] Confirm that private credentials are not exposed.
- [x] Successfully run the existing application locally or in the development environment.

## 0.2 Codebase Audit

- [x] Identify the existing frontend framework.
- [x] Identify the existing backend framework.
- [x] Identify the existing database and authentication services.
- [x] Review the folder structure.
- [x] Review existing pages and routes.
- [x] Review reusable UI components.
- [x] Review existing styling and design system.
- [x] Review database schemas.
- [x] Review existing API endpoints.
- [x] Review financial calculation logic.
- [x] Identify hardcoded or placeholder data.
- [x] Identify incomplete features.
- [x] Identify existing bugs.
- [x] Identify potential security vulnerabilities.
- [x] Identify unnecessary dependencies or duplicate components.

## 0.3 PRD Gap Analysis

Compare the existing application against every functional requirement in PRD.md.

Create a file named AUDIT.md containing the following information for each requirement:

| Requirement              | Existing Implementation | Status  | Required Changes |
| ------------------------ | ----------------------- | ------- | ---------------- |
| Authentication           | To be reviewed          | Unknown | To be determined |
| Home dashboard           | To be reviewed          | Unknown | To be determined |
| Group management         | To be reviewed          | Unknown | To be determined |
| Group invitations        | To be reviewed          | Unknown | To be determined |
| Expense entry            | To be reviewed          | Unknown | To be determined |
| Custom expense splitting | To be reviewed          | Unknown | To be determined |
| Automatic balances       | To be reviewed          | Unknown | To be determined |
| Simplified settlements   | To be reviewed          | Unknown | To be determined |
| Person-based balances    | To be reviewed          | Unknown | To be determined |
| Cross-group settlements  | To be reviewed          | Unknown | To be determined |
| Payment confirmation     | To be reviewed          | Unknown | To be determined |
| Settlement tracking      | To be reviewed          | Unknown | To be determined |
| Expense history          | To be reviewed          | Unknown | To be determined |
| Notifications            | To be reviewed          | Unknown | To be determined |
| User profile             | To be reviewed          | Unknown | To be determined |
| Responsive design        | To be reviewed          | Unknown | To be determined |

Classify each feature as:

- Fully implemented and working
- Implemented but requires improvements
- Partially implemented
- Missing
- Implemented but not aligned with the PRD

## 0.4 Development Planning

- [x] Identify which existing components can be reused.
- [x] Identify which existing features require modifications.
- [x] Identify missing features that must be developed.
- [x] Identify required database migrations.
- [x] Identify dependencies between development tasks.
- [x] Identify potential conflicts with existing functionality.
- [x] Update TASKLIST.md based on the audit.
- [x] Mark verified existing functionality as completed.
- [x] Document proposed architectural changes.
- [x] Confirm the implementation plan before major changes.

### Phase 0 Completion Criteria

- The existing application runs successfully.
- Existing functionality has been documented.
- The original codebase has been preserved.
- All PRD requirements have been evaluated.
- Missing and incomplete functionality has been identified.
- No unnecessary redevelopment has occurred.

---

# Phase 1 — Application Foundation and Database

**Priority: Critical**

**PRD Reference:** Sections 10 and 11

## 1.1 Application Architecture

- [x] Preserve the existing technology stack where feasible.
- [x] Resolve critical existing application errors.
- [ ] Organize application routes and page structure.
- [x] Identify and reuse shared components.
- [ ] Configure environment variables.
- [ ] Establish consistent error handling.
- [ ] Establish loading and empty states.
- [ ] Ensure the application supports responsive layouts.

## 1.2 Database Setup

Review the existing database before creating new tables.

Ensure that the database supports the following entities:

- [ ] Profiles
- [ ] Groups
- [ ] Group Members
- [ ] Group Invitations
- [ ] Expenses
- [ ] Expense Splits
- [ ] Settlement Batches
- [ ] Settlement Allocations
- [ ] Settlement Status History
- [ ] Notifications

Future entities:

- [ ] Purchases — deferred until monetization development

## 1.3 Database Migration

- [ ] Review existing database records.
- [ ] Back up existing data before schema changes.
- [x] Identify existing tables that can be extended.
- [x] Avoid creating duplicate tables for existing functionality.
- [x] Create migration scripts for required schema changes.
- [x] Establish foreign key relationships.
- [x] Add appropriate database constraints.
- [x] Add unique constraints to prevent duplicate records.
- [x] Add indexes for frequently accessed records.
- [ ] Test migrations in a development environment.
- [ ] Confirm existing data remains accessible after migration.

## 1.4 Database Security

- [ ] Configure secure database access.
- [ ] Enable Supabase Row Level Security if Supabase is used.
- [ ] Restrict profile modifications to authorized users.
- [ ] Restrict group data access to group members.
- [ ] Restrict expense modifications according to permissions.
- [ ] Restrict settlement confirmation to intended recipients.
- [ ] Restrict notification access to intended users.
- [ ] Prevent unauthorized access to unrelated expense groups.
- [ ] Ensure private service credentials remain server-side.

### Phase 1 Completion Criteria

- The application connects successfully to its database.
- Existing records remain intact.
- Required database entities are available.
- Unauthorized users cannot access private financial records.

---

# Phase 2 — Authentication and User Profiles

**Priority: Must Have**

**PRD Reference:** FR-01

## 2.1 Authentication

- [ ] Review existing authentication functionality.
- [ ] Implement or complete user registration.
- [ ] Implement or complete user login.
- [ ] Implement logout.
- [ ] Implement password reset.
- [ ] Implement session persistence.
- [ ] Implement protected application routes.
- [ ] Display appropriate authentication errors.
- [ ] Redirect authenticated users to the dashboard.

## 2.2 User Profiles

- [ ] Create or complete user profile records.
- [ ] Allow users to edit their display name.
- [ ] Allow users to upload a profile picture.
- [ ] Allow users to select a preferred currency.
- [ ] Display account information.
- [ ] Implement profile settings.
- [ ] Implement account deletion request functionality.

## 2.3 Authentication Testing

- [ ] Test registration using two separate accounts.
- [ ] Test valid and invalid login credentials.
- [ ] Test logout and session restoration.
- [ ] Test password reset.
- [ ] Test unauthorized route access.
- [ ] Confirm user data persists across sessions.

### Phase 2 Completion Criteria

At least two independent users can register, log in, manage their profiles, and access their own data.

---

# Phase 3 — User Interface and Navigation

**Priority: Must Have**

**PRD Reference:** Sections 6 and 7

## 3.1 Existing Design Review

- [ ] Review the existing visual identity.
- [ ] Review existing colours and typography.
- [ ] Review existing icons and illustrations.
- [ ] Preserve working interface components.
- [ ] Identify inconsistencies with the PRD.
- [ ] Establish a consistent design system without unnecessary redesign.

## 3.2 Navigation

Implement or update the following navigation items:

- [ ] Home
- [ ] Groups
- [ ] Add Expense
- [ ] Balances
- [ ] Profile

Additional navigation:

- [ ] Activity and notifications
- [ ] Payment history
- [ ] Group settings
- [ ] Premium upgrades

## 3.3 Responsive Layout

- [ ] Implement mobile bottom navigation.
- [ ] Implement desktop sidebar or equivalent navigation.
- [ ] Ensure Add Expense is prominently accessible.
- [ ] Ensure forms fit mobile screens.
- [ ] Ensure buttons are touch-friendly.
- [ ] Ensure financial amounts are clearly labelled.
- [ ] Ensure colours have sufficient contrast.
- [ ] Implement consistent loading states.
- [ ] Implement consistent error states.
- [ ] Implement useful empty states.

### Phase 3 Completion Criteria

Users can navigate between all core application sections on desktop and mobile without broken layouts or routes.

---

# Phase 4 — Expense Group Management

**Priority: Must Have**

**PRD Reference:** FR-03 and FR-04

## 4.1 Group Creation

- [ ] Review existing group creation functionality.
- [ ] Allow users to create expense groups.
- [ ] Support group names.
- [ ] Support group descriptions.
- [ ] Support group icons.
- [ ] Support group types.
- [ ] Support temporary groups.
- [ ] Support ongoing groups.
- [ ] Support default group currencies.
- [ ] Automatically assign the creator as a group administrator.

## 4.2 Groups Page

- [ ] Display groups the user belongs to.
- [ ] Display group names and icons.
- [ ] Display member counts.
- [ ] Display individual group balances.
- [ ] Provide access to group details.
- [ ] Provide a Create Group button.

## 4.3 Group Details

- [ ] Display group information.
- [ ] Display group members.
- [ ] Display total group spending.
- [ ] Display outstanding balances.
- [ ] Display expense history.
- [ ] Display pending repayments.
- [ ] Provide an Add Expense button.
- [ ] Provide a Settle Up button.
- [ ] Provide an Invite Members button.
- [ ] Provide access to group settings.

## 4.4 Group Invitations

- [ ] Generate shareable invitation links.
- [ ] Generate unique invitation codes.
- [ ] Allow users to accept invitations.
- [ ] Redirect unauthenticated invitees to registration or login.
- [ ] Return invitees to the intended group after authentication.
- [ ] Prevent duplicate group memberships.
- [ ] Support invitation expiration.
- [ ] Support invitation revocation.
- [ ] Ensure only authorized users can join private groups.

## 4.5 Group Management

- [ ] Allow authorized users to edit group information.
- [ ] Implement administrator and member permissions.
- [ ] Allow administrators to manage invitations.
- [ ] Prevent member removal from invalidating financial records.
- [x] Implement group archiving.
- [x] Display warnings when archiving groups with outstanding balances.
- [x] Preserve archived group histories.

### Phase 4 Completion Criteria

Two or more independent users can create, join, and interact with the same expense group.

The same users can belong to multiple shared groups simultaneously.

---

# Phase 5 — Expense Entry and Custom Splitting

**Priority: Must Have**

**PRD Reference:** FR-05, FR-06 and FR-13

## 5.1 Expense Entry Interface

- [ ] Review the existing expense entry form.
- [ ] Implement amount input.
- [ ] Implement expense description input.
- [ ] Implement group selection.
- [ ] Implement payer selection.
- [ ] Implement participant selection.
- [ ] Implement splitting method selection.
- [ ] Implement currency display.
- [ ] Implement date selection.
- [ ] Implement optional notes.
- [ ] Implement individual contribution previews.
- [ ] Implement Save Expense functionality.

## 5.2 Default Expense Settings

- [ ] Default payer to the current user.
- [ ] Default participants to all group members.
- [ ] Default splitting method to equal split.
- [ ] Default currency to the group's currency.
- [ ] Default date to the current date.
- [ ] Allow users to modify default selections.

## 5.3 Equal Splitting

- [ ] Divide expenses equally among selected participants.
- [ ] Handle decimal rounding correctly.
- [ ] Ensure all individual shares equal the expense total.

## 5.4 Exact Amount Splitting

- [ ] Allow users to enter individual contribution amounts.
- [ ] Display remaining unallocated amounts.
- [ ] Validate that individual amounts equal the expense total.
- [ ] Prevent saving invalid splits.

## 5.5 Percentage Splitting

- [ ] Allow users to assign individual percentages.
- [ ] Display remaining unallocated percentages.
- [ ] Validate that percentages equal 100%.
- [ ] Convert percentages into monetary amounts.
- [ ] Handle monetary rounding correctly.

## 5.6 Participant Selection

- [ ] Allow users to select specific group members.
- [ ] Allow users to exclude non-participating members.
- [ ] Allow the payer to be excluded from the expense split.
- [ ] Prevent excluded participants from being charged.
- [ ] Require at least one participant.

## 5.7 Expense Management

- [ ] Save expenses to persistent database storage.
- [ ] Save individual expense split records.
- [ ] Allow authorized users to edit expenses.
- [ ] Allow authorized users to delete expenses.
- [ ] Recalculate affected balances after modifications.
- [ ] Preserve relevant modification history.
- [ ] Prevent duplicate expense submissions.
- [ ] Validate expense inputs on the server.

## 5.8 Expense History

- [ ] Display chronological group expenses.
- [ ] Display expense descriptions.
- [ ] Display amounts and currencies.
- [ ] Display payer information.
- [ ] Display expense dates.
- [ ] Display individual contributions.
- [ ] Implement expense detail pages.
- [ ] Display expense creators and modification information.

### Phase 5 Completion Criteria

Users can record, edit, delete, and review shared expenses using all three splitting methods.

All expense records persist in the database and individual contributions are calculated accurately.

---

# Phase 6 — Automatic Balance Calculations

**Priority: Critical**

**PRD Reference:** FR-07 and FR-08

## 6.1 Financial Calculation Engine

- [ ] Review existing balance calculation logic.
- [ ] Identify incorrect or incomplete calculations.
- [ ] Establish a consistent monetary representation.
- [ ] Store monetary values using integer minor units or fixed-precision decimals.
- [ ] Calculate total expenses paid by each member.
- [ ] Calculate total assigned expense shares.
- [ ] Calculate confirmed repayments sent.
- [ ] Calculate confirmed repayments received.
- [ ] Calculate individual net balances.

Use the following formula:

Net Balance = Expenses Paid − Assigned Shares + Confirmed Repayments Sent − Confirmed Repayments Received

- [ ] Ensure positive balances represent money receivable.
- [ ] Ensure negative balances represent money owed.
- [ ] Ensure zero balances represent settled accounts.
- [ ] Ensure all member balances within a group sum to zero.
- [ ] Exclude pending repayments from confirmed balance calculations.
- [ ] Recalculate balances after expense modifications.
- [ ] Validate calculations on the server.

## 6.2 Simplified Group Settlements

- [ ] Identify group members with outstanding debts.
- [ ] Identify group members who are owed money.
- [ ] Generate valid suggested repayments.
- [ ] Reduce unnecessary repayment transactions.
- [ ] Preserve every member's net financial balance.
- [ ] Use a deterministic settlement algorithm.
- [ ] Display suggested repayment recipients and amounts.
- [ ] Ensure pending repayment allocations remain identifiable.
- [ ] Prevent recalculation from making pending obligations available for duplicate payment.

## 6.3 Currency Handling

- [ ] Associate every financial record with a currency.
- [ ] Use one currency per group during the initial MVP.
- [ ] Prevent unsupported cross-currency expenses.
- [ ] Display different currency totals separately.
- [ ] Prevent invalid currency aggregation.

## 6.4 Balance Calculation Tests

- [ ] Test equal splits.
- [ ] Test unequal splits.
- [ ] Test percentage splits.
- [ ] Test excluded participants.
- [ ] Test payers excluded from splits.
- [ ] Test multiple expenses.
- [ ] Test multiple payers.
- [ ] Test expense modifications.
- [ ] Test expense deletion.
- [ ] Test decimal rounding.
- [ ] Test zero-balance groups.
- [ ] Test groups containing multiple debtors and creditors.

### Phase 6 Completion Criteria

All financial calculation tests pass, group balances remain accurate, and suggested repayments preserve each member's net financial position.

---

# Phase 7 — Home Dashboard and Person-Based Balances

**Priority: Must Have**

**PRD Reference:** FR-02 and FR-09

## 7.1 Home Dashboard

- [ ] Review the existing dashboard.
- [ ] Replace hardcoded financial data with actual database calculations.
- [ ] Display total money owed.
- [ ] Display total money receivable.
- [ ] Display overall net balances by currency.
- [ ] Display active expense groups.
- [ ] Display outstanding balances by person.
- [ ] Display recent activity.
- [ ] Display pending payment confirmations.
- [ ] Provide quick expense-entry functionality.
- [ ] Provide quick group creation functionality.

## 7.2 Balances Page

- [ ] Create or update the Balances page.
- [ ] Implement a By Person view.
- [ ] Implement a By Group view.
- [ ] Display amounts owed and amounts receivable.
- [ ] Display outstanding balances.
- [ ] Display pending repayments.
- [ ] Display confirmed repayment history.

## 7.3 Person-Based Aggregation

- [ ] Identify individuals using unique user IDs.
- [ ] Retrieve valid settlement obligations across authorized shared groups.
- [ ] Consolidate obligations involving the same individual.
- [ ] Group obligations by currency.
- [ ] Display the number of associated expense groups.
- [ ] Display total amounts owed to each individual.
- [ ] Display total amounts receivable from each individual.
- [ ] Display reciprocal obligations separately.
- [ ] Prevent double counting.
- [ ] Exclude unrelated group information.

## 7.4 Individual Balance Page

- [ ] Display the selected person's name and profile picture.
- [ ] Display total outstanding amounts.
- [ ] Display associated shared expense groups.
- [ ] Display individual group obligations.
- [ ] Display pending repayments.
- [ ] Display previous confirmed repayments.
- [ ] Provide a Settle Up button.
- [ ] Provide access to selectable group obligations.

### Phase 7 Completion Criteria

If a user owes the same individual $50 in one group and $50 in another group, the application correctly displays a combined outstanding amount of $100, with a breakdown of both groups.

---

# Phase 8 — Cross-Group Settlement Functionality

**Priority: Critical — Key Product Feature**

**PRD Reference:** FR-10

## 8.1 Settlement Selection Interface

- [ ] Allow users to select an individual they owe money to.
- [ ] Display outstanding obligations associated with that individual.
- [ ] Display the original expense group for each obligation.
- [ ] Display outstanding amounts.
- [ ] Display pending repayment amounts.
- [ ] Display amounts currently available for repayment.
- [ ] Add selection checkboxes for individual group obligations.
- [ ] Add Select All functionality.
- [ ] Allow users to deselect individual obligations.
- [ ] Automatically calculate the combined repayment amount.

## 8.2 Partial Repayments

- [ ] Allow users to specify partial repayment amounts.
- [ ] Allow users to allocate amounts across selected groups.
- [ ] Display remaining outstanding balances.
- [ ] Prevent allocations exceeding eligible outstanding obligations.
- [ ] Prevent negative repayment amounts.
- [ ] Validate that allocations equal the combined repayment total.

## 8.3 Settlement Batch Creation

- [ ] Implement the Settlement Batches entity.
- [ ] Implement the Settlement Allocations entity.
- [ ] Associate each repayment with one sender.
- [ ] Associate each repayment with one recipient.
- [ ] Associate each allocation with its original expense group.
- [ ] Support single-group repayments using the same settlement batch structure.
- [ ] Support multiple-group repayments.
- [ ] Validate that all allocations use the same currency.
- [ ] Validate that all allocations involve the same sender and recipient.
- [ ] Prevent duplicate settlement submissions.

## 8.4 Combined Settlement Interface

- [ ] Display sender information.
- [ ] Display recipient information.
- [ ] Display selected expense groups.
- [ ] Display individual repayment allocations.
- [ ] Display the combined repayment amount.
- [ ] Display the repayment currency.
- [ ] Allow users to select an external payment method.
- [ ] Allow users to enter optional notes.
- [ ] Explain that payment occurs outside Tabby.
- [ ] Explain that recipient confirmation is required.
- [ ] Implement the Mark as Sent button.

## 8.5 Pending Allocation Management

- [ ] Reserve selected allocations when a repayment is submitted.
- [ ] Prevent reserved amounts from being selected again.
- [ ] Keep confirmed outstanding balances unchanged.
- [ ] Display reserved amounts as pending confirmation.
- [ ] Handle expense changes while repayments are pending.
- [ ] Detect conflicts between pending allocations and recalculated balances.
- [ ] Release reservations when repayments are rejected or cancelled.

### Required Test Scenario

Create two users:

- Robbie
- Vicky

Create two groups:

- Japan Trip
- University Friends

Create expenses resulting in:

- Robbie owes Vicky $50 in Japan Trip.
- Robbie owes Vicky $50 in University Friends.

Expected result:

- Robbie can view a combined $100 outstanding balance.
- Robbie can select both group obligations.
- Robbie can create one $100 repayment record.
- The repayment contains two separate $50 allocations.
- Both allocations are marked as pending.
- Neither group's confirmed balance is reduced until Vicky confirms receipt.

### Phase 8 Completion Criteria

Users can consolidate multiple same-currency obligations owed to the same individual into one full or partial repayment record without losing individual group histories.

---

# Phase 9 — Two-Way Payment Confirmation

**Priority: Critical — Key Product Feature**

**PRD Reference:** FR-11 and FR-12

## 9.1 Sender Workflow

- [ ] Allow senders to mark repayments as sent.
- [ ] Create a pending settlement batch.
- [ ] Store associated repayment allocations.
- [ ] Store payment method and optional notes.
- [ ] Store submission timestamps.
- [ ] Display pending confirmation status.
- [ ] Notify the intended recipient.
- [ ] Prevent senders from confirming their own outgoing repayments.

## 9.2 Recipient Confirmation Interface

- [ ] Display incoming payment confirmation requests.
- [ ] Display sender information.
- [ ] Display the total repayment amount.
- [ ] Display associated expense groups.
- [ ] Display individual group allocations.
- [ ] Display payment method.
- [ ] Display submission date.
- [ ] Implement Confirm Receipt.
- [ ] Implement Payment Not Received.
- [ ] Support optional rejection reasons.

## 9.3 Confirmation Logic

When the recipient confirms receipt:

- [ ] Verify the authenticated recipient's identity.
- [ ] Verify the repayment is still pending.
- [ ] Lock relevant records against concurrent updates.
- [ ] Revalidate all repayment allocations.
- [ ] Confirm the settlement batch.
- [ ] Apply all associated group allocations.
- [ ] Update group balances.
- [ ] Update person-based balances.
- [ ] Record the confirmation timestamp.
- [ ] Record the status change in the audit history.
- [ ] Notify the sender.
- [ ] Prevent repeated confirmation.

All financial updates must occur in one atomic database transaction.

If any allocation fails, no partial financial updates should occur.

## 9.4 Rejected Payments

- [ ] Allow recipients to reject unreceived or incorrect repayments.
- [ ] Record optional rejection reasons.
- [ ] Update the repayment status to Rejected.
- [ ] Release pending allocations.
- [ ] Preserve original outstanding balances.
- [ ] Notify the sender.
- [ ] Allow the sender to submit a corrected repayment.

## 9.5 Cancelled Payments

- [ ] Allow senders to cancel pending repayments.
- [ ] Prevent cancellation after confirmation.
- [ ] Release pending allocations.
- [ ] Preserve original outstanding balances.
- [ ] Notify the recipient.
- [ ] Record cancellation history.

## 9.6 Confirmed Payment Corrections

- [ ] Prevent silent editing of confirmed repayment records.
- [ ] Prevent silent deletion of confirmed repayment records.
- [ ] Support a correction or reversal request.
- [ ] Require approval from both affected users.
- [ ] Preserve original repayment history.
- [ ] Apply approved corrections transactionally.

## 9.7 Payment Status Display

Implement consistent status labels:

- [ ] Outstanding
- [ ] Pending Confirmation
- [ ] Confirmed
- [ ] Rejected
- [ ] Cancelled

Outstanding is a derived debt status rather than a submitted repayment status.

Use clear text and icons in addition to colour.

## 9.8 Required End-to-End Test

Using the two-user scenario from Phase 8:

1. Robbie owes Vicky $100 across two groups.
2. Robbie selects both $50 obligations.
3. Robbie transfers $100 externally.
4. Robbie marks the payment as sent.
5. Vicky receives one confirmation request.
6. Both group debts remain outstanding while pending.
7. Vicky confirms receipt.
8. Japan Trip's associated $50 debt is settled.
9. University Friends' associated $50 debt is settled.
10. Robbie's combined outstanding debt to Vicky becomes $0.
11. Both users can view one confirmed $100 repayment.
12. Each group displays its own $50 settlement allocation.

Repeat this test using rejection, cancellation, partial repayment, and duplicate confirmation scenarios.

### Phase 9 Completion Criteria

Cross-group repayments require recipient confirmation, and confirmed payments accurately update every associated group without duplicate or partial financial updates.

---

# Phase 10 — Payment History and Notifications

**Priority: Must Have**

**PRD Reference:** FR-12, FR-13 and FR-14

## 10.1 Payment History

- [ ] Create a centralized payment history page.
- [ ] Display incoming repayments.
- [ ] Display outgoing repayments.
- [ ] Display pending repayments.
- [ ] Display confirmed repayments.
- [ ] Display rejected repayments.
- [ ] Display cancelled repayments.
- [ ] Display repayment dates.
- [ ] Display payment methods.
- [ ] Display combined repayment totals.
- [ ] Display associated group allocations.
- [ ] Ensure each combined repayment appears only once in the overall history.

## 10.2 Group-Level Settlement History

- [ ] Display relevant repayment allocations within each group.
- [ ] Distinguish expenses from repayments.
- [ ] Display settlement confirmation statuses.
- [ ] Display sender and recipient information.
- [ ] Display confirmed allocation amounts.
- [ ] Preserve historical financial records.

## 10.3 In-App Notifications

- [ ] Implement notification records.
- [ ] Notify users of incoming payment confirmation requests.
- [ ] Notify senders of confirmed repayments.
- [ ] Notify senders of rejected repayments.
- [ ] Notify recipients of cancelled repayments.
- [ ] Notify users of group invitations.
- [ ] Display unread notification counts.
- [ ] Allow users to mark notifications as read.
- [ ] Allow notifications to open related repayment records.
- [ ] Prevent duplicate notifications.
- [ ] Restrict notifications to authorized recipients.

### Phase 10 Completion Criteria

Users can review their complete repayment history and receive relevant notifications without exposing private financial information to unauthorized individuals.

---

# Phase 11 — Additional Free Features

**Priority: Should Have**

Complete only after the core settlement workflow is functional.

## 11.1 Expense Categories

- [ ] Add expense categories.
- [ ] Add recognizable category icons.
- [ ] Support food and drinks.
- [ ] Support groceries.
- [ ] Support shopping.
- [ ] Support transportation.
- [ ] Support accommodation.
- [ ] Support entertainment.
- [ ] Support activities.
- [ ] Support utilities.
- [ ] Support other expenses.

## 11.2 Repayment Reminders

- [ ] Allow users to send reminders for outstanding debts.
- [ ] Support individual group reminders.
- [ ] Support combined balance reminders.
- [ ] Support pending confirmation reminders.
- [ ] Implement notification frequency limits.
- [ ] Implement reminder preferences.

## 11.3 Search and Filtering

- [ ] Search expense descriptions.
- [ ] Filter expenses by category.
- [ ] Filter expenses by payer.
- [ ] Filter expenses by date.
- [ ] Filter repayments by confirmation status.

## 11.4 QR Code Invitations

- [ ] Generate QR codes from valid invitation links.
- [ ] Allow users to share invitation QR codes.
- [ ] Validate QR code invitation destinations.

## 11.5 Recurring Expense Templates

- [ ] Allow users to save frequently used expense configurations.
- [ ] Allow users to reuse payer and participant selections.
- [ ] Allow users to reuse splitting preferences.

---

# Phase 12 — Premium Features and Monetization Preview

**Priority: Optional for MVP**

The initial MVP does not require real advertising or payment processing.

## 12.1 Premium Upgrade Interface

- [ ] Create a premium upgrade page.
- [ ] Display free features.
- [ ] Display the Ad-Free option.
- [ ] Display the Group Plus option.
- [ ] Explain the difference between account-level and group-level purchases.
- [ ] Display proposed pricing.
- [ ] Clearly label unavailable features as Coming Soon.

Proposed pricing:

- Tabby Free: HK$0
- Ad-Free: HK$18 one-time purchase
- Group Plus: HK$28 one-time purchase per group

## 12.2 Advertisement Preview

- [ ] Identify appropriate non-essential advertisement placements.
- [ ] Create optional advertisement placeholders.
- [ ] Ensure placeholders do not interrupt expense entry.
- [ ] Ensure placeholders do not interrupt repayment confirmation.
- [ ] Clearly distinguish placeholder advertisements from live advertising.

## 12.3 Future Premium Development

Do not implement these features until core MVP functionality has been validated.

- [ ] Live advertising integration
- [ ] Permanent ad removal purchases
- [ ] Group Plus payment processing
- [ ] Receipt scanning
- [ ] Automatic currency conversion
- [ ] AI-powered spending analytics
- [ ] CSV and PDF expense report exports
- [ ] Custom group themes
- [ ] Optional subscription plans

---

# Phase 13 — Testing and Quality Assurance

**Priority: Critical**

## 13.1 Functional Testing

- [ ] Test registration.
- [ ] Test login and logout.
- [ ] Test group creation.
- [ ] Test group invitations.
- [ ] Test expense creation.
- [ ] Test expense editing.
- [ ] Test expense deletion.
- [ ] Test equal splitting.
- [ ] Test exact amount splitting.
- [ ] Test percentage splitting.
- [ ] Test participant exclusion.
- [ ] Test automatic balances.
- [ ] Test simplified group settlements.
- [ ] Test person-based balance aggregation.
- [ ] Test combined repayments.
- [ ] Test partial repayments.
- [ ] Test recipient confirmation.
- [ ] Test repayment rejection.
- [ ] Test repayment cancellation.
- [ ] Test repayment history.
- [ ] Test notifications.

## 13.2 Financial Accuracy Testing

- [ ] Verify that expense splits always equal expense totals.
- [ ] Verify that group member balances sum to zero.
- [ ] Verify that confirmed repayments update balances correctly.
- [ ] Verify that pending repayments do not reduce confirmed balances.
- [ ] Verify that rejected repayments do not affect balances.
- [ ] Verify that cancelled repayments do not affect balances.
- [ ] Verify that confirmed repayments are applied only once.
- [ ] Verify that combined repayments preserve individual group histories.
- [ ] Verify that partial repayments leave correct outstanding amounts.
- [ ] Verify that unrelated group members are unaffected.
- [ ] Verify that different currencies are not incorrectly combined.
- [ ] Verify decimal rounding.
- [ ] Verify simultaneous repayment submissions.
- [ ] Verify simultaneous confirmation attempts.
- [ ] Verify atomic settlement updates.

## 13.3 Required Settlement Test Cases

| Scenario                       | Expected Result                                         |
| ------------------------------ | ------------------------------------------------------- |
| $50 owed in two groups         | One $100 repayment can be created                       |
| $50 owed in three groups       | One $150 repayment can be created                       |
| Only one group selected        | Only that group's obligation is included                |
| $70 paid towards $100          | $30 remains after confirmation                          |
| Sender marks repayment as sent | Status becomes Pending Confirmation                     |
| Recipient confirms             | All selected allocations are applied                    |
| Recipient rejects              | Outstanding balances remain unchanged                   |
| Sender cancels                 | Outstanding balances remain unchanged                   |
| Recipient confirms twice       | Repayment is applied only once                          |
| Pending debt selected again    | Duplicate allocation is prevented                       |
| Different currencies selected  | Combined repayment is prevented                         |
| Different recipients selected  | Separate repayments are required                        |
| Unauthorized confirmation      | Access is denied                                        |
| One allocation fails           | No partial updates occur                                |
| Expense changes while pending  | Conflicts are detected and resolved before confirmation |
| Opposite-direction obligations | Both directions remain separately visible               |

## 13.4 Security Testing

- [ ] Test unauthorized group access.
- [ ] Test unauthorized expense modifications.
- [ ] Test unauthorized repayment creation.
- [ ] Test unauthorized repayment confirmation.
- [ ] Test unauthorized notification access.
- [ ] Test invalid invitation codes.
- [ ] Test expired invitations.
- [ ] Test duplicate group memberships.
- [ ] Verify server-side input validation.
- [ ] Verify database access policies.
- [ ] Verify private credentials are not exposed.
- [ ] Verify financial records cannot be silently modified.

## 13.5 User Interface Testing

- [ ] Test desktop layouts.
- [ ] Test mobile layouts.
- [ ] Test tablet layouts.
- [ ] Test navigation.
- [ ] Test forms.
- [ ] Test buttons.
- [ ] Test loading states.
- [ ] Test error states.
- [ ] Test empty states.
- [ ] Test long group names.
- [ ] Test large financial amounts.
- [ ] Test keyboard navigation.
- [ ] Test colour contrast.

## 13.6 Regression Testing

- [ ] Re-test all functionality that existed before development began.
- [ ] Confirm existing working features have not been unintentionally removed.
- [ ] Confirm existing database records remain accessible.
- [ ] Confirm existing user accounts remain functional.
- [ ] Resolve regressions introduced by new features.

---

# Phase 14 — User Testing and Validation

**Priority: Must Have**

## 14.1 Test Preparation

- [ ] Prepare representative test accounts.
- [ ] Prepare sample expense groups.
- [ ] Prepare realistic expense scenarios.
- [ ] Prepare usability testing instructions.
- [ ] Prepare feedback collection forms.

## 14.2 Usability Testing

Ask participants to complete the following tasks:

- [ ] Create an account.
- [ ] Create an expense group.
- [ ] Invite another user.
- [ ] Record an equally split expense.
- [ ] Record a custom expense split.
- [ ] Exclude a participant.
- [ ] View outstanding balances.
- [ ] Find a person they owe money to.
- [ ] Combine debts across two groups.
- [ ] Mark a repayment as sent.
- [ ] Confirm an incoming repayment.
- [ ] Review payment history.

## 14.3 Validation Metrics

- [ ] Measure expense-entry completion time.
- [ ] Measure task completion rates.
- [ ] Measure user errors.
- [ ] Evaluate whether users understand outstanding balances.
- [ ] Evaluate whether users understand pending repayments.
- [ ] Evaluate the usefulness of cross-group settlements.
- [ ] Evaluate the usefulness of recipient confirmation.
- [ ] Collect qualitative feedback.
- [ ] Identify usability improvements.
- [ ] Document actual testing results.

## 14.4 Product Refinement

- [ ] Prioritize issues based on severity.
- [ ] Resolve critical usability problems.
- [ ] Resolve financial calculation errors.
- [ ] Resolve confusing interface elements.
- [ ] Improve frequently used workflows.
- [ ] Re-test modified functionality.

---

# Phase 15 — Deployment and Documentation

**Priority: Must Have**

## 15.1 Deployment

- [ ] Identify the existing deployment configuration.
- [ ] Reuse existing hosting where appropriate.
- [ ] Confirm deployment can remain within the bootstrapping budget.
- [ ] Configure production environment variables.
- [ ] Configure production database access.
- [ ] Apply verified database migrations.
- [ ] Deploy the responsive web application.
- [ ] Test the deployed application.
- [ ] Verify authentication in the deployed environment.
- [ ] Verify group invitations in the deployed environment.
- [ ] Verify cross-group settlement functionality.
- [ ] Verify payment confirmation functionality.
- [ ] Confirm existing records remain accessible.

## 15.2 Project Documentation

- [ ] Update README.md.
- [ ] Document the application overview.
- [ ] Document the technology stack.
- [ ] Document local development instructions.
- [ ] Document required environment variables without exposing credentials.
- [ ] Document database setup.
- [ ] Document database migrations.
- [ ] Document financial calculation logic.
- [ ] Document cross-group settlement architecture.
- [ ] Document payment confirmation workflows.
- [ ] Document completed functionality.
- [ ] Document known limitations.
- [ ] Document deferred premium features.
- [ ] Update PRD.md if approved requirements change.
- [ ] Update TASKLIST.md.
- [ ] Update AUDIT.md.

## 15.3 GitHub Management

- [ ] Commit completed development milestones.
- [ ] Use descriptive commit messages.
- [ ] Avoid committing credentials.
- [ ] Review changes before merging.
- [ ] Confirm tests pass before merging.
- [ ] Preserve the original development history.
- [ ] Merge approved changes into the main branch.

## 15.4 Academic Report Materials

- [ ] Capture screenshots of the home dashboard.
- [ ] Capture screenshots of group management.
- [ ] Capture screenshots of expense entry.
- [ ] Capture screenshots of custom expense splitting.
- [ ] Capture screenshots of person-based balances.
- [ ] Capture screenshots of combined repayment selection.
- [ ] Capture screenshots of pending payment confirmation.
- [ ] Capture screenshots of recipient confirmation.
- [ ] Capture screenshots of confirmed balances.
- [ ] Prepare a short MVP demonstration.
- [ ] Document actual development tools used.
- [ ] Document actual development costs.
- [ ] Document testing results and limitations.

---

# Phase 16 — Final MVP Acceptance Checklist

The MVP is complete when all critical requirements below have been implemented and verified.

- [ ] Existing working functionality has been preserved.
- [ ] Users can create independent accounts.
- [ ] Users can create and join multiple expense groups.
- [ ] Users can record shared expenses.
- [ ] Users can edit and delete authorized expenses.
- [ ] Users can split expenses equally.
- [ ] Users can split expenses by exact amounts.
- [ ] Users can split expenses by percentages.
- [ ] Users can select and exclude participants.
- [ ] Group balances are calculated accurately.
- [ ] Suggested repayments are generated correctly.
- [ ] Users can view balances by person.
- [ ] Users can view balances by group.
- [ ] Users can combine debts across multiple groups.
- [ ] Users can record full repayments.
- [ ] Users can record partial repayments.
- [ ] Senders can mark repayments as sent.
- [ ] Recipients can confirm or reject repayments.
- [ ] Pending repayments do not prematurely clear debts.
- [ ] Confirmed repayments update all associated group balances.
- [ ] Duplicate repayments are prevented.
- [ ] Payment histories remain accurate.
- [ ] Users receive payment confirmation notifications.
- [ ] Unauthorized users cannot access private financial records.
- [ ] Core functionality uses persistent database storage.
- [ ] The application supports desktop and mobile browsers.
- [ ] All critical financial tests pass.
- [ ] All critical security tests pass.
- [ ] No critical regressions remain.
- [ ] No critical bugs remain unresolved.
- [ ] Documentation is updated.
- [ ] The MVP is successfully deployed.

---

# Development Rules

1. Do not rebuild the application from scratch.
2. Review existing functionality before implementing any task.
3. Reuse working components wherever possible.
4. Preserve the existing technology stack unless a change is necessary and approved.
5. Do not delete existing database records.
6. Use database migrations for schema changes.
7. Do not use hardcoded data for completed core features.
8. Validate financial calculations on the server.
9. Require recipient confirmation before applying repayments.
10. Apply combined repayments atomically.
11. Prevent duplicate financial records.
12. Protect private user and group information.
13. Prioritize core MVP functionality over premium features.
14. Do not introduce paid services without approval.
15. Test completed functionality before marking tasks as complete.
16. Perform regression testing after major changes.
17. Update TASKLIST.md after each completed milestone.
18. Commit completed milestones to GitHub.
19. Document blockers, limitations, and deviations from PRD.md.
20. Do not claim that functionality is complete unless it has been verified.

## Progress note — 2026-11-29: Existing MVP bug fixes

Corrected repayment signs, separated dashboard debt and receivable totals by group, scoped the focus-card balance to its group, unified invitation URLs, handled clipboard failures, clarified local-only persistence, and removed inactive search/notification controls. The print action and profile-initials label now describe their actual behavior.

Verification: 13 automated tests passed (including six new balance/link regression tests), TypeScript checking passed, and the production client/server build succeeded. These checks were completed before this push; browser end-to-end verification remains outstanding.

These fixes do not complete the broader PRD phases. Server persistence, person-based settlements, real shared invitations, and recipient-confirmed repayments remain outstanding. Current local repayments still affect balances immediately; the required confirmation workflow is not implemented. Existing phase checkboxes remain unchanged.

## Deployment visibility check — 2026-11-29

Added the requested `roomies` demo group with four existing demo members: the current user (Alex Chen by default), Maya Singh, Liam Wong, and Zoe Martin. Existing saved workspaces receive the group without replacing expenses or profile edits, and repeated loads do not duplicate it. Verified new/existing workspace behavior, TypeScript, all 13 tests, and the client production build. This is demo data, not real invitations or shared account membership.

## Demo milestone — Group management (2026-11-29)

User-directed scope: defer Supabase and backend/account work; build interactive local demonstrations first. This overrides the backend-first sequence for the demo only, not the production acceptance criteria.

- [x] Add a reusable local group editor for name, icon, type, temporary/ongoing format and description.
- [x] Select existing demo people and create named demo members without sending invitations.
- [x] Edit existing groups and preserve settings/membership after refresh.
- [x] Prevent removal of the current user and people referenced by group expenses or repayments.
- [x] Display CAD explicitly; keep currency selection deferred until balances support multiple currencies safely.

Validation: TypeScript passed; all 16 tests passed; production client/server build passed. Browser checks created a group, added an existing and a new member, renamed the group, removed an unreferenced member, and verified persistence after reload. The build reports a client bundle-size warning; optimization remains follow-up work. Local browser test data was retained only in the localhost demo workspace.

Still deferred: real invitations, shared accounts, server permissions, database persistence, group archiving, multi-currency balances, and all backend-dependent phase completion checks.

## Demo milestone — Percentage expense splitting (2026-11-29)

- [x] Offer Equal, Exact and Percentage split modes in the local expense editor.
- [x] Validate selected percentages total 100%, with at most two decimal places, and show remaining/over-allocated percentages.
- [x] Preview monetary shares and allocate rounding cents deterministically by largest fractional remainder (participant order breaks ties).
- [x] Persist entered percentages for editing after refresh; ignore excluded participants.
- [x] Reject fractional-cent exact shares and malformed amounts before saving new or edited expenses.

The new split helper calculates in integer cents/basis points before converting to the existing workspace monetary representation. Existing saved records are not rewritten. This does not migrate the entire financial ledger to integer storage or add backend validation.

Validation: 22 automated tests passed, TypeScript passed, and the production client build passed. Browser verification saved a $10 expense with 33.33/33.33/33.34 percent shares and a non-participating payer, verified $3.33/$3.33/$3.34 previews, refreshed, and reopened the original percentages. Known bundle-size/config-script warnings remain. Production/backend phase checkboxes remain pending.

## PRD continuation — Repository audit and reversible group archiving (2026-11-29)

- Added `docs/AUDIT.md` with observed architecture, visible PRD requirement statuses, evidence, and prioritized gaps. The audit notes that the supplied PRD ends mid-sentence in FR-06 and does not infer the missing requirements.
- Reviewed the current source and tests. Created local branches `backup/main-before-prd-work` and `manus/prd-work`; the shallow clone contains only the current `main` commit, so prior commit history was not reviewable.
- Added local-demo group archive/restore state. Group detail warns with member-level outstanding balances before archive, confirms history is retained, and hides new-expense/invitation actions for archived groups. Archived groups remain visible in the group list and can be restored. No expense or settlement records are removed.
- Added automated tests proving archive/restore preserves expense and settlement history.

Validation: 36 tests passed; `pnpm check` passed; `pnpm build` passed. Existing Vite config-script and bundle-size warnings remain. App/browser runtime checks and live database/auth flows were not run because platform/database credentials are not configured. Server-backed domain storage, cross-user authorization, real shared invitations, and real two-way repayment confirmation remain the highest-priority production gaps. Changes are local to the development branch and have not been pushed.

## Phase 0 completion — Repository review (2026-11-29)

- Fetched the full public history and reviewed the recent project commits. The checked-out main tip remains preserved on `backup/main-before-prd-work`; development is isolated on `manus/prd-work`.
- Documented configuration names in `docs/AUDIT.md`. Runtime values for `DATABASE_URL`, OAuth, and platform APIs are absent here; server-backed and authenticated integration checks remain blocked.
- Started the existing app locally and verified `/api/health` and `/` both returned HTTP 200. OAuth logged a missing-configuration warning as expected.
- Scanned 306 reachable Git blobs for common secret patterns and tracked environment/private-key paths without exposing values. No env/private-key files were tracked; the only pattern hit was a test-only placeholder fixture in `server/platform.test.ts`. This is a heuristic scan, not a guarantee against all secret formats.
- Identified unused-dependency candidates (`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `@hookform/resolvers`, `framer-motion`, `tailwindcss-animate`) and an inactive `DashboardLayout` component family not mounted by `App.tsx`. No dependencies or components were removed during the audit.
- Completed `docs/AUDIT.md` with visible PRD coverage, migration/entity outline, implementation dependencies and compatibility risks. The product plan is to preserve React/Express/tRPC/Drizzle, add persistent domain records and authenticated APIs, then move client flows from local-only state in dependency order. The available PRD remains incomplete after the start of FR-06.

Phase 0 checks are marked complete based on the review and tests above. Phase 1 database integration cannot be safely verified or applied until a development `DATABASE_URL` is configured; no production database should be guessed or modified.

## Phase 1 progress — Additive relational schema (2026-11-29)

- Preserved MySQL/Drizzle and the existing `users` table. Added optional profile fields to `users` rather than creating a duplicate profile table.
- Defined the relational schema for groups, memberships, invitations, expenses, expense splits, settlement batches, allocations, status history, and notifications in `drizzle/schema.ts`. Financial values are represented as integer cents; invitation tokens are stored as hashes; unique constraints, foreign keys and query indexes are included; financial rows use restrictive delete behavior.
- Generated additive migration `drizzle/0001_shared_workspace_domain.sql` with a throwaway local URL. The generator did not connect to a database. No migration was applied and no records were changed.
- Existing tests, type checking, and production build passed after the schema change.

Still pending: verify current database records, back up a confirmed development database, run the migration there, verify data preservation, and implement secured server-side domain procedures. `DATABASE_URL` is not set in this environment, so the live database work is blocked rather than assumed complete. The local-storage app has not yet been migrated to the new server-backed records.

## Phase 1 progress — Authenticated group API foundation (2026-11-29)

- Registered `groups.list` and `groups.create` as protected tRPC procedures. Listing scopes results to active memberships for the authenticated database user; creation inserts the group and owner membership in one database transaction.
- Added server-side group name/type/format validation and explicit database-unavailable errors.
- Added API tests for unauthenticated access and invalid input. These tests do not substitute for MySQL integration tests; the client still uses its local workspace and is not wired to these procedures.

Validation: 41 tests passed; TypeScript checking and the production build passed. Database-backed behavior remains unverified until an isolated development MySQL database is configured.

## Demo milestone — Person balances, combined repayments and inbox (2026-11-29)

- [x] Show person-based repayment suggestions with group breakdowns and separate opposite-direction balances.
- [x] Select multiple groups and full or partial CAD amounts in one local repayment request.
- [x] Reserve pending amounts without reducing debt; prevent duplicates and overpayments.
- [x] Simulate receipt, cancellation and payment-not-received outcomes. Only receipt creates the per-group settlement records.
- [x] Keep combined history together and display its allocations in each group.
- [x] Add a demo notification inbox for both participants, with persistent read/unread state.

Validation: all 32 tests, TypeScript and production client/server builds passed. Browser checks verified partial receipt, pending debt, rejection without balance reduction, released reservations, inbox events, and read state after refresh. Automated tests also cover multi-group confirmation, changed expenses, duplicate transitions and invalid allocations. Existing config-script and bundle-size build warnings remain.

Scope: local browser demo, CAD only, no money transfers or real notifications. Recipient actions are explicitly simulated, not authenticated. Group suggestions simplify net positions rather than preserve original bilateral IOUs. Legacy single-group repayment entries still take effect immediately; the confirmation flow applies to new combined requests from Balances. Shared persistence, authorization, Supabase and production phase completion remain deferred.

## Demo milestone — Centralized payment history (2026-11-29)

- [x] Display combined requests and legacy repayments together on Settlements, newest dates first.
- [x] Show pending, confirmed, rejected and cancelled requests with sender, recipient, total and group allocations.
- [x] Filter by status, incoming/outgoing direction and group, with a clear-filters action and empty state.
- [x] Exclude settlement allocation rows from the overall history to avoid counting combined payments twice.
- [x] Preserve complete payment totals when filtering by an associated group and explain this behavior.

Validation: TypeScript passed, all 34 automated tests passed, and the production client build succeeded. Browser checks verified centralized records, rejection filtering, combined direction filtering, empty results, and clearing filters. Existing build warnings remain unchanged.

Local demo only. Legacy entries are labelled as immediately recorded; payment methods are shown as not recorded rather than inferred. No backend or authorization work was added, and full Phase 10 completion remains pending.

## Demo milestone — Expense search and filters (2026-11-29)

- [x] Search expense descriptions without case or surrounding-whitespace sensitivity.
- [x] Combine category, member involvement, payer, group and inclusive date-range filters.
- [x] Show matching expense count and total, clear all filters, and explain empty results.
- [x] Display a validation message for reversed date ranges.

Validation: TypeScript, all 34 existing regression tests and the production client build passed. Browser checks verified uppercase/whitespace search, combined payer filtering, empty results, clearing filters, same-day date boundaries and reversed-date feedback. Existing build warnings remain. These are local view filters; they do not change stored expense records or add backend dependencies.

## Demo milestone — Expanded expense categories (2026-11-29)

- [x] Add Groceries, Utilities, Activities and Other expenses alongside the existing categories.
- [x] Provide distinct icons and colors in expense rows.
- [x] Make all categories available in the expense editor and history filters.

Validation: TypeScript, all 34 existing tests and the production client build passed. Browser verification changed a local test expense to Utilities, saved it, refreshed and filtered it successfully. Existing saved categories remain compatible; no backend work was added. Existing build warnings remain.

## Demo milestone — Reusable expense templates (2026-11-29)

- [x] Save a valid expense setup as a local template without recording or changing an expense.
- [x] Reuse description, amount, group, payer, participants, category and equal/exact/percentage split settings.
- [x] Apply today's date and require explicit review and Add expense before recording a new expense.
- [x] List and remove saved templates in the new-expense editor.
- [x] Reject templates with unavailable group members and validate current membership before saving expenses.

Validation: TypeScript, all 34 existing regression tests and the production client build passed. Browser verification saved a percentage template without changing the expense count, loaded it after full navigation, restored the non-participating payer and 33.33/33.33/33.34 split, and created a separate expense with an edited description. Existing build warnings remain. Templates stay in this browser and do not schedule automatic charges or expenses. Supabase remains deferred.

## UI refinement — Category choices (2026-11-29)

Replaced the expense editor category dropdown with visible icon choices. One category remains selected per expense. Native radio inputs support keyboard arrows and screen readers, with a visible focus ring and a two-column layout on narrow screens.

Validation: TypeScript and production client build passed. Browser checks verified click selection, exclusive selection, arrow-key navigation and desktop visual layout. Existing build warnings remain.

## Demo milestone — Notification repayment details (2026-11-29)

Notifications now open their related combined repayment at a dedicated route and mark the notification read. The view displays the current status, participants, total and allocations, with a return to full history. Missing records show a browser-workspace availability message.

Validation: TypeScript and production client build passed. Browser checks opened the exact rejected repayment from its notification and verified the same details after refresh. This remains local browser data, not a shareable cross-account payment record. Existing build warnings remain.

## Phase 1 progress — Group invitation API (2026-11-29)

- Added protected group invitation creation, limited to active owners/admins. Invitation tokens are cryptographically random, returned once, and stored only as SHA-256 hashes; expiry is configurable from 1–30 days.
- Added protected transactional invitation acceptance. It rejects unknown, expired, revoked, used, or archived-group invitations; creates membership or reactivates a prior membership; and marks the invitation accepted atomically.
- Added owner/admin-scoped invitation revocation and disallowed issuing links for archived groups.
- Added tests for unauthenticated access and malformed group/invitation inputs. These are procedure validation tests, not database integration or cross-account authorization tests.

Validation: 44 tests passed, TypeScript checking passed, and the production client/server build passed. Non-fatal Vite config-script and bundle-size warnings remain. The migration is unapplied, MySQL behavior is unverified, invitation listing/notifications are not implemented, and the UI remains local-storage-backed. Keep Phase 1/2 checkboxes open until the corresponding outcomes are verified.

## Phase 5 progress — Persistent expense API foundation (2026-11-29)

- Added protected group expense list/create/update/remove procedures. Reads require active group membership; writes require active membership, an unarchived group, valid active payer/participants, and an authorized creator, payer, or admin for modifications.
- Added server-side equal, exact-cent, and percentage split calculations with deterministic cent remainders and total/participant validation. Expense deletions are soft-deleted and retain split records; expenses now persist the split method.
- Added additive migrations for expense soft-delete metadata and split method. They have not been applied to any database.
- Added procedure guard/input tests, integer-cent split tests, and static migration-safety tests.

Validation: 51 tests passed, TypeScript checking passed, and production client/server build passed. Expense APIs are not wired to the current local-storage UI and have not been exercised against MySQL; therefore all persistent-expense checklist outcomes remain open until database integration and end-to-end behavior are verified. Settlement-dependent edit/delete conflict checks and expense modification history remain outstanding.

## Phase 6 progress — Server group ledger foundation (2026-11-29)

- Added pure integer-cent group ledger calculation from active expense payer/split records plus confirmed settlement allocations; pending settlements do not change net balances.
- Added deterministic debtor-to-creditor suggestions and a protected `balances.get` procedure scoped to active group members. It includes former members in historical ledgers and reports pending reserved amounts separately from outstanding nets.
- Wrapped expense list and balance multi-table reads in transactions so expense headers and split rows are read from a consistent database snapshot.
- Added tests for zero-sum conservation, confirmed allocation effects, invalid ledger rows, authentication, and malformed group IDs.

Validation: 56 tests passed; TypeScript checking, production build and `git diff --check` passed. The read-snapshot concurrency behavior remains unverified against MySQL. No settlement batch mutation or recipient-confirmation endpoints exist yet; the UI remains local-storage-backed. Keep Phase 6 items open pending live DB and end-to-end verification.
