# KPI and scorecards requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Role targets and measures, weighted scores, source drill-down, visibility, and manager review.

## Functional requirements

- **HR-03 — Role KPIs.** Provide configurable targets and measures for sales (leads handled, first response, calls, meetings, conversion, deals won and value, overdue follow-ups, stale leads, feedback), key accounts (Industrial/Commercial pipeline value, proposals, wins, cycle time), marketing (leads by channel, cost per lead, cost per sale, sales-rated lead quality), support (tickets logged, first response, closures, reopen rate, feedback), engineers (on-time installations, resolved tickets, SLA breaches, repeat faults, material wastage, feedback), store (stock accuracy, timely receipts and issues, low-stock misses), finance (collections, overdue amount, invoice/payment entry speed), and all staff (attendance, on-time and overdue tasks).
- **HR-04 — Scorecards.** Each measure has a role-specific target, weight, and 0–100 score; overall score is weighted and displayed as a number with **required bands:** green ≥80, amber ≥60 and <80, red <60. Show weekly/monthly trend and compare with team/city averages. Every displayed number opens its contributing authorized records and calculation basis; score only work a person controlled. Visibility is limited to the employee, their manager, and Director.
- **HR-05 — Review and workload.** Generate a monthly scorecard on the 1st for every person; allow manager comments/actions and create a review task for repeated red results. Show each person's open leads, tasks, tickets, and jobs so managers can rebalance work, and compare headcount with workload by city/department to support hiring decisions. Commission and bonus calculations may read scorecards in Phase 2.
- **DASH-02 — Drill-down and exports.** Each metric opens the underlying filtered records. Authorized users can filter, sort, and export lists. Log exports.

## Acceptance requirements

- **Scenario 7:** A scorecard metric opens the underlying records used to calculate it.

**Module completion gate:** Every score opens its underlying authorized source records and excludes work outside the person's control.

## Client decisions still open

- **Decision 8:** What commission rules apply to sales, dealers, and engineers?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
