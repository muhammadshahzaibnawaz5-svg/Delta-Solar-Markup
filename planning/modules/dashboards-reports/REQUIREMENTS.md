# Dashboards and reports requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially section 11 on pages 22–23 and the phase-7 gate on page 32. Original requirement IDs are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Role dashboards, report catalog, filtered drill-downs, authorized exports, and metric reconciliation.

## PDF role dashboard contract

| Role | Minimum panels from the PDF | Data boundary |
| --- | --- | --- |
| Director | Leads by channel and city; funnel by pipeline and pipeline value; collection and overdue; SLA breaches; low stock; team scores; needs-attention list. | All cities, subject to the same source-record and sensitive-field rules as the underlying modules. |
| Regional manager | Director's operational view for own city, plus team workload, stale leads, overdue follow-ups, and city tickets. | Own city; no cross-city drill-down or export. |
| Sales | Own leads by stage, today's meetings and follow-ups, own targets and score. | Own assigned work and authorized deal status. |
| Marketing | Leads and cost by channel/campaign, lead quality, conversion from lead to sale. | Marketing data and permitted campaign/lead attribution. |
| Support | Open/breached tickets, own queue, feedback scores. | Authorized customer/ticket records. |
| Engineer | Own jobs and tickets, today's visits, parts issued by self. | Assigned work and permitted stock issue evidence. |
| Store | Stock by city, low stock, transfers in transit, pending receipts. | Authorized city stock and supplier records. |
| Finance | Receivables age, payables due, collection, job profit, commissions. | Finance role/city/ownership and cost-field policy. |
| HR | Attendance today, leave, headcount, scorecards. | Employee data policy; individual scorecards remain visible only to the employee, their manager, and Director. |

Every displayed number opens the underlying authorized record list. That list supports filters and sorting; export is offered only to roles granted export. Card, list, source detail, and export must enforce the same row and field scope.

## PDF minimum report catalog

| Report family | Required measures and grouping |
| --- | --- |
| Leads and acquisition cost | Leads by channel, campaign, city, and customer type; cost per lead and cost per sale. |
| Funnel and conversion | Funnel/conversion by pipeline and salesperson; average time in each stage. |
| Lost deals | Lost deals by reason, competitor, and price band. |
| Messaging and feedback | Message delivery and reply rates; feedback scores by moment, person, and city. |
| Meetings and reminders | Meetings booked, held, and missed; reminders overdue. |
| Quotations | Quotation value sent, accepted, and expired; discounts by person. |
| Service | Ticket volume, SLA compliance, repeat faults, and resolution time by customer type. |
| Inventory and pricing | Stock by city and value, movements, shortages, transfers, write-offs, price changes, and authorized margin. |
| Finance | Receivables age, collections, payables, job profit, commissions. |
| HR and performance | Attendance, workload, scorecards. |

Each report needs a named metric definition, time window, source record links, filters/grouping, role scope, and the same authorized drill-down/export behavior as its dashboard card. Exact rate denominators, attribution, approval limits, export grants, and other business policies absent from the PDF remain open decisions rather than assumed values.

## Functional requirements

- **DASH-01 — Role views.** Provide Director (cross-city leads and funnel, pipeline value, revenue/collection, SLA, stock, scores, attention list), Regional manager (own-city funnel, team workload, stale leads, overdue follow-ups, and tickets), Sales (own leads, meetings, follow-ups, target/score), Marketing (channel/campaign cost, quality, conversion), Support (ticket queue/SLA/feedback), Engineer (jobs, visits, issued parts), Store (stock, shortages, transfers, receipts), Finance (ageing, payables, collection, profit, commissions), and HR (attendance, leave, headcount, scores) dashboards.
- **DASH-02 — Drill-down and exports.** Each metric opens the underlying filtered records. Authorized users can filter, sort, and export lists. Log exports.
- **DASH-03 — Minimum reports.** Leads and cost by channel/campaign/city/type; funnel/conversion and stage duration by pipeline/person; loss reason, competitor, and price band; message delivery/reply rates and feedback scores by moment/person/city; meetings booked/held/missed and overdue reminders; quote value sent/accepted/expired and discounts by person; ticket volume/SLA/repeats/resolution by customer type; stock/value/movements/transfers/write-offs and price/margin; receivables/collections/payables/profit/commissions; attendance/workload/scorecards.
- **SEC-02 — Enforcement.** Check authorization on the server for every request. Restrict phone/address to roles needing them; limit exports by role. Log all create/change/delete actions and exports with actor and time.

## Acceptance requirements

- **Scenario 5:** A Commercial critical ticket breaches at its configured SLA, alerts the support head, and appears red on the Director dashboard; Waiting for part pauses its clock.
- **Scenario 7:** A scorecard metric opens the underlying records used to calculate it.

**Module completion gate:** Role cards and reports reconcile to filtered source lists; exports contain only authorized rows and fields.

## Client decisions still open

- **Decision 8:** What commission rules apply to sales, dealers, and engineers?
- **Decision 9:** What budget, timeline, and user count govern the launch?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
