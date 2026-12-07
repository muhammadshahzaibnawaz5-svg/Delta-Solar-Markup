# HR, attendance, and leave module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) HR-01–02/05 and build phase 6; [Finance/HR/Performance phase plan](../finance/PLAN.md). Detailed behavior: [SPEC.md](SPEC.md).

## Goal and boundary

Manage employees, attendance, leave, public holidays, backup coverage, and workload context. Payroll/recruitment are later features; Performance owns KPI calculations. This module supplies availability for Lead assignment and Reminder routing.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Employee base | Employee/User/role/city/manager/backup link and Excel import | Imported Employees reconcile and private documents are scoped. |
| B. Attendance | Web/mobile check-in/out and field location under policy | Employee and authorized manager see correct record/time; others cannot see location. |
| C. Leave | Request, manager approval, balances, holidays | Approved leave changes balance once and records decision. |
| D. Coverage | Absence/leave eligibility feed and backup routing | Reminders and configured new Leads route to backup with original owner history. |
| E. Workload | Open Leads/tasks/Tickets/jobs by person and headcount versus workload by city/department | Managers can rebalance work and use the comparison for hiring decisions; each count opens authorized source work. |

## Dependencies and decisions

Foundation supplies User/City/import/audit; Lead and Reminders consume availability; Dashboard/Performance consume authorized workload/attendance. Confirm leave types/accrual, field-location policy, check-in exceptions, holidays, backup order/capacity, manager delegation, and private-field access. The gate is approved leave affecting coverage correctly and without exposing HR documents.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Finance, HR, and performance module plan (draft)

#### 4. HR, attendance, and workload

An Employee record contains name, photo, role, department, city, manager, joining date, contact and emergency contact, documents, leave balance, backup person, system role, and active status. Keep HR documents and emergency contacts visible only to authorized HR/management roles.

Support web/mobile check-in and check-out, with location captured for field staff under a configured policy. Leave requests go to the manager for approval; show balances and public holidays. When a person is absent or on approved leave, route their reminders to the designated backup and, if configured, route new leads to that backup. Existing lead ownership changes only through the Lead module's audited assignment flow.

Show each person's open leads, tasks, tickets, and jobs so managers can rebalance work before it slips. Compare workload with headcount by city and department to support hiring decisions. Payroll and recruitment are Phase-2 features.
