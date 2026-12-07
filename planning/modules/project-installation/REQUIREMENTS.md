# Project, handover, and installation requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Won-to-Project handover, scheduling, materials link, as-built Installation, warranty, and stage evidence.

## Functional requirements

- **CORE-01 — One person record.** Keep one person record from first enquiry through customer conversion, installation, service, and upsell. Conversion must retain history and must not require re-entry of person details. A person may have linked leads, projects, tickets, invoices, and feedback.
- **PIPE-04.** A Won lead retains its person record, creates or activates the linked customer record, and triggers the relevant handover and payment/installation workflow.
- **INV-03 — Replenishment.** Alert store keeper below city minimum and create a reorder task for procurement/Director. Suggest quantity from recent consumption and open quotations. Reserve stock on a won quotation. Schedule weekly city stock counts; differences become reasoned adjustments.
- **QUOTE-03 — Won-deal schedule.** Generate milestones from the chosen template and tie them to project stages. Completing a stage makes its milestone due and creates an invoice. Send invoice/payment details; record payment method, date, reference, and proof; close paid milestone and send receipt. Show total contract, paid, due, and overdue on the customer profile. Escalate overdue milestones to owner/finance, then manager/Director after configurable intervals.
- **QUOTE-04 — Controls.** Special terms require Director approval and a special marker. Do not schedule installation until the advance is recorded. Do not issue milestone material before payment unless a manager overrides with a reason. Refunds, cancellations, and credit notes need approval and retain original-invoice links. Enforce dealer credit limits at order time and block new dealer orders when the dealer account is overdue.
- **MSG-07 — Templates.** Provide configurable messages for welcome, Contacted, survey/visit scheduled and done, quotation/proposal sent and no-reply follow-up, Negotiation, Won, installation scheduled/done, Lost, upsell offer, ticket opened/status/closed, and payment due/overdue. Include quotation validity, terms, acceptance link, meeting preparation, receipt, warranty details, and expected response time as applicable. Escalate unpaid payment-due or overdue messages to a call task for the owner.
- **MSG-08 — Feedback.** Capture feedback after first survey/meeting (1–5 stars and comment), installation (1–5 stars, on-time/tidy answers, comment), ticket closure (resolved yes/no, 1–5 stars, comment), Lost (reason and comment), and 90 days after installation (0–10 recommendation score and comment). Link answers to person, stage, and staff member; show average scores by staff member, team, and city. Poor first-meeting feedback creates a manager alert/callback; poor installation feedback creates a ticket and alerts technical head; unresolved ticket feedback offers reopening and alerts support head. Scores of 9–10 at 90 days can prompt a referral; low scores prompt support follow-up.
- **DATA-01 — Core entities.** Model Person (lead/customer identity and consent), Lead, Channel/Campaign/Post/Event attribution, Meeting, Task/Reminder, Message, Feedback, Quotation/Line, Price List, Payment Term/Milestone, Customer/Installation, Ticket, Item, Stock/Movement, Supplier/Purchase Order, Invoice/Payment/Bill/Expense/Commission, Employee/Attendance/Leave/KPI/Scorecard, and Audit Entry. Link every operational record back to the person, lead/customer, project, ticket, city, and actor where relevant.

### Source stage gates

| Path | Entry evidence |
| --- | --- |
| Domestic Won | Advance payment recorded. |
| Commercial Won | Signed agreement and recorded advance. |
| Industrial Contract | Signed contract and advance; handover and milestone schedule follow. |

The manager-approved Won path in QUOTE-01 and the stage-specific advance gates require the client decision already identified in the master requirements. Actual advance is always required before installation scheduling.

## Acceptance requirements

- **Scenario 3:** A quotation uses only active list prices; an above-limit discount enters approval. A Won Industrial deal creates payment milestones, and installation cannot be scheduled before the advance is recorded.

**Module completion gate:** One Project and milestone schedule are linked to the accepted deal, and installation cannot be booked before recorded advance.

## Client decisions still open

- **Decision 3:** What are the discount and price-change approval limits per role, including below-minimum prices?
- **Decision 4:** Which payment-term templates, instalment plans, and financing partners actually apply?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
