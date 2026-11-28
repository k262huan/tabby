# Tabby product guidance

Read [the Tabby PRD v2.0](docs/PRD.md) before planning or implementing product changes. It is the user-provided product requirements reference and takes precedence over conflicting product assumptions in the older README, plan.md, and TODO.md. Explicit subsequent user instructions take precedence.

The supplied PRD is incomplete: it ends mid-sentence in FR-06 under Exact Amount Split. Preserve the supplied text; do not invent missing requirements or describe this document as complete. Request the remaining sections when needed.

Distinguish required behavior from implemented behavior. The PRD describes a responsive shared-expense web app with persistent accounts, authorized shared groups, person-based cross-group balances, and two-way repayment confirmation. Repayments happen externally; Tabby does not transfer money. The current implementation does not yet satisfy all PRD requirements.

Use [the development task list](docs/TASKLIST.md) to guide implementation stages and track verified progress. Preserve its checkboxes as supplied until the corresponding work has been completed and tested.
