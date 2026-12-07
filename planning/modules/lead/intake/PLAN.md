# Lead intake and assignment module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) CORE-02–04, INT-01–08 and build phase 2. Detailed phase context appears below; see [SPEC.md](SPEC.md) for behavior.

## Goal and boundary

Receive Meta, TikTok, and offline enquiries through one intake service, normalize and deduplicate identity/opportunity, retain attribution, classify independently of channel, assign an eligible owner, and hand sales Leads, OMN work, or Complaints to their workflows. Foundation supplies Person/City/User; [Pipelines plan](../pipelines/PLAN.md) owns stage moves and Service owns OMN work; Complaints owns Complaint Tickets.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Common intake | Normalized event shape, raw receipt, review/error outcome, duplicate key | Replayed provider event yields the same result. |
| B. Offline entry | Required/optional fields, duplicate hints, attachments | Valid entry creates/links one Person and Lead; bad city/phone enters review. |
| C. Classification and assignment | Type mapping, city/availability/capacity routing, key accounts, call task | Lead reaches the correct owner and pipeline entry stage; unavailable staff are skipped. |
| D. Online adapters | Meta forms/conversation and TikTok webhook/pull with retries/error queue | Valid source submissions reach the right Lead/owner within the agreed one-minute intake gate. |
| E. Attribution and recovery | Original/later source events, owner alerts, admin review | Repeat enquiry appends activity; post-Won/Lost new opportunity links a new Lead to same Person. |
| F. Client-requested type expansion | Distinct BESS routing, OMN Service and Complaint module handoffs, and type choices on every intake channel | Type determines the sales pipeline or Service workflow; unconfigured BESS cases remain visible for review, and OMN capacity sales create linked Upsell Leads. |

## Offline entry form checklist

- **Required:** name, phone, city, customer/enquiry type, and source. Record the entering staff member; capture source detail such as dealer, event, or referrer where applicable.
- **Optional:** bill amount, roof type, notes, expected budget, and a visiting-card or electricity-bill photo.
- **While entering a phone number:** show possible Person/Lead matches. Use the common intake's normalization and duplicate review rules before creating a new Lead.
- **Type routing:** Domestic, Commercial, Industrial, and BESS use their respective sales paths when configured; OMN hands off to a separate Service workflow linked to the existing Customer/system; Complaint intent hands off to the Complaints Ticket workflow. An OMN capacity sale creates a linked Upsell Lead. An unconfigured BESS selection remains visible for review.

Completion check: a staff-entered valid form retains its source/staff details and attachments, shows possible matches before submission, and reaches the correct existing or new opportunity without duplicate Person/Lead records.

## Dependencies and decisions

Messaging consumes the welcome event and applies the 21:00–08:00 queue; provider access must be verified. Confirm phone/new-opportunity rules, Commercial/Industrial threshold, assignment capacity/backup, working hours and first-call target, review owner, TikTok pull feasibility, and the clock origin for the acceptance gate. Intake is done when all three channels produce the same auditable outcome without duplicate People/Leads.

**Client-requested extension:** The PDF defines Domestic, Commercial, Industrial, Upsell, and Complaints. BESS (battery energy storage system supply) needs a new sales pipeline; define its stages and assignment before activation. OMN (Operation and Maintenance for existing solar customers after warranty) uses a separate Service workflow for inspection, maintenance, and performance verification. If the assessment produces a capacity expansion sale, create a linked Upsell Lead. Confirm OMN qualifying questions, owner pool, and detailed stages. Complaints receives Complaint intent with Person/source context and applies its existing unknown-caller Customer creation rule.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Lead module plan (draft)

Detailed functional specification: [Lead Intake spec](SPEC.md).

Source: [module requirements](REQUIREMENTS.md), especially CORE-01–06, INT-01–08, PIPE-01–04, UPS-01–02, WORK-01–05, SEC-01–02, and acceptance scenarios 1–2. This is a planning draft for discussion; choices marked **proposed** need confirmation before implementation.

**Confirmed decision:** A genuinely new sales opportunity after an earlier lead was Won or Lost creates a new Lead linked to the existing Person. The Person record is never duplicated for that reason.

**Confirmed decision:** A welcome event received between 21:00 and 08:00 Asia/Karachi queues until 08:00. The 1-minute welcome delivery target applies during permitted sending hours.

#### 1. Goal and scope

Take an enquiry from Meta, TikTok, or staff entry to a correctly identified person, lead, owner, pipeline stage, and next action. The lead workspace must keep the complete history through Won, Lost, reopening, and later upsell.

The lead module owns intake normalization, duplicate detection, attribution, assignment, sales pipeline state, lead tasks and follow-up state, the lead list/profile, review queue, and lead timeline events. It uses the shared Person, city, user/role, configuration, and immutable audit foundations.

The module defines handoffs to other modules without taking over their full workflows:

| Module | Lead-module contract |
| --- | --- |
| Messaging | Emit one idempotent lead or stage event with person, lead, pipeline, stage, and template context. Messaging checks consent and quiet hours, sends, and returns delivery/reply events for the timeline. |
| Meetings and reminders | Store lead-linked meetings/tasks and their source dates. Reminder delivery, bell, digest, and calendar are shared services. |
| Quotations, Finance, and Customer | Read lead/person context; return quote, approval, advance, and customer/project state needed for Won. Conversion keeps the same Person ID. |
| HR | Supply employee availability, leave, backup, city, role, and capacity for assignment. |
| Marketing | Supply campaign, post, event, and tracking identifiers; lead intake preserves their attribution. |
| Complaints | Reuse the configurable stage engine for Complaint Tickets. Ticket intake, SLA, warranty, and parts behavior belong to the Complaints module. |
| Service | Receive OMN requests for post-warranty inspection, maintenance, and performance verification. |

The PDF's five pipeline definitions are configured in the shared engine: Domestic, Commercial, Industrial, Upsell, and Complaints. The client additionally requests a separate BESS sales pipeline and a Service-owned OMN workflow. OMN capacity expansion can create a linked Upsell Lead. Complaints uses the shared engine and owns Ticket execution.

#### 2. Lead journey

~~~mermaid
flowchart LR
  A[Meta, TikTok, or offline] --> B[Common intake]
  B --> C[Normalize and validate]
  C --> D{Needs review?}
  D -- Yes --> E[Review queue]
  D -- No --> T{Service intent?}
  T -- Complaint --> S[Complaints Ticket intake]
  T -- OMN --> U[Service OMN intake]
  U --> V{Capacity sale identified?}
  V -- Yes --> W[Create linked Upsell Lead]
  V -- No --> X[Complete OMN work]
  T -- Sales --> F{Person or lead match?}
  F -- Repeat enquiry --> G[Append enquiry and attribution]
  F -- New opportunity --> H[Create Person if needed and a linked Lead]
  G --> I[Notify current owner]
  H --> J[Select pipeline and city owner]
  J --> K[Call task, response clock, welcome event]
  K --> L[Stage, meetings, tasks, follow-up]
  L --> M{Outcome}
  M -- Won --> N[Customer and payment handoff]
  M -- Lost --> O[Loss reason and nurture]
~~~

##### Intake outcomes

1. Each adapter maps its source payload into the same intake fields. Save the original payload and source event ID, and make retries safe so a repeated webhook cannot create a second enquiry. Retry ingestion failures with backoff and show unresolved failures in an admin integration-error queue.
   Meta includes Facebook/Instagram lead forms and click-to-message conversations; TikTok includes form webhooks or scheduled pull. Staff entry covers walk-ins, calls, dealers, referrals, exhibitions, and door-to-door enquiries.
2. Normalize phone into one international form, trim names, and map the city to Lahore, Karachi, or Islamabad. Retain the raw submitted values for traceability.
3. For sales enquiries, match by normalized phone first, then email. A repeat enquiry adds a dated activity and its campaign/source/post/event attribution to the existing record, preserves original attribution, and notifies the owner. OMN and Complaint intent hand their receipts and attribution to their respective Service and Complaints intakes.
4. Send missing-phone, unknown-city, suspected-spam, and ambiguous-match cases to a lead review queue. Show its count. Reviewers can correct, accept, or mark spam with an audit trail; spam stays stored but is excluded from business reports. This queue is separate from failed integration receipts.
5. Reuse an open lead for another enquiry about the same sale. A genuinely separate sale after Won/Lost, or an upsell, creates another Lead linked to the same Person. When an incoming enquiry does not clearly establish whether the opportunity is new, queue it for review instead of creating an automatic duplicate.
6. **Proposed profile rule:** do not silently replace a verified person name, phone, or city with conflicting values from a later enquiry. Show the new values for review while retaining the source payload.

##### Pipeline selection and assignment

- Home → Domestic; shop/office → Commercial; factory/large load → Industrial; BESS → its own pipeline once defined; OMN → separate Service workflow with an existing Customer/system link; Complaint intent → Complaints Ticket. OMN capacity expansion creates a linked Upsell Lead. An unknown sales type enters Domestic with **type to confirm**, which the owner resolves on the first call. The Commercial/Industrial load threshold and BESS/OMN qualifying rules are open.
- Select the city pool first; route Industrial to key account managers and other new sales leads by round-robin among eligible sales executives. Eligibility uses role, city, availability, leave, backup, and capacity.
- **Proposed fallback:** if nobody is eligible, keep the lead in a visible unassigned queue and alert the regional manager. Every automatic or manual assignment records who/what made the choice and when.
- At creation, start the first-response clock, create the owner's call task, and emit a welcome event. The proposed default is a first **call** within 15 working minutes; alert the manager when missed. Working hours and holidays must be configured in Asia/Karachi.
- The one-minute welcome target applies during permitted sending hours. A welcome created during the 21:00–08:00 quiet period queues until 08:00; only already confirmed meeting reminders are exempt.

#### 6. Delivery slices and completion checks

| Slice | Deliverable | Gate |
| --- | --- | --- |
| A. Shared foundation | Users/roles, cities, Person and Lead records, audit, and Excel lead import with preview/errors | Manager imports leads and filters them by city; no duplicate Person is created for a repeated phone. |
| B. Offline intake | Common intake service, normalization, duplicate/review logic, offline form, attribution | Valid offline entry reaches the correct Person/lead; bad city or missing phone appears in review; repeated entry adds an activity. |
| C. Assignment and stages | Eligibility, round-robin, the PDF's four sales pipelines, shared configurable engine, call task, temperature and follow-up; BESS stages follow a separate definition slice and OMN hands off to Service | Lead reaches correct owner/stage; invalid forward move and Lost without reason are blocked; manager can reopen Lost. |
| D. Workspace | List/board, profile, timeline, notes/files, meetings/tasks, manager queue, mobile layout | Owner can work from one profile; role/city access and audit are enforced. |
| E. Online adapters | Meta form and click-to-message intake; TikTok webhook or pull; raw receipts, retries, admin error queue | Each valid submission with enough identifying data reaches the correct lead and owner within 1 minute; a provider retry does not duplicate it. Invalid or incomplete submissions reach the appropriate review/error queue. |
| F. Cross-module completion | Messaging delivery, reminders, quotation/advance checks, customer handover | One welcome/stage message sends when allowed; meeting reminders fire; Won creates the customer and linked payment/handover state. |

Slice F spans later build phases in the [source PDF](../../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). It remains an end-to-end acceptance gate for the lead journey, not a reason to build the entire Messaging or Finance module inside Lead Management.

#### 7. Decisions to settle in discussion

| Decision | Working assumption for this draft |
| --- | --- |
| Distinguishing repeat from new | A distinct opportunity after Won/Lost gets a new linked Lead (confirmed). Decide which answers or staff action establish that an incoming enquiry is genuinely new. |
| Review responsibility | Decide who resolves unknown-city, missing-phone, ambiguous-match, and suspected-spam entries, and who handles an unassigned lead when no owner is eligible. |
| First-response schedule | Confirm working hours, holidays, and whether the 15-minute clock starts or resumes after hours. |
| Initial temperature | Define how a New lead first receives Hot, Warm, or Cold and who may change it. |
| Commercial versus Industrial | Agree on connected-load/system-size threshold and who can override classification. |
| Assignment | Define availability, capacity count, leave backup order, and the unassigned fallback owner. |
| Stage control | Decide who may skip/backtrack stages or change pipeline after classification, and what reason is required. |
| Won exception | Reconcile pipeline advance requirements with QUOTE-01's manager-approval path; define who approves and whether scheduling remains blocked. |
| Provider readiness | Confirm Meta/TikTok account access and current API permissions before implementing adapters. |

All proposed defaults remain configurable. No provider-specific webhook contract or fixed performance number beyond the stated one-minute intake target should be finalized without the corresponding client and integration checks.
