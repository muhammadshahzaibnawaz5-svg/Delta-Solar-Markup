# Project, handover, and installation module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) PIPE-04, QUOTE-03–04, INV-02–03, MSG-07–08 and acceptance scenario 3. Detailed phase context appears below; see [SPEC.md](SPEC.md) for behavior.

## Goal and boundary

Carry an accepted/Won deal into one linked Project, technical handover, stock reservation, installation schedule, as-built record, warranty, and stage-triggered payment milestones. Customer owns identity; Quotation/Payments owns money; Inventory owns stock; this module owns delivery evidence and schedule.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Won handoff | Idempotent Project under existing Customer/Person and accepted quote | Retried Won or Industrial Contract/Won creates no duplicate schedule. |
| B. Technical acceptance | Quote/BOQ, site, signed documents, payment and team checklist | Technical owner accepts/returns handover with actor/time. |
| C. Advance gate and schedule | Booking, staff/site, reschedule history, reminders | Installation cannot be booked before actual advance, even with Won exception. |
| D. Material link | Reservation request, issue/return/serial references, shortage state | Inventory blocks overissue and unpaid milestone without approved override. |
| E. Completion | Actual size/date/serials, commissioning/warranty, stage event | One milestone becomes due; Service sees system; messages/feedback fire once. |

## Dependencies and decisions

Lead/Quotation resolve Won evidence, Inventory handles movements, Messaging/Reminders handles notices, Service consumes warranty, Finance consumes cost/milestones. Agree manager exception, Industrial Contract timing, project states, handover checklist, partial work, customer sign-off, warranty calculation, substitutions, and stage proof. The gate is an Industrial deal with one schedule and a blocked booking until advance is recorded.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Customer and project handover plan (draft)

Sources: [module requirements](REQUIREMENTS.md), especially CORE-01, PIPE-04, the Domestic/Commercial/Industrial Won stages, UPS-02, MSG-07–08, WORK-01–04, INV-03, QUOTE-01–04, SERV-01, DATA-01, and acceptance scenario 3; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 1–2, 5–6, 9–10, 15, 17–18, 24, and 32. This is a **cross-module contract**, not an additional numbered build phase. The source defines conversion, payment/material gates, messages, and Installation fields, but does not define a complete installation project pipeline. Details marked **proposed** need client confirmation.

#### 3. Proposed handover workflow

~~~mermaid
flowchart LR
  A[Accepted quote and Won gates] --> B[Lead moves to Won]
  B --> C[Activate Customer on same Person]
  C --> D[Create linked Project and draft Installation]
  D --> E[Technical handover and stock reservation]
  E --> F{Advance recorded?}
  F -- No --> G[Scheduling blocked]
  F -- Yes --> H[Schedule installation]
  H --> I[Issue material to job and record serials]
  I --> J[Complete work and update Installation]
  J --> K[Milestone, warranty message, feedback]
  K --> L[Service context and later upsell]
~~~

**Proposed implementation contract:** the Won event carries a stable event ID and the Person, Lead, accepted quotation version, city, owner, signed documents, and payment-gate result. Process it idempotently: retrying the event must not create a second Customer, Project, Installation, or milestone schedule. Keep one Customer link per Person and allow separate Projects/Installations for genuinely separate orders.

At Won, activate the Customer link and create or activate a project/handover record. Industrial may have a draft record from Contract; processing Won must reuse it. **Proposed:** create a draft Installation with known site and planned system size; fill actual installation date, components/serials, and warranty dates only from completed work. Keep the quoted design separate from as-built facts. Do not infer an installation date from the Won date.

**Proposed technical handover checklist:** accepted quote and BOQ/design, signed agreement/contract where required, payment terms and advance status, survey/site details and photos, customer contact, city, planned materials, engineer/team, and next task. Record who accepted the handover and when. The source requires handover but does not prescribe this checklist or the assignment sequence.

Schedule the installation only after the payment module confirms the advance. Record appointment date/time, site, assigned staff, customer confirmation, and rescheduling history; the shared meeting/reminder service sends confirmations and reminders. The source does not define an installation-stage workflow, so any stages such as planned, in progress, completed, or commissioned are **proposed** and need agreement before implementation.

Inventory converts the Won request into city/item reservations, then issues actual quantities against the project/job after the applicable payment gate. Track material movements and serials without changing the original quote. **Proposed:** link installed serials to the Installation when the engineer confirms as-built work; released, returned, or substituted items remain visible in movement history.

On work completion, record the actual install date, system size, installed items/serials, commissioning evidence, and warranty end. A project-stage event makes the corresponding milestone due; Quotation/Payments creates its invoice. Messaging sends the completion and warranty message and schedules installation feedback and the 90-day check. Service uses the completed Installation for warranty and ticket lookup.

#### 4. Records and screens

| Record | Minimum planned content |
| --- | --- |
| Person and Customer link | Stable Person ID, customer activation time/source, city and contact/language/consent; no duplicate identity on conversion. |
| Project/handover | Person, Lead, accepted quote/version, customer type/city, owner, signed documents, selected terms, technical handover actor/time, advance and scheduling gates. |
| Installation | Project/Person, site, quoted and actual system size, planned/actual date, installed serial/item links, warranty end, completion evidence, status. Quoted versus actual fields are **proposed**. |
| Project job/material link | Job, city, reserved and issued items, quantity/serial, inventory movement, payment override if any, returns/substitutions. |
| Stage/milestone link | Project-stage event, milestone template/instance, due invoice/payment state, actor/time and audit history. |

The customer profile shows all linked leads, projects, installations, tickets, invoices, payments, feedback, and upsell leads in one history. The project workspace shows handover data, scheduling gate, team/meeting, material reservations/issues, milestone status, installation evidence, and warranty. Staff see only records and fields allowed by their role and city; every create/update/approval/transition is audited.

#### 5. Delivery and acceptance

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Identity and conversion | Customer activation on existing Person, linked project/handover, idempotent Won event | Won keeps the same Person ID and history; retry creates no duplicate customer/project. |
| B. Payment and scheduling gate | Accepted quote, signed-document check, advance state, installation booking rule | Installation cannot be scheduled before recorded advance, even if a Won exception is approved. |
| C. Technical handover and materials | Handover record, reservation request, job-linked issue/return and serial links | Won requests stock reservation; overissue is blocked; unpaid material issue needs a reasoned manager override. |
| D. Completion and customer follow-up | Actual Installation details, warranty, project-stage events, messages, feedback | Completion updates system size/date/serials/warranty, makes the correct milestone due, and sends the configured message and feedback request once. |
| E. Service continuity | Installation lookup, warranty/serial context, 90-day follow-up and later upsell link | Service can find the installed system from the same Person; a later upsell creates a linked Lead without retyping identity. |

The source's direct acceptance case is that a Won Industrial deal has the correct milestone schedule and installation scheduling is blocked before advance. The other checks above are **proposed module gates** to verify the handoff the source describes.

#### 6. Decisions to settle

| Decision | Reason |
| --- | --- |
| Installation workflow owner and stages | The source names handover and scheduling but no complete project/installation pipeline or stage requirements. |
| Manager approval versus advance | QUOTE-01 permits a manager-approved Won exception while Domestic/Commercial/Industrial stage rows require advance. Installation still waits for actual advance. |
| Industrial Contract timing | Decide whether the milestone schedule starts at Contract as a draft or only at Won; avoid duplicate schedules. |
| Technical handover | Confirm required checklist, technical owner, engineer/team assignment, and who can accept/reschedule work. |
| Installation evidence | Define completion/commissioning proof, as-built size and serial capture, substitutions, and customer sign-off. |
| Warranty | Define warranty start/end method per item and system, supplier versus customer warranty, and handling of missing serials. |
| Material reservation | Confirm bundle-to-item mapping, shortage behavior, cross-city supply, release after cancellation, and substitution approval. |
| Payment-stage events | Agree which project action proves delivery, installation, commissioning, net-metering approval, or retention release. |

All proposed project-stage names, handover fields, and warranty calculations need client approval. The stable Person, advance scheduling gate, audit, and source record links are required by the existing requirements.
