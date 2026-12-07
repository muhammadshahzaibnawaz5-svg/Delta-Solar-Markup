# KPI and performance module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) HR-03–05 and build phase 6; [Finance/HR/Performance phase plan](../finance/PLAN.md). Detailed behavior: [SPEC.md](SPEC.md).

## Goal and boundary

Calculate transparent role-specific KPI scores from CRM source work, show trend/comparison, and support monthly manager review. Source modules own Leads, tasks, Tickets, installations, stock, collections, and feedback; this module owns metric definition/version, score, and review evidence.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Source catalog | Role measures, source links, exclusions and 0–100 formula | Unassigned/uncontrolled work is excluded from an employee score. |
| B. Targets/weights | Versioned role settings and required green/amber/red bands | Overall score reproduces weighted contributing measures and applies green ≥80, amber ≥60 and <80, red <60. |
| C. Generation/trends | Weekly/monthly trend, team/city averages, and scorecard on 1st for every person | A late correction follows agreed revision policy, not silent overwrite. |
| D. Review | Manager comments/actions, repeated-red task | Authorized manager can act; unrelated employee cannot see score. |
| E. Drill-down | Each measure opens formula and source rows | Source list reconciles to displayed score under field masking. |

## Dependencies and decisions

HR supplies Employee/manager/leave context; all operational modules supply source facts; Dashboards displays authorized aggregates. Set role formulas, windows, targets/weights, missing-data/leave rules, repeated-red threshold, historical recalculation, aggregate privacy, and the optional Phase-2 commission/bonus link. The phase-6 gate is Director collection/profit/team score and employee-controlled drill-down.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Finance, HR, and performance module plan (draft)

#### 5. Role KPIs and scorecards

Targets, weights, measurement windows, and source filters are configurable by role. Each measure scores from 0 to 100; the overall score is the weighted result. The PDF specifies green ≥80, amber ≥60 and <80, and red <60 as required score bands. The client still configures each role's targets and weights.

| Role | Measures to configure from source records |
| --- | --- |
| Sales | Leads handled, first response, calls/meetings, conversion, deals won/value, overdue follow-ups, stale leads, feedback. |
| Key accounts | Industrial/Commercial pipeline value, proposals, wins, cycle time. |
| Marketing | Leads by channel, cost per lead/sale, sales-rated lead quality. |
| Support | Tickets logged, first response, closures, reopen rate, feedback. |
| Engineer | On-time installations, resolved tickets, SLA breaches, repeat faults, material wastage, feedback. |
| Store | Stock accuracy, timely receipts/issues, low-stock misses. |
| Finance | Collection against target, overdue amount, invoice/payment entry speed. |
| All staff | Attendance, tasks completed on time, overdue tasks. |

Generate a monthly scorecard on the 1st in Asia/Karachi for every person and show weekly/monthly trends plus team/city averages. Every displayed number opens its exact filtered, authorized source records and calculation basis, while redacting customer, HR, or financial fields the viewer cannot access. Only score work the person controlled: use assignment and responsibility dates so an employee is not penalized for work never assigned to them. Manager comments and agreed actions stay on the scorecard; repeated red scores create a manager review task. The employee, their manager, and Director can see their scorecard; HR record access alone does not grant scorecard visibility. Commission and bonus calculations may read scorecards in Phase 2.
