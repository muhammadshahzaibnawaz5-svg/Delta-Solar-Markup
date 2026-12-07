# Foundation phase plan (draft)

Sources: [Foundation requirements](REQUIREMENTS.md) CORE-01, CORE-04, CORE-06, DATA-01, NFR-01–03/05–07 and TECH-01–04; [Admin requirements](../admin/REQUIREMENTS.md) for role policy; [Hardening requirements](../hardening/REQUIREMENTS.md) for cross-module NFRs; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 1–4, 23–26, and 31. This plan establishes shared records and controls for [Lead Intake plan](../lead/intake/PLAN.md) and later modules. Choices marked **proposed** remain open for discussion.

**Confirmed implementation stack:** React frontend, FastAPI backend, PostgreSQL database, hosted on a Contabo virtual machine ([TECH-01–04](REQUIREMENTS.md)). This applies to later modules too; versions, VM sizing, and deployment topology remain open.

## 1. Goal and boundary

Provide one reliable Person identity from first enquiry through customer, installation, service, and upsell; users and roles with city-scoped server authorization; an immutable audit log; and a safe Excel import with preview and error reporting. A manager must be able to import leads and filter them by city before phase 1 is complete.

Foundation creates the shared contracts. It does not implement live Meta/TikTok intake, round-robin assignment, stage automations, messaging, quotations, service SLAs, or stock movements; those belong to the later module plans.

## 2. Shared identity and cities

| Record | Foundation responsibility |
| --- | --- |
| Person | Stable ID, name, normalized and submitted phone, email, city, default customer type, language and consent fields. One Person can link to multiple distinct Leads and later Customer, projects, tickets, invoices, and feedback. |
| Lead | Basic imported/manual lead identity linked to Person, city, source/channel, customer type, owner if known, pipeline/stage placeholder, and creation time. Detailed intake, attribution, assignment, and stage rules belong to the Lead module. |
| Customer | Customer status/profile linked to the same Person ID. Conversion activates or creates this link without re-entering identity or deleting lead history. Installation detail is maintained by the later Customer/Project handover. |
| City | Lahore, Karachi, and Islamabad as supported values, with stable IDs used for access, assignment, stock, and reporting. Unknown submitted cities go to review. |
| User and role | Login identity, role, allowed city scope, status, manager relationship and later Employee link. Provisioning must support unavailable/disabled accounts. |

Phone matching starts with a normalized international form and then email, while preserving raw submitted values. The detailed duplicate-enquiry decision runs in the Lead module. The confirmed business rule is that a genuinely new sale after Won/Lost creates a new Lead under the existing Person, not a duplicate Person. **Proposed:** ambiguous identity matches are held for review rather than merged automatically.

The city on operational records is stored explicitly and related to the Person, because work and stock can be city-specific. Changes to a Person's city must not silently rewrite historical lead, invoice, ticket, or stock city attribution.

## 3. Roles, access, and configuration base

Start with role and city checks on the server for every route and query, including record detail, search, exports, files, and future API actions. The initial role catalog is Director, Regional manager, Sales, Marketing, Support, Engineer, Store, Finance officer/head, HR, and Admin. Director can work across cities; Regional manager is limited to its city and approval limits; staff see the records needed for their role or ownership. Later modules add their specific action rules.

Restrict phone and address to roles that need them. Finance cost/margin, HR documents and emergency contacts, and individual scorecards have additional field and record limits when those modules arrive. An aggregate or search result must not bypass the same checks used on record detail.

Admin can manage users, roles, cities, and a versioned settings store with audit history. The Lead and Service modules add configurable pipeline/stage, entry/exit, SLA, automation, and approval rules on top of this base; settings changes never rewrite historical events.

Require strong passwords and session limits; make two-step login available as an optional policy. Encrypt customer data in transit and at rest. Use separate development, test, and production environments from the start. Define the daily backup and tested-restore process, with a retention rule before production launch.

## 4. Immutable audit and operational timeline

Every create, update, delete, state change, approval, and export records actor, timestamp, entity and ID, action, old value, and new value in an append-only audit trail. The application cannot edit or erase an audit entry through ordinary user/admin workflows. Record system/integration actions with their service identity and source event reference.

Operational timelines on Person, Lead, Customer, and later Ticket/Project screens display useful events in time order. They may read from audit and event records, but they are not a substitute for the complete immutable audit log. Apply role/field masking when displaying old/new values, since an audit entry can contain private data.

## 5. Excel import and data migration

Build a reusable import workflow with upload, column mapping, preview, validation, duplicate candidates, error report, and a final result count. Keep each batch's source filename, uploader, time, mapping version, row outcome, and audit reference. Do not commit valid rows while silently dropping invalid ones without an error report.

Phase-1 completion requires lead import. A manager can preview and import existing lead rows, then filter the resulting leads by Lahore, Karachi, and Islamabad. Repeated phone/email rows must attach to the same Person or enter review; unsupported city and missing identifiers enter a review/error result. Original source and submitted values remain traceable.

The import framework also supports customer, stock, and employee spreadsheets required by NFR-06. Customer import can create/activate the Customer link on an existing Person. **Proposed sequencing:** stock and employee rows can be validated and staged now, while their domain-specific posting is completed with Inventory and HR; final acceptance tests all four import types.

## 6. Screens and shared contracts

Foundation screens: user/role/city administration; Person search and basic profile; imported Lead/Customer lists with city filters; identity review queue; Excel mapping/preview/results/errors; and authorized audit search. All screens must work at field-use mobile widths where relevant.

| Downstream module | Contract supplied by Foundation |
| --- | --- |
| Lead | Person match/create, city IDs, user/role/manager data, basic Lead link, settings storage, audit events, import data. |
| Messaging | Person language and consent fields, role-scoped contact access, stable Person/record references. |
| Quotation and Finance | Customer/Lead/Person links, city, actor and approval identity, immutable audit. |
| Service and Inventory | Customer identity, city IDs, role checks, installation link contract, audit; stock and ticket records are added later. |
| HR and Performance | User-to-Employee link and manager/city relationship; detailed Employee and scorecard records are added later. |

### PDF entity ownership and hand-off sequence

The [17-group field/link inventory](REQUIREMENTS.md#pdf-data-model-contract-data-01) is the acceptance checklist. Foundation supplies stable Person, User, City, basic Lead/Customer links, audit, and import IDs; each downstream owner posts its own domain facts. Delivery order follows the dependencies below.

| Owner and entity groups | Input needed | Hand-off check |
| --- | --- | --- |
| Lead, Marketing: Lead; channel/campaign | Person/City/User IDs | Every enquiry preserves channel, campaign/form/post/event attribution and links to one Person and its opportunity Lead. |
| Lead workspace, Reminders: meeting; task/reminder | Lead or Ticket ID, owner | Meeting outcomes and timed tasks retain their source record and assignee. |
| Messaging, Feedback: message; feedback | Person ID plus Lead/Ticket context | Sends, replies, status and scores drill down to the correct contact and work item. |
| Quotation/Payments, Customer/Project: quotation/lines; payment terms/milestones; customer/installation | Lead and Person/Customer IDs | Won hand-off keeps quote version, project, site, milestone and installation links without copying identity. |
| Service, Inventory: ticket; item/price list; stock/movement; supplier/PO | Customer/Installation, city and actor IDs | Service/part usage and stock movements retain item, job/ticket, supplier and city references. |
| Quotation/Payments, Finance: invoice/payment/bill/expense/commission | Customer/Project, supplier, employee and source transaction IDs | Amount/status corrections remain traceable to their originating transaction. |
| HR, Performance: employee/attendance/leave/KPI/scorecard | User, manager, city, task/deal IDs | Calculations open authorized source evidence and retain effective target/rule versions. |
| Foundation/each owner: audit entry | Actor/service ID, entity ID, old/new safe values | Every owner emits append-only audit evidence with the business change. |

At each module gate, check required PDF fields, stable cross-module links, city/actor scope, correction history, audit evidence, and an authorized source drill-down. Missing owner decisions or source IDs are recorded before the dependent module is accepted.

## 7. Delivery slices and gates

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Identity and cities | Person, basic Lead/Customer links, supported cities, search and review | A repeat phone maps to one Person; a new opportunity can link another Lead; conversion keeps the same Person ID and history. |
| B. Users and authorization | Login, role/city scope, account status, password/session policy | Regional manager cannot read another city; Sales cannot read another owner's restricted lead; Director can see all cities. |
| C. Audit and settings base | Immutable create/update/delete/export audit, actor/time/old/new, versioned settings | An update and export produce audit entries; no ordinary role can edit an audit row. |
| D. Excel importer | Upload, map, preview, dedupe/review, error report, batch reconciliation | Manager imports leads and filters by city; malformed/unknown-city rows are reported without creating hidden duplicates. |
| E. Operating base | Development/test/production separation, encryption, daily backup and restore procedure, mobile checks | A test restore succeeds and the import/search workflow is usable on the agreed field device. |

The phase-1 gate from the source is a manager importing leads and seeing them filtered by city. The broader security, stock/employee import, and restore checks remain shared prerequisites for later phase gates.

## 8. Decisions to settle

| Decision | Why it matters |
| --- | --- |
| Identity match | Confirm phone format, shared-family/business-phone handling, email fallback, and who resolves ambiguous matches. |
| Imported lead ownership | Decide whether imported leads retain a spreadsheet owner, enter unassigned review, or use the later assignment rule. |
| City migration | Decide how to correct a Person's current city without rewriting historical transaction city. |
| Role matrix | Confirm who may see phone/address, export lists, activate Customer, and access audit old/new values. |
| User provisioning | Confirm initial users, city/manager mapping, disable/recovery process, and whether two-step login is required. |
| Import sources | Obtain sample Excel files and define column mapping, validation, and stock/employee staging sequence. |
| Data operations | Confirm retention period, backup/restore target, and realistic lead volume/performance targets. |
| Deployment design | Choose framework/database versions, VM size/OS, environment separation, background-job layout, HTTPS termination, and backup destination for Contabo hosting. |

All shared timestamps are stored consistently and displayed in Asia/Karachi; PKR is the currency used by downstream financial records. The foundation must let later modules add rules without changing Person identity or weakening server-side access and audit guarantees.
