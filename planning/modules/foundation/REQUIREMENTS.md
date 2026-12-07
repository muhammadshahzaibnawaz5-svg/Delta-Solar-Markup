# Foundation requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Stable Person identity, supported cities, audit base, imports, and the shared operating controls for all later modules.

## Functional requirements

- **CORE-01 — One person record.** Keep one person record from first enquiry through customer conversion, installation, service, and upsell. Conversion must retain history and must not require re-entry of person details. A person may have linked leads, projects, tickets, invoices, and feedback.
- **CORE-04 — City scope.** Tag records with Lahore, Karachi, or Islamabad. City controls assignment, access, stock, and reporting. Unrecognized cities enter a review queue.
- **CORE-06 — Traceability.** Log state changes and all creates, updates, and deletes with actor, time, entity, old value, and new value in an immutable audit log. Show operational events in the relevant record timeline.
- **DATA-01 — Core entities.** Model Person (lead/customer identity and consent), Lead, Channel/Campaign/Post/Event attribution, Meeting, Task/Reminder, Message, Feedback, Quotation/Line, Price List, Payment Term/Milestone, Customer/Installation, Ticket, Item, Stock/Movement, Supplier/Purchase Order, Invoice/Payment/Bill/Expense/Commission, Employee/Attendance/Leave/KPI/Scorecard, and Audit Entry. Link every operational record back to the person, lead/customer, project, ticket, city, and actor where relevant.
- **NFR-01.** Deliver a web app usable on mobile by field sales and engineers.
- **NFR-02.** Require strong passwords, server-side role checks, session limits, and optional two-step login.
- **NFR-03.** Encrypt customer data in transit and at rest; back up daily, test restores, and define a retention rule.
- **NFR-05.** Use Asia/Karachi time and PKR currency. English is initial UI language; support Urdu messages and make screens ready for later Urdu localization.
- **NFR-06.** Import existing Excel leads, customers, stock, and employees with preview and error report.
- **NFR-07.** Keep the audit log immutable and maintain separate development, test, and production environments.
- **TECH-01 — Frontend.** Build the CRM web frontend with React.
- **TECH-02 — Backend.** Build the application API and business logic with FastAPI.
- **TECH-03 — Database.** Use PostgreSQL as the CRM's primary database.
- **TECH-04 — Hosting.** Deploy the CRM on a Contabo virtual machine. The VM must support the security, environment separation, backup, and restore requirements above.

## PDF data-model contract (DATA-01)

The following are the source PDF's 17 entity groups, their stated key data, and their stated connections. A slash denotes a related record family, not a requirement to put every field in one database table. Detailed business rules belong to the linked module specifications; the shared ID and link contract is defined in [Foundation specification](SPEC.md).

| Entity group | Key data named in PDF | Connected to |
| --- | --- | --- |
| 1. Person (lead/customer) | Name, phone, email, city, language, consent, type | Leads, meetings, tickets, invoices |
| 2. Lead | Pipeline, stage, temperature, owner, channel, campaign, value, next follow-up, loss reason | Person, owner, quotations |
| 3. Channel/campaign | Channel, campaign, ad set, ad, form ID, cost | Leads |
| 4. Meeting | Type, time, place, attendees, outcome | Lead or ticket |
| 5. Task/reminder | Title, owner, due time, remind-on time, status, linked record | Any relevant record |
| 6. Message | Template, channel, status, time, direction | Person, lead, ticket |
| 7. Feedback | Moment, score, comment, staff member | Person, lead, ticket |
| 8. Quotation/lines | Version, price list, lines, discount, terms, status | Lead |
| 9. Payment term/milestone | Template, label, percentage, trigger, due date, status | Quotation, project |
| 10. Customer/installation | Site, system size, install date, warranty end | Person |
| 11. Ticket | Category, priority, SLA clocks, engineer, parts, status | Customer, installation |
| 12. Item/price list | Code, category, cost, price by list, minimum price | Stock, quotation lines |
| 13. Stock/movement | City, quantity, serials, reference | Item, job, ticket, supplier |
| 14. Supplier/purchase order | Terms, prices, delivery | Items, receipts, bills |
| 15. Invoice/payment/bill/expense/commission | Amounts, dates, status | Project, customer, supplier, employee |
| 16. Employee/attendance/leave/KPI/scorecard | Role, city, manager, targets | Users, tasks, deals |
| 17. Audit entry | User, time, entity, old value, new value | Every business entity |

**Acceptance of the data model:** Every owning module must preserve the applicable fields and stable links above, expose its source record to authorized drill-down, and retain history through conversion, correction, reassignment, and retries. A cross-module report must use those links rather than copying a name, phone, or display label as identity. Where the PDF leaves cardinality, data type, or lifecycle unspecified, the [specification](SPEC.md) marks the design choice as proposed or open.

## Acceptance requirements

- **Scenario 1:** A valid Meta and TikTok submission each becomes a correctly assigned city lead within 1 minute and receives one welcome message within 1 minute during permitted sending hours; an overnight welcome queues until 08:00. Repeating a phone number for the same opportunity adds an activity without creating another person/lead; a genuinely new opportunity after Won or Lost gets a new Lead linked to the same Person.

**Module completion gate:** A manager imports Leads with preview/error reporting and filters the resulting records by city.

## Client decisions still open

- **Decision 9:** What budget, timeline, and user count govern the launch?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
