# Dashboards and reports module specification (draft)

**Sources:** [Dashboard requirements](REQUIREMENTS.md) DASH-01–03 and acceptance scenario 7, [Admin requirements](../admin/REQUIREMENTS.md) SEC-01–02, [Performance requirements](../performance/REQUIREMENTS.md) HR-04; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 21–23. Detailed phase context appears below. Testing/recovery is in [Hardening specification](../hardening/SPEC.md).

**Status:** Functional draft. Exact business formulas and export grants are open until approved in a metric catalog.

## Metric definition and drill-down contract

Every dashboard card and report measure uses a versioned definition. A definition must supply the following before its number is shown:

| Definition field | Required meaning |
| --- | --- |
| Identity and owner | Metric ID/name/version and domain owner responsible for its business meaning. |
| Source and inclusion | Authoritative entity/record IDs, included and excluded statuses, and correction/deletion handling. |
| Calculation | Aggregation or numerator/denominator, unit or PKR currency, and treatment of zero/missing data. Do not silently choose an unapproved rate formula. |
| Time and attribution | Asia/Karachi date field/window, city, owner, customer type, pipeline, campaign, and any relevant assignment/credit rule. |
| Scope and freshness | Permitted role/row/field scope, refresh/as-of time, and displayed lag for a cached result. |
| Evidence route | The query and filters that reproduce the displayed value as an authorized source-record list; each row opens permitted source detail. |

The same server policy and metric definition apply to card, count, report, drill-down, search, and export. A filtered card opens a list with the same period, grouping, status exclusions, city/owner scope, and as-of time. The list total reproduces the number; a role-limited export reproduces the permitted rows/fields. Cached totals cannot use a broader scope or stale definition. Distinguish People, unique Leads, and repeat Enquiries; open pipeline, contracted/invoiced value, and collected cash; paused SLA time and calendar time; and on-hand, available, reserved, and in-transit stock.

## Role dashboard contract

| Role | PDF minimum cards and action lists | Source and access rule |
| --- | --- | --- |
| Director | Leads by channel/city, pipeline funnel/value, collection/overdue, SLA breaches, low stock, team scores, needs-attention list. | Lead, Finance, Service, Inventory, Performance, and exception events across cities; each card opens authorized originals. |
| Regional manager | Director's own-city operational view plus team workload, stale leads, overdue follow-ups, and city tickets. | Same source families with server-enforced own-city scope; approvals remain within configured limits. |
| Sales | My leads by stage, today's meetings/follow-ups, my target and score. | Assigned Lead/Meeting/Reminder and own Performance data; own-deal payment status only where Finance grants it. |
| Marketing | Leads and cost by channel/campaign, lead quality, conversion from lead to sale. | Lead attribution, campaign/spend, sales quality and Won evidence under Marketing grants. |
| Support | Open and breached tickets, my queue, feedback scores. | Authorized Ticket/SLA and Feedback records; own queue uses assignment history. |
| Engineer | My jobs/tickets, today's visits, parts I issued. | Assigned Project/Ticket/Visit and Inventory issue records; no unrelated customer or stock access. |
| Store | Stock by city, low stock, transfers in transit, pending receipts. | Inventory/Procurement state for authorized cities; in-transit is separate from receiving-city on-hand. |
| Finance | Receivables age, payables due, collection, job profit, commissions. | Finance invoice/payment/bill/cost/commission projections with Finance role and cost-field rules. |
| HR | Attendance today, leave, headcount, scorecards. | HR/Performance records within approved scope; individual scores remain visible only to employee, their manager, and Director. |

The React view shows the authorized cards, active filters, reporting window, last refresh, and source-list link. FastAPI authorizes both aggregate and detail independently; a restricted individual cannot be inferred through an out-of-scope card or drill-down. Exact additional panels, Finance/HR aggregate visibility, and mixed Sales/Marketing grants are **open** beyond the PDF minimum.

## PDF minimum report catalog

| Report | Measures and grouping | Authoritative source and policy to settle |
| --- | --- | --- |
| Leads and acquisition cost | Leads by channel/campaign/city/customer type; cost per lead and cost per sale. | Lead/Channel/Campaign plus spend; unique-Lead denominator, attribution, spend period, and cost allocation **open**. |
| Funnel and conversion | Pipeline and salesperson funnel/conversion; average time in each stage. | Lead stage/owner history; conversion denominator and stage clock **open**. |
| Lost deals | Lost count/value by reason, competitor, and price band. | Lead Lost state/reason and deal value; band boundaries and reopened-deal treatment **open**. |
| Messages and feedback | Delivery/reply rates; feedback score by moment/person/city. | Message status/reply and Feedback answers; denominator and attribution **open**. |
| Meetings and reminders | Booked/held/missed meetings; overdue reminders. | Meeting outcome/time and Reminder due/completion; event-date and overdue policy **open**. |
| Quotations | Sent/accepted/expired value; discounts by person. | Quotation version/status, active price list, approval; version counting and value basis **open**. |
| Service | Ticket volume, SLA compliance, repeat faults, resolution time by customer type. | Service Ticket/SLA clock including approved pauses; reopen/repeat and time-window policies **open**. |
| Inventory and pricing | Stock by city/value, movements, shortages, transfers, write-offs, price changes/margin. | Inventory ledger, transfer state, price history; stock valuation and restricted margin policy **open**. |
| Finance | Receivables age, collections, payables, job profit, commissions. | Finance source projections and underlying invoice/payment/bill/cost/earning; ageing, revenue, and commission-due bases **open**. |
| HR and performance | Attendance, workload, scorecards. | HR attendance/leave and Performance metric evidence; individual-score and small-group privacy policy **open**. |

Every report shows its definition/version, date window, grouping, active filters, and as-of time. It supports authorized filtering/sorting and the exact source-list drill-down. Exports use the same row/field scope as the list and log actor, time, report/version, filters, row count, and file reference. Customer phone/address, cost/margin, private HR data, and individual scores are masked unless the user has the underlying grant.

### Report-list columns and filters

**Proposed implementation detail:** Every source list identifies the original record, its relevant business date, city, owner/assigned person, status, and source-detail link where those fields exist. It shows the amount, duration, score, or category actually used in that report, subject to the caller's field grants. A filter never widens the caller's server-side row scope. The proposed minimum report-specific columns/filters are:

| Report | Required filter/group choices | Source-list evidence shown to an authorized viewer |
| --- | --- | --- |
| Leads and acquisition cost | Period, channel, campaign, city, customer type. | Lead ID/source, attribution, owner/status; spend record and approved cost allocation for cost measures. |
| Funnel and conversion | Period, pipeline, stage, salesperson, city. | Lead ID, stage/owner transition dates, Won/Lost state and value used. |
| Lost deals | Period, pipeline, salesperson, reason, competitor, price band, city. | Lost Lead/deal ID, reason, competitor, value/band, Lost date. |
| Messages and feedback | Period, channel/status, feedback moment, staff person, city. | Message ID/status/reply time or Feedback answer/staff link used by the number. |
| Meetings and reminders | Period, owner, outcome/status, city. | Meeting ID/time/outcome or Reminder ID/due/completion used. |
| Quotations | Period, status, version policy, salesperson, city. | Quote ID/version/status/value, discount and approval link used. |
| Service | Period, customer type, city, ticket status/priority, engineer. | Ticket ID, SLA clock/pause/breach and repeat/resolution evidence. |
| Inventory and pricing | Period, city, item, movement type, transfer/receipt state. | Item/movement/transfer ID, quantity/value, price-change or authorized margin evidence. |
| Finance | Period, city, customer/supplier/project, due/payment status, customer type where relevant. | Invoice/payment/bill/cost/commission ID, dated amount/status and related source links. |
| HR and performance | Period, city, department, manager, authorized employee/team. | Attendance/workload/scorecard ID, calculation basis and only the permitted employee fields. |

These are minimum filter and evidence fields, not a grant to reveal every listed column to every role. The metric catalog decides the exact date field, denominator, correction treatment, and version for each figure; the Admin policy decides who may read or export each field.

## Screens, acceptance, and open decisions

React provides mobile-usable role cards, report filters/sort, source-list drill-down, and export controls only where granted. FastAPI runs scope-aware metric, list, detail, and export queries; PostgreSQL read models/caches are allowed only when values reconcile to the authoritative records and refresh lag is shown.

| Acceptance check | Expected result |
| --- | --- |
| Director opens a cross-city card and its report. | Card, filtered source list, and permitted export reconcile under the same metric version and as-of time. |
| Regional manager changes a city filter or calls a source-list/export endpoint directly. | Results stay within the manager's city; no other-city count or row is exposed. |
| Sales opens another person's score or Finance margin through a dashboard/report URL. | Server denies or masks the restricted record and aggregate route. |
| A scorecard number or SLA breach card is clicked. | Exact contributing rows and calculation basis open with authorized fields; Service pause state is preserved. |
| A report is exported. | Only authorized rows/columns are present, and the export has an audit entry. |

**Open:** conversion/attribution/revenue/stock/SLA/commission formulas, report owner/version approval, export grants, HR aggregate privacy, cache freshness, date-window conventions, and measured performance targets. These values are not supplied by the PDF and must be approved before a production metric is published.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Dashboards, reports, and hardening specification (draft)

**Document role:** Phase-level integration reference. The standalone module files are [Dashboards and reports](SPEC.md) and [Hardening](../hardening/SPEC.md).

**Status:** Phase-7 functional and acceptance specification for discussion. This expands [Dashboards Reports plan](PLAN.md). It does not mean the product has been built or accepted, and open metric/security targets are not production policy.

**Sources:** [Dashboard requirements](REQUIREMENTS.md) DASH-01–03, [Admin requirements](../admin/REQUIREMENTS.md) SEC-01–02, [Foundation requirements](../foundation/REQUIREMENTS.md) DATA-01–04, [Hardening requirements](../hardening/REQUIREMENTS.md) NFR-01–07 and TECH-01–04, build phase 7, and acceptance scenarios 1–8; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 20–26 and 31–33.

**Decision labels:** **Required** comes from the source or confirmed client decisions. **Proposed** is a design choice for review. **Open** requires client or deployment agreement. React, FastAPI, PostgreSQL, and Contabo VM hosting are confirmed; versions, sizes, and operational topology remain open.

#### 2. Metric catalog and reconciliation contract

Maintain one versioned definition for each dashboard card and report measure. A definition records metric ID/name, business meaning, owner, source entities, included/excluded statuses, numerator/denominator or aggregation, date field and Asia/Karachi reporting window, city/owner/customer-type/campaign attribution, currency/unit, treatment of missing/corrected records, refresh time, permitted roles, source-list query, and examples. Show the selected window and last refresh on screen/export. Do not use a cached total with a different permission scope from its drill-down.

| Metric family | Required distinction or policy to settle |
| --- | --- |
| Leads and conversion | Distinguish unique People, unique Leads/opportunities, and Enquiries. Repeat enquiries on the same opportunity do not inflate Lead count. Define conversion denominator, Won date, reopened Lost handling, and unassigned/review/spam exclusions. |
| Marketing cost | Define first-touch versus later-touch/post/event credit, spend period, shared-campaign allocation, cost-per-lead/sale denominator, and revenue basis. Manual and imported spend cannot double count. |
| Pipeline and revenue | Separate open pipeline value, accepted/contracted value, invoiced/recognized revenue, and collected cash. Define stage-duration clock and version/cancellation handling. |
| Messages and meetings | Define send/delivery/reply denominator and provider status window; meetings booked/held/missed by event date/outcome; reminders overdue from source due time and completion. |
| Quotation | Count one active version or all versions per named report; separate sent, accepted, and expired value; exclude superseded quotes from current pipeline value. Exact reporting rule is **open**. |
| Service SLA | Use Service's recorded clock, excluding approved pause intervals; separate open, breached, resolved, closed, and repeat Tickets. Define first-response/resolution window and reopening treatment. |
| Stock | Separate on-hand, reserved, available, and in-transit by city; value uses Inventory's approved cost basis. Never count an unconfirmed transfer in the receiving city's on-hand. |
| Finance and HR | Separate receivable age, cash collection, payables, job profit, and calculated/payable/paid commission. Scorecard measures use HR's configured target/weight/source set and exclude work outside the person's control. |

**Required:** Every displayed number opens a filtered list of the exact authorized source records used. That list and any export must reproduce the number under the same filters and as-of time, subject to field masking. A list row opens the original authorized detail. A scorecard drill-down shows the formula and contributing rows without exposing restricted data. **Proposed:** use a common server-side metric query/definition for card, report, drill-down, and export; exact query/materialization design is open.

#### 3. Role dashboards and action lists

| Role | Minimum panels and drill-down |
| --- | --- |
| Director | All-city Lead channel/funnel and pipeline value; contracted/collected/overdue money; SLA breaches; low stock; team scores; needs-attention list. |
| Regional manager | Own-city funnel, team workload, stale Leads, overdue follow-ups, Tickets, and approvals within configured limits. |
| Sales | Own Leads by stage, today's meetings/follow-ups, target/score, and payment status for own deals. |
| Marketing | Leads/cost by channel, campaign, post, event and city; lead quality; conversion and results. |
| Support | Open/breached Tickets, own queue, SLA position, repeats, and feedback. |
| Engineer | Assigned jobs/Tickets, today's visits, and parts issued by self. |
| Store | City stock, low-stock items, transfers in transit, receipts, stock-count differences. |
| Finance | Receivables age, top overdue accounts, upcoming payables, collection versus target, job profit, and commissions due/paid. |
| HR | Attendance, leave, headcount, workload, and permitted scores/aggregates. Individual scores remain visible only to employee, their manager, and Director. |

Director may filter across cities; a Regional manager is limited to their city. User-specific cards use the authorized owner/assignment scope. A role may see an aggregate only if the aggregate itself is approved and cannot reveal restricted individuals through small groups or drill-down. **Open:** exact aggregate-score visibility for HR, suppressed small-group rules, and approval of each role's panel/action list.

#### 4. Minimum report catalog

| Family | Required views |
| --- | --- |
| Lead and marketing | Leads/cost by channel, campaign, post/event, city and customer type; cost per lead/sale; funnel/conversion by pipeline and salesperson; stage duration; loss reason, competitor, price band; content/event results. |
| Communication and activity | Message delivery/reply rates, feedback by moment/person/city, meetings booked/held/missed, overdue reminders. |
| Quotation | Sent/accepted/expired value, version/validity, discounts by person and approval state. |
| Service | Ticket volume, SLA compliance/breaches, repeat faults, resolution by customer type/city/engineer, feedback, parts and warranty cost. |
| Inventory and pricing | City stock quantity/value, movements, transfers, shortages, write-offs, price changes and authorized margin. |
| Finance | Receivables ageing, collections, payables, weekly/city cash view, job profit, commissions due/paid. |
| HR and performance | Attendance, leave, headcount/workload, scorecards/trends and source drill-down. |

Every report supports permitted filters and sorting, shows metric definition/version and time window, and has a source-list route. Export is available only where the role is allowed. An export records actor, time, report/definition version, filters, row count, and file reference in the immutable audit. Apply the same row and field scope to dashboard, report, drill-down, API response, and export.
