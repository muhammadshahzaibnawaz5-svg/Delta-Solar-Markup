# Human resources, attendance, and leave requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Employee master, attendance, leave, holiday/backup coverage, and workload input.

## Functional requirements

- **HR-01 — Employees.** Store name, photo, role, department, city, manager, joining date, contact/emergency contact, documents, leave balance, backup person, system role, and status. Payroll and recruitment are later-phase features.
- **HR-02 — Attendance and leave.** Support web/mobile check-in/out, field-staff location, leave requests, manager approval, balances, and public holidays. Absence/leave routes reminders and, when configured, new leads to the backup.
- **HR-05 — Review and workload.** Generate a monthly scorecard on the 1st for every person; allow manager comments/actions and create a review task for repeated red results. Show each person's open leads, tasks, tickets, and jobs so managers can rebalance work, and compare headcount with workload by city/department to support hiring decisions. Commission and bonus calculations may read scorecards in Phase 2.
- **NFR-06.** Import existing Excel leads, customers, stock, and employees with preview and error report.

## Acceptance requirements

- No separate numbered end-to-end scenario is assigned to this module in the consolidated source.

**Module completion gate:** Employee import and leave approval work, and absence routes eligible reminders and configured new Leads to a backup.

## Client decisions still open

- **Decision 9:** What budget, timeline, and user count govern the launch?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
