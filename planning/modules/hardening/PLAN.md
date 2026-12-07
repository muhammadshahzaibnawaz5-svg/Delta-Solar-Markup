# Security, resilience, performance, and acceptance plan (draft)

**Sources:** [Hardening requirements](REQUIREMENTS.md) DATA-03–04, SEC-02, NFR-01–07, acceptance scenarios and build phase 7; [Messaging requirements](../messaging/REQUIREMENTS.md) DATA-02 for Phase-1 connections; [Admin requirements](../admin/REQUIREMENTS.md) SEC-01 for role policy; [Dashboards/Reports phase plan](../dashboards-reports/PLAN.md). Detailed checks: [SPEC.md](SPEC.md).

## Goal and boundary

Verify the complete CRM before launch: authorization, audit, encryption, backup/restore, integration recovery, performance, mobile use, imports, training, and client acceptance. This plan does not create another business-data owner.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Security matrix | Role/city/owner/field/file/report/export route tests | Unauthorized reads/actions fail; private fields do not leak via aggregates/export. |
| B. Recovery | Daily backup, tested restore, retention and environment separation | Restore recovers links, audit, and sample report totals in agreed time. |
| C. Resilience | Provider retry/error queue, duplicate events, STOP/quiet hours, stock/SLA/payment concurrency | Retries do not duplicate business records or corrupt balances. |
| D. Performance/mobile | Realistic thousand-Lead data, concurrency, field devices/network | List/search/dashboard/export pass approved measurable targets. |
| E. Migration | Lead/Customer/stock/Employee import preview, errors, reconciliation | All four import types account for every source row. |
| F. UAT/training | Scripts/evidence for section-16 and Marketing tests, role guides, issue closure | Client witnesses accepted scenarios and signs off with launch blockers closed. |

## Integration delivery sequence and gates

The [PDF integration matrix](REQUIREMENTS.md#pdf-integration-phase-contract-data-0204) separates live initial connections from later sync work. For each connection, record account owner, approved scope, field/event mapping, source and destination, external ID, retry/duplicate behavior, error-queue owner, reconciliation method, and provider capability check before implementation. Use test accounts and synthetic or approved data for adapter tests.

| Delivery | Work and dependency | Completion evidence |
| --- | --- | --- |
| Initial lead intake | Lead Intake connects Meta webhook and TikTok webhook/pull to Person/Lead and attribution; Foundation IDs and city review must exist | Provider test payloads reach the right Lead once; duplicates and malformed input retain raw evidence and enter review/error flow; one-minute intake gate is measured. |
| Initial customer communication | Messaging connects WhatsApp, SMS, and email to templates, consent, quiet hours, quotations/invoices, reminders and digests | A send/reply/status is linked to source; STOP blocks automation; failed sends retry or reach the restricted error queue without duplicate customer-visible messages. |
| Later ad spend | Marketing Calendar maps provider spend to existing campaign/ad/date/city dimensions after manual-spend workflow is established | Imported totals reconcile with provider sample and do not double-count manual entries; unmapped campaigns enter review. |
| Later accounting sync | Finance/Quotation map issued invoices, corrections and receipts to the selected accounting system | Both sides reconcile by stable external ID and amount/status; conflicts and partial failures are visible and resolved without silently overwriting CRM facts. |
| Later meeting sync | Lead workspace/Reminders connect eligible meetings to Google/Outlook calendars | Create/update/cancel and external edits follow the approved direction/conflict policy; duplicates and failed sync appear in a queue. |
| Later payments/bank | Finance/Quotation connect online payment and bank feed events to customer payments | Duplicate or unmatched bank/provider events do not create a second receipt; a Finance reviewer resolves exceptions and reconciles totals. |
| Later direct publishing | Marketing Calendar uses official Meta/TikTok publishing only if access permits it | Creator/approver separation and consent remain enforced; a failed publish returns to Scheduled with owner task and no duplicate public post. |

Phase 7 tests connections that are active at launch. Phase-2 integrations get their own delivery/acceptance gate when scheduled; the PDF's open question about moving invoice sync earlier is recorded as a client decision, not assumed. Recheck terms, API permissions, review status and rate limits near production activation.

## Non-functional gate preparation

Before performance/recovery/UAT runs, agree data volume, concurrent users, latency percentiles, devices/network, retention, backup destination, recovery objectives, role/export matrix and test owners. Then capture a test record for each NFR-01–07 row in the [acceptance contract](REQUIREMENTS.md#non-functional-acceptance-contract-nfr-0107): environment, dataset/version, role/city, steps, expected threshold, measured result, evidence, defect owner and disposition. Re-run only affected gates after fixes and retain the final evidence with client sign-off.

## Dependencies and decisions

All module gates must be complete first; Marketing and Project/Installation are essential for end-to-end acceptance. Confirm user/data scale, test devices/network, exact targets/percentiles, provider access, retention/restore objectives, security/export matrix, acceptance testers/owner, issue severity rule, and training audience. The final gate is observed client acceptance, not simply a passed unit-test suite.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Dashboards, reports, and hardening phase plan (draft)

#### 1. Goal and entry conditions

Give each role a useful dashboard and authorized reports whose numbers open the exact source records. Prove that the complete CRM works securely and reliably on desktop and mobile, survives integration failures, preserves audit history, and passes client acceptance scenarios.

This phase does not recreate Lead, Messaging, Quotation, Service, Inventory, Finance, or HR records. It reads their authorized data through agreed metric definitions. Phase 6 already supplies a basic Director view for collection, profit, and team scores; phase 7 completes all role views, broad reports, exports, performance work, security review, training, and client acceptance.

Before final phase-7 sign-off, close these earlier delivery dependencies:

- The Marketing calendar in MKT-01–09 is required in build phase 3 for planning, approval, manual publishing, attribution, results, and offline events. [Marketing Calendar plan](../marketing-calendar/PLAN.md) defines that feature and [Messaging plan](../messaging/PLAN.md) defines its reminder service; both must be delivered before full acceptance.
- [Project Installation plan](../project-installation/PLAN.md) defines the Won-to-installation handover, including the Installation record used by Service and Inventory. Its proposed scheduling, completion, and warranty details need client decisions and delivery before testing the full journey.
- Client decisions that change calculations or acceptance must be recorded before UAT: payment/Won exception, SLA time basis, approval limits, commission rules, KPI targets, marketing access, and provider approvals.

#### 5. Security, reliability, and data hardening

##### Access and audit

- Test a role/city access matrix for every read, create, update, delete, approval, file, report, API, and export route. Regional managers cannot read another city; sales cannot browse another owner's leads; staff cannot see others' commissions; individual scorecards follow their special visibility rule.
- Limit phone/address to roles needing them; restrict cost/margin, HR documents, emergency contacts, field location, provider payloads, and payment proof. Apply field-level masking to reports and source drill-downs.
- Require strong passwords, server-side authorization, session limits, and optional two-step login. Record all creates/changes/deletes, state transitions, approvals, and exports with actor, time, entity, old/new value. Keep the audit log non-editable.
- Encrypt customer data in transit and at rest. Back up daily, test restoration, and agree a retention rule. Keep development, test, and production environments separate.

##### Performance and resilience

- Agree concrete test volumes and targets before the performance gate; the source expects lists with thousands of leads to load within a few seconds and name/phone search to feel instant. Measure list, search, dashboard drill-down, and mobile behavior with realistic data and concurrent users.
- Test integration retry/backoff and admin error queues for Meta, TikTok, WhatsApp/SMS, and other live providers. Retain raw payloads securely; verify current provider terms, access, review requirements, and rate limits before implementation, then recheck before launch.
- Exercise duplicate webhook/message events, after-hours scheduling, STOP cancellation, simultaneous stock issues, transfer receipt, SLA pause/resume, invoice correction, and scorecard recalculation. Confirm that retries do not duplicate business records or sends.
- Run Excel import dry runs for leads, customers, stock, and employees with preview, validation, duplicate handling, error report, and count reconciliation. Keep the imported source and audit trail.

#### 6. Client acceptance and training

Prepare one test script and evidence record for each acceptance scenario in the [Hardening requirements](REQUIREMENTS.md), plus the seven [Marketing calendar tests](../marketing-calendar/REQUIREMENTS.md). Run the scripts in a test environment with realistic roles and city scopes, then repeat the agreed critical paths in a production-like environment before launch.

| Scenario group | Must be demonstrated |
| --- | --- |
| Intake and messaging | Meta/TikTok lead within target, correct assignment, one welcome in permitted hours, repeat enquiry without duplicate, STOP halts queued/future automation. |
| Pipeline and meetings | Domestic survey stage, confirmation and 1-day/2-hour reminders; Lost requires reason. |
| Quote and payments | Active price-list enforcement, discount approval, Industrial milestone schedule, advance/installation gate. |
| Service and stock | Overissue block, transfer in transit until receipt, Commercial critical SLA breach/red Director card, Waiting for part pause. |
| Performance | Every score opens the exact authorized source records and excludes work outside the employee's control. |
| Marketing calendar | Post approval/audit, creator cannot approve own offer, reschedule adjusts reminders, tagged leads retain post/campaign, customer-photo consent, channel-gap alert, event reminders/source. |

Train each role using the work they actually perform: sales intake/follow-up, support ticket/SLA, engineer visits/parts, store receipt/transfer/count, Finance approvals, HR leave/scorecards, managers' queues, and Admin rules/templates/audit. Give admins a configuration and recovery guide, and record client sign-off with unresolved issues, owner, and due date.

#### 7. Delivery slices and completion gates

| Slice | Deliverable | Gate |
| --- | --- | --- |
| A. Metric definitions | Shared definitions, date/city scopes, source links, reconciliation samples | Dashboard totals and source lists agree for test cases, including repeats, credits, paused SLA, and reserved stock. |
| B. Role views | All dashboards above, mobile layout, filtered drill-down | Each role sees its work; Director sees all cities; regional manager stays in own city. |
| C. Reports and exports | Minimum report families, filters/sorting, authorized export and logging | An export contains only allowed rows/fields and has an audit entry; report count matches drill-down. |
| D. Security and recovery | Role matrix, field masking, audit review, session controls, encryption, backup/restore, environment separation | Unauthorized access attempts fail; an audit entry cannot be edited; a test restore recovers the agreed data set. |
| E. Performance and resilience | Load/search/dashboard measurements, mobile checks, provider failure and concurrency tests, import dry runs | Agreed performance targets pass; duplicate events/stock issues do not corrupt state; import errors are reported. |
| F. UAT and training | Client scripts, evidence, role training, issue resolution, sign-off | All agreed acceptance scenarios pass in front of the client; launch blockers are closed. |

#### 8. Decisions to settle before the final gate

| Decision | Required input |
| --- | --- |
| Metrics | Define contracted value, recognized revenue, collection, first-touch/multi-touch attribution, conversion, stage duration, and cost-per-sale formulas. |
| Performance | Confirm launch user count, data volumes, device/network profile, and measurable list/search/dashboard targets. |
| Security | Confirm export roles, retention period, optional two-step login policy, and backup/restore targets. |
| Acceptance | Name client testers/sign-off owners, training audience, and the agreed production-like test data. |
| Prior modules | Close unresolved payment/Won, SLA, approval, commission, provider, and scorecard configuration decisions that affect expected results. |
| Marketing calendar | Approve and deliver its phase-3 feature plan before full product acceptance. |
| Customer/Project delivery | Settle the proposed installation scheduling, work completion, and warranty details in its handover plan, then deliver them before the Won-to-installation acceptance test. |
| HR score aggregates | Confirm which aggregate team scores HR may see without exposing individual scorecards outside the employee/manager/Director rule. |

The phase-7 completion gate is observed client acceptance, with role dashboards, reports, performance, security, restore, imports, and training evidence linked to the underlying records.
