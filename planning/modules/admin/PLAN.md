# Administration module plan (draft)

**Sources:** [Admin requirements](REQUIREMENTS.md) CORE-05–06, SEC-01–02 and NFR-02/07, [Foundation requirements](../foundation/REQUIREMENTS.md) CORE-04 and NFR-03, PDF roles table on page 23, and [Foundation phase plan](../foundation/PLAN.md). Detailed behavior: [SPEC.md](SPEC.md).

## Goal and boundary

Provide users, roles, city scope, versioned rules, and immutable audit controls used by every CRM module. Admin configures policy; the owning module still validates its business action. The confirmed stack is React, FastAPI, PostgreSQL, and Contabo VM.

## Permission and approval implementation plan

| Work | Policy source | Completion check |
| --- | --- | --- |
| Role grants | Implement the Director, Regional manager, Sales/Marketing, Support, Engineer, Store, Finance, HR, and Admin see/change boundaries in the [PDF role contract](REQUIREMENTS.md#pdf-role-and-permission-contract). | Each role can perform only its specified actions; a missing grant is denied under the proposed default-deny policy. |
| City and ownership | Apply Director all-city, Regional own-city, staff own/assigned-record, and Finance/HR domain scope on every route. | Direct detail requests, list counts, search, dashboards, and exports cannot cross the user's permitted row scope. |
| Action and approval | Distinguish record creation/update from approval; Finance officer/head/Director and Regional approval limits are evaluated server-side. | Above-limit or unapproved action cannot complete by changing UI state or calling an API directly; decision and applied limit are audited. |
| Field and file access | Control customer phone/address, internal cost/margin, employee document/location, and individual scorecard visibility at response and file-download time. | Restricted values are absent from list, detail, aggregate drill-down, saved report, and export responses. |
| Export | Store grants per role/report and apply the list's active filters plus field mask. | Export has only authorized rows/columns and logs user, time, report/filter, and row count. |
| Settings and rules | Version pipelines, templates, SLAs, automation, role grants, and approval limits with effective dates. | An update records actor/reason/old/new; past decisions retain the rule version that governed them. |
| Audit | Append create/change/delete, state/approval, and export events to immutable storage. | Admin and normal users cannot edit or delete an audit event; a source record opens its permitted history. |

Approval amounts, exact role-to-city assignments, Sales/Marketing split, Admin business-data reads, field/export grants, and emergency access are explicit client decisions. The plan implements the PDF's required boundary before those values are configured; it does not invent numeric limits.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Accounts and scope | User status, manager/city links, strong login/session controls | Disabled users cannot act; regional managers cannot cross city through APIs. |
| B. Role policy | Action, owner, city, field, file, and export grants enforced by FastAPI | Search, counts, files, and exports follow the same scope as detail. |
| C. Configurable rules | Versioned pipelines, templates, SLAs, limits, and effective settings | A rule update is audited and does not rewrite historical decisions. |
| D. Audit and operations | Append-only audit, restricted search, service identities, recovery guide | Create/change/delete/export entries are traceable and cannot be edited by Admin. |

## Dependencies and decisions

Foundation supplies Person/City/User IDs and audit storage; each domain supplies rule validation and role-specific actions. Agree the full permission matrix, Admin's data-reading scope, provisioning/recovery, two-step login policy, approval of settings changes, and retention before production. This plan is complete when the phase-1 access and audit gates pass, with later module permissions added as those modules are delivered.
