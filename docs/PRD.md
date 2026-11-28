# Tabby — Product Requirements Document (PRD)

**Version:** 2.0  
**Product Name:** Tabby  
**Course:** MKTG4150 — New Product Management  
**Platform:** Web and mobile application  
**Development Timeframe:** 8 weeks  
**Initial Development Budget:** $0  
**Development Tools:** Manus, GitHub, Supabase, ChatGPT, Codex  
**Funding Model:** Bootstrapping  
**Business Model:** Freemium

---

# 1. Product Overview

## 1.1 Product Description

Tabby is a shared expense management application designed to help friends, siblings, roommates, colleagues, and family members track shared expenses, split costs fairly, and settle outstanding balances.

The application supports both temporary expense groups, such as trips and events, and ongoing expense groups for individuals who frequently share everyday expenses.

Tabby automatically calculates individual contributions, tracks outstanding balances, and consolidates debts owed to the same person across multiple groups. Users can record a single repayment covering multiple group balances, while recipients can confirm whether the payment has been received.

By centralizing shared expense management, Tabby reduces manual calculations, forgotten expenses, unnecessary repayment transactions, and awkward financial conversations.

## 1.2 Product Vision

Make sharing expenses as effortless as spending time together.

## 1.3 Unique Value Proposition

**Split expenses without the awkwardness.**

Tabby keeps group spending organized so friends spend less time calculating or chasing payments and more time enjoying their plans.

## 1.4 Product Objectives

- Simplify shared expense tracking.
- Minimize the time required to record an expense.
- Ensure expenses are divided fairly and transparently.
- Automatically calculate who owes whom.
- Reduce unnecessary repayment transactions.
- Consolidate outstanding debts across multiple groups.
- Improve accountability through two-way payment confirmation.
- Support both everyday shared expenses and group travel.
- Maintain accessibility through free essential features.
- Establish a sustainable freemium business model.

---

# 2. Target Market

## 2.1 Primary Target Audience

University students and young adults aged 18–30 who frequently share expenses with friends, siblings, roommates, colleagues, and family members.

## 2.2 Secondary Target Audience

- Frequent group travellers
- Roommates sharing household expenses
- Families and siblings
- Colleagues who frequently dine together
- Individuals organizing group activities and events

## 2.3 User Personas

### Vicky Jang — The Group Organizer

**Age:** 19  
**Occupation:** University student

Vicky frequently coordinates trips with four to six friends and often pays upfront for transportation, accommodation, meals, and activities.

**Goals:**

- Record expenses as they happen.
- Know exactly how much each person owes.
- Avoid reconstructing expenses from group chats and receipts.
- Receive repayments without repeatedly reminding friends.

**What Tabby offers:**

Quick expense entry, clear payer and participant details, group balance summaries, repayment reminders, and payment confirmation.

### Martin Patek — The Selective Participant

**Age:** 27  
**Occupation:** Early-career professional

Martin frequently travels with friends but may not participate in every meal, excursion, or shared activity.

**Goals:**

- Pay only for expenses that apply to them.
- Understand how individual contributions are calculated.
- Avoid unfair equal splits.
- Settle outstanding balances conveniently.

**What Tabby offers:**

Customizable expense splitting, per-expense participant selection, transparent contribution breakdowns, and simplified settlements.

### Robbie Patterson — The Frequent Social Spender

**Age:** 20  
**Occupation:** University student

Robbie frequently goes out with friends and siblings for meals, shopping, and entertainment. Different individuals pay upfront on different occasions, causing expenses to accumulate over time.

**Goals:**

- Maintain an ongoing record of shared expenses.
- Track outstanding balances across different friend groups.
- Avoid forgetting small purchases.
- Repay individuals without making multiple unnecessary transfers.

**What Tabby offers:**

Ongoing expense groups, quick expense entry, automatic balance updates, cross-group debt consolidation, shared expense history, and two-way payment confirmation.

---

# 3. Problem Statement

## 3.1 Difficulty Tracking Shared Expenses

Users may forget purchase amounts, who paid, who participated, and whether repayments have been completed.

Existing methods, including notes, spreadsheets, calculators, and group chats, require manual organization and calculations.

## 3.2 Complicated Expense Splitting

Not every individual participates in every shared activity or contributes equally to a purchase.

Equal expense splitting may result in unfair contributions, while manually calculating individual shares can be time-consuming.

## 3.3 Awkward Repayments

Friends and family members may avoid requesting repayments for small purchases because doing so repeatedly can feel inconvenient or uncomfortable.

When different individuals pay upfront on different occasions, outstanding balances become increasingly difficult to manage.

## 3.4 Fragmented Debts Across Groups

Users may owe the same individual money across multiple expense groups.

Settling each group separately requires unnecessary transactions and manual tracking, even when all payments are being sent to the same person.

## 3.5 Unclear Repayment Status

A sender may record a repayment as completed before the recipient has actually received the money.

Without a confirmation system, users may experience misunderstandings regarding whether outstanding debts have been settled.

---

# 4. Product Scope

## 4.1 Core MVP Features

The initial MVP must include:

- User registration and authentication
- User profiles
- Temporary and ongoing expense groups
- Group invitations
- Expense creation, editing, and deletion
- Equal expense splitting
- Exact amount splitting
- Percentage splitting
- Per-expense participant selection
- Automatic balance calculations
- Simplified group settlements
- Person-based balance overview
- Cross-group debt consolidation
- Full and partial repayments
- Two-way payment confirmation
- Shared expense history
- Payment history
- In-app payment confirmation notifications
- Responsive desktop and mobile interfaces

## 4.2 Additional Free Features

These features may be introduced after the core functionality is complete:

- Expense categories
- Repayment reminders
- QR code invitations
- Group archiving
- Expense search and filtering
- Additional activity notifications
- Recurring expense templates

## 4.3 Premium Features

The following features will be available through an optional Group Plus upgrade:

- Digital and physical receipt scanning
- Automatic currency conversion
- AI-powered advanced spending analytics
- Exportable expense reports
- Custom group themes

## 4.4 Out of Scope for the Initial MVP

- Direct bank account integration
- In-app money transfers
- Credit card synchronization
- Cryptocurrency payments
- Personal investment management
- Functional advertising infrastructure
- Live premium payment processing
- Advanced AI functionality
- Native iOS and Android applications

The initial MVP will be a responsive web application accessible through desktop and mobile browsers.

All repayments will occur externally through methods such as bank transfers, cash, or mobile payment services.

Tabby will record and track repayments but will not directly handle users' money.

---

# 5. Functional Requirements

## FR-01: User Authentication

**Priority: Must Have**

Users must be able to:

- Register using their name, email address, and password.
- Log in and log out.
- Reset forgotten passwords.
- Edit their display name and profile information.
- Upload a profile picture.
- Select a preferred currency.
- Access their account across multiple devices.

**Acceptance Criteria:**

- Registered users can successfully log in.
- Invalid credentials display appropriate error messages.
- Users can only access their own account and authorized group information.
- Authentication information is securely managed.
- User data persists across sessions.

## FR-02: Home Dashboard

**Priority: Must Have**

The home dashboard must provide a centralized overview of the user's financial activity.

The dashboard must display:

- Total amount owed to other individuals.
- Total amount owed to the user.
- Overall net balance.
- Outstanding balances by person.
- Active expense groups.
- Recent expense activity.
- Pending payment confirmations.
- Add Expense button.
- Create Group button.

Users should be able to navigate directly to an individual or group from the dashboard.

**Acceptance Criteria:**

- Dashboard balances reflect confirmed expenses and repayments.
- Pending repayments are clearly distinguished from completed repayments.
- Amounts owed and amounts receivable are clearly labelled.
- Positive and negative balances are not communicated through colour alone.
- Different currencies are displayed separately unless converted appropriately.

## FR-03: Expense Group Management

**Priority: Must Have**

Users must be able to create expense groups containing:

- Group name
- Group icon or cover image
- Group type
- Default currency
- Group members
- Optional group description

Suggested group types include:

- Trip
- Friends
- Siblings
- Family
- Roommates
- Colleagues
- Event
- Other

Tabby must support two group formats.

**Temporary Groups**

Designed for specific trips, events, or activities with a defined purpose.

**Ongoing Groups**

Designed for individuals who frequently share expenses over an extended period.

Users must be able to:

- Create multiple groups.
- View group members.
- Edit group information according to permissions.
- Invite additional members.
- View group expense history.
- View individual member balances.
- View total group spending.
- Archive completed groups.

**Acceptance Criteria:**

- Users can belong to multiple groups simultaneously.
- The same individuals can belong to multiple shared groups.
- Expenses remain associated with their original group.
- Archiving a group does not delete financial records.
- Groups with outstanding balances display a warning before archiving.

## FR-04: Group Invitations

**Priority: Must Have**

Users must be able to invite others through:

- Shareable invitation links
- Unique invitation codes

QR code invitations may be introduced later.

Invited individuals must be able to create an account or log in before joining a group.

**Acceptance Criteria:**

- Invitation links direct users to the correct group.
- Accepted invitations create the appropriate group membership.
- Existing users are identified through their unique account ID.
- Users cannot accidentally join the same group multiple times.
- Expired or revoked invitations cannot be used.
- Unauthorized individuals cannot access private group information.

## FR-05: Expense Entry

**Priority: Must Have**

Users must be able to quickly record shared expenses.

| Field | Requirement |
|---|---|
| Amount | Required |
| Description | Required |
| Expense group | Required |
| Paid by | Required |
| Split between | Required |
| Splitting method | Required |
| Currency | Defaults to group currency |
| Date | Defaults to current date |
| Category | Optional |
| Additional notes | Optional |
| Receipt attachment | Future feature |

For convenience:

- The payer should default to the current user.
- Participants should default to all group members.
- The splitting method should default to equal splitting.
- The currency should default to the group's currency.

The payer and participants must be independently selectable because the person paying may not necessarily participate in the expense.

Users must be able to edit or delete expenses according to their permissions.

**Acceptance Criteria:**

- Expense amounts must be greater than zero.
- At least one participant must be selected.
- The payer must be an authorized group member.
- Individual contributions must add up to the total expense amount.
- Saving an expense automatically updates group balances.
- Editing or deleting an expense recalculates affected balances.
- Invalid inputs display clear error messages.
- Duplicate submissions are prevented.

## FR-06: Custom Expense Splitting

**Priority: Must Have**

Tabby must support three splitting methods.

### Equal Split

Divide an expense equally among selected participants.

Example:

A $120 expense shared by three individuals results in a $40 contribution per person.

### Exact Amount Split

Allow users to manually assign specific