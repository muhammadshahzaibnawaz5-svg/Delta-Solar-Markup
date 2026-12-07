# Complaints module requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Own Complaint Tickets from intake through assignment, visits, SLA clocks, parts/warranty, resolution, closure, reopening, and reports. [Service](../service/REQUIREMENTS.md) owns the separate post-warranty OMN workflow; [Inventory](../inventory/REQUIREMENTS.md) owns stock posting.

## Functional requirements

- **CORE-03 — Customer-type workflow.** Route leads to Domestic, Commercial, Industrial, or Upsell pipelines; handle Complaints with the same configurable workflow engine. A record has one current pipeline and one current stage at a time.

### 6. Complaints and Ticket workflow

- **SERV-01 — Ticket intake.** Accept phone, WhatsApp, office visit, dealer, email, and a link in the customer's messages. Search by phone or name and display system size, installation date, warranty status, and past tickets. Require a Customer, category, and description before saving a Ticket; create/link the Customer first if the caller is unknown. Source categories: inverter, panels, battery, net-metering, billing, monitoring, cleaning, other.
- **SERV-02 — SLA.** Start first-response and resolution clocks at ticket creation. Pause at Waiting for part or when waiting for customer reply/access; resume on part arrival or customer reply; log every pause/resume. Make targets configurable. The following are **proposed defaults**:

| Customer and priority | First response | Resolution |
| --- | --- | --- |
| Industrial critical/system down | 2 hours | 24 hours |
| Industrial high | 8 hours | 48 hours |
| Commercial critical/system down | 4 hours | 24 hours |
| Commercial high | 24 hours | 72 hours |
| Commercial normal | 48 hours | 5 days |
| Domestic high/system down | 24 hours | 72 hours |
| Domestic normal | 48 hours | 5 days |

- **SERV-03 — Assignment and visits.** Assign by city and skill; prioritize senior engineers for Commercial/Industrial. Show workload before assignment. Visits send confirmation and the standard reminders.
- **SERV-04 — Parts and warranty.** Request/issue parts against a ticket from city stock, block issue above available quantity, and include parts in ticket/job cost. Show warranty status. Out-of-warranty work requires a quotation and customer approval.
- **SERV-05 — Escalation and closure.** Notify engineer at 75% of SLA, support head and manager at 100%, and Director at 150%. Resolution requires notes, photos, and a part list and sends a customer confirmation request. Closure is allowed only after Resolved; the Complaints stage definition describes Closed as customer-confirmed. Record that confirmation and confirm the policy for customers who do not reply before final configuration. Reopen on a customer "not resolved" reply or repeat issue within 14 days, linking the previous ticket. Capture root cause (installation, product fault, grid, customer use, other) and brand/batch. Closure may create an Upsell lead.
- **SERV-06 — Reporting.** Report open/breached tickets, average resolution by type/city/engineer, repeat tickets, common faults by brand/installer, feedback by engineer/category, parts consumption, and warranty claim cost.

**CLIENT-SERV-01 — Shared-intake Complaint handoff (2 December 2026).** Accept Complaint-classified enquiries from any configured shared intake channel, including TikTok, Facebook, and Instagram, in addition to the channels in SERV-01. Preserve Person, city, source channel/campaign, and intake receipt reference on the Ticket. Apply SERV-01's Customer, category, and description requirements; incomplete handoffs wait visibly for Complaints review/completion. Reprocessing one intake receipt must not create a second Ticket.

**CLIENT-SERV-03 — Complaint intake rule boundary (2 December 2026).** A Complaint uses the shared intake's source capture, phone/name normalization, Person matching, city validation, duplicate-receipt protection, and retry/review handling before the Complaints module creates a Ticket. Preserve the original channel/campaign/ad/form attribution and append later contacts rather than overwriting it. Complaint intent must reach Complaints even when the source channel is normally used for sales; it must not become a Domestic sales Lead through the unknown-sales-type default. Sales round-robin ownership, the sales 15-minute first-call clock, sales call task, and sales welcome message do not replace Complaint engineer assignment, Ticket SLA, and ticket-opened message. The PDF's common intake and Complaint rules need this explicit boundary.

**CLIENT-SERV-04 — Complaint review and repeat-contact rules (2 December 2026).** Keep a visible source receipt and review reason when the shared intake's identity, phone, city, or spam checks prevent a safe Complaints handoff. For direct Complaint intake, an agent may find and verify a Customer by phone **or name**; the PDF does not make phone a separate required Ticket field. After a safe handoff, missing Ticket category or description remains in Complaints' incomplete-Ticket review; do not create a valid Ticket or start its SLA until required fields are completed. Replaying the same receipt returns its previous review/Ticket outcome. A new contact from the same Person is not automatically the same fault: retain contact history and decide whether it updates an open Ticket, reopens a recent Ticket, or creates a linked new Ticket under an approved repeat policy. Review-queue ownership, handoff timing, direct-intake identity proof, and the repeat decision rule are open.

**CLIENT-SERV-05 — Complaint action roles (2 December 2026).** Carry the PDF's role baseline into Complaints: an authorized intake agent searches/links the Customer and opens the Ticket; an engineer or authorized agent can schedule a customer-agreed visit; Support works permitted Tickets, notes, and visits; an Engineer works assigned Ticket status, notes, photos, and part issue; a Regional manager assigns Tickets in their city; Admin configures the workflow and SLA rules. Every action is checked against role, city, assignment, and field permissions on the server and audited. Confirm whether the PDF's "agent" maps to Support, and define who may change priority/category, reassign, resolve, close, reopen, override city/skill, and approve disputed warranty or chargeable work before these permissions are activated.

**CLIENT-SERV-06 — Complaint lookup and custom category (2 December 2026).** The customer search result/selection view shows the matched Customer and, where available, system size, installation date, warranty status, and past-ticket summary. Opening that Customer or Ticket reveals the other authorized details and full history; do not crowd the initial search result with the whole profile. Alongside the PDF's categories, allow `Other` with a required free-text custom category label so a fault outside the list can still be recorded. This label is separate from the Ticket description, saved with the Ticket, searchable/reportable as Other plus its entered label, and subject to the same access/audit rules. This custom-entry behavior is a client clarification beyond the PDF's category list.

#### Complaints stage path

New → Assigned → Visit scheduled → Under inspection → Waiting for part → Resolved → Closed. The service rules and SLA clocks are defined in section 6.

| Stage | Meaning |
| --- | --- |
| New | Logged from any supported Complaint channel, including phone, WhatsApp, office visit, dealer, email, or a link in the customer's messages |
| Assigned | Engineer or team chosen |
| Visit scheduled | Date and time agreed with the customer |
| Under inspection | Engineer on site |
| Waiting for part | Part requested from stock; SLA clock paused |
| Resolved | Work completed with notes and photos |
| Closed | Customer confirmed; feedback requested. The no-response closure policy requires client confirmation. |

## Acceptance requirements

- **Scenario 5:** A Commercial critical ticket breaches at its configured SLA, alerts the support head, and appears red on the Director dashboard; Waiting for part pauses its clock.
- **Client extension check:** A Complaint-classified enquiry from a configured online channel reaches one Complaint Ticket or a visible incomplete-Ticket review state with its source attribution. Replaying the same receipt does not duplicate the Ticket.
- **Complaint intake/role check:** A Complaint from a sales-capable channel follows common identity/source checks but creates no sales Lead, sales call task, or sales welcome event. Missing identity/city and missing Ticket details remain visible in their respective review states; a valid Ticket starts Complaint SLA clocks and emits one ticket-opened event. An authorized agent can schedule a visit, while an unauthorized role or other-city user cannot change the Ticket.
- **Repeat/priority check:** Replayed receipts do not duplicate Tickets; a second contact about a fault is retained for the approved same/open/reopened/new-linked-Ticket rule. The selected customer type and priority resolve to an approved SLA policy, with response evidence and message/closure timing visible for review.
- **Lookup/category check:** Search by name and by phone; the selection view shows system size, installation date, warranty status, and past-ticket summary, while the opened record shows its other authorized details. Saving is blocked without Customer, category, or description. `Other` cannot save without a custom category label, and that label remains linked to the Ticket.

**Module completion gate:** A Commercial critical Ticket breaches and alerts correctly; Waiting for part pauses/resumes its clock.

## Client decisions still open

- **Decision 5:** What SLA targets and working hours apply by customer type and priority?
- **Decision 10:** For a Resolved ticket, is customer confirmation required before Closed, and what happens when the customer does not reply? The source's stage definition says Closed means customer-confirmed, while its closure and ticket-closed message rules leave the timing of confirmation unclear.
- **Complaint intake boundary:** Who owns missing-phone/unknown-city/ambiguous-match review before Service handoff, and when does Service own an incomplete Ticket? Which normalization, source-history, and repeat-contact details must appear on the Ticket timeline?
- **Complaint roles:** Does the PDF's "agent" mean Support? Which roles may create/link a Customer, change category/priority, schedule or reschedule a visit, assign/reassign, resolve, close, reopen, and override city/skill or warranty decisions?
- **Priority and response proof:** How is Critical/High/Normal selected from the reported fault and system-down evidence? Who may override it? What customer contact stops the first-response clock, and do automated ticket-opened messages count? Confirm pause scope, working/calendar time, and missing customer-type/priority combinations.
- **Repeat and message sequence:** When does a repeat contact update an open Ticket, reopen the same Ticket, or create a linked new Ticket, and what happens to its clocks? Decide whether confirmation is requested at Resolved or in the PDF's ticket-closed message, when feedback is requested, and what happens after no customer reply.

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
