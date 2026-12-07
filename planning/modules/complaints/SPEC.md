# Complaints module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) Complaints stage path, SERV-01–06, MSG-07–08 and acceptance scenario 5; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 7 and 13–14. Detailed phase context appears below. Stock posting belongs to [Inventory specification](../inventory/SPEC.md).

**Status:** Functional draft. SLA durations in requirements are proposed defaults; closure without customer reply needs a client decision.

## Intake, stages, and assignment

Accept tickets from phone, WhatsApp, office visit, dealer, email, and a link in the customer's messages. Search by phone or name. Require Customer, category, and description before saving a Ticket; create/link the Customer first when caller identity is unknown. PDF categories: inverter, panels, battery, net-metering, billing, monitoring, cleaning, other. Store source, city, priority, Person/Customer/Installation links, actor/time, and raw integration reference where applicable.

**Lookup preview and detail (client clarification):** In Customer search/selection, show the matched Customer with system size, installation date, warranty status, and past-ticket summary when available. If several Installations match, identify which system each preview belongs to rather than showing a guessed warranty. Opening the Customer/Installation/Ticket shows the other authorized details and full ticket history, with role/city masking. The search result is a concise preview, not the full profile.

**Other/custom category (client clarification):** Keep the eight PDF categories. When `Other` is selected, require a free-text custom category label, separate from the Ticket's fault description, before a valid Ticket can be saved. Preserve both the `Other` category code and entered label on the Ticket so searches, reports, and later category review can distinguish faults; a custom entry does not silently change the controlled category list. Customer, category, fault description, and the `Other` label when applicable are server-side save guards.

**Client-requested shared-intake handoff (2 December 2026):** A Complaint-classified enquiry from a configured TikTok, Facebook, Instagram, offline, or later channel enters this same Ticket intake with Person/city, source channel and campaign, and source receipt ID. Complaints creates/links a Customer first if needed. If category or description is missing, retain a visible incomplete-Ticket review item until authorized Complaint staff complete it; do not treat it as a sales Lead. Use the source receipt ID to make repeated handoffs idempotent, so one enquiry cannot create multiple Tickets.

### Complaint intake rule boundary and review

The PDF's common intake rules include sales-only actions. Apply the shared intake checks to Complaint receipts, then hand the receipt to Complaints; do not create a sales Lead merely because the source is a sales-capable channel. The same Person and original attribution follow the receipt into Complaints. Preserve the original channel/campaign/ad/form identifiers and append later contacts and source touches without overwriting them.

| Rule | Complaint outcome |
| --- | --- |
| Normalize and identify | For shared-intake receipts, use normalized phone, trimmed name, supported-city mapping, phone-first/email-second Person match, and ambiguous-match review. Direct Complaint intake can search by phone or name and must verify the Customer before a valid Ticket. A known Person keeps the same ID; an unknown caller gets a Customer link first. Do not guess between plausible Customers or Installations. |
| Validate and review | A shared-intake receipt with missing/invalid phone, unknown city, suspected spam, or ambiguous identity stays visible in shared intake review under its existing rules. Direct Complaint intake is not blocked by phone absence alone when an agent can reliably identify the Customer by name; the PDF requires Customer, category, and description for a Ticket. Once safely handed off, missing Ticket category or description stays visible in Complaints' incomplete-Ticket review. Review owner, handoff timing, and direct-intake identity proof are open. |
| Classify and assign | Explicit Complaint intent goes to Complaints rather than the Domestic `type to confirm` sales fallback. Complaints assigns an engineer by city, skill, seniority, and visible workload. Sales round-robin/key-account assignment does not select a Ticket engineer. |
| Start clocks and send | A valid Ticket starts the Service first-response and resolution clocks at Ticket creation and emits one ticket-opened event with ticket number and expected response time. A review item is not yet a valid Ticket. The sales 15-minute call clock, sales call task, and sales welcome event do not substitute for this Service event. |
| Retry and repeat | The same source receipt returns its prior review/Ticket outcome without a second Ticket or message. A later contact from the same Person is kept as a separate contact; matching the Person alone does not prove that it is the same fault. The rule for updating an open Ticket, reopening a recent Ticket, or creating a linked new Ticket is open. |

### Complaint action roles

The source PDF calls the intake worker an "agent" and separately lists Support. **Open:** confirm whether these are the same role. The following is the PDF's baseline for designing the Service action matrix; server permissions must be specified per action, city, assignment, and field before activation.

| Actor | Source baseline in the Complaint flow | Action details still to approve |
| --- | --- | --- |
| Authorized intake agent / Support | Search and create/link the Customer, open a valid Ticket, work permitted Tickets/notes/visits; an agent may schedule a customer-agreed visit. | Whether Support is the intake agent; category/priority edits, visit rescheduling, resolve/close/reopen authority. |
| Engineer | See own jobs/Tickets; update assigned status, notes, photos, and part issue; an engineer may schedule a visit. | Permission to change priority, reassign, resolve/close/reopen, or act outside assigned city/skill. |
| Regional manager | See own-city work, assign Tickets, approve within configured limits. | Reassignment, city/skill override, priority override, disputed warranty and chargeable-work approvals. |
| Support head and Director | Support head receives breach escalation; Director sees cross-city exceptions and receives 150% escalation. | Operational Ticket edits and escalation overrides, separated from alert receipt. |
| Admin | Configure pipelines, stages, roles, rules, templates, and SLA policy. | Whether Admin can perform operational Ticket actions beyond configuration. |

Every allowed lookup/action/export is checked by FastAPI for role, city, owner, and field scope. Record actor, time, old/new values, and reason for Ticket changes and sensitive overrides. Customer contact and evidence are masked where the role does not need them.

Use the configurable Complaints path New → Assigned → Visit scheduled → Under inspection → Waiting for part → Resolved → Closed. Assign by city/skill/workload, prioritizing senior engineers for Commercial/Industrial. A visit records customer/engineer, date/time/site, outcome, and shared confirmation/reminders. Every stage move is server-validated and audited; ticket number and stage feed customer messaging.

## SLA and pause contract

Start first-response and resolution clocks at creation. Record target rule/version, start, deadline, elapsed time, pause/resume intervals and reasons. Pause on Waiting for part or waiting for customer reply/access; resume on part arrival or customer response. Notify engineer at 75%, support head and manager at 100%, Director at 150%. A clock recheck and alert retry cannot emit the same threshold twice. The proposed source targets range from Industrial critical 2-hour response/24-hour resolution to Domestic normal 48-hour response/5-day resolution; configure the full customer-type/priority matrix before launch. **Open:** working-hour versus elapsed-hour basis, holidays, priority definitions, and SLA treatment of reopened Tickets.

The PDF supplies suggested targets, not a rule for deciding whether a reported fault is Critical, High, or Normal. Keep the chosen customer type, priority, policy version, selecting actor, and supporting system-down/fault evidence visible on the Ticket. **Open:** the priority rubric, who may override it, missing type/priority combinations, which logged human/customer contact proves first response, whether an automated ticket-opened message counts, which clock pauses, and how policy changes or repeat Tickets affect deadlines. The sales first-call target is a different policy and does not satisfy Ticket response by itself.

## Parts, warranty, resolution, and closure

Service requests parts against Ticket/city with item/quantity/serial criteria. Inventory checks stock and posts movement/cost; Service cannot change stock directly. Show warranty status from as-built Installation. Out-of-warranty chargeable work requires controlled quotation and customer approval. A resolution requires notes, photos, and a part list and sends a customer confirmation request. On closure, record root cause (installation, product fault, grid, customer use, other) plus brand/batch where relevant.

Closed is allowed only after Resolved; the Complaints definition says customer-confirmed. Store confirmation and do not silently auto-close no-response cases until policy is agreed. A customer 'not resolved' reply or repeat issue within 14 days reopens/links the prior Ticket. Closure triggers feedback and may create an Upsell Lead under the same Person. Audit every part, pause, resolution, closure, reopening, and approval.

**Message-sequence decision:** the PDF requires a confirmation request after resolution but also maps a "Ticket closed" message to a request to confirm and rate service, while its Closed stage means customer-confirmed. Keep the Resolved confirmation event, actual confirmation reply/time, Closed transition, and feedback request distinct in the event model. Decide the approved customer-facing template/event timing and no-response path before enabling automatic closure or closed-stage feedback. A `not resolved` reply must remain actionable and linked to the prior Ticket under the approved reopen policy.

## Screens, reports, and acceptance

React provides intake/customer lookup, priority queue with SLA position, assignment/workload, visit and mobile engineer form, part request, resolution, confirmation/reopen, and reports. FastAPI checks role, city, assignment, warranty/quote gate, stage, and field scope. Report open/breached Tickets, resolution by type/city/engineer, repeats, faults by brand/installer, feedback, parts, and warranty claim cost with source drill-down.

Acceptance: Commercial critical breach alerts support head and appears red on Director dashboard; Waiting for part pauses and later resumes the same clock; stock overissue is blocked; closure cannot bypass Resolved/confirmation rule; an unresolved reply links to reopening. A Complaint receipt from shared intake retains source attribution and creates one Ticket or visible incomplete-Ticket item on retry. **Open:** actual SLA matrix, first-response proof, confirmation/no-response closure, engineer skill mapping, warranty policy, and chargeable-work approval. OMN behavior belongs to the [Service specification](../service/SPEC.md).

Additional Complaint checks: a sales-capable source with explicit Complaint intent creates no sales Lead/call task/welcome event; missing identity/city and missing Ticket details show the appropriate review reason; reprocessing a receipt creates no second Ticket/message; a later same-Person contact is retained for repeat triage; an agent or engineer can book a visit only within approved access; unauthorized/other-city Ticket changes fail; the chosen priority resolves to a visible policy, and first-response evidence is auditable. Checks for the final repeat, priority, role, and message-sequence policies remain pending their decisions.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined Service/Inventory phase draft. Its historical "Service" Ticket references now mean this Complaints module; the separate [Service specification](../service/SPEC.md) owns OMN.

### Source context: Service and inventory phase specification (draft)

**Document role:** Phase-level integration reference. The standalone module files are [Service](SPEC.md) and [Inventory](../inventory/SPEC.md).

**Status:** Functional specification for discussion. It expands the connected [Service and Inventory plan](PLAN.md); proposed behavior and policy values are not approved production settings.

**Sources:** [module requirements](REQUIREMENTS.md), especially the Complaints stages, SERV-01–06, INV-01–06, QUOTE-04, FIN-04–05, MSG-07–08, WORK-02–05, DATA-01–04, SEC-01–02, NFR-01–07, and acceptance scenarios 4–5; [Developer Workflow Spec PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 7, 13–16, 18, and 32. The [Quotation specification](../quotation-payment/SPEC.md), [Messaging specification](../messaging/SPEC.md), and [Customer/Project handover plan](../project-installation/PLAN.md) define shared gates and records.

**Confirmed stack:** React frontend, FastAPI backend, PostgreSQL primary database, and Contabo virtual machine hosting ([TECH-01–04](REQUIREMENTS.md)). Implementation versions and VM layout remain open.

**Decision labels:** **Required** comes from the source requirements or a confirmed user decision. **Proposed** is a design choice for review. **Open** needs a client decision before final configuration.

#### 1. Purpose and boundaries

Service receives a complaint, finds the existing customer/installation, assigns a suitable engineer, tracks response and resolution SLAs, schedules visits, records warranty and repair evidence, requests parts, obtains customer confirmation, and supports reopening/feedback. Inventory maintains one auditable city-based item/serial/stock system so a ticket or installation job can request and issue real available material without overselling.

| Workstream | Owns | Receives and returns |
| --- | --- | --- |
| Service | Ticket intake, category/priority, complaint stages, engineer assignment, visit, SLA clocks, warranty decision, part request, resolution, root cause, reopen. | Reads Person/Customer/Installation; asks Inventory for parts and Quotations for out-of-warranty approval; emits Messaging/Feedback events and later Finance cost evidence. |
| Inventory | Item/serial master, city balances and append-only movement ledger, reservations, GRNs, job/ticket issue and return, transfers, weekly counts, reorder tasks, supplier/PO records. | Reads Won project reservation and ticket part requests; returns availability, issued serial/cost, shortage, and cost changes. |
| Adjacent modules | Customer/Project owns Installation and as-built facts; Quotations owns selling lists, quote versions, price approvals, and payment gate; Messaging owns customer/staff delivery and feedback; Finance later owns payables and job-profit reports. | This phase consumes their source records and emits stable linked events. |

The Lead/Complaints configurable stage engine may be shared, but the Complaints module owns Ticket rules and SLA state. Inventory supplies item and average-cost data to Quotations; it does not create a second selling price-list editor.

#### 2. Service intake and identity

Accept phone, WhatsApp, office visit, dealer, email, and a link in the customer's messages. Search by phone or name; preview system size, installation date, warranty status, and past-ticket summary where available. Open the matched record for other authorized details, including installed serials and full ticket history. Require an existing Customer or create/activate one first: reuse an existing Person ID when the caller matches; create a new Person when normal matching finds none. **Proposed:** ambiguous matches go to identity review instead of automatic merging. A Ticket requires Customer, category, and description before saving. Store source, city, customer type, priority, reporter, affected Installation if known, contact, and creation time.

Categories are inverter, panels, battery, net-metering, billing, monitoring, cleaning, and other. `Other` requires a custom category label under CLIENT-SERV-06. The exact priority choices and category-to-skill mapping are **open**. **Proposed:** if a customer has several installations and the affected one is unclear, leave the Installation link for authorized review rather than assigning warranty from a guessed system. Missing installed serials do not erase ticket history; disputed warranty goes to review.

Creating a ticket starts separate first-response and resolution clocks and emits one ticket-opened event with customer/ticket number and expected response context for Messaging. Replayed phone/provider events must not create duplicate tickets when a stable source event ID exists; distinguishing a genuinely new complaint from a repeat contact is **open**. Every ticket keeps the stable Person/Customer/city links and a chronological operational timeline separate from immutable audit.

#### 3. Complaint stage contract

The initial shared-engine stage path is `New → Assigned → Visit scheduled → Under inspection → Waiting for part → Resolved → Closed`. A ticket has exactly one current stage. The source also permits a customer-reply/access SLA pause without naming a separate stage.

| Stage | Entry data and guard | Resulting action |
| --- | --- | --- |
| New | Customer, category, and description saved; `Other` has a custom category label; source/city/priority captured. | Start first-response and resolution clocks; send ticket-opened event. |
| Assigned | Engineer/team selected using city and skill; record actor/time and workload view. | Notify engineer and customer of assignment where configured. |
| Visit scheduled | Customer-agreed date/time and visit/contact details. | Create visit source record, staff/customer confirmation, and standard 1-day/2-hour reminders. |
| Under inspection | Engineer visit/inspection has started or been recorded. | Record findings, attendance, photos, possible warranty/part/next action. |
| Waiting for part | Linked part request and reason; stock availability or procurement path is visible. | Pause applicable SLA clock(s) with reason/actor/time; send status event. Resume on part arrival and record the transition. |
| Resolved | Work notes, photos, and part list, including an explicit no-parts result if none used (**proposed field form**). | Stop resolution clock under the approved stop rule; send customer confirmation request. |
| Closed | Only after Resolved; record customer confirmation under the source stage meaning, root cause and brand/batch where applicable. | Request service feedback and preserve complete resolution/confirmation evidence. The no-response closure policy is **open**. |

Forward moves validate required data on the server. **Proposed:** a ticket that needs no part can move from Under inspection to Resolved; a part-arrival transition returns to Under inspection or Resolved as configured. A non-site category may need a remote-resolution path. Exact skips/backtracks, permissions, and whether a visit is mandatory by category are **open**. Every stage move records actor/time/before/after/reason, emits one idempotent event, and appears in timeline and audit.

#### 4. Engineer assignment, visits, and warranty

Select an engineer by ticket city and skill; prioritize senior engineers for Commercial and Industrial cases. Show open workload before assignment. **Proposed:** active status, leave/backup, and capacity are eligibility inputs from HR; if nobody is qualified, keep a visible unassigned queue and alert the support head. Manual reassignment records previous/new engineer, actor, reason, and time. Who can override city/skill and the capacity rules are **open**.

Visits capture customer-agreed date/time, site/contact, engineer, attendees, agenda, outcome, notes, photos, and next step. Messaging/Reminders sends booking confirmation and standard staff/customer reminders derived from the visit date. Rescheduling changes pending reminders rather than creating duplicates. A visit may lead to inspection, part request, out-of-warranty quote, or resolution.

Show the Customer/Project Installation's system size/date, warranty end, and installed panel/inverter/battery serials. Inventory provides supplier/customer warranty months and serial movement history; Customer/Project owns actual Installation and warranty dates. The warranty-start/end calculation, evidence for missing serials, mixed-warranty systems, and disputed claims are **open**. Out-of-warranty chargeable work requires an approved quotation and customer approval before execution or material issue. An engineer can inspect and request a quote without silently treating the work as free or approved.

#### 5. SLA clocks, pauses, and escalation

Keep separate first-response and resolution targets/clocks from ticket creation. Record start, observed response/resolution time, accumulated active elapsed time, each pause/resume interval, actor, reason, and breach/escalation history. Waiting for part or waiting for a customer reply/access pauses the applicable clock(s); arrival/reply/access resumes. Paused elapsed time is excluded from the applicable target. The exact first-response stop event, resolution stop event, which clock pauses after which stage, and working versus calendar time basis are **open**; **proposed:** first logged response stops the first-response clock and Resolved stops the resolution clock.

The source's target matrix is explicitly **proposed** and must remain admin-configurable:

| Customer and priority | First response | Resolution |
| --- | --- | --- |
| Industrial critical/system down | 2 hours | 24 hours |
| Industrial high | 8 hours | 48 hours |
| Commercial critical/system down | 4 hours | 24 hours |
| Commercial high | 24 hours | 72 hours |
| Commercial normal | 48 hours | 5 days |
| Domestic high/system down | 24 hours | 72 hours |
| Domestic normal | 48 hours | 5 days |

At 75% of an applicable SLA, notify the engineer; at 100%, notify support head and manager; at 150%, notify Director. Each threshold alert is idempotent per ticket/clock/threshold and retains its trigger time. Service calculates the clock; Messaging/Reminders delivers the alert. Queue and Director attention views show target, active elapsed/remaining time, pause reason, and breach state; the critical breached ticket is visibly red. Priority/type changes, escalation clock selection, holiday/working hours, and whether breach history is recalculated after a policy edit are **open**. A pause must never hide an already recorded breach.

#### 6. Resolution, customer confirmation, feedback, and reopening

Resolution requires work notes, photos, and a part list. Include replaced item/serial, root cause (installation, product fault, grid, customer use, other), and brand/batch when relevant. Record the work actor/time and cost/movement references. Emit a customer confirmation request after Resolved. Closed is allowed only after Resolved; the stage description says customer-confirmed, so record confirmation source/time. The policy for a customer who does not reply is **open**; do not automatically treat silence as confirmation until decided.

A customer `not resolved` reply or a repeat issue within 14 days triggers reopening and links the previous ticket. **Proposed:** preserve the earlier resolution/closure and create an explicit reopen event rather than erasing it. Whether the repeat uses the same ticket or a new linked ticket, and what happens to SLA clocks, is **open**. Messaging/Feedback asks resolved yes/no and 1–5 stars with comment at the agreed closure moment; an unresolved answer offers reopening and alerts support head. A closed ticket may create a separate Upsell Lead linked to the same Person/Customer for battery, cleaning, or extended warranty when staff/rules identify a real opportunity.

Service reports open/breached volume, response and resolution time by type/city/engineer, repeat faults, common root causes by brand/installer, feedback by engineer/category, parts consumption, and warranty claim cost. Drill-down obeys role/city access.

#### 11. Cross-module contracts and failure handling

| Event or request | Owner and result |
| --- | --- |
| Customer/Project Installation completed | Customer/Project owns site, actual size/date, installed serials and warranty end; Service reads them for lookup, while Inventory links confirmed issued serials/movements. |
| Ticket created/stage/visit/resolution/closure | Service emits stable event IDs with Person/Ticket/city/engineer, ticket number, stage and approved variables. Messaging sends the appropriate message/reminder/feedback request and returns status/replies. |
| SLA threshold/pause/resume | Service calculates and records clock state; Messaging delivers engineer/support head/manager/Director alerts once. |
| Ticket part request → Inventory | Service provides Ticket, city, engineer, item/quantity/serial criteria and warranty/quote context. Inventory returns reservation/issue/movement/cost or a shortage/approval error; Service never decrements stock itself. |
| Out-of-warranty finding → Quotations | Service requests a controlled quotation; approved quote and customer decision return before chargeable work/material issue. |
| Won quote/project → Inventory | Quotation/Customer Project provides accepted version, city, project/job and component demand. Inventory reserves once and returns shortage or reservation status. |
| Project material issue → Quotation/Payments | Inventory asks for paid-milestone or manager-override evidence and enforces it at posting time. |
| Cost/stock/PO/GRN → Quotations/Finance | Inventory supplies average-cost update, stock/serial and PO/GRN evidence. Quotations may warn on thin margin; Finance later matches supplier bills and costs jobs. |

**Proposed reliability rule:** a source event or part request has a stable ID and returns the same result on retry; ticket issue and stock movement commit as one consistent operation. A failed downstream call remains retryable and visible rather than generating a second issue, reservation, message, or invoice. Record integration errors with references and restricted raw payload access. The background-worker/queue layout is **open**.

#### 12. Records and field contract

| Record | Minimum fields/links |
| --- | --- |
| Ticket and transition | Person/Customer, Installation if known, city/type/category/priority, description/source, engineer, current stage, created/response/resolution/closure times, before/after transition actor/reason. |
| Visit and work evidence | Ticket, agreed time/site, engineer/attendees, outcome, inspection findings, notes/photos, next step, linked part requests and customer confirmation. |
| SLA policy/clock/pause | Type/priority targets, version/time basis, start/stop, accumulated active time, pause/resume intervals/reasons, threshold/breach event history. |
| Warranty/reopen link | Installation/item/serial, supplier/customer warranty data and evidence, quote/customer approval, previous ticket, repeat/not-resolved reason, root cause/brand/batch. |
| Part request and issue | Ticket/job, engineer, city/item/quantity/serial, approval gate, stock movement ID, cost snapshot and state. |
| Item/serial | Code, brand/model/category/unit, tracking flag, warranty months, preferred supplier, latest/average cost, active state, movement/installation history. |
| Stock movement/balance/reservation | City/item/quantity/type, reference, actor/time/reason, serials, approval; on-hand/reserved/available derived or reconciled from immutable movements. |
| Transfer and receiving | Source/destination city, dispatch/receipt actors and times, item/quantity/serials, in-transit status, discrepancy and resolution. |
| Supplier/PO/GRN | Contact/terms/lead time/rating; order lines/value/delivery/approval; inspected receipt lines/serials and differences. |
| Count/adjustment/write-off | City/item/serial, scheduled and actual count, variance, reason/photo, approver, posted ledger movement and audit. |
| Audit entry (shared) | Immutable actor/time/entity/action/old/new values for tickets, SLA, visits, approvals, movements, corrections, settings, and exports. |

Operational record timelines show useful chronological actions; they do not replace the complete audit log. Restrict customer contact, photos, supplier terms/cost, and raw payloads by role/city. An item and supplier are shared configuration/operational masters, not records linked to every Person or Lead.

#### 13. React screens and access

| Screen | Required behavior |
| --- | --- |
| Ticket intake/customer lookup | Phone/name search; selection preview of system size, installation date, warranty status, and past-ticket summary; opened record for other authorized details/full history; Customer/category/description and `Other` custom-label validation; city/priority. |
| Service queue and ticket profile | City/priority/owner/SLA filters, remaining/paused/breached indicators, stage/visit/actions, notes/photos, part and quote status, confirmation, feedback, timeline. |
| Engineer workload/calendar | City/skill/open jobs, assignment/visit schedule and changes, assigned technician's next actions. |
| SLA/support/Director view | Policy targets, active elapsed and pause history, threshold alerts, breached critical tickets and source drill-down. |
| Item/serial and city stock | Catalog, warranty, tracked serial history, on-hand/reserved/in-transit/available, ledger and authorized cost. |
| Reservations and job/ticket issue | Project/ticket demand, availability, payment/quote approval gate, serial selection, movement result or blocked reason. |
| Transfers and GRN | Dispatch/in-transit/receiving confirmation, differences, PO match, inspected quantity and serial scans. |
| Reorder, suppliers, counts, approvals | City minimum alert, suggested quantity and task, supplier/PO history, weekly counts, reasoned adjustment/write-off approvals. |

Support works ticket intake/queues and assignment within its authority; Engineers work their assigned tickets/visits/part requests; Store manages stock, suppliers, movements and receiving; Regional managers view/approve within their city; Director sees cross-city exceptions; Finance reads authorized cost/PO/GRN evidence; Admin configures roles, stage/SLA rules, and thresholds. FastAPI enforces role, city, owner, and field checks on every list/detail/action/export; React does not grant authority by hiding a control. Changes, movements, approvals, and exports are audited. Exact skill, approval, cost visibility, and service-contact matrix is **open**.

#### 15. Acceptance scenarios

| ID | Given / when | Expected result |
| --- | --- | --- |
| SI-01 | A known Person calls about an installed system, or an unknown caller reports a fault. | Existing Person/Customer is reused when matched; otherwise Customer is created before Ticket. Installation size/date/warranty and ticket history are available. |
| SI-02 | Ticket submission lacks Customer, category, description, or custom category label when `Other` is selected. | Server blocks save and shows missing fields; a valid Ticket starts both SLA clocks and emits one ticket-opened event. |
| SI-03 | A Commercial ticket is assigned and a visit is booked. | City/skill/workload are visible, senior engineer routing is applied as configured, stage history is audited, and standard confirmations/1-day/2-hour reminders derive from the visit. |
| SI-04 | A critical Commercial ticket reaches its configured SLA threshold. | Engineer gets 75% warning, support head/manager get 100% breach, Director gets 150% escalation when reached; the breached ticket appears red and each alert fires once. |
| SI-05 | Ticket enters Waiting for part, then the part arrives. | Applicable SLA clock pauses and resumes with reason/time history; paused duration is excluded and prior active time is preserved. |
| SI-06 | Customer reply/access is awaited and then received. | Applicable SLA pause/resume is recorded even without a Waiting for part stage; clock basis follows approved policy. |
| SI-07 | Warranty is expired and engineer requests chargeable work. | Controlled quotation and customer approval are required before chargeable repair/material issue; ambiguous warranty remains reviewable. |
| SI-08 | Engineer tries Resolved without notes/photos/part list, then supplies them. | Invalid move is blocked; valid resolution records evidence and sends customer confirmation request once. |
| SI-09 | Customer confirms resolution, does not reply, or says `not resolved`. | Confirmed closure records evidence; no-response follows only the approved policy; `not resolved` triggers linked reopening and support alert. |
| SI-10 | The same fault repeats within 14 days. | Previous ticket is linked and reopened/handled under the approved repeat policy without erasing prior history. |
| SI-11 | An item with serial tracking is received against a PO. | GRN inspection and serial scan add accepted quantity to the correct city once; duplicate/unmatched serials are flagged. |
| SI-12 | Two staff try to issue the last available item to different tickets simultaneously. | Only one valid issue posts; the other is blocked. The successful ticket's part/cost and city ledger update once. |
| SI-13 | A job/ticket issue requests more than unreserved stock plus its own reservation, or lacks its reference. | Server blocks issue and leaves on-hand/reservations unchanged. |
| SI-14 | A part is returned from a ticket. | Return records reason/original issue/serial and adds accepted quantity through a new ledger movement. |
| SI-15 | A transfer is dispatched from Lahore to Karachi. | Source stock decreases only after other reservations are protected or explicitly reallocated; transfer remains in transit, and destination stock increases only after Karachi confirms. Quantity/serial differences are flagged. |
| SI-16 | Store adjusts a count or writes off damaged stock. | Adjustment requires reason and manager approval; write-off records reason/photo and above-limit approval; history is not overwritten. |
| SI-17 | A Won deal requests reservation, then its project material is issued. | Accepted quote/project demand reserves once; unreserved available decreases without reducing on-hand until actual issue. The project can consume its own reservation, while another job cannot take its quantity or bound serial. An unpaid milestone blocks issue unless manager override has a reason. |
| SI-18 | City stock falls below minimum and weekly count finds a difference. | Store keeper alert/reorder task and suggested quantity appear; difference becomes an approved reasoned adjustment, not a silent balance edit. |
| SI-19 | Supplier PO is above its approval value and goods arrive in parts. | Required approval precedes order use; inspected GRN records actual accepted quantities/serials, and Finance receives PO/GRN evidence for later bill matching. |
| SI-20 | A seller or engineer requests unauthorized cost, other-city stock/ticket, or raw evidence. | FastAPI denies restricted data/actions; permitted movements, ticket changes, approvals, and exports create immutable audit entries. |
| SI-21 | A ticket closes with feedback and a genuine later sales opportunity is identified. | Feedback links to Person/Ticket/engineer; an Upsell Lead links to the same Person without duplicating customer identity. |

The source's phase-5 gate is demonstrated by SI-05 and SI-12/SI-13: ticket part issue reduces stock correctly, while the Service SLA pauses and resumes. The other scenarios check the surrounding controls needed for a usable phase.

#### 16. Delivery slices and gates

| Slice | Deliverable | Gate |
| --- | --- | --- |
| A. Service base | Customer/Installation lookup, ticket intake, categories/stages, assignment, timeline. | Valid ticket can be created and assigned; missing required fields are rejected. |
| B. SLA and visits | Two clocks, pause/resume, threshold alerts, visit record and shared reminders. | Critical Commercial breach/Director view and Waiting for part pause/resume pass. |
| C. Inventory base | Item/serial master, opening-stock import with preview/errors, city ledger/balances and GRN. | Inspected PO receipt posts once; serial and city balance are traceable. |
| D. Stock operations | Issue/return, reservation, transfer, count/adjustment/write-off, reorder, suppliers/PO. | Overissue and unpaid issue are blocked; transfer awaits receiver; low stock creates task. |
| E. Service-parts connection | Ticket part request/issue, warranty and out-of-warranty quote gate, cost snapshot. | Ticket issue reduces the right city's stock once and appears on Ticket with linked cost. |
| F. Resolution and reporting | Evidence, confirmation/reopen, feedback handoff, root cause, service/stock reports. | Missing resolution evidence is blocked; repeat/not-resolved link, reports, and access checks pass. |

Phase 5 is complete when an approved ticket part issue affects available stock and a paused ticket SLA resumes accurately. Quotation, Messaging, and Customer/Project remain the owners of their existing contracts; full Finance payables/profit reports remain later work.

#### 17. Open decisions before production configuration

1. Which SLA target matrix, working/calendar time basis, holidays, first-response/resolution stop events, pause scope, priority-change rule, and 75%/100%/150% clock basis are approved?
2. Must the customer confirm before Closed, and what happens if the customer does not reply? Does a repeat within 14 days reopen the same Ticket or create a linked new Ticket, and how do its SLA clocks work?
3. What engineer skill/seniority tags, capacity, leave backup, no-eligible fallback, and city override permissions apply?
4. What evidence starts/ends customer and supplier warranty for a system or serial, and who decides disputed/missing-serial claims?
5. What are the approved priority categories, remote-resolution/visit rules, category-to-skill mapping, and permitted stage skips/backtracks?
6. How do packages expand into reservation components? What happens on shortage, project change/cancellation, substitution, reservation expiry, or intercity supply?
7. What opening-stock spreadsheets, serials, city mappings, starting costs, average-cost method, and stock valuation rules are approved?
8. What are city minimums, reorder formula/window, weekly count exceptions, PO/adjustment/write-off approval values, and transfer discrepancy handling?
9. Who owns and approves supplier return credit notes, and what partial receipt/PO cancellation policy applies?
10. Are service-category catalog items non-stock, and how do they map to controlled out-of-warranty quotations?
11. What role/field/export access, photo retention, launch volumes, performance targets, and Contabo VM/worker/backup layout are approved?

The confirmed React/FastAPI/PostgreSQL/Contabo choices do not resolve these business policies. Keep proposed SLA values and financial thresholds configurable until the client confirms them.
