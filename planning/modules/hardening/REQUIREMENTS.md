# Security, resilience, performance, and acceptance hardening requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). The shared controls below apply to every module.

## Module scope

Shared non-functional controls, integration resilience, data migration, performance, restore, mobile use, and client acceptance.

## Functional requirements

- **DATA-03 — Later integrations.** Ad spend import (manual spend in initial phase), accounting invoice/payment sync, Google/Outlook meeting sync, payment gateways/bank feeds, and direct social publishing where APIs allow.
- **DATA-04 — Resilience.** For each integration, retain raw payloads, retry failures, surface an admin error queue, and verify the current provider terms, permissions, review requirements, and rate limits before building.
- **SEC-02 — Enforcement.** Check authorization on the server for every request. Restrict phone/address to roles needing them; limit exports by role. Log all create/change/delete actions and exports with actor and time.

### PDF integration phase contract (DATA-02–04)

Phase 1 is the initial live connection set; Phase 2 is later integration work unless the client explicitly advances a dependency, such as invoice sync. Manual ad spend entry is available in the initial Marketing workflow. Direct social publishing is a later Marketing integration, conditional on permitted official APIs.

| Phase | Connection | Required business purpose | Owning module |
| --- | --- | --- | --- |
| 1 | Meta lead ads | Receive lead submissions with campaign/ad attribution by webhook | [Lead Intake](../lead/intake/REQUIREMENTS.md) |
| 1 | TikTok lead generation | Receive forms by webhook or scheduled pull with attribution | [Lead Intake](../lead/intake/REQUIREMENTS.md) |
| 1 | WhatsApp Business API | Send approved template/session messages; capture replies and delivery state | [Messaging](../messaging/REQUIREMENTS.md) |
| 1 | SMS gateway | Fallback and reminders, with send/delivery status where available | [Messaging](../messaging/REQUIREMENTS.md) |
| 1 | Email | Send quotations, invoices, and digests; retain delivery/failure evidence where available | [Messaging](../messaging/REQUIREMENTS.md) |
| 2 | Ad spend import | Bring Meta/TikTok spend into campaign reporting and cost-per-lead calculations; manual entry precedes it | [Marketing Calendar](../marketing-calendar/REQUIREMENTS.md) |
| 2 | Accounting software | Synchronize invoice/payment data with the chosen system | [Finance](../finance/REQUIREMENTS.md) |
| 2 | Google/Outlook calendar | Synchronize meetings and calendar events | [Lead workspace](../lead/workspace/REQUIREMENTS.md) and [Reminders](../reminders/REQUIREMENTS.md) |
| 2 | Payment gateways/bank feeds | Capture online payment and reconciliation evidence | [Quotation/Payments](../quotation-payment/REQUIREMENTS.md) and [Finance](../finance/REQUIREMENTS.md) |

For **every active integration**, retain the raw inbound/outbound payload or safe reference, provider event/request ID, processing state, retry history, and an admin-visible error queue; prevent retries from duplicating a Lead, message, payment, or published post. Verify current provider terms, scopes, approvals, and rate limits before design/build and again before launch. The [specification](SPEC.md) marks additional interface choices as proposed until accounts and provider capabilities are confirmed.

### 14. Non-functional requirements

- **NFR-01.** Deliver a web app usable on mobile by field sales and engineers.
- **NFR-02.** Require strong passwords, server-side role checks, session limits, and optional two-step login.
- **NFR-03.** Encrypt customer data in transit and at rest; back up daily, test restores, and define a retention rule.
- **NFR-04.** Lists with thousands of leads should load within a few seconds; name/phone search should feel instant. Validate concrete performance targets during planning.
- **NFR-05.** Use Asia/Karachi time and PKR currency. English is initial UI language; support Urdu messages and make screens ready for later Urdu localization.
- **NFR-06.** Import existing Excel leads, customers, stock, and employees with preview and error report.
- **NFR-07.** Keep the audit log immutable and maintain separate development, test, and production environments.

### Non-functional acceptance contract (NFR-01–07)

| Requirement | Evidence needed at the release gate | Value still to agree |
| --- | --- | --- |
| NFR-01 mobile web | Sales and engineer task scripts on agreed phones, browsers and network profiles; readable forms, files/photos, and source drill-down | Device/browser list and network profile |
| NFR-02 security | Server route/action/field/export matrix, password and session tests, optional two-step policy test | Password/session settings and whether two-step is enabled |
| NFR-03 protection/recovery | Encryption configuration, daily backup log, successful restore with linked records/audit, approved retention rule | Retention, backup location, recovery point/time objectives |
| NFR-04 performance | Timed list/search tests with thousands of Leads plus agreed concurrency and data mix; record percentiles and failures | Exact volumes, latency percentiles and thresholds |
| NFR-05 locale | Asia/Karachi boundary-time cases, PKR calculations/display, English UI and Urdu message/localization readiness check | Detailed Urdu UI release scope |
| NFR-06 migration | Preview, validation, duplicate/review outcome, error report and source-row reconciliation for all four Excel types | Source files, mappings and posting sequence |
| NFR-07 audit/environments | Attempts to alter audit entries fail; every required action has actor/time/old/new evidence; dev/test/prod data and access are isolated | Environment topology and access owners |

The PDF gives qualitative speed expectations, daily backup frequency, and the listed controls. It does not provide numeric latency percentiles, RPO/RTO, retention period, or a device matrix; these must be approved before the corresponding gate is judged.

#### Confirmed technology and hosting

These implementation choices were confirmed by the client after the workflow requirements were written. They apply to every build phase and module.

- **TECH-01 — Frontend.** Build the CRM web frontend with React.
- **TECH-02 — Backend.** Build the application API and business logic with FastAPI.
- **TECH-03 — Database.** Use PostgreSQL as the CRM's primary database.
- **TECH-04 — Hosting.** Deploy the CRM on a Contabo virtual machine. The VM must support the security, environment separation, backup, and restore requirements above.

Framework/database versions, VM size and operating system, deployment topology, background-job design, and backup destination remain implementation decisions to settle before deployment. Do not infer these from the technology names alone.

## Acceptance requirements

- **Scenario 1:** A valid Meta and TikTok submission each becomes a correctly assigned city lead within 1 minute and receives one welcome message within 1 minute during permitted sending hours; an overnight welcome queues until 08:00. Repeating a phone number for the same opportunity adds an activity without creating another person/lead; a genuinely new opportunity after Won or Lost gets a new Lead linked to the same Person.
- **Scenario 2:** A Domestic survey booking moves the lead appropriately, sends confirmation, and creates customer/engineer reminders 1 day and 2 hours before. Lost cannot be selected without a reason.
- **Scenario 3:** A quotation uses only active list prices; an above-limit discount enters approval. A Won Industrial deal creates payment milestones, and installation cannot be scheduled before the advance is recorded.
- **Scenario 4:** Stock issue above availability is blocked. A transfer remains in transit until the receiving city confirms it.
- **Scenario 5:** A Commercial critical ticket breaches at its configured SLA, alerts the support head, and appears red on the Director dashboard; Waiting for part pauses its clock.
- **Scenario 6:** STOP prevents all subsequent automated messages to that customer.
- **Scenario 7:** A scorecard metric opens the underlying records used to calculate it.
- **Scenario 8:** A social post moves from Idea to Published with an audit trail. A creator cannot approve their own offer post. Rescheduling adjusts reminders. Tagged leads retain campaign/post. Customer-photo posts require recorded consent. A calendar gap triggers a marketing reminder, and event leads retain their event source.

**PDF acceptance-example mapping:** PDF section 14 lists ten CRM examples. Examples 1–2 map to Scenario 1, 3–4 to Scenario 2, 5–6 to Scenario 3, 7 to Scenario 4, 8 to Scenario 5, 9 to Scenario 6, and 10 to Scenario 7. The seven separate social-media-calendar tests in PDF section 13 are listed under [Marketing Calendar acceptance requirements](../marketing-calendar/REQUIREMENTS.md).

**Module completion gate:** All client acceptance scenarios pass with security, performance, backup/restore, import, mobile, and training evidence.

## Client decisions still open

- **Decision 2:** Is the WhatsApp Business account approved, and who owns it? Which WhatsApp/SMS templates and languages are approved?
- **Decision 5:** What SLA targets and working hours apply by customer type and priority?
- **Decision 6:** Which accounting system is used, and is invoice sync required in the initial integration phase?
- **Decision 7:** Who controls Meta/TikTok ad accounts and can grant lead and publishing API access?
- **Decision 9:** What budget, timeline, and user count govern the launch?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
