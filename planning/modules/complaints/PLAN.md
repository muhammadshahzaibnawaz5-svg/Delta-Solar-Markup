# Complaints module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) Complaints path, SERV-01–06 and build phase 5. Detailed phase context appears below; see [SPEC.md](SPEC.md) for behavior.

## Goal and boundary

Intake and resolve Complaint Tickets with city/skill assignment, configurable first-response and resolution SLAs, visits, warranty/part context, confirmation, reopening, and reports. [Service](../service/PLAN.md) owns distinct post-warranty OMN work. Inventory owns stock; Quotation owns out-of-warranty prices; Messaging owns customer sends.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Intake | Phone/name Customer search, four-field system/ticket preview, opened-detail view, standard/Other-custom categories, source, priority, stage history, and repeat-contact triage | Missing Customer/category/description cannot save; Other needs a custom label; unknown caller is linked to Customer; a later contact is retained without assuming it is the same fault. |
| B. Assignment and visits | City/skill/workload routing, authorized agent or engineer booking, role checks, and reminders | Assigned engineer sees authorized work; an authorized agent can book a customer-agreed visit; other-city and unauthorized actions are blocked. |
| C. SLA | Two clocks, priority-to-policy lookup, response evidence, pause/resume, 75/100/150% alerts | Commercial critical breach reaches support head and Director view; Waiting for part preserves elapsed time; the selected policy and response event are visible. |
| D. Parts/warranty | Ticket part request, city stock result, chargeable quote approval | Issue reduces stock once; out-of-warranty work waits for customer approval. |
| E. Resolution/learning | Notes/photos/parts, confirmation/message sequence, reopen, feedback/root cause and reports | Incomplete resolution is blocked; repeat issue within 14 days links prior Ticket; no-response closure follows only an approved policy. |
| F. Shared-intake handoff | Complaint intent from configured lead intake channels, common identity/source checks, rule boundary, and two review states | A TikTok/Facebook/Instagram Complaint reaches one Ticket or visible review state with attribution; replay does not duplicate it or create sales-only tasks/messages. |

## Dependencies and decisions

Customer/Project supplies installed system and warranty; Inventory supplies part movement/cost; Messaging/Feedback handles notices and replies; Dashboard shows SLA. Confirm target/time basis, priority matrix, pause reasons, threshold clock, engineer skill/capacity, no-response closure, warranty evidence, and chargeable-work approvals. The phase-5 gate is correct part issue and SLA pause/resume.

The client-requested lead-type expansion adds a Complaint handoff from [Lead Intake](../lead/intake/PLAN.md). Complaints applies its rule to create/link a Customer for an unknown caller, then validates category and description. Preserve channel/campaign attribution and intake receipt identity; keep incomplete cases visible for Complaint completion.

**Complaint lookup and category clarification:** Intake accepts phone, WhatsApp, office visit, dealer, email, and a link in the customer's messages, plus configured shared-intake channels. Search Customer by phone or name. The selection view shows system size, installation date, warranty status, and a past-ticket summary when available; opening the record shows other authorized Customer/Installation/Ticket detail. A Ticket cannot be saved until Customer, category, and description are present. Keep the PDF categories and require a custom category label, separate from the Ticket description, when `Other` is selected; this custom entry is a client addition to the PDF.

**Complaint intake rule boundary:** Reuse shared intake normalization, identity matching, city validation, source history, receipt deduplication, and recovery. Retain the original source and append later contact/campaign details. A Complaint does not use the unknown-sales-type Domestic fallback, sales round-robin, sales 15-minute first-call clock, sales call task, or sales welcome event. Complaints owns city/skill engineer assignment, the customer-type/priority Ticket clocks, and the ticket-opened/status messages. Keep unsafe identity/phone/city/spam cases from shared intake visible in its review queue; direct Complaint intake may verify a Customer by phone or name under SERV-01, because phone alone is not a required Ticket field. Keep missing category/description after handoff visible in Complaint review. Confirm review ownership, direct-intake identity proof, and handoff timing.

**Complaint action roles and decisions:** The source PDF allows an engineer or agent to schedule a visit; Support works Tickets/notes/visits, Engineers work assigned status/notes/photos/parts, and Regional managers assign Tickets in their city. Translate this into a server-enforced action matrix before activation, including Customer linking, Ticket creation, priority/category changes, reassignment, resolution, closure, reopening, city/skill overrides, and warranty approvals. Confirm whether "agent" means Support. Define how fault evidence sets Critical/High/Normal, what proves first response, and how a second contact maps to an open, reopened, or new linked Ticket. The PDF describes Closed as customer-confirmed but also asks for confirmation in a ticket-closed message; approve the Resolved/Closed message and feedback sequence before configuration.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined Service/Inventory phase draft. Its historical "Service" Ticket references now mean this Complaints module; the separate [Service plan](../service/PLAN.md) owns OMN.

### Source context: Service and inventory module plan (draft)

Detailed functional specification: [Complaints spec](SPEC.md).

Sources: [module requirements](REQUIREMENTS.md), especially the Complaints stage path, SERV-01–06, INV-01–06, QUOTE-04, FIN-04–05, and acceptance scenarios 4–5; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 7, 13–16, 18, and 32. The user confirmed that Service and Inventory should be planned together. Choices marked **proposed** need discussion before implementation.

#### 1. Goal and module boundary

Handle a customer complaint from intake to resolution, with the correct engineer, SLA clock, visit, warranty decision, parts, customer confirmation, and feedback. Keep an auditable stock ledger by city so ticket and project material issues use real available stock.

Service and Inventory are separate workstreams joined when an engineer requests or uses a part:

| Workstream | Owns | Receives from / sends to |
| --- | --- | --- |
| Service | Customer/installation lookup, ticket, complaint stages, priority, SLA clocks, engineer assignment, visit, repair evidence, root cause, reopen | Uses Person/customer and installation records; sends message/reminder/feedback events; requests parts from Inventory; requests a quote for out-of-warranty work |
| Inventory | Item/serial master, per-city stock, purchase orders/receipts, movements, reservations, transfers, counts, reorder tasks | Receives Won-deal reservation requests and job/ticket part requests; sends cost/availability changes to Service, Quotations, and later Finance |
| Customer/project handover | Customer and Installation records, including site, system size, install date, installed serials, and warranty end | Creates or updates the Installation after the Won deal and completed work; Service reads it for intake/warranty, and Inventory links issued serials to it |

Price lists and quotation versions are owned by [Quotation Payment plan](../quotation-payment/PLAN.md). Inventory supplies item data and average-cost changes so Quotations can warn about thin margins; it must not become a second price-list editor. Full payable matching, job-profit reporting, and accounting sync remain in later Finance work.

#### 2. Connected workflow

~~~mermaid
flowchart LR
  A[Complaint from a supported channel] --> B[Find or create customer]
  B --> C[Open ticket and SLA clocks]
  C --> D[Assign city and skill engineer]
  D --> E[Schedule visit and inspect]
  E --> F{Part needed?}
  F -- Yes --> G[Request city stock]
  G --> H{Available and approved?}
  H -- No --> I[Waiting for part; SLA pause]
  H -- Yes --> J[Issue part to ticket; reduce stock]
  I --> K[Part arrives; resume SLA]
  K --> J
  F -- No --> L[Resolve with evidence]
  J --> L
  L --> M[Customer confirmation and feedback]
  M --> N[Close or reopen]
~~~

The common stage engine already planned for Leads holds the Complaints stage definitions. The Complaints module owns Ticket-specific validation, SLA state, and actions at each transition.

#### 3. Service and complaint workflow

##### Intake, stages, and assignment

- Accept a complaint from phone, WhatsApp, office visit, dealer, email, or a link in the customer's messages. Search by phone or name; preview system size, installation date, warranty status, and past tickets, then open the record for other authorized details. If the Person exists but is not yet a Customer, activate the Customer link on the same Person ID; create a new Person only when no identity match exists. Save the Customer before the Ticket.
- Require Customer, category, and description. Categories are inverter, panels, battery, net-metering, billing, monitoring, cleaning, and other; `Other` additionally requires a custom category label. Save city, customer type, priority, source, reporter, and linked installation when available.
- Use New → Assigned → Visit scheduled → Under inspection → Waiting for part → Resolved → Closed. Visit scheduled needs a customer-agreed time; Waiting for part records a stock request; Resolved needs work notes, photos, and a part list. **Proposed:** record an explicit empty part list when no parts were used.
- Assign by city and skill, showing each engineer's open work. Prefer senior engineers for Commercial and Industrial tickets. **Proposed fallback:** if no qualified engineer is available, keep the ticket in a visible assignment queue and alert the support head rather than silently assigning it.
- A visit sends confirmation and the shared meeting reminders. The engineer records attendance, inspection, findings, parts, next action, and outcome on the ticket timeline.

##### SLA clocks and escalation

Start separate first-response and resolution clocks at ticket creation. **Proposed stop rule:** stop the first-response clock when the response is logged and the resolution clock when the ticket reaches Resolved. Track active elapsed time, pauses, resumes, reason, actor, and timestamps. Pause in Waiting for part or while waiting for a customer reply/access; resume when the part arrives or the customer responds. The paused interval must not count toward a paused target. Stage changes and pause/resume events are audited.

The PDF's targets are **proposed defaults** until the client confirms them:

| Customer and priority | First response | Resolution |
| --- | --- | --- |
| Industrial critical/system down | 2 hours | 24 hours |
| Industrial high | 8 hours | 48 hours |
| Commercial critical/system down | 4 hours | 24 hours |
| Commercial high | 24 hours | 72 hours |
| Commercial normal | 48 hours | 5 days |
| Domestic high/system down | 24 hours | 72 hours |
| Domestic normal | 48 hours | 5 days |

At 75% of an applicable SLA, notify the engineer; at 100%, notify the support head and manager; at 150%, notify the Director. Send each threshold alert once per ticket/clock/threshold. Show remaining time, paused state, and breaches in the service queue and Director attention view. Working-time versus calendar-time counting, priority changes, and which clock triggers each escalation remain decisions.

##### Warranty, resolution, and follow-up

- Show supplier/customer warranty dates and relevant serial/install history. Out-of-warranty work needs a quotation and customer approval before chargeable repair or material issue.
- An engineer requests a part against the ticket. Inventory confirms city, item, serial if tracked, available quantity, and allowed issue; the resulting movement and cost appear on the ticket. Never let a ticket issue more than available.
- Resolution requires notes, photos, and part list, then sends a customer confirmation request. Closed follows Resolved and records root cause (installation, product fault, grid, customer use, other) plus brand/batch. The source calls Closed “customer confirmed” but also asks for confirmation around closure; the no-response path is still open.
- A “not resolved” reply or repeat issue within 14 days reopens the ticket and links it to the prior ticket. Closure requests service feedback; an unresolved answer alerts the support head and offers reopening. A closed ticket may create an Upsell lead for battery, cleaning, or extended warranty.
- Report open/breached tickets, average resolution by customer type/city/engineer, repeat issues, faults by brand/installer, feedback by engineer/category, parts used, and warranty claim cost.

#### 5. Records, screens, and access

| Record | Minimum planned content |
| --- | --- |
| Ticket and stage history | Person/customer, installation, city/type, category, priority, description/source, assigned engineer, stage, visits, notes/photos, root cause, brand/batch, previous/reopened link. |
| Installation link | Customer/Person, site, system size, install date, installed serials, and warranty end; maintained by Customer/project handover and read by Service/Inventory. |
| SLA policy and clock | Customer type/priority targets, start, active elapsed time, pause/resume intervals and reasons, first response, resolution, breach/escalation events. |
| Part request and ticket issue | Ticket, engineer, item/serial, city, quantity, approval, stock movement, cost snapshot, warranty/quote link. |
| Item and serial | Code, brand/model/category/unit, warranty, tracking, supplier, cost, lifecycle and movement history. |
| Stock ledger/reservation/transfer | City, item, quantity, reference, status, actor/time, source/destination, receipt and difference details. |
| Supplier/PO/GRN/count | Supplier terms/history, ordered and received lines, inspection/serials, count results, approval and adjustment links. |

Service screens: ticket intake and customer lookup; city/priority/SLA queue; ticket timeline and stage actions; engineer workload and visit calendar; part request and warranty/quote panel; support/Director breach views; service reports. Inventory screens: item/serial master; per-city stock and movement ledger; reservations; GRN and purchase orders; transfers in transit and receiving confirmation; low-stock/reorder queue; weekly counts; adjustment/write-off approvals.

Support works customer tickets, engineers work their assigned visits/tickets/parts, Store works stock/suppliers/movements, regional managers see and assign within their city, Finance sees approved cost/payment references, and Director sees all-city exceptions. Every request uses server-side role and city checks. Changes, approvals, exports, and stock movements keep immutable audit entries; operational events appear on ticket/item timelines.

#### 6. Delivery slices and acceptance checks

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Service foundation | Customer/installation lookup, ticket intake, categories, complaint stages, assignment, timeline | A caller can be found or created; incomplete tickets cannot save; city/skill assignment and stage history are visible. |
| B. SLA and visits | Configurable two-clock SLA, pause/resume, threshold alerts, visit booking and shared reminders | A Commercial critical test ticket breaches at its configured time, alerts support head/manager, and appears red on Director view; Waiting for part pauses and resumes without losing elapsed time. |
| C. Inventory foundation | Item/serial master, Excel opening-stock import with preview/errors, per-city ledger and balances | A receipt adds inspected stock; a job/ticket issue reduces the correct city balance and overissue is blocked, including simultaneous requests. |
| D. Stock operations | Returns, transfers, reservations, counts, adjustments, damage/write-off, low-stock alerts, suppliers and POs | A transfer stays in transit until receiving confirmation; differences are flagged; a below-minimum item produces a reorder task. |
| E. Service-parts connection | Ticket part request/issue, warranty, out-of-warranty quote approval, cost link | A ticket issue reduces available stock exactly once and shows the item/cost on the ticket; unpaid or unapproved work is blocked by the relevant gate. |
| F. Resolution and reports | Evidence, customer confirmation, reopening, feedback, root cause, reports | Missing notes/photos/part list block Resolved; “not resolved” or a repeat within 14 days reopens/links the ticket; fault and warranty-cost reports drill into source records. |

The source phase-5 gate is: a ticket issues a part and stock falls, while the SLA pauses and resumes correctly. Quotation and Messaging supply their existing quote, approval, delivery, and feedback services; the full Finance profit/payables reports come later.

#### 7. Decisions to settle

| Decision | Why it matters |
| --- | --- |
| SLA targets and time basis | Confirm the proposed target matrix, working/calendar hours, holidays, pause reasons, and priority changes. |
| SLA escalation clock | Confirm whether 75%/100%/150% thresholds apply to first response, resolution, or both. |
| Ticket closure | Decide whether customer confirmation is mandatory before Closed and what happens without a reply. This is ambiguous in the PDF. |
| Engineer assignment | Define skill tags, seniority, capacity, leave backup, and no-eligible-engineer fallback. |
| Warranty | Define warranty start/end evidence, serial/batch rules, who approves disputed or out-of-warranty work, and claim cost handling. |
| Stock reservation | Define whether Won reserves all package components, behavior on shortage, changes/cancellation, and city transfers for reserved stock. |
| Stock and procurement limits | Set city minimums, count cadence exceptions, adjustment/write-off/PO approval values, and transfer difference handling. |
| Opening stock | Confirm source Excel data, serial completeness, city mapping, and starting average cost. |
| Service catalog items | Confirm that service-category items are non-stock and how they appear on service quotations. |
| Supplier returns | Confirm credit-note creation/approval ownership between Inventory and Finance. |

All SLA targets, thresholds, and approval limits are configurable. Each ticket, part, and movement remains linked to the Person/customer, city, actor, and audit history.
