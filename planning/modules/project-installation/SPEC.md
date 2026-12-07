# Project, technical handover, and installation module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) PIPE-04, Domestic/Commercial/Industrial Won, QUOTE-03–04, INV-02–03, MSG-07–08, DATA-01 and acceptance scenario 3; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 5–6, 9, 15, 17–18, 24 and 32. Detailed phase context appears below. Customer identity is in [Customer specification](../customer/SPEC.md).

**Status:** Functional draft. The source does not define a full installation pipeline; proposed stages/evidence must be approved.

## Entry and handover

Project links Person, Customer, Won Lead, accepted quote/version, signed documents, payment terms, city/site, sales/technical owner, planned design, and audit. Domestic Won requires recorded advance; Commercial Won requires agreement and advance; Industrial Contract requires contract/advance and may start draft handover/milestones before Won. QUOTE-01's manager Won exception conflicts with those stage gates. Until decided, enforce the stage-specific gates. Installation scheduling always requires actual recorded advance, even if a Won exception is later allowed.

On Won, activate Customer and create or reuse one Project/handover per accepted deal. Preserve any Industrial Contract draft. Proposed technical checklist: accepted quote/BOQ, survey/site/photos, signed documents, terms and advance, planned materials, customer contact, city, team/engineer, and next task. Record submit/accept/return actor/time/comments. A source event retry must not duplicate Project, Installation, reservation, or milestone schedule.

## Schedule, stock, completion, and warranty

Installation booking stores site, time, assigned staff, customer confirmation, actor, version, and reschedule history. Recheck advance at save; blocked attempts show reason. Meeting/Reminders sends confirmation and 1-day/2-hour notices under agreed policy. Won sends Inventory a reservation request; issue is separate and requires available city stock, job reference, and paid-milestone or reasoned manager override. Returns/substitutions retain movement history.

Installation holds quoted versus actual system size, planned versus actual date, installed item/serial links, completion evidence, warranty start/end, and status. Do not infer actual date or warranty from Won. Proposed completion proof includes site photos, engineer/team, installed panel/inverter/battery serials, commissioning/test results, customer sign-off or reason absent, and outstanding work. A stable completed Project-stage event makes the matching milestone due and creates one invoice through Quotation/Payments. Messaging sends completion/warranty notice, requests installation feedback, and schedules the 90-day recommendation question. Service reads as-built Installation and warranty.

## Screens, acceptance, and open decisions

React provides handover queue, Project workspace, schedule gate, mobile work/completion form, material status, warranty/serial view, and timeline. FastAPI enforces role/city/assignment, advance, stock/approval evidence, state, and file scope; audit every action. Acceptance: Industrial Contract/Won reuse one schedule; booking before advance fails; overissue fails; completion sets actual size/date/serials/warranty and triggers milestone/message/feedback once; a later Project keeps previous Installation history.

**Open:** manager Won exception, Industrial schedule timing, Project state names, technical checklist, team assignment, customer sign-off, partial/commissioning rules, warranty calculation, substitution/shortage policy, and which stage events prove payment milestones.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Customer, project, and installation handover specification (draft)

**Status:** Cross-module functional specification for discussion. This expands [Project Installation plan](PLAN.md) and is not an additional numbered build phase. Project/installation stages and proposed evidence rules require client approval.

**Sources:** [module requirements](REQUIREMENTS.md), especially CORE-01, PIPE-04, the Domestic/Commercial/Industrial Won stages, UPS-02, MSG-07–08, WORK-01–04, INV-02–03, QUOTE-01–04, SERV-01, DATA-01, SEC-01–02, NFR-01–07, TECH-01–04, and acceptance scenario 3; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 1–2, 5–6, 9–10, 15, 17–18, 24, and 32.

**Decision labels:** **Required** comes from the source or a confirmed client decision. **Proposed** is a design choice to review. **Open** needs client policy. React, FastAPI, PostgreSQL, and Contabo VM hosting are confirmed; versions and deployment layout are open.

#### 2. Won entry contract and known conflict

Customer acceptance of a quote is recorded against one version; it is not proof of advance or signed agreement. Lead asks Quotation/Payments for a versioned gate result before Won.

| Pipeline | Source gate | Handover action |
| --- | --- | --- |
| Domestic | Won requires recorded advance. | Activate Customer and start technical handover after Lead records Won. |
| Commercial | Won requires signed agreement and recorded advance. | Keep signed version and advance reference with Project. |
| Industrial | Contract requires signed contract and advance; its stage calls for handover and a milestone schedule before final Won. | Reuse any Contract draft Project/schedule at Won; never duplicate them. |
| Upsell | Won creates invoice and installation task when applicable. | Link the new order/Project to the existing Customer; whether a full installation record is needed depends on the order. |

QUOTE-01 also permits a manager-approved Won after quote acceptance without advance, while the stage rows require advance. **Open:** reconcile whether that exception can replace an advance requirement and where it applies. Until decided, enforce the stage-specific document and advance gates. **Required regardless of Won exception:** installation scheduling is blocked until actual advance is recorded. Store a reasoned exception separately from payment; approval never masquerades as paid advance.

#### 3. Handover lifecycle and idempotency

**Proposed flow:** Accepted quote and gate result → Lead Won (or Industrial Contract draft) → Customer activation → linked Project/handover → technical acceptance and stock reservation → advance check → installation booking → job issue and as-built work → completion and milestone event → warranty/message/feedback → Service and future upsell.

The source does not define a complete project pipeline. **Proposed states:** Draft, Handover pending, Ready to schedule, Scheduled, In progress, Completed, and Cancelled. State names, entry/exit requirements, rescheduling/rework path, and commissioning versus completion are **open**. Until approved, records must still expose explicit scheduling and completion evidence rather than inferring status from a calendar date.

| Input | Required handling |
| --- | --- |
| Industrial Contract | May create a draft Project/handover and milestone schedule per agreed timing. Mark its source Contract/quote version so Won can reuse it. |
| Won event | Match Customer by Person; match Project by accepted quote version and source deal; create only missing links. Record source event ID, Lead, city, owner, terms, and gate result. |
| Event retry | Return the existing Customer/Project/Installation/schedule references. Do not create a second reservation, message, or milestone. |
| Quote version change | Require an explicit approved amendment; do not silently rewrite an accepted Project or historical terms. |

**Proposed idempotency key:** Lead ID + accepted quote version for Project creation, and Project ID + action/event ID for later commands. Quotation/Payments owns milestone schedule uniqueness. Exact transaction and background-job implementation are open, but failed downstream work must remain retryable and visible.

#### 4. Project and technical handover record

A Project links Person, Customer, Lead, accepted quotation/version, signed documents, selected terms/version, city, site, customer type, sales owner, technical owner/team, planned system/design, handover status, advance gate, and source audit events. Preserve quoted design separately from actual installed facts. A customer can have several Projects with different cities/sites where authorized.

**Proposed checklist:** accepted quote and BOQ/design, survey/site and photos, signed agreement/contract where applicable, payment terms and advance status, customer contact, planned materials, city, assigned engineer/team, target dates, and next task. Record who submitted, accepted, returned, and when, with comments. **Open:** mandatory checklist items, technical owner, team assignment rule, handover rejection/rework, and who can approve a changed design or schedule.

The Project workspace shows handover evidence, scheduling gate, staff/meetings, reservation/issue status, milestone progress, as-built evidence, warranty, and timeline. The Customer profile shows linked Leads, Projects, Installations, Tickets, quotes, invoices/payments, feedback, and later upsell without duplicating Person fields.

#### 5. Scheduling and visit/reminder contract

Installation booking requires a linked Project, site, proposed time, responsible team, and Quotation/Payments confirmation of recorded advance. Recheck the gate at the moment of saving, not only when opening the screen. If missing, return an explicit blocked reason and create a follow-up task if configured. A Won manager exception does not bypass this check.

Store appointment versions, old/new time, site, assigned staff, customer confirmation, actor, and reason. The shared Meeting/Reminder service handles confirmation and 1-day/2-hour reminders where the booking is modeled as a meeting, plus reschedule/cancel. Messaging sends the installation-scheduled customer template. **Open:** whether all installations use the standard meeting reminder matrix, customer confirmation requirement, scheduling lead time, work calendar, and who may override team capacity. Do not send a reminder for an obsolete appointment version.

#### 6. Reservation, issue, substitution, and payment gate

After Won, send Inventory an idempotent stock reservation request linked to Project/job, city, accepted quote/BOQ, and component demand. A reservation is not a stock issue and does not prove availability. Inventory returns reserved, partial/shortage, or rejected status and remains the sole owner of on-hand, available, in-transit, movement, and serial ledgers.

Material issue requires Project/job or Ticket reference, stock availability, and the applicable paid-milestone result. An unpaid milestone blocks issue unless a manager records an override with reason. Inventory checks at posting time and records movement/actor/time. Never issue above available city stock. Returns, release after cancellation, transfer, and substitutions retain their own movement/evidence links and must not alter the accepted quote silently. **Open:** bundle-to-item mapping, shortage handling, cross-city supply, substitution approvals, reserved stock release timing, and what counts as the applicable milestone.

#### 7. Installation and completion evidence

The Installation record carries Person/Customer/Project, site, planned and actual system size, planned and actual installation date, installed item/serial links, warranty start/end, completion/commissioning evidence, and status. At Won, create only a draft with known site and quoted design if useful; do not set an actual date or warranty from Won. Panel, inverter, and battery serials come from Inventory's tracked items/movements and are confirmed as installed from as-built work.

**Proposed completion checklist:** engineer/team, actual work date, actual size, installed serials/quantities, site photos, commissioning or test result, customer sign-off or recorded reason absent, and outstanding work. The source requires an installation date/size/warranty end and completion message, but does not prescribe the checklist. **Open:** exact completion versus commissioning gate, customer sign-off, partial installations, missing serial handling, warranty start calculation, system warranty versus item/supplier warranty, and rework behavior.

Completion emits a stable Project-stage event with actor/time/evidence. Quotation/Payments alone marks the matching milestone due and creates its invoice once. Do not equate an entered future date with completed work. Industrial Contract or Won must not create duplicate milestone schedules, and a repeated stage event must not create a second invoice.

#### 8. Customer communication, feedback, and service continuity

Messaging consumes Won, installation scheduled, installation completed, payment receipt, and warranty-detail events with stable IDs and approved customer-facing variables. It applies consent, language, quiet hours, idempotency, provider fallback, and reply handling. Poor installation feedback creates a Ticket and alerts the technical head. Ninety days after installation, request a 0–10 recommendation score; 9–10 may prompt a referral, and low scores prompt support follow-up. Do not treat an unsent message as completion proof.

Service lookup by Person/Customer shows Installation site, actual size/date, warranty status/end, installed serials, and Ticket history. An out-of-warranty finding uses the controlled quotation/approval workflow. A later Upsell Lead links to the existing Person/Customer and may create a new Project/Installation if physical work is ordered. **Open:** feedback thresholds, whether warranty notices reference each component separately, and how service finds systems before installation completion.

#### 9. Cross-module command and event contract

| Source → consumer | Minimum payload and result |
| --- | --- |
| Lead/Quotation → Customer Project | Stable event ID/version, Person, Lead, city, pipeline/stage, accepted quote version, signed-document references, terms, advance/exception evidence, actor/time; return Customer/Project and blocked reasons. |
| Customer Project → Inventory | Project/job, city, accepted BOQ component demand, source version; return reservation/shortage and movement/serial references. |
| Customer Project → Quotation/Payments | Stable Project-stage completion ID, stage/evidence, actor/time; return due milestone/invoice ID or explicit no-match/error. |
| Customer Project → Messaging/Reminders | Won, booking/reschedule/completion/warranty/feedback events with Person/Project/Installation IDs and approved variables; return delivery/reminder state. |
| Inventory → Customer Project/Service | Issued/returned/substituted item and serial IDs, city, movement and job reference, cost visibility limited by role. |
| Customer Project → Service/Finance | Completed as-built Installation and warranty context; Project/milestone/cost references, never copied identity or guessed cash state. |

Persist source business change and outgoing event together where possible. A downstream failure is logged for retry with one source/event ID and visible operational status. The exact API/worker design is open.

#### 10. React screens, access, and audit

Provide a Customer profile with a linked-record timeline; Project handover queue/workspace; scheduling gate and calendar action; job/material status; as-built completion form; warranty/serial view; and exception/approval history. Mobile entry must support field engineers' work/photos. FastAPI enforces role, city, assignment, stage, payment, and field-level checks on every read/action/file/export. Sales sees its own deals and payment status, engineers see assigned jobs, Store posts stock, Finance records payments, and managers/directors approve only within configured limits. Exact role matrix is **open**. Audit every conversion, handover, schedule/reschedule, completion, correction, override, and export.

#### 11. Acceptance scenarios and delivery gate

1. Domestic/Commercial/Industrial Won links the existing Person to one Customer and one Project per accepted deal; a repeated Won event creates no duplicate Project, Installation, reservation, or schedule.
2. Industrial Contract draft and Won reuse the same handover/milestone schedule. A Won Industrial deal has the required milestone schedule.
3. Installation booking fails without recorded advance even if a Won exception exists; it succeeds after the payment record is linked. Missing signed agreement/contract blocks the corresponding source stage until policy is resolved.
4. A Won reservation refers to the accepted BOQ; overissue is blocked; unpaid-milestone issue needs a reasoned manager override; returns and substitutions remain visible.
5. Completion records actual size/date/serials/warranty, makes the correct milestone due once, sends configured completion/feedback events once, and gives Service the installed-system context.
6. A later Upsell Lead uses the same Person/Customer and can link a separate Project without changing prior installation history.

#### 12. Open decisions before production configuration

| Decision | Needed answer |
| --- | --- |
| Won and Industrial Contract | Manager exception versus advance requirement; schedule timing at Contract or Won; signed-document rules. |
| Project workflow | Owner, state names/requirements, technical handover checklist, scheduling/assignment and reschedule authority. |
| Completion | Commissioning evidence, partial work, customer sign-off, as-built size/serial capture, substitution and rework. |
| Warranty | Start/end calculation by system and item, supplier versus customer warranty, missing serial handling. |
| Inventory/payment | Bundle mapping, shortages, cross-city supply, reservation release, and paid-milestone issue gate. |
| Stage events | Which evidence proves material delivery, installation, commissioning, net-metering approval, or retention release. |

The existing requirements establish Person continuity, audit, source links, milestone and advance controls. The proposed project-stage policy must be approved before it becomes production configuration.
