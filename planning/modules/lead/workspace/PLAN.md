# Lead workspace, meetings, and tasks module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) WORK-01–05 and build phases 2–3; [Lead phase plan](../intake/PLAN.md). Detailed behavior: [SPEC.md](SPEC.md).

## Goal and boundary

Give Sales one mobile-friendly Lead profile for calls, meetings, notes, files, tasks, follow-ups, quote/payment references, and the chronological timeline. The workspace owns source dates and outcomes; [Reminders plan](../../reminders/PLAN.md) schedules their notices.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Profile | Authorized header, source history, timeline, linked quote versions with price list/terms/status, payment milestones, and feedback stars/comments | Owner sees the complete journey; other roles see only permitted fields. |
| B. Meetings | Types, named attendee roles, owner-calendar display, schedule/reschedule, outcomes, notes/next step | Saving a Domestic survey validates stage fields and creates one booking event visible on the owner's calendar. |
| C. Tasks and follow-up | Due/remind-on, owner, status, reassignment, temperature | Due and overdue views derive from source dates, not duplicate manual entries. |
| D. Files and notes | Upload/download grants, pinned notes, audit | Every file and note retains author/time and source Lead. |
| E. Integration | Reminder, Messaging, Quotation, Feedback, and Customer links | Reschedule replaces old notices; no-outcome and absent-customer paths create tasks. |

## Dependencies and decisions

Foundation supplies identity/access/audit, Pipelines validates stage moves, Messaging confirms customer, and Reminders provides bell/digest. Decide automatic stage moves by meeting type, attendee visibility, file retention, rebooking assignment, and task working-hour policy. The gate is a field salesperson completing the Lead journey from one authorized profile on mobile.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Lead module plan (draft)

#### 3. Records and audit

| Record | Minimum planned content |
| --- | --- |
| Person | Stable ID, name, normalized/raw phone, email, city, default customer type, language and messaging consent. Conversion reuses this ID. |
| Lead | Person ID, opportunity customer type, pipeline/stage, type-to-confirm flag, owner, city, value, temperature, next follow-up, status, loss reason, creation/response timestamps. |
| Enquiry/attribution | Lead and Person IDs, original or repeat marker, channel/source, campaign/ad set or group/ad/form/post/event tags, submitted time, source detail, entering staff member. Append new rows; never overwrite first-touch attribution. |
| Intake receipt | Provider/source event ID, raw payload, received/processed times, state, attempts, error, and review reason. Restrict access to raw personal data. |
| Assignment and stage transition | Previous/new owner or stage, actor, time, reason, and rule version used. |
| Lead activity | Calls, notes, meetings, tasks, files, inbound/outbound messages, feedback, and linked quotes/payments shown in chronological order. |
| Pipeline configuration | Pipeline and ordered stages, required fields, entry/exit rules, allowed moves, task/message/reminder triggers, follow-up intervals, and role limits. |
| Audit entry | Immutable create/update/delete/export and state-change record with actor, time, entity, old value, and new value. The timeline shows operational events; it does not replace the audit log. |

#### 5. Screens and permissions

| Screen | Main behavior |
| --- | --- |
| Lead list and pipeline board | Search name/phone; filter by city, owner, source, pipeline, stage, temperature, stale, due follow-up, and status. Show only records allowed by the server. |
| Offline lead form | Required name, phone, city, customer type, source, and source detail when applicable (dealer, event, or referrer); capture entering staff member. Optional bill, roof, budget, notes, and visiting-card/bill photos. Show possible matches as the phone is entered. |
| Lead profile | Identity, source/campaign, owner, stage, temperature, next action, value, timeline, notes/files, meetings/tasks, quotes, payments, and feedback. Support mobile field work. |
| Lead review queue | Count and reasons for missing phone, unknown city, suspected spam, and ambiguous matches; allow correction or spam marking. |
| Admin integration-error queue | Failed webhook/pull receipts, raw payload references, retry count, error, and reprocessing action. |
| Manager assignment view | Own-city unassigned and overdue leads, owner workload and availability, reassignment with reason, and first-response breaches. |
| Admin pipeline settings | Rename, add, reorder, and configure stages and rules without code changes; keep rule-change history. |

Sales sees and edits its own leads within role limits. Regional managers see and assign leads in their city. Director sees all cities. Marketing sees attribution and marketing measures within its role. Admin manages rules and users. Phone and address access and exports are checked on the server; exports are logged.

Protect customer data in transit and at rest, keep daily backups with tested restores, and use separate development, test, and production environments. Index and paginate large lead lists; agree concrete search and list-load targets before implementation.
