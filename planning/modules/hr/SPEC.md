# Human resources, attendance, and leave module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) HR-01–02, HR-05, NFR-06 and build phase 6; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 20–21. HR detail is retained below in sections 7–8; scorecard formulas are in [Performance specification](../performance/SPEC.md).

**Status:** Functional draft. Payroll and recruitment are later-phase features.

## Employee and availability records

Employee stores name, photo, role, department, city, manager, joining date, contact/emergency contact, documents, leave balance, backup person, system User link/role, and active status. Preserve role/city/manager history for later score attribution and access checks. HR imports employee spreadsheets through Foundation's preview/validation/error workflow. Employee identity need not create a customer Person unless business policy explicitly requires it.

Web/mobile attendance records check-in/out, staff, local display time, source/device, and location for field staff under restricted access. Leave request records type, dates, balance impact, reason, applicant, manager decision, and audit. Public holidays affect leave and scheduling under the agreed calendar. Absent/on-leave status routes reminders and, when configured, new Leads to a backup; backup access is limited to assigned coverage and logged. Do not change the original task/Lead owner silently.

## Workload and role controls

Show open Leads, tasks, Tickets, and jobs by person, team, city, and department so managers can rebalance work before it slips. Compare headcount against workload by city and department to support hiring decisions. These are source-linked views, not separately editable counters. HR edits employee/leave records; managers approve leave and see authorized team availability; Director sees all-city management data. Emergency contacts, documents, field location, and leave reasons require field-level masking in lists, audit display, reports, and exports. FastAPI enforces the grants, React offers mobile check-in/out, leave request/approval, employee profile, backup assignment, and workload views.

Acceptance: approved leave updates balance, reassigns eligible reminders to the configured backup once, and excludes unavailable staff from configured new-Lead assignment; the original owner and reassignment trail remain visible. A non-HR user cannot download employee documents or field location without a defined grant. **Open:** attendance/location policy, leave types/accrual and holidays, backup selection/capacity, manager delegation, employee import mapping, and exact HR/manager field access.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Finance, HR, and performance phase specification (draft)

#### 7. Employee master, attendance, and leave

An Employee links to one system User when access is needed and stores name, photo, role, department, city, manager, joining date, contact and emergency contact, documents, leave balance, backup person, and active/status history. Do not duplicate the User's login/role identity; changes to manager/city/role are effective-dated or otherwise auditable so old assignment and KPI ownership can be reconstructed (**proposed**). HR documents and emergency contact are restricted to authorized HR/management use.

Support web/mobile check-in and check-out. Field-staff location is captured only under an approved collection, access, and retention policy; no default precision or continuous tracking is assumed. Store attendance date, check-in/out times, source, employee, and authorized corrections. Public holidays and approved leave affect attendance and backup availability. Missing checkout, late entry, field-site validation, offline/mobile behavior, and approval of attendance corrections are **open**.

Leave requests store employee, type, dates, balance impact, approver/manager, decision/time, and reason. The manager approves or rejects; balances and public holidays are visible to authorized users. An approved absence/leave routes staff reminders to the designated backup and, when configured, routes **new** Leads to that backup. Existing Lead ownership changes only through the Lead module's audited reassignment flow. Backup start/end times, coverage when the backup is also absent, and any digest redirection are **open**. Payroll and recruitment remain later features.

#### 8. Workload and assignment context

Show each employee's open Leads, tasks, tickets, and jobs so managers can rebalance work; compare city/department headcount with workload to support hiring decisions. Counts link to their source records and respect role/city permissions. **Proposed:** show age/priority and due state so managers can distinguish one urgent ticket from several low-priority tasks. HR supplies employee status, leave, manager, backup, and capacity context to Lead/Service assignment; those modules retain the final owner and assignment audit. Capacity thresholds and whether workload directly blocks assignment are **open**.
