# Lead workspace, meetings, and tasks module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) WORK-01–05, PIPE-01–03, MSG-08 and acceptance scenario 2; [source PDF](../../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 10–12; [Lead phase specification](../intake/SPEC.md) sections 7–8. Reminder delivery is owned by [Reminders specification](../../reminders/SPEC.md).

**Status:** Functional draft. This module owns Lead-facing records and actions, not provider sending or invoice/stock posting.

## Profile and chronological work history

The Lead profile shows identity/contact subject to role scope, city, customer type, original and later source/campaign touches, owner, pipeline/stage, temperature, next follow-up, value, and chronological timeline. Sections show meetings, open tasks, notes, files, all quotation versions with their price list/payment terms/status, advance and payment milestones, and feedback stars/comments by stage or moment. Notes retain author/time and optional pinned status. Files include bills, visiting cards, site photos, surveys, quotations, and contracts; access is checked on every download. Timeline entries link to their source records and distinguish business events from immutable audit.

## Meeting and task contract

A Meeting stores type (call, office visit, site survey, technical visit, proposal presentation, negotiation, handover), start/time zone, duration, address or online/map link, attendees (customer contact, sales owner, engineer, manager as applicable), agenda, outcome, notes, and next step. The owner's internal calendar shows its current time slot. Outcomes include done, rescheduled, customer absent, and cancelled. Saving a booking may move the stage, set next follow-up, create a next task, and emit customer/staff confirmation events, but FastAPI validates all affected stage gates as one business action. A reschedule retains the prior slot and version. A missing outcome triggers owner follow-up 2 hours after and manager escalation next morning; absence/reschedule creates a rebooking task due within 1 day.

Tasks carry title, owner, due/remind-on, status, source Person/Lead/Meeting, priority if configured, and reassignment history. Follow-up dates and reminder jobs derive from source records; staff do not maintain a second independent due date. Owner receives due-day follow-up and overdue escalation on day 1; manager is alerted on day 3. The shared Reminder Center owns snooze/done/reassign display and 08:30 digest. Quotation no-reply follow-up and idle-Lead notices are sourced from their owning records.

## Access, audit, and acceptance

Sales works assigned Leads and meetings; managers see authorized city/team work; engineer attendees see only details needed for their visit. FastAPI applies ownership, city, contact/file masking, and action checks to lists, details, uploads, updates, and exports. Audit every meeting/task/note/file create/change/delete, outcome, reassignment, and stage-linked action. React must work on field-use mobile widths.

Acceptance: a Domestic site survey booking stores meeting details, advances the Lead only when required fields pass, and creates customer/engineer reminders at 1 day and 2 hours; rescheduling replaces obsolete reminders; an absent customer creates a rebooking task; every timeline item opens authorized source evidence. **Open:** automatic stage-move policy by meeting type, attendees' contact visibility, file retention, rebooking assignment, and working-hour treatment of overdue tasks.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Lead module specification (draft)

#### 7. Follow-up, meetings, and daily work

**Stale:** At 7 days without meaningful Lead activity, flag an open Lead Stale and start daily owner notices; at 14 days, notify the manager. **Proposed:** a logged customer-facing call, held meeting, received reply, or completed next action counts as meaningful activity; automated message attempts alone do not. The precise definition is **open**. Stale does not close the Lead or change its pipeline stage.

**Meetings:** Capture call, office visit, site survey, technical visit, proposal presentation, negotiation, or handover. Store date/time/duration, site address/map or online link, attendees, agenda, outcome (`done`, `rescheduled`, `customer absent`, `cancelled`), notes, and next step. Booking may move the stage, set follow-up, create the next task, and emit confirmation. The Lead module owns the source meeting and its changes; Messaging/Reminders derives and sends notices. On booking, notify owner and engineer in-app and confirm with the customer by WhatsApp. At 1 day and 2 hours before, remind staff in-app/push and the customer by WhatsApp or SMS; customer reminders include the address and engineer name. Only an already confirmed meeting reminder may bypass the 21:00–08:00 routine-message quiet period. A missing outcome prompts the owner 2 hours after and the manager next morning; absence/reschedule creates a rebooking task due within 1 day. A changed/cancelled meeting must update or cancel pending reminders.

**Other work:** The owner sees follow-up due dates, task reminder dates, quotation no-reply follow-up, and payment state linked from the owning modules. Follow-up-day and overdue day 1/day 3 alerts, task reminders, quotation follow-up after 2–3 days, and the 08:30 digest belong to the shared reminder service. The Lead module stores the source dates and task/meeting outcomes so reminders are derived once rather than manually duplicated.

**Timeline:** Show calls and outcomes, enquiries and attribution, assignments, stage changes, notes/files, meetings/tasks, message delivery/replies, feedback, quotation versions, and payment milestones in time order. Notes show author/time and may be pinned. Corrections and deleted operational items retain immutable audit evidence.

#### 8. Screens and user actions

| Screen | Required behavior |
| --- | --- |
| Lead list and pipeline board | Server-filtered search by name/phone; filters for city, owner, source, pipeline, stage, temperature, Stale, follow-up due, and outcome. Show stage, next action, owner, and visible attention flags. Paginate large results. |
| Offline entry | Validate required name, phone, city, customer type, and source; collect source detail/staff member; offer bill, roof, budget, notes, and photos. Show possible Person/Lead matches as phone is entered and let authorized staff choose an existing opportunity or request review. Event quick entry carries the event tag and uses the same deduplication. |
| Lead profile | Identity and masked/unmasked contact per role; original and later sources; city, owner, stage, temperature, follow-up, value, timeline, notes/files, meetings/tasks, quotation versions, payment milestones, and feedback. Support field use on mobile. |
| Lead review queue | Visible waiting count, review reason, source/received time, possible matches, correction and accept action, spam action, reviewer/reason history. Never silently discard a reviewed receipt. |
| Admin integration-error queue | Failed provider receipts, attempts/error, raw payload reference with restricted access, retry/reprocess action and outcome. Keep it separate from business review. |
| Manager assignment view | Own-city unassigned leads, first-response breaches, owner availability/capacity/workload, overdue follow-ups, reassignment with reason. |
| Admin pipeline settings | Configure stages, required fields, allowed transitions, rule triggers, role limits, and intervals; preview/validate changes, preserve versions, and review impact on active Leads. |
