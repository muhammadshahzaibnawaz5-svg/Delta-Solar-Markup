# Sales and Complaints pipelines requirements

**Origin:** Module requirements derived from the [source PDF](../../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../../hardening/REQUIREMENTS.md) also apply.

## Module scope

Configurable Domestic, Commercial, Industrial, Upsell, and Complaints stages and transition gates from the PDF, plus a client-requested BESS sales pipeline and separate Service-owned OMN workflow.

## Functional requirements

- **CORE-03 — Customer-type workflow.** Route leads to Domestic, Commercial, Industrial, or Upsell pipelines; handle Complaints with the same configurable workflow engine. A record has one current pipeline and one current stage at a time.
- **CORE-05 — Configurable rules.** Administrators must be able to rename, add, and reorder stages and configure entry/exit requirements, automations, follow-up intervals, escalation limits, SLAs, templates, and role limits without changing code.
- **CORE-06 — Traceability.** Log state changes and all creates, updates, and deletes with actor, time, entity, old value, and new value in an immutable audit log. Show operational events in the relevant record timeline.

### 3. Pipelines

#### Shared pipeline behavior

- **PIPE-01.** Enforce each stage's required fields for forward moves; require a selected reason for Lost. Record actor and timestamp on every stage transition and run that stage's configured messages, tasks, and reminders.
- **PIPE-02.** Give every open sales lead a Hot, Warm, or Cold temperature and next follow-up date. **Proposed defaults:** Hot after 1 day, Warm after 4 days, Cold after 20 days; configurable.
- **PIPE-03.** Flag an idle lead as Stale after 7 days and notify its owner; notify the manager after 14 days. A manager can reopen a Lost lead.
- **PIPE-04.** A Won lead retains its person record, creates or activates the linked customer record, and triggers the relevant handover and payment/installation workflow.

#### Domestic

| Stage | Required data | Resulting action |
| --- | --- | --- |
| New | Created by intake | Welcome message, call task, response timer |
| Contacted | Call outcome | Stage message; set temperature and follow-up |
| Survey scheduled | Meeting date, address, contact | Customer/engineer confirmation and reminders |
| Survey done | Roof, shading, load, bill, photos | Thank-you message; quotation task |
| Quotation sent | Price-list quotation and payment terms | Send quote; follow up in 2 days |
| Negotiation | Customer feedback | Approval task if discount exceeds limit |
| Won | Advance payment recorded | Congratulation, technical handover, customer creation |
| Lost | Loss reason | Optional feedback and nurture list |

#### Commercial

| Stage | Required data | Resulting action |
| --- | --- | --- |
| New | Created by intake | Welcome and call task |
| Contacted | Decision maker, business name, call outcome | Stage message |
| Site survey | Visit date, contact, load details | Reminders and engineer task |
| Design and BOQ | Completed survey | Design task and internal deadline |
| Proposal sent | BOQ, price, terms, ROI summary | Send proposal; follow up in 3 days |
| Negotiation | Decision-maker meeting | Approval task for special rates |
| Won | Signed agreement and recorded advance | Handover, customer creation, installation scheduling |
| Lost | Loss reason | Nurture list |

#### Industrial

| Stage | Required data | Resulting action |
| --- | --- | --- |
| New | Created by intake | Welcome; key account manager assignment |
| Qualified | Load profile, bill history, connection details | Request electricity bills |
| Technical visit | Visit with engineer and manager scheduled | Remind all attendees |
| Study and design | Complete site data | Design review and internal deadline |
| Proposal and finance | Proposal, ROI, milestone terms | Send proposal; follow up in 5 days |
| Management approval | Customer board/finance decision tracked | Key account manager reminder |
| Contract | Signed contract and advance | Handover and milestone schedule |
| Won or Lost | Loss reason if Lost | Customer creation if Won |

#### Upsell

- **UPS-01.** Create an Upsell lead from an existing customer automatically or by staff. Candidate triggers include battery needs from outages, extra panels, cleaning contract after 6 months, and warranty/AMC expiry.
- **UPS-02.** Use Identified (owner task), Contacted (logged call and stage message), Offer sent (price-list offer, message, 3-day follow-up), and Won/Lost (order or reason). Won creates invoice and installation task when applicable.

#### Complaints stage path

New → Assigned → Visit scheduled → Under inspection → Waiting for part → Resolved → Closed. The service rules and SLA clocks are defined in section 6.

| Stage | Meaning |
| --- | --- |
| New | Logged from phone, WhatsApp, office, or dealer |
| Assigned | Engineer or team chosen |
| Visit scheduled | Date and time agreed with the customer |
| Under inspection | Engineer on site |
| Waiting for part | Part requested from stock; SLA clock paused |
| Resolved | Work completed with notes and photos |
| Closed | Customer confirmed; feedback requested. The no-response closure policy requires client confirmation. |

### Client-requested BESS and OMN routing (2 December 2026)

The source PDF defines the five paths above but does not define BESS or OMN. BESS is a battery energy storage system offering and needs its own sales stages, evidence, roles, automations, and outcome gates. OMN (Operation and Maintenance) needs a separate Service-owned workflow for an existing solar customer's post-warranty inspection, maintenance, and performance verification. When that work identifies added capacity to sell, create one linked Upsell Lead; the OMN work record remains separate. Complaints is a separate module owning its Ticket workflow while using the shared stage engine.

- **CLIENT-PIPE-01 — BESS and OMN mapping.** Configure BESS as a separate sales pipeline and OMN as a separate Service workflow, each with its own current stage and shared validation/audit/event rules. Link OMN to the existing Customer/system. A capacity sale creates an Upsell Lead linked back to the OMN work record.
- **CLIENT-PIPE-02 — Activation gates.** Do not activate automatic BESS or OMN routing until each path's stage definitions and assignment rules are approved. Keep explicitly selected but unconfigured cases visible for review, without remapping them to another path.

## Acceptance requirements

- **Scenario 2:** A Domestic survey booking moves the lead appropriately, sends confirmation, and creates customer/engineer reminders 1 day and 2 hours before. Lost cannot be selected without a reason.
- **Scenario 3:** A quotation uses only active list prices; an above-limit discount enters approval. A Won Industrial deal creates payment milestones, and installation cannot be scheduled before the advance is recorded.
- **Client extension check:** BESS has a separate sales path and OMN has a separate Service path with Customer/system links. An OMN capacity sale creates one linked Upsell Lead, while maintenance-only work closes in OMN. BESS/OMN stage-level checks await the client's definitions.

**Module completion gate:** Required stage evidence is enforced, Lost needs a reason, and Won produces one customer handover.

## Client decisions still open

- **Decision 1:** What size or connected-load threshold separates Commercial from Industrial?
- **Decision 3:** What are the discount and price-change approval limits per role, including below-minimum prices?
- **Decision 4:** Which payment-term templates, instalment plans, and financing partners actually apply?
- **Decision 5:** What SLA targets and working hours apply by customer type and priority?
- **Decision 10:** For a Resolved ticket, is customer confirmation required before Closed, and what happens when the customer does not reply? The source's stage definition says Closed means customer-confirmed, while its closure and ticket-closed message rules leave the timing of confirmation unclear.
- **Client extension:** What are BESS and OMN stage names, required fields, allowed moves, messages/tasks/reminders, owner pools, and close gates? What evidence verifies OMN performance improvement?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
