# Customer profile and conversion requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

One Customer link under the existing Person, preserved Lead history, and authorized linked-record profile.

## Functional requirements

- **CORE-01 — One person record.** Keep one person record from first enquiry through customer conversion, installation, service, and upsell. Conversion must retain history and must not require re-entry of person details. A person may have linked leads, projects, tickets, invoices, and feedback.
- **PIPE-04.** A Won lead retains its person record, creates or activates the linked customer record, and triggers the relevant handover and payment/installation workflow.
- **WORK-01 — Profile.** Show identity, phone, city, type, channel/campaign, owner, stage, temperature, next follow-up, value, chronological timeline, meetings, tasks, notes, files, quotation versions, payment milestones, and feedback. Notes show author/time and may be pinned. Files include bills, site photos, surveys, quotes, and contracts.
- **SERV-01 — Ticket intake.** Accept phone, WhatsApp, office, dealer, email, and customer-message links. Search by phone/name and display installation size/date, warranty, and ticket history. Require a customer, category, and description; create a customer first if the caller is unknown. Categories: inverter, panels, battery, net-metering, billing, monitoring, cleaning, other.
- **DATA-01 — Core entities.** Model Person (lead/customer identity and consent), Lead, Channel/Campaign/Post/Event attribution, Meeting, Task/Reminder, Message, Feedback, Quotation/Line, Price List, Payment Term/Milestone, Customer/Installation, Ticket, Item, Stock/Movement, Supplier/Purchase Order, Invoice/Payment/Bill/Expense/Commission, Employee/Attendance/Leave/KPI/Scorecard, and Audit Entry. Link every operational record back to the person, lead/customer, project, ticket, city, and actor where relevant.
- **UPS-01.** Create an Upsell lead from an existing customer automatically or by staff. Candidate triggers include battery needs from outages, extra panels, cleaning contract after 6 months, and warranty/AMC expiry.

## Acceptance requirements

- **Scenario 1:** A valid Meta and TikTok submission each becomes a correctly assigned city lead within 1 minute and receives one welcome message within 1 minute during permitted sending hours; an overnight welcome queues until 08:00. Repeating a phone number for the same opportunity adds an activity without creating another person/lead; a genuinely new opportunity after Won or Lost gets a new Lead linked to the same Person.
- **Scenario 3:** A quotation uses only active list prices; an above-limit discount enters approval. A Won Industrial deal creates payment milestones, and installation cannot be scheduled before the advance is recorded.

**Module completion gate:** Won activates one Customer on the same Person; a later new opportunity creates another Lead without losing history.

## Client decisions still open

- **Decision 10:** For a Resolved ticket, is customer confirmation required before Closed, and what happens when the customer does not reply? The source's stage definition says Closed means customer-confirmed, while its closure and ticket-closed message rules leave the timing of confirmation unclear.

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
