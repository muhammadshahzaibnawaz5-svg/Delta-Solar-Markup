# Reminders and internal calendar module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) WORK-02–05, MKT-07 and build phase 3; [Messaging phase plan](../messaging/PLAN.md). Detailed behavior: [SPEC.md](SPEC.md).

## Goal and boundary

Derive staff/customer notices from meeting, follow-up, task, quote/payment, Ticket, and Marketing dates. Source modules own those dates; this module owns scheduling, bell/digest, cancellation/reassignment, and internal calendar. Messaging sends customer channels.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Scheduler | Source ID/version, trigger, recipient, due time, idempotent jobs | Replayed create/change events make one current notice. |
| B. Meeting path | Booking, 1-day/2-hour reminders, no-outcome/escalation | Customer/engineer receive intended notices; old slot is cancelled on reschedule. |
| C. Work center | Follow-up/task/payment/SLA notices, bell overdue/today/upcoming, snooze/done | Counts and source links match current authorized work. |
| D. Availability and digest | HR backup routing, 08:30 daily digest, in-app/push | Leave redirects eligible work without erasing original owner. |
| E. Calendar and Marketing | Internal calendar, post/event/draft/approval/gap notices | Drag-and-drop or cancellation replaces obsolete notice times. |

## Dependencies and decisions

Foundation grants recipient/city access; HR supplies leave; Marketing and Service supply domain triggers. Google/Outlook sync is later. Confirm push provider, snooze limits, backup grants, quiet-hour exceptions, holiday handling, and later sync conflict policy. The gate is booking all required reminders once and correctly updating them after a time change.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Messaging, reminders, and feedback module plan (draft)

#### 3. Reminder and calendar rules

Reminders are derived from source records, not re-entered as separate due dates. Each reminder retains its source record, event, recipient, due time, delivery status, and version. A changed or cancelled source date updates/cancels pending reminders so rescheduling does not create duplicates.

| Trigger | Recipients and timing |
| --- | --- |
| Meeting booked | Owner and engineer in-app; customer confirmation by WhatsApp. |
| Meeting upcoming | Owner/attendees in-app and push; customer by WhatsApp/SMS with address and engineer name, 1 day and 2 hours before. |
| Meeting passed without outcome | Owner in-app 2 hours after; manager the next morning. |
| Customer absent or meeting rescheduled | Owner gets a rebooking task due within 1 day. |
| New lead without first call | Alert the manager when the configurable first-response target is missed; the proposed default is 15 working minutes. Lead owns the call outcome and working-hours rule. |
| Lead follow-up due | Owner on the due morning; overdue to owner after 1 day and manager after 3 days. |
| Task reminder date | Task owner in-app and push. |
| Quote sent with no reply | Owner task after the configured 2–3 days. |
| Idle lead | Daily owner notice after 7 days; manager escalation after 14 days. |
| Payment due | Owner and finance in-app, plus customer message, 3 days before and on the due date; escalate unpaid messages to an owner call task. |
| Marketing post or event | Use the same scheduler for draft/approval/publish/results and offline-event reminders defined in MKT-07; the Marketing module owns the post/event record. |
| Service SLA | Accept the Service module's clock and pause/resume events; Service defines its SLA targets and escalation recipients. |

The reminder center has a bell count and overdue/today/upcoming groups. Staff can snooze, mark done, or reassign a reminder without silently changing the source meeting, task, or follow-up date. At 08:30 Asia/Karachi, send each user a digest of that day's meetings, follow-ups, and tasks. Route staff reminders to the HR backup while the owner is on leave. The initial internal calendar shows meetings and dated work; Google/Outlook sync belongs to a later integration phase.
