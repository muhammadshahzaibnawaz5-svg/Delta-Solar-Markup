# KPI and performance scorecard module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) HR-03–05 and DASH-02, [Dashboard requirements](../dashboards-reports/REQUIREMENTS.md) DASH-03, and acceptance scenario 7; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 20–22. Performance detail is retained below in sections 9–10.

**Status:** Functional draft. Targets, weights, and most formulas require role-by-role approval before scores are used for management decisions.

## Metric catalog and calculation

Set configurable targets and weights by role. Sales measures include assigned Leads, first response, calls/meetings, conversion, Won value, overdue follow-ups, stale Leads, and feedback; key accounts add Commercial/Industrial pipeline, proposals, wins, and cycle time. Marketing uses leads/cost/quality, Support uses Ticket response/closure/reopen/feedback, Engineer uses installations/SLA/repeats/material waste/feedback, Store uses stock accuracy/timeliness/low-stock misses, Finance uses collection/overdue/entry speed, and all staff have attendance and on-time tasks.

Each measure has a versioned definition: source records, included/excluded statuses, attribution to the employee, time window, formula, target, weight, 0–100 score, missing-data treatment, and drill-down query. Do not score work the person could not control, such as an unassigned Lead. Overall score is weighted sum of eligible measures. The required score bands are green ≥80, amber ≥60 and <80, red <60; role targets and weights remain configurable. Preserve historical definition/target versions rather than recalculating past scores silently after settings change.

## Review, access, and evidence

Generate a monthly scorecard on the 1st for every person, with weekly/monthly trend and team/city averages. Manager adds comments/actions; repeated red results create a review task. Every displayed number, including trend and comparison values, opens its exact authorized contributing rows and formula. Individual scores are visible only to the employee, their manager, and Director; HR aggregate visibility needs explicit approval. Commission and bonus calculations may read approved scorecards in Phase 2; this release does not infer payout from a band. FastAPI enforces score ownership and source masking; React shows score, basis, trend, review actions, and authorized comparison.

Acceptance: one employee's score excludes unassigned work, reconciles to underlying rows, and cannot be read by an unrelated employee or manager in another team/city. A target change affects future calculation version, not historical evidence. **Open:** metric formulas/targets/weights, missing-data and leave treatment, repeated-red threshold, team comparison privacy, correction/recalculation policy, and any later compensation link.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Finance, HR, and performance phase specification (draft)

#### 9. Role KPI catalog

Each metric has a role, definition, target, weight, measurement window, source filters, owner attribution rule, and effective version. Measures and targets are admin-configurable. The initial catalog from the requirements is:

| Role | Measures and source records |
| --- | --- |
| Sales | Leads handled, first response, calls, meetings, conversion, deals Won and value, overdue follow-ups, Stale Leads, customer feedback. |
| Key accounts | Industrial/Commercial pipeline value, proposals, wins, cycle time. |
| Marketing | Leads by channel, cost per lead, cost per sale, sales-rated lead quality. |
| Support | Tickets logged, first response, closures, reopen rate, feedback. |
| Engineers | On-time installations, resolved tickets, SLA breaches, repeat faults, material wastage, feedback. |
| Store | Stock accuracy, timely receipts/issues, low-stock misses. |
| Finance | Collections, overdue amount, invoice/payment entry speed. |
| All staff | Attendance, tasks completed on time, overdue tasks. |

Each metric must drill into exactly the Lead, meeting, quote, campaign spend, ticket, installation, movement, payment, attendance, or task records used. The definitions of conversion denominator, lead-quality rating, timely, repeat fault, waste, feedback attribution, and source corrections are **open**. A missing source measurement cannot silently count as zero performance; the missing-data and minimum-sample policies are **open**.

#### 10. Scorecard calculation, review, and access

Each metric produces a score from 0 to 100 against its role-specific target. The overall score is weighted. **Proposed formula:** normalize valid metric weights over included metrics and compute their weighted average; save the target, measured value, score, weight, numerator/denominator, source IDs, and rule version. Define treatment of missing data, capped upside, negative metrics, and mid-period target changes before launch. The PDF's color bands are **required**: green for score ≥80, amber for score ≥60 and <80, red for score <60.

Generate a monthly scorecard on the 1st in Asia/Karachi for every person, and show weekly/monthly trends plus team/city averages. **Proposed:** retain an immutable published snapshot and create a dated revision if a late source correction changes a closed score, showing before/after and reason. The actual close/recalculation policy is **open**. Score only work the person controlled: use assignment owner and effective times, role/city, leave, and responsibility history so an employee is not penalized for work never assigned to them.

Managers can add comments and agreed actions. Repeated red results create a manager review task under a configurable definition; a review task is a workflow follow-up, not an automatic employment decision. Individual scorecards are visible only to the employee, their manager, and Director. Team/city averages and drill-down must not expose an out-of-scope employee's score or masked source fields. **Proposed:** suppress small aggregate groups when an individual could be inferred; the minimum group size is **open**. HR access to employee records alone does not expand scorecard visibility. Commission and bonus calculations may read scorecards in Phase 2, not in this phase.
