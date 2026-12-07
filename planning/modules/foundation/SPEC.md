# Foundation module specification (draft)

**Status:** Functional specification for discussion. This expands [PLAN.md](PLAN.md). It is not an implementation claim or approval of proposed configuration.

**Sources:** [Foundation requirements](REQUIREMENTS.md) CORE-01, CORE-04, CORE-06, DATA-01, NFR-01–03/05–07 and TECH-01–04; [Lead Intake requirements](../lead/intake/REQUIREMENTS.md) for INT-03/08; [Admin requirements](../admin/REQUIREMENTS.md) for access; [Hardening requirements](../hardening/REQUIREMENTS.md) for the shared NFRs; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 1–2, 23–26, and 31–33.

**Decision labels:** **Required** comes from the source or a confirmed client decision. **Proposed** is a design choice for review. **Open** needs a client or deployment decision. The confirmed stack is React, FastAPI, PostgreSQL, and a Contabo virtual machine; versions and deployment topology remain open.

## 1. Purpose, boundary, and phase gate

Foundation supplies one stable Person identity, basic Lead and Customer links, city and user records, server-side authorization, immutable audit, shared settings, and Excel import. A manager must be able to preview and import leads, then filter them by Lahore, Karachi, and Islamabad to pass the phase-1 gate.

The Lead module owns live Meta/TikTok intake, opportunity deduplication, assignment, and pipeline rules. Messaging owns sends and consent enforcement; Quotation/Finance owns invoices and payments; Customer/Project owns installation; Service/Inventory and HR own their domain records. Foundation must provide stable IDs and access/audit services for each without duplicating their workflows.

## 2. Identity and record invariants

| Record | Required contract |
| --- | --- |
| Person | Stable ID; submitted and normalized name/phone; email if supplied; current city, customer type, language, and message consent/opt-out fields. One Person can have multiple distinct Leads and linked Customer, Project, Installation, Ticket, invoice, and feedback records. |
| Lead | Stable ID and Person link; original channel/source, city, customer type, creation time, owner if known, and a basic pipeline/stage reference for import/manual entry. Detailed Lead fields and transitions are owned by the Lead specification. |
| Customer | One customer link/profile per Person; activation source/time and status. Conversion retains all Lead history and does not require identity re-entry. A later sale creates another Lead/Project under the same Person. |
| City | Stable IDs for Lahore, Karachi, and Islamabad. Operational records retain their own city so moving a Person does not rewrite history. Unknown city values go to review. |
| User and role | Login identity, status, role grants, allowed cities, manager, and optional Employee link. Disabled users cannot start new sessions or act through existing ones. |

**Required:** A genuinely new opportunity after Won or Lost creates a new Lead linked to the existing Person. A repeat enquiry about the same opportunity adds activity and attribution instead of another Person/Lead. Foundation matches identity; the Lead module decides whether an enquiry is the same or a new opportunity.

**Proposed:** Normalize phones to one international representation while retaining the submitted value; match by normalized phone first, then email; hold ambiguous family/business-phone matches for staff review. The accepted format, email matching policy, and merge authority are **open**. Do not auto-merge two established People merely because a shared phone or email appears.

## 3. City and identity review

City selection is restricted to the three supported cities on operational records. An unsupported submitted city or ambiguous identity is stored as a review item with source row/payload, reason, submitted values, reviewer, decision, and time. Review can resolve to a known city/Person or reject the row without losing the original evidence. Review items do not silently become valid Leads or enter business counts.

**Proposed:** Make review decisions idempotent and audit a link/merge correction as a separate action, preserving the old and new Person references. The exact merge/unmerge workflow and whether unsupported-city rows may be imported as pending are **open**.

## 4. Authentication, authorization, and field scope

FastAPI checks authentication, active user status, role, ownership, city, action, and field scope on every request. Apply the same checks to detail, search, list counts, file download, settings, reports, exports, and background actions. React may hide unavailable actions for usability, but it does not grant access. A Regional manager is limited to their city; Sales is limited to assigned or otherwise authorized Leads; Director has all-city access. Admin manages settings and users under an auditable administrative role.

| Data or action | Foundation enforcement |
| --- | --- |
| Person phone and address | Return only to roles that need contact details for assigned work; mask them in search, timeline, audit display, and exports otherwise. |
| Finance cost/margin and HR documents/location | Provide field-level policy hooks; the owning module defines exact grants. |
| Individual scorecard | Employee, their manager, and Director only, as defined by HR-04. |
| City-scoped records | Filter on the server before counting, searching, exporting, or opening a record. |
| Administrative changes | Version settings and role changes; record actor, reason where required, old/new values, and effective time. |

The initial roles are Director, Regional manager, Sales, Marketing, Support, Engineer, Store, Finance officer/head, HR, and Admin. **Open:** approve a route/action/field/export matrix, manager limits, contact visibility, delegated coverage, user recovery, and whether Admin may read customer or financial data. No broad access is implied merely by access to a screen.

Require strong passwords and session limits. Optional two-step login must be supported as a policy, with the requirement to enable it **open**. Account disable/recovery and session revocation must be auditable. Never include credentials, session tokens, or private file contents in audit values.

## 5. Audit and operational timeline

Every create, update, delete, state transition, approval, and export records actor/service identity, time, entity and ID, action, old/new values or safe references, and source event/request ID. Audit entries are append-only through ordinary application and admin workflows; corrections create new entries. Retain enough information to reconstruct who changed a rule or record without exposing secrets in the log. System and integration actions carry a service identity and source reference.

Person, Lead, Customer, and later Project/Ticket timelines show relevant business events in chronological order with authorized field masking. A timeline is a view of operational events; it does not replace the full audit log. **Proposed:** store event and audit timestamps in UTC and display them in Asia/Karachi, with the submitted provider timestamp retained separately. The exact storage convention is an implementation decision, but displayed time must follow NFR-05.

## 6. Versioned settings base

Admin can manage users, roles, cities, and versioned configuration records. Downstream modules attach pipeline stages, entry/exit requirements, automations, follow-up intervals, SLAs, templates, and approval limits. A settings change has an effective version and must not rewrite the version used by a past Lead transition, message, approval, or invoice. **Proposed:** expose draft, effective, and retired states with a conflict check before activation. Approval workflow and rollback policy for settings are **open**.

## 7. Excel import contract

Support lead, customer, stock, and employee workbook types with upload, sheet/column mapping, preview, row validation, duplicate candidates, final confirmation, outcome counts, and a downloadable error report. Record batch ID, source filename, uploader/time, workbook type, mapping version, row number, submitted values or restricted source reference, resolution, created/linked IDs, and audit reference.

| Import stage | Required behavior |
| --- | --- |
| Preview | Show mapped fields, valid/review/error counts, proposed Person matches, city mapping, and rows that would be skipped. No domain records are posted yet. |
| Confirm | Revalidate against current data so a concurrent import cannot create duplicates. Post valid rows once per batch/row and record an outcome for every row. |
| Error and review | Missing identifiers, malformed values, unknown cities, and ambiguous identity get explicit reasons. Staff can correct/retry without losing the original row. |
| Reconciliation | Show uploaded, imported, linked, review, rejected, and failed counts that add back to the source rows. Exports of error reports obey role and field rules. |

The phase-1 gate requires lead import and city-filtered lists. Customer rows can activate or create a Customer link under an existing Person. **Proposed sequencing:** validate/stage stock and employee rows in Foundation, then post them through Inventory and HR once their domain rules exist. Final NFR-06 acceptance covers all four types; sample workbooks, column maps, owner mapping, and posting sequence are **open**.

## 8. Persistence and shared interfaces

PostgreSQL stores stable IDs and referential links for Person, Customer, City, User, Role, settings version, review item, import batch/row, audit entry, and basic Lead. Constraints prevent multiple Customer links for one Person and duplicate processing of an import row or source event. Keep mutable profile fields separate from immutable historical attribution and audit records.

| Consumer | Foundation interface |
| --- | --- |
| Lead intake | Match/create Person, resolve supported city, link a new Lead or review item, read eligible users/roles, and append audit/timeline events. |
| Messaging | Read Person language and consent plus authorized contact details; receive consent changes with stable Person ID. |
| Customer/Project and Service | Activate Customer on the same Person; resolve city, profile, and Installation links without copying identity. |
| Finance, HR, Marketing, Reporting | Resolve stable Person/User/City references, approved role scope, settings versions, and audit service. |

**Proposed reliability rule:** A business change and its audit/outgoing event commit together; retries use a stable operation key and return the prior result. The exact API routes, queue/worker design, and database migration tooling are implementation decisions. No downstream module should use a name or phone as its foreign key.

### 8.1 Cross-module record and relationship contract

The [PDF field/link inventory](REQUIREMENTS.md#pdf-data-model-contract-data-01) is normative for coverage. This table specifies how the 17 groups connect in the CRM; `*_id` names are **proposed** schema conventions, not PDF column names. Each owner defines its full fields, validation, lifecycle, and permissions in its module specification.

| Source record family (owner) | Stable references to persist | Link and history rule |
| --- | --- | --- |
| Person; User; City (Foundation/Admin) | `person_id`, `user_id`, `city_id` | Person identity survives Lead-to-Customer conversion; disabled users and moved people remain resolvable in historical records. |
| Lead; channel/campaign (Lead/Marketing) | `lead_id`, `person_id`, `owner_user_id`, `city_id`, source campaign/ad/form/post/event IDs | Multiple opportunities may belong to one Person. Preserve original attribution and later campaign corrections separately. |
| Meeting; task/reminder (Lead workspace/Reminders) | `meeting_id`/`task_id`, `owner_user_id`, typed `linked_record_id` | A meeting links to a Lead or Ticket; a task can link to any allowed work record. Validate type and target existence; do not leave an unresolvable generic reference. |
| Message; feedback (Messaging/Feedback) | `message_id`/`feedback_id`, `person_id`, optional `lead_id`/`ticket_id`, template/staff IDs | Retain direction, provider/source reference, send/delivery state or feedback moment; preserve the original contextual record. |
| Quotation/lines; payment term/milestone (Quotation/Payments) | `quotation_id`, `quotation_version_id`, `line_id`, `lead_id`, `price_list_id`, `milestone_id`, later `project_id` | Lines use the effective price list/version; milestones retain the quotation/project and triggering evidence when status changes. |
| Customer/installation (Customer/Project) | `customer_id`, `person_id`, `project_id`, `installation_id`, `city_id` | Customer reuses Person identity; installation and warranty history remain linked to the delivered project/site. |
| Ticket (Service/Complaints) | `ticket_id`, `customer_id`, optional `installation_id`, `engineer_user_id` | SLA clocks, status and parts usage stay on the original ticket; reassignment retains prior assignee history. |
| Item/price list; stock/movement; supplier/PO (Inventory/Quotation) | `item_id`, `price_list_id`, `movement_id`, `city_id`, optional `job_id`/`ticket_id`/`supplier_id`, `po_id` | Immutable movement references support balances, cost, receipt and transfer reconciliation; quotation lines keep their applied price evidence. |
| Invoice/payment/bill/expense/commission (Quotation/Payments/Finance) | Document/transaction ID plus applicable `project_id`, `customer_id`, `supplier_id`, `employee_id`, source ID | Corrections and reversals create traceable states or entries; do not overwrite paid/issued evidence or invent a link where none applies. |
| Employee/attendance/leave/KPI/scorecard (HR/Performance) | `employee_id`, `user_id`, `manager_user_id`, `city_id`, effective target/rule ID, source task/deal IDs | HR history survives manager/city changes; a scorecard calculation retains the rule version and authorized source evidence. |
| Audit entry (Foundation service, emitted by each owner) | `audit_entry_id`, actor/service ID, entity type/ID, event/request ID | Append-only old/new safe values and time resolve to the exact affected record, including corrections and integration actions. |

**Required relationship principles:** Use stable internal IDs for joins; retain source-system IDs alongside them for reconciliation; keep original submitted/provider values and historical city/owner/rule context where they affect an outcome. Enforce record-level authorization when following a link. The source PDF lists relationships but does not set database cardinalities or nullable columns. **Proposed:** one Customer profile per Person, many Leads per Person, many quotations per Lead with immutable versions, and many tickets per Customer. **Open:** exact project/job identity, polymorphic task-link implementation, approved merge/unmerge policy, and whether some ticket types may start before Customer/Installation exists.

## 9. React screens and access behavior

Provide login/account recovery, user-role-city administration, Person search/basic profile, imported Lead and Customer lists with city filters, identity/city review queue, import upload/mapping/preview/result/error screens, settings history, and authorized audit search. Field staff screens must work at mobile widths. Lists show only authorized rows, and the count must match the visible scope. Search by name/phone must respect field permission and city scope.

## 10. Security, operations, and migration

Encrypt customer data in transit and at rest, back up daily, test restoration, and define retention before production. Separate development, test, and production environments on the confirmed Contabo deployment. Store integration payloads and imported source files with restricted access and a retention policy. Record restore evidence and reconcile imported data after a test restore. Concrete list/search performance targets, test volumes, concurrent users, VM size/OS, framework/database versions, HTTPS termination, backup destination, and recovery objectives remain **open**.

## 11. Acceptance scenarios and delivery gate

1. Import a spreadsheet with Lahore, Karachi, Islamabad, repeat-phone, missing-identifier, and unknown-city rows. Preview and final counts reconcile; valid Leads appear in the correct city-filtered list; review/error rows explain why they were not posted.
2. A repeat contact resolves to one Person; after a Won/Lost opportunity, a genuinely new Lead links to the same Person; conversion activates one Customer and keeps prior history.
3. A Regional manager cannot search, count, open, download, or export another city's restricted records; Sales cannot browse another owner's restricted Lead; Director sees permitted all-city data.
4. A create, update, delete, settings change, and export each write an immutable audit entry with actor/time and safe before/after evidence. Ordinary Admin cannot edit an existing audit entry.
5. A disabled user loses access; a test restore recovers the agreed dataset and audit links; the import and search workflow remains usable on the agreed mobile device.

## 12. Open decisions before build configuration

| Decision | Needed answer |
| --- | --- |
| Identity | Phone format, shared-phone/email matching, merge/reversal authority, and review ownership. |
| Import | Sample Excel files, required columns, owner mapping, duplicate resolution, and stock/employee posting sequence. |
| Access | Full role/action/field/export matrix, contact visibility, Admin scope, city transfers, and delegated coverage. |
| Authentication | Password/session policy, two-step login requirement, provisioning, disable, and recovery process. |
| Operations | Data retention, backup destination, restore target, launch volume/performance target, VM/OS, environment and worker topology. |

Keep these choices configurable and auditable where possible. The phase-1 import gate does not waive the shared security, audit, backup, or later four-type migration requirements.
