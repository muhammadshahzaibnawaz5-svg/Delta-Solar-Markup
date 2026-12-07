# Dashboards and reports module plan (draft)

**Sources:** [Dashboard requirements](REQUIREMENTS.md) DASH-01–03, [Admin requirements](../admin/REQUIREMENTS.md) SEC-01–02, PDF section 11, and build phase 7. Detailed phase context appears below; see [SPEC.md](SPEC.md) for behavior.

## Goal and boundary

Give each role useful cards/reports whose numbers reconcile to authorized source records. This module defines metric catalog, query/drill-down, filters, and exports; source modules own business records. Security, resilience, and client acceptance are planned in [Hardening plan](../hardening/PLAN.md).

## Role dashboard delivery and source hand-offs

| Role | Source modules to connect | Completion check |
| --- | --- | --- |
| Director | Lead, Finance, Service, Inventory, Performance, and needs-attention events. | All-city channel/funnel/value, collection/overdue, SLA, low-stock, score, and attention cards open authorized source lists. |
| Regional manager | Same operational sources plus HR workload, scoped to own city. | Own-city cards include workload, stale leads, overdue follow-ups, and tickets; API/drill-down/export cannot cross city. |
| Sales | Lead, Meeting, Reminder, Performance, and own-deal payment status. | Own lead-stage, today's meeting/follow-up, target, and score cards exclude another owner's records. |
| Marketing | Lead attribution, Campaign/spend, and sales-rated quality. | Channel/campaign lead, cost, quality, and conversion cards reconcile to campaign and lead records. |
| Support | Ticket/SLA and Feedback. | Open/breached, own queue, and feedback numbers open exact authorized ticket/feedback rows. |
| Engineer | Assigned Project/Job/Ticket/Visit and Inventory issue records. | Own jobs/tickets, today's visits, and parts issued by self open their original records. |
| Store | City Inventory/Procurement movements, thresholds, transfers, and receipts. | Stock, low-stock, in-transit, and pending-receipt cards reflect authoritative stock states. |
| Finance | Finance receivables, bills/payables, collection, job cost/profit, and commission records. | Ageing, due, collection, profit, and commission cards reconcile to Finance's authorized source views. |
| HR | Attendance, Leave, Employee, Workload, and permitted Performance aggregates. | Attendance/leave/headcount/scorecard panels respect field and individual-score restrictions. |

All nine role views share the same metric definition, reporting window, and role/city/owner filters as their source-list drill-down. A card, its list, and its authorized export must agree for the same user and as-of time.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Metric catalog | Versioned formulas, date/city/owner scope, exclusions, source list and refresh rule | Lead/enquiry, revenue/cash, SLA/stock/commission terms are unambiguous. |
| B. Role dashboards | Director, regional manager, Sales, Marketing, Support, Engineer, Store, Finance, HR | Director can see all cities; every other role sees only its authorized city/owner scope and source links. |
| C. Reports | Minimum Lead/marketing, activity, quote, service, stock, finance, HR families | Same filtered source rows reproduce each card/report value. |
| D. Export | Allowed row/field scope, filter preservation and audit | Export matches authorized list and logs actor/time/count. |
| E. Mobile/performance | Practical field layout and measured list/drill-down performance | Agreed devices/data volumes meet the recorded targets. |

## Minimum report delivery order

| Group | Source/metric work | Completion check |
| --- | --- | --- |
| Leads and acquisition cost | Lead, Channel/Campaign, spend, and customer type; cost-per-lead/sale policy. | Counts and costs group correctly by channel, campaign, city, and type. |
| Funnel and lost deals | Pipeline/stage history, owner, Won/Lost reason, competitor, price band. | Conversion and stage-duration definitions are versioned; grouped source deals reconcile. |
| Messaging and feedback | Message status/reply and Feedback moment/staff/city. | Rates and scores open their source messages/answers. |
| Meetings and reminders | Meeting event/outcome and Reminder due/completion. | Booked/held/missed and overdue counts open the events counted. |
| Quotations | Quote version/status/value and approved discount/person. | Sent/accepted/expired values and discounts do not silently double count versions. |
| Service | Ticket status, SLA clock, repeat fault, resolution time, customer type. | SLA and repeat reports use Service's recorded clock and source tickets. |
| Inventory and pricing | City stock/value, movements, shortages, transfers, write-offs, price history/margin. | Unconfirmed transit and restricted margin follow Inventory's state/access rules. |
| Finance | Invoice/credit/payment, supplier bill/payout, project cost, commission. | Ageing, collection, payable, profit, and commission totals match Finance source views. |
| HR and performance | Attendance, leave, open work, scorecard metric evidence. | Workload/scorecard report opens permitted source rows without exposing private fields or other individual scores. |

## Dependencies and decisions

All operational modules must supply stable source IDs and auditable states; Admin supplies access, Performance supplies score basis, Marketing supplies attribution. Agree conversion/attribution/revenue/SLA/stock/commission formulas, export grants, aggregate HR privacy, cache freshness, and measurable performance targets. The gate is every number opening its exact authorized source records.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Dashboards, reports, and hardening phase plan (draft)

Sources: [Dashboard requirements](REQUIREMENTS.md) DASH-01–03, [Admin requirements](../admin/REQUIREMENTS.md) SEC-01–02, [Foundation requirements](../foundation/REQUIREMENTS.md) DATA-01–04, [Hardening requirements](../hardening/REQUIREMENTS.md) NFR-01–07, the phase-7 completion gate, and acceptance scenarios 1–8; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 22–26 and 31–33. This phase integrates and verifies the modules already planned. Client configuration and acceptance criteria marked **proposed** remain open.

#### 2. Metric and drill-down contract

~~~mermaid
flowchart LR
  A[Lead, message, quote, ticket, stock, finance, HR records] --> B[Defined metrics and filters]
  B --> C[Role and city authorization]
  C --> D[Dashboard card or report]
  D --> E[Filtered source-record list]
  E --> F[Authorized source detail]
  D --> G[Authorized export with audit entry]
~~~

Maintain one definition for each metric: source records, included/excluded statuses, date field and Asia/Karachi window, city/customer-type/owner attribution, calculation, refresh behavior, and who may see it. Examples needing a single definition include lead count versus repeat enquiries, first-touch versus later campaign attribution, pipeline value versus contracted revenue versus collected cash, ticket SLA elapsed time excluding pauses, stock on-hand versus available/reserved/in-transit, and commission calculated versus payable/paid.

Every card/report count opens a filtered list that reproduces the number for the same user and filters. List rows open the original authorized record. A scorecard drill-down also shows its source rows and formula while redacting fields the viewer is not allowed to see. Filters, sorting, exports, and any cached totals use the same server-side scope. Show the metric's time window and last-updated time to avoid misleading comparisons.

#### 3. Role dashboards

| Role | Required panels and drill-downs |
| --- | --- |
| Director | All-city lead channels, pipeline funnel/value, revenue and collections/overdue, SLA breaches, low stock, team scores, and needs-attention list. |
| Regional manager | Own-city funnel and team workload, stale leads, overdue follow-ups, city tickets, and approvals within limits. |
| Sales | Own leads by stage, today's meetings and follow-ups, target and score, and payment status for own deals. |
| Marketing | Leads and cost by channel/campaign/post/city, lead quality, conversion to sale, and post/event attribution. |
| Support | Open/breached tickets, own queue, SLA position, repeat faults, and feedback. |
| Engineer | Own jobs/tickets, today's visits, and parts issued. |
| Store | Stock by city, shortages, transfers in transit, pending receipts, and stock-count differences. |
| Finance | Receivables ageing, top overdue customers, upcoming payables, collections, job profit, and commissions due/paid. |
| HR | Attendance today, leave, headcount, permitted workload data, and aggregate score information only where authorized. Individual scorecard visibility remains limited to the employee, their manager, and Director. |

The Director and regional manager can filter across their authorized cities/teams. A role panel must not reveal restricted phone/address, cost/margin, employee documents/location, or another employee's individual score merely because an aggregate is visible.

#### 4. Reports and exports

| Report family | Minimum views |
| --- | --- |
| Lead and marketing | Leads/cost by channel, campaign, city, customer type; cost per lead/sale; funnel/conversion by pipeline and salesperson; stage duration; lost reason, competitor, price band; post/event attribution and results. |
| Communication and activity | Message delivery/reply rates; feedback by moment/person/city; meetings booked/held/missed; overdue reminders. |
| Quotations | Sent/accepted/expired value, version and validity, discounts by person. |
| Service | Ticket volume, SLA compliance/breaches, repeats, resolution time by customer type/city/engineer, common faults and feedback. |
| Inventory and pricing | City stock quantity/value, movements, shortages, transfers, write-offs, price changes and margin where authorized. |
| Finance | Receivables age, collections, payables, job profit/margin, commissions due/paid. |
| HR and performance | Attendance, leave, workload, headcount, scorecards and trends with source drill-down. |

Authorized users can filter, sort, and export lists. Enforce export permission and row/field scope on the server, record actor/time/report/filters/row count in the audit log, and mask restricted fields in both the screen and export. **Proposed:** use the same query/filter definition for the displayed list and its export so they cannot disagree.
