# Security, resilience, performance, and acceptance hardening specification (draft)

**Sources:** [Hardening requirements](REQUIREMENTS.md) DATA-03–04, SEC-02, NFR-01–07, TECH-01–04 and acceptance scenarios; [Messaging requirements](../messaging/REQUIREMENTS.md) DATA-02; [Admin requirements](../admin/REQUIREMENTS.md) SEC-01; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 23–26 and 31–33; [phase-7 specification](../dashboards-reports/SPEC.md) for dashboard/report access and reconciliation.

**Status:** Cross-cutting phase-7 verification specification, not a new business-data owner. Concrete targets require client/deployment agreement.

## Security and recovery gates

Test server-side role/city/owner/field/export authorization for every read, write, delete, approval, file, search, report, and integration route. Verify restricted phone/address, financial cost/margin, HR documents/location, provider payloads, and scorecards do not leak through counts, drill-down, audit display, or exports. Enforce strong passwords, session limits, optional two-step policy, encryption in transit/at rest, and immutable create/change/delete/export audit with actor/time/old/new safe values.

Operate separate development, test, and production environments on the confirmed Contabo VM deployment. Back up daily, test restore, and define retention. A restore test checks record links, audit continuity, and sample metric totals. Record backup/restore evidence, elapsed time, missing data, and remediation. VM size/OS, topology, HTTPS termination, backup destination, retention, and recovery objectives remain open.

## Performance, integrations, and migration

Measure Lead list, name/phone search, dashboard and drill-down, export, and mobile workflows with realistic thousands of Leads, agreed concurrent users, devices, and network. Source expectations are lists within a few seconds and search that feels instant; approve quantitative targets/percentiles before the gate. Test raw-payload retention, retry/backoff, restricted admin error queue, and provider permissions/rate limits for Meta, TikTok, WhatsApp/SMS/email. Duplicate webhooks/sends must not duplicate business actions. Exercise quiet hours/STOP, simultaneous stock issues, transfer receipt, Ticket SLA pause/resume, invoice correction, and scorecard recalculation.

Dry-run Excel import for Leads, Customers, stock, and Employees with preview, duplicate handling, error report, row-count reconciliation, and audit. Test mobile sales/engineer tasks including photos/files and city permissions. Document test data, environment, role, steps, expected/observed result, evidence link, owner, and unresolved issue.

### Integration interface and recovery contract

The [phase matrix](REQUIREMENTS.md#pdf-integration-phase-contract-data-0204) states what the PDF requires. The contracts below are **proposed implementation detail** wherever the PDF does not define a sync direction, external key, conflict rule, or provider behavior. The owning module remains authoritative for its business record; the provider adapter owns delivery state and raw evidence. Provider scopes, event formats, templates, API limits and capabilities must be checked against the chosen accounts before build and launch.

| Connection | Direction and internal record | Identity, reconciliation and failure test |
| --- | --- | --- |
| Meta lead ads (Phase 1) | Inbound form/conversation event → intake event, Person/Lead and campaign attribution | Retain Meta event/form/ad IDs and raw receipt. Replayed event is processed once; malformed or unknown-city submission enters review/error queue. |
| TikTok lead generation (Phase 1) | Inbound webhook or scheduled pull → same intake contract | Retain platform lead/form/ad-group ID and pull cursor if used. Repeated pulls are idempotent; provider delay is distinguished from CRM processing in the one-minute test. |
| WhatsApp Business API (Phase 1) | Outbound approved template/session message; inbound reply and status callback → Message and Person/Lead/Ticket | Use internal message ID plus provider message/status ID. Callback order changes must not regress final state; retries must not resend a confirmed delivery. STOP cancels future automation. |
| SMS gateway (Phase 1) | Outbound fallback/reminder; inbound delivery or reply where supported → Message | Link fallback to the original intended communication, keep provider ID and attempt count, and block duplicate fallback/sends. Unknown callback goes to review. |
| Email (Phase 1) | Outbound quotation, invoice or digest → Message/document reference; delivery/bounce evidence where available | Keep document version, recipient, internal attempt and provider ID. A retry of a timeout checks prior acceptance before sending again. |
| Ad spend import (Phase 2) | Inbound platform spend → Marketing campaign/ad/date/city cost | Reconcile platform account, campaign/ad ID, period, currency and amount to existing tags. Unmapped/duplicate spend is reviewed; manual-versus-imported totals are distinguished. |
| Accounting software (Phase 2) | **Open direction** for issued invoices, credits and recorded payments ↔ selected accounting system | Choose system of record per field/status before build. Store CRM and external document IDs, version, amount, date and sync state; resolve partial sync/conflicts through Finance review, never silent overwrite. |
| Google/Outlook calendar (Phase 2) | CRM Meetings → external calendar as the PDF requires; whether external edits return to CRM is **open** | Map CRM meeting ID to external event/calendar ID. Agree organizer, ownership, update/cancel and time-zone rules; replay and conflicting external edits enter a visible resolution path. |
| Payment gateway/bank feed (Phase 2) | Inbound settlement/statement event → proposed Payment match and reconciliation evidence | Retain provider transaction/statement-line ID, amount, currency, date, payer/reference and matched invoice. Unmatched, duplicate, reversal or partial payment stays pending Finance review; receipt posts only under approved matching rules. |
| Direct social publishing (later Marketing path) | Outbound approved post version → permitted provider API, then published link/status | Retain internal post-version and provider post/request IDs; reconcile timeout before retry. Failure returns to Scheduled with error and owner task as Marketing requires. |

**Proposed common state machine:** Received or Queued → Processing → Applied/Sent → Confirmed, with Retry due and Needs review branches. Save payload/reference, source timestamp, CRM received time, operation key, attempt count, last error category, next retry, owner and final linked record. Keep raw payloads under restricted access and the approved retention period. Retry transient errors with bounded backoff; send permanent validation/permission errors to the admin queue. A reviewer can correct mapping or request a replay, but replay uses the original operation key and writes an audit entry. Exact transport, queue technology, retry limits and retention values are **open**.

### Measurable NFR verification

| Gate | Test and recorded measurement | Pass condition |
| --- | --- | --- |
| Mobile/locale (NFR-01/05) | Agreed phone/browser/network; Sales lead and Engineer ticket/photo flow; Asia/Karachi date boundaries, PKR rounding/display, Urdu message samples | Tasks complete without layout or time/currency errors; exact device and Urdu UI scope agreed before test. |
| Access/security (NFR-02/07, SEC-02) | Server route/action/field/export matrix including direct URL/API, search/count/drill-down and disabled session; audit tamper attempt | Unauthorized operations fail and private fields remain masked; audit cannot be modified through app/admin actions. |
| Backup/recovery (NFR-03) | Daily backup evidence; timed restore into isolated test environment; sample Person–Lead–invoice/ticket links, audit continuity and report totals | Restored data matches agreed sample and approved recovery/retention targets. Targets are **open** until recorded. |
| Performance (NFR-04) | Thousands-of-Leads fixture, agreed concurrency, representative city/role queries; list/search/dashboard/export timings and percentiles | PDF's few-seconds list/instant-feel search expectation is converted to approved numeric thresholds before sign-off; measured percentiles pass. |
| Import (NFR-06) | Four Excel types with valid, duplicate, malformed and unknown-city rows; preview versus posted counts, error report and audit | Every source row has one final or review outcome; no hidden duplicate or silent omission. |
| Environment isolation (NFR-07) | Dev/test/prod credential, data, backup and deployment separation check | A test action cannot mutate production data; access and restore evidence is recorded. |

Each gate record includes dataset size, concurrency, environment/build, role/city, device/network, approved threshold or rule, observed result, evidence link, owner and disposition. The PDF does not specify exact latency, recovery or retention numbers; the team must agree them before declaring those gates passed.

## Client acceptance and release evidence

Run each scenario in the [Hardening requirements](REQUIREMENTS.md) and the seven [Marketing calendar tests](../marketing-calendar/REQUIREMENTS.md) with realistic roles/cities. Verify intake/welcome/dedup, survey reminders/Lost reason, active prices/discounts/Won advance and milestones, stock/SLA gates, STOP, scorecard drill-down, and post approval/consent/attribution. Repeat critical paths in a production-like environment. Train each role on its actual work and provide Admin configuration/recovery guidance. Record client sign-off and close launch blockers.

**Open:** launch users/data volume, quantitative performance/SLA targets, acceptance testers/sign-off owner, provider access, one-minute clock origin, issue severity rule, security/export matrix, restore targets, retention, and operational topology.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Lead module specification (draft)

#### 12. Non-functional and migration requirements

- Implement this module within the confirmed React/FastAPI/PostgreSQL/Contabo stack ([TECH-01–04](REQUIREMENTS.md)); the shared Foundation plan governs deployment and environment decisions.
- Use Asia/Karachi for business-time calculations and PKR for value. The initial UI is English, with mobile web usability for field staff and Urdu-ready message data.
- Protect Person contact data and attachments in transit and at rest; use shared strong passwords, session controls, optional two-step login, daily backups with tested restores, retention rules, and an immutable audit log.
- Index/paginate large Lead lists. The source calls for lists of thousands to load within a few seconds and name/phone search to feel immediate; exact volume and latency budgets are **open**.
- Import existing Excel Leads through the Foundation import flow with preview and error report. Apply the same normalization, duplicate review, city mapping, and attribution rules; do not silently create duplicate People.
- Keep development, test, and production separate. Test provider adapters with approved test accounts/payloads and verify current Meta/TikTok permissions, rate limits, and webhook/pull behavior before launch.

### Source context: Messaging, reminders, and feedback module specification (draft)

#### 12. Non-functional and operational requirements

- Use Asia/Karachi for quiet hours, scheduled reminders, digests, and displayed times; store unambiguous instants and source time zones so a later date correction can be audited.
- A provider outage or VM restart must leave pending events, messages, and reminders recoverable from durable state. A retry must not repeat an already delivered customer-visible action. **Proposed reliability contract**
- Store raw provider payloads with restricted access, retry transient failures, expose an admin error queue, and verify the current provider terms, permissions, approval process, and rate limits before production connections.
- Keep the immutable audit log, transit/at-rest protection, daily backups with tested restores, and separate development/test/production environments required by the shared foundation.
- Record operational measures: event-to-queue delay, send/delivery delay, provider failure and fallback rate, duplicate suppression, overdue reminders, reply-link review count, and feedback response/poor-score actions. Concrete volume/latency targets other than the source's welcome goal are **open**.
- The welcome timing report must distinguish source submission, Lead-created event, provider send, and provider-confirmed delivery. The allowed-hours one-minute target and overnight 08:00 queue behavior are tested separately.

### Source context: Service and inventory phase specification (draft)

#### 14. Confirmed technology and operations

| Layer | Use in this phase |
| --- | --- |
| React | Responsive ticket/engineer, stock/transfer/GRN, and management screens with source-linked timelines and validation feedback. |
| FastAPI | Authenticated Service/Inventory APIs, ticket/SLA and stock rules, server authorization, provider/event handlers, and concurrent issue/reservation checks. Background execution design remains open. |
| PostgreSQL | Primary durable store for tickets, clocks/pauses, item/serial master, immutable movement records, balances/reservations, PO/GRN, and audit links. Enforce unique event/serial references and transaction-safe stock posting. |
| Contabo VM | Hosting target. VM size/OS, service and worker layout, environment separation, HTTPS termination, monitoring, and backup destination remain open; shared encryption, daily backup/test restore, and development/test/production requirements still apply. |

Use Asia/Karachi for business times and PKR for cost/value. Field staff must be able to use ticket and visit screens on mobile web. Index/paginate large queues and stock ledgers; agree volume and latency targets before launch. Retain photos, warranty evidence, and raw provider data under the shared retention and access rules.

### Source context: Finance, HR, and performance phase specification (draft)

#### 13. Confirmed technology and operations

| Layer | Phase-6 use |
| --- | --- |
| React | Responsive Finance, HR, workload, and scorecard screens, including mobile attendance/leave entry and drill-down. |
| FastAPI | Authenticated APIs for bill/expense/HR actions, server-side balance and KPI rules, approval gates, role checks, and source-module integration. Monthly/weekly calculations and alerts need durable background execution; worker design is **open**. |
| PostgreSQL | Primary store for Phase-6 records, effective rule versions, source links, approval/audit history, and reproducible derived results. Maintain transaction-safe updates for payouts, leave balances, and commission eligibility. |
| Contabo VM | Hosting target subject to HTTPS, data protection, development/test/production separation, daily backup/test restore, and monitoring. VM OS/size, process layout, and backup destination remain **open**. |

Use Asia/Karachi and PKR. Keep HR documents/field location, customer payment proof, supplier bills, cost data, and scorecard evidence restricted and backed up under the shared policy. Define volume and calculation latency targets before launch; do not claim full accounting or payroll from this phase.

### Source context: Dashboards, reports, and hardening specification (draft)

#### 1. Goal, boundary, and entry conditions

Provide role dashboards and authorized reports whose values reconcile to source records, then verify security, performance, resilience, restore, imports, mobile use, training, and client acceptance. This phase reads records owned by Lead, Messaging, Marketing, Quotation/Payments, Customer/Project, Service/Inventory, Finance, and HR; it does not recreate their workflows or facts. Phase 6's basic Director collection/profit/score view is an input to the complete role views here.

Before sign-off, the [Marketing calendar specification](../marketing-calendar/SPEC.md) must be delivered for its phase-3 manual publishing and acceptance path. The [Customer/Project handover specification](../project-installation/SPEC.md) must be delivered for the Won-to-installation path. Unresolved provider, payment/Won, SLA, stock/warranty, commission, KPI, and metric decisions affecting expected results must be recorded for UAT.

#### 5. Server authorization and field protection

FastAPI enforces role, city, owner/assignment, action, and field policy on every request and background read, including search, counts, files, attachments, approval, settings, reports, and export. React presents only allowed controls for usability. City/owner filters may narrow a user's scope but cannot broaden it. Cross-city related records do not inherit unrestricted access from a visible Person summary.

Restrict phone/address to roles needing contact details; cost/margin to authorized management/Finance/Store contexts; HR documents, emergency contacts, and field location to approved HR/manager roles; raw provider payloads and payment proof to designated operators. Other staff see only their own commissions and payment status for their deals. An employee's individual score is limited to that employee, their manager, and Director. Apply masking to old/new audit display and exports as well as UI cards.

**Proposed:** maintain a tested route/action/field/export matrix with representative users in all three cities. The exact grants, manager exceptions, export limits, aggregate privacy rule, and retention policy are **open**. No dashboard link may bypass the source module's authorization.

#### 6. Audit, data protection, and recovery gate

Verify every create/update/delete, transition, approval, settings change, and export produces an append-only audit entry with actor/time/entity and safe old/new values. Ordinary users and Admin cannot edit/delete an audit row. Verify service/integration actions have a source event and service identity. Store raw integration payloads securely with access and retention limits.

Require strong passwords, session limits, optional two-step login policy, encrypted customer data in transit/at rest, daily backups, tested restores, and separate development/test/production environments on the confirmed Contabo deployment. Restore tests must verify record links, audit continuity, and selected report totals, not merely database startup. **Open:** retention, two-step requirement, backup destination, recovery point/time targets, VM layout, and environment separation design.

#### 7. Performance, mobile, and resilience gate

Measure Lead list load with thousands of rows, name/phone search, dashboard load/drill-down, export under authorization, and mobile screens with realistic city/role data and concurrency. The source expects lists within a few seconds and search that feels instant; exact percentile, dataset, device/network, user count, and targets are **open** and must be recorded before the gate. Record test method, sample size, environment, query/filter, result, and any accepted exception.

Exercise retry/backoff and admin error queues for live Meta/TikTok/WhatsApp/SMS/email integrations. Verify retained raw payloads are restricted, failures are visible, and duplicate callbacks/webhooks do not duplicate Leads, messages, or business actions. Recheck provider permissions, template approvals, and rate limits before launch. Test quiet-hour welcome queuing, STOP cancellation, simultaneous stock issues, transfer receipt, ticket SLA pause/resume, invoice correction, and scorecard recalculation against source invariants.

Run import dry runs for leads, customers, stock, and employees with mapping preview, validation, duplicate/review handling, error reports, outcome reconciliation, and audit. Verify field-use screens on agreed mobile devices for sales and engineers, including photo upload, meeting/ticket actions, and readable dashboard drill-downs.

#### 8. Acceptance scripts and evidence

Create one script/evidence record for each scenario in the [Hardening requirements](REQUIREMENTS.md) and the seven [Marketing calendar tests](../marketing-calendar/REQUIREMENTS.md). Each record states preconditions, user role/city, source inputs, action sequence, expected records/events/notifications, observed result, screenshots/log/query references where useful, issue owner, and sign-off. Run in test and repeat critical paths in a production-like environment.

| Scenario group | Required proof |
| --- | --- |
| Intake and messaging | Valid Meta/TikTok submission reaches correct pipeline/owner/stage within the agreed gate; welcome sends once in permitted hours, queues overnight until 08:00; repeat enquiry does not duplicate Person/Lead; new post-Won/Lost opportunity creates another Lead under Person; STOP blocks future automation. |
| Pipeline and meetings | Domestic survey booking sets stage and customer/engineer reminders at 1 day and 2 hours; Lost requires a reason. |
| Quote, payment, handover | Active price-list enforcement, above-limit discount approval, Industrial milestone schedule, and blocked installation booking before recorded advance. |
| Service and stock | Overissue blocked, transfer remains in transit until receipt, Commercial critical SLA breach reaches support head and Director red card, Waiting for part pauses clock. |
| Performance | Every score opens its authorized source records and excludes work outside the employee's control. |
| Marketing | Audited post lifecycle, offer approval separation, reminder update on reschedule, tagged attribution, customer-photo consent, channel-gap alert, and event reminder/source. |

**Open:** exact one-minute welcome clock origin and delivery evidence, TikTok pull feasibility, client testers, sign-off owners, and production-like data. Test scripts must name the agreed rule rather than silently pick a convention.

#### 9. Training and release evidence

Train Sales on intake/follow-up, Support on Tickets/SLA, Engineer on visits/parts, Store on receipt/transfer/count, Finance on payments/approvals, HR on leave/scorecards, managers on exceptions/queues, Marketing on approval/manual publishing, and Admin on configuration/audit/recovery. Provide role-specific task guides and an Admin configuration/recovery guide. Record training attendance, unresolved issues with owner/due date, restore/performance/security evidence, and client sign-off. Phase 7 completes only after agreed acceptance scenarios pass in front of the client and launch blockers are closed.

#### 10. React, FastAPI, PostgreSQL, and deployment responsibilities

React shows scoped dashboard cards, filters, report definitions, source-list drill-downs, export controls, loading/as-of states, and mobile layouts. FastAPI owns metric queries, permission and masking checks, exports, audit writes, and error handling. PostgreSQL holds source records, audit and metric-definition versions, with indexes or other tuned read paths as measured. A cache or materialized view is acceptable only if it preserves scope and reconciliation; refresh lag must be visible. Deploy and verify these components in separate environments on Contabo. Exact versions, worker/queue topology, cache design, and backup tooling are implementation decisions.

#### 11. Open decisions before final gate

| Decision | Needed answer |
| --- | --- |
| Metrics | Contracted versus recognized revenue, conversion, stage duration, repeat enquiry, attribution, stock valuation, SLA window, and commission formulas. |
| Access | Complete dashboard/report/export and field matrix; HR aggregate-score scope and small-group privacy. |
| Performance | Launch users/data volumes, devices/network, measurable list/search/dashboard/export targets, and concurrency. |
| Security/recovery | Retention, two-step policy, backup destination, restore objectives, and provider payload access. |
| Acceptance | Testers/sign-off owners, production-like data, clock-origin conventions, and issue severity/closure rule. |
| Prior modules | Payment/Won exception, installation evidence/warranty, ticket closure and SLA basis, provider approvals, commission/KPI targets, and Marketing attribution/consent. |

The phase-7 completion gate is observed client acceptance supported by metric reconciliation, security, restore, performance, migration, mobile, training, and scenario evidence.
