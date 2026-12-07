# Administration, roles, rules, and audit requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially the roles and permissions table on page 23, Finance role split on page 19, and shared audit/security rules on pages 23–26. Original requirement IDs are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

User/role/city administration, configurable business rules, server authorization, and immutable audit.

## PDF role and permission contract

The PDF combines Sales and Marketing in one row; the application may keep separate Sales and Marketing roles, but their grants must stay within this source boundary until the client approves a more specific matrix.

| PDF role | Can see | Can change |
| --- | --- | --- |
| Director | Everything in all cities. | Everything, approvals, and settings, while domain business rules and audit still apply. |
| Regional manager | Own city, all departments. | Assign leads and tickets and approve within configured limits. |
| Sales and Marketing | Own leads; Marketing also sees marketing data. | Own leads, tasks, meetings, and quotations within configured limits. Separate Sales/Marketing grants require confirmation. |
| Support | Customers and tickets needed for support work. | Tickets, notes, and visits. |
| Engineer | Own jobs and tickets. | Assigned-work status, notes, photos, and parts issue. |
| Store | Stock and suppliers in authorized scope. | Stock movements and purchase receipts. |
| Finance | Invoices, payments, and bills in authorized scope. | Payments, bills, and expenses; approvals by Finance head. |
| HR | Employee records and attendance in authorized scope. | Employee and leave records. |
| Admin | Settings, templates, and users. | Pipelines, rules, templates, and roles. Business-data reading beyond an explicit grant is open. |

The Finance feature table additionally names **Finance officer** (records payments, bills, expenses), **Finance head** (approves payouts, credit notes, write-offs), and **Director** (all figures and above-limit approval). Staff expense submission and manager approval do not grant broader Finance access. Approval amounts and the exact role/city assignment policy are client configuration decisions.

## Enforcement and audit contract

| Control | Required behavior |
| --- | --- |
| Server authorization | Check role, action, city, and ownership on every request, including list/count, search, detail, file, mutation, dashboard drill-down, and export; hiding a control in React is not authorization. |
| Sensitive fields | Show customer phone/address only to roles needing them. Apply domain restrictions to cost/margin, HR documents/location, and individual scorecards in both rows and aggregates. |
| Exports | Offer export only to allowed roles; use the same authorized rows and fields as the on-screen list and log the export. |
| Audit | Log every create, change, and delete with user, time, entity, old value, and new value in an immutable log. Record approvals and exports with actor/time and source reference. |

**Proposed implementation default:** deny a role/action/field/export combination until it has an explicit grant. The complete grant matrix, numeric approval limits, Admin business-data access, and emergency access process remain open for client approval.

## Functional requirements

- **CORE-05 — Configurable rules.** Administrators must be able to rename, add, and reorder stages and configure entry/exit requirements, automations, follow-up intervals, escalation limits, SLAs, templates, and role limits without changing code.
- **CORE-06 — Traceability.** Log state changes and all creates, updates, and deletes with actor, time, entity, old value, and new value in an immutable audit log. Show operational events in the relevant record timeline.
- **SEC-01 — Roles.** Director has all-city access and approvals/settings. Regional manager is scoped to one city, can assign leads and tickets there, and approves within limits. Sales works its own leads/tasks/meetings/quotes; Marketing sees marketing data. Support works customers/tickets; Engineer works own jobs/tickets, including status, notes, photos, and parts issue; Store works stock/suppliers/movements; Finance works invoices/payments/bills with head approvals; HR works employee/leave records; Admin manages settings, users, roles, pipelines, rules, and templates.
- **SEC-02 — Enforcement.** Check authorization on the server for every request. Restrict phone/address to roles needing them; limit exports by role. Log all create/change/delete actions and exports with actor and time.
- **NFR-02.** Require strong passwords, server-side role checks, session limits, and optional two-step login.
- **NFR-07.** Keep the audit log immutable and maintain separate development, test, and production environments.

## Acceptance requirements

- No separate numbered end-to-end scenario is assigned to this module in the consolidated source.

**Module completion gate:** City and role checks work on every request, settings changes are traceable, and audit entries cannot be edited through Admin.

## Client decisions still open

- **Decision 3:** What are the discount and price-change approval limits per role, including below-minimum prices?
- **Decision 5:** What SLA targets and working hours apply by customer type and priority?
- **Decision 9:** What budget, timeline, and user count govern the launch?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
