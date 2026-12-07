# Administration, roles, rules, and audit module specification (draft)

**Sources:** [Admin requirements](REQUIREMENTS.md) CORE-05–06, SEC-01–02 and NFR-02/07, [Foundation requirements](../foundation/REQUIREMENTS.md) CORE-04 and NFR-03; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 1–2, 19, and 22–26; [Foundation specification](../foundation/SPEC.md) sections 3–6. Domain modules own records and business gates; Admin owns configuration and user/role management.

**Status:** Functional draft. Exact grants, approval limits, and security policy require client approval.

## Users, roles, and source permission matrix

Manage User, assigned role(s), city scope, manager, status, Employee link, and effective grant version. A disabled account cannot perform a protected read or write. Login follows strong-password and session limits; two-step login is optional until the client sets policy. The PDF's role matrix is the required minimum:

| Role | Read scope | Change scope and approval |
| --- | --- | --- |
| Director | Everything in all cities, subject to sensitive-field presentation and audit controls. | All domain actions, approvals, and settings, with business validations still enforced; approves above configured limits. |
| Regional manager | All departments in own city. | Assign leads and tickets in own city; approve within configured limits. |
| Sales | Own Leads and related work. | Own Leads, tasks, meetings, and quotations within configured limits. |
| Marketing | Marketing data and permitted campaign/Lead attribution. | The PDF combines Sales and Marketing in one row; exact Marketing Lead/task/quote writes require an explicit grant decision. |
| Support | Customers and Tickets needed for support work. | Ticket, note, and visit actions in authorized work. |
| Engineer | Own assigned jobs and Tickets. | Assigned status, notes, photos, and parts issue. |
| Store | Authorized stock and suppliers. | Stock movements and purchase receipts. |
| Finance officer | Authorized invoices, payments, bills, and related Finance records. | Record customer payments, supplier bills, and expenses. |
| Finance head | Authorized Finance figures and approval queue. | Approve payouts, credit notes, and write-offs within configured limits. |
| HR | Authorized Employee records and attendance. | Employee and leave records. Individual Performance scores have their separate employee/manager/Director visibility rule. |
| Admin | Settings, templates, users, role policy, and permitted audit view. | Pipelines, rules, templates, users, and roles; access to unrelated business records is not implied. |

The role table defines the source boundary, not an automatic grant to every field or city. A configurable role grant must name resource, action, row scope, field/file scope, export right, and any approval limit. Director all-city and Regional own-city scopes come directly from the PDF. Staff ownership/assignment, Finance city reach, HR private-field access, Sales/Marketing split, and Admin business-data reads require explicit policy. **Proposed default:** absent grant means denied.

### Resource and action grants

The following matrix maps the PDF's see/change entries to the resources an API must protect. It is a minimum action contract; a role still needs the matching row and field scope.

| Resource | Read grant from PDF | Change/approval grant from PDF | Boundary requiring configuration |
| --- | --- | --- | --- |
| Leads, tasks, meetings, quotations | Director all; Regional own city; Sales own; Marketing data where relevant. | Director; Regional lead assignment/within-limit approval; Sales/Marketing own work and quotations within limits. | Sales/Marketing split, quote limit, cross-team handoff, and ownership history. |
| Customers, tickets, visits | Director all; Regional own city; Support customer/ticket work; Engineer own jobs/tickets. | Director; Regional ticket assignment/within-limit approval; Support ticket/note/visit; Engineer assigned status/note/photo. | Customer field visibility, ticket reassignment, and engineer job scope. |
| Stock, suppliers, purchase receipts | Director all; Regional own city; Store authorized stock/supplier scope; Engineer own issue evidence. | Director; Store movements/receipts; Engineer assigned-ticket parts issue. | City/warehouse scope, supplier commercial fields, and approval thresholds. |
| Invoices, payments, bills, expenses, commissions | Director all; Finance authorized records; other staff only own commission and own-deal payment status. | Director; Finance officer payment/bill/expense entry; Finance head payout/credit-note/write-off approval. | Finance city reach, cost/margin grants, limits, and commission visibility. |
| Employees, attendance, leave, workload, scorecards | Director all; HR authorized employee/attendance; manager authorized team availability; employee own permitted records. | Director; HR employee/leave maintenance; manager leave/expense decision where domain policy grants it. | Emergency contact/document/location access; individual scorecards only employee, manager, Director; HR aggregate policy. |
| Users, templates, pipelines, rules, role grants, audit | Director settings access; Admin configuration and restricted audit view. | Director and Admin settings/user/role actions; nobody edits audit rows. | Settings approval, Admin business-data reach, audit search/retention, emergency access. |

**Proposed grant record:** role, resource, action, row predicate (all/assigned city/own/assigned team), allowed fields/files, export flag, approval limit/type, effective version, and approver. This turns the PDF matrix into an enforceable policy without assuming unspecified numeric thresholds or private-field grants.

## Server-side authorization contract

| Request surface | Required check |
| --- | --- |
| List, count, search, dashboard, report | Filter source rows by role, city, owner/assignment, and permitted status before calculating totals; do not reveal out-of-scope counts. |
| Detail and linked record | Recheck the same row and field grants for a direct record ID or drill-down, regardless of whether the list showed the link. |
| Create, edit, state change, approval, delete | Check action grant, record scope, current state, domain rule, and configured approval limit on the server; log actor/time and decision. |
| File download | Check source-record and file-type grant each time, including invoice proof, employee document, field location, and customer photo. |
| Export | Check explicit export grant for report/resource; use the same active filters, row scope, and masked fields as the authorized list; log actor/time/report/version/filters/row count. |
| Cached or aggregate result | Use the caller's scope and metric version; prevent a broad cache or small-group aggregate from exposing restricted individuals. |

Customer phone numbers and addresses are visible only to roles needing them. Internal cost/margin, HR emergency contacts/documents/field location, and individual scorecards follow their domain restrictions in all API responses and exports. Individual scorecards are visible only to the employee, their manager, and Director. React hides unavailable controls, but FastAPI makes the final decision on every request. A user with multiple roles receives only the approved combination of grants; exact combination/delegation policy is **open**.

| Field or output class | Required protection |
| --- | --- |
| Customer phone and address | Reveal only to roles with a documented operational need; mask in reports/exports without that field grant. |
| Internal cost and margin | Follow pricing/Finance management scope; never include in customer-facing documents or an unrelated staff dashboard. |
| Employee emergency contact, document, location, leave reason | Apply HR-specific field/file grants to list, detail, timeline, file, report, and export separately. |
| Individual scorecard and its contributing rows | Employee, their manager, and Director only; team/city aggregate cannot bypass this rule. |
| Audit and export file | Restrict full audit search and export download by separate grants; ordinary Admin configuration access does not allow audit mutation. |

## Approval, settings, and audit

Finance officer entry, Finance-head approval, and Director above-limit approval are distinct actions. Regional manager approvals are limited by own-city and configured amount/type. For each approval, record subject ID/version, rule/limit version, requested amount, decision, approver, time, and reason. No numeric threshold is asserted here; the client must configure it. A displayed approval button or edited request payload cannot bypass these checks.

Admin manages supported cities, pipeline/stage names/order, required entry/exit fields, automations, follow-up intervals, escalation limits, SLAs, templates, approval limits, and role grants in versioned settings. A change records actor/time/reason, old/new value, and effective version; a new rule does not rewrite the rule governing an earlier decision. Domain owners validate settings before activation when a rule could invalidate existing work. Exact approval/rollback workflow is **open**.

Every create/update/delete, state move, approval, and export writes an append-only audit entry with actor or service identity, entity/ID, time, old/new safe values, and source reference. Ordinary users and Admin cannot edit or erase audit entries. Operational timelines show permitted events with field masking; full audit search is restricted. Credentials and unmasked sensitive payloads do not belong in the audit log. Audit retention and exceptional access are **open**.

## Screens, acceptance, and decisions

React provides user/role/city administration, permission-matrix editor, settings version/diff/activation, restricted audit search, and recovery guidance. The screen can preview a grant's effect on a selected role and city, but server authorization remains authoritative.

| Acceptance check | Expected result |
| --- | --- |
| Regional manager requests another city's list, count, detail, dashboard, file, or export. | No out-of-city row or aggregate is returned; within-city assignment/approval still works. |
| Sales requests an unrelated Lead or customer phone/address through a direct API or export. | Row or sensitive field is denied unless a specific job-based grant applies. |
| Finance officer submits a payout/credit-note approval request above their action grant; Finance head submits one above limit. | Officer cannot approve; head cannot finalize above-limit request; Director route and audit are visible. |
| HR opens another employee's individual scorecard without being that employee's manager. | Scorecard is denied even if HR can edit the Employee record. |
| Admin changes a role grant or pipeline rule, then requests an unrelated business record. | Setting change is versioned and audited; it does not grant unrelated data access. |
| A user is disabled, an audit edit is attempted, or an export is made. | Disabled access fails; audit edit fails; authorized export contains only permitted rows/fields and creates an audit entry. |

**Open:** complete resource/action/field/export grants, role combinations, exact approval limits, Admin business-data scope, two-step requirement, account provisioning/recovery, configuration approvals, audit retention, and emergency override procedure. These choices need client approval; the PDF does not supply numeric thresholds or a complete field-by-field grant list.
