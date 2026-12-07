# Reminders, notifications, and internal calendar module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) WORK-02–05, MKT-07, MSG-05–06; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 11–12 and 29–30; [Messaging phase specification](../messaging/SPEC.md) section 7. Source meeting/task records are in [Lead Workspace specification](../lead/workspace/SPEC.md).

**Status:** Functional draft. This module derives due notices from source records; it does not own the meeting, payment, ticket, or marketing date.

## Schedule and state contract

Every reminder has source type/ID/version, trigger, due instant and Asia/Karachi display time, recipient, channel, status, delivery attempts, snooze/reassignment history, and stable deduplication key. Source create/change/cancel events create, replace, or cancel future notices; a stale source version cannot fire. The Reminder Center shows a bell count grouped overdue/today/upcoming, with snooze, done, and reassignment. Each user receives an 08:30 daily digest. HR leave/absence routes notices to the configured backup while preserving original ownership and audit.

| Source | Required notice pattern |
| --- | --- |
| Meeting | Owner/engineer in-app booking notice; customer confirmation; staff push/in-app and customer WhatsApp/SMS 1 day and 2 hours before, including address and engineer. Missing outcome: owner 2 hours after and manager next morning. |
| Follow-up/task | Owner on due/remind-on day; overdue follow-up owner day 1, manager day 3; task owner in-app/push on configured reminder date. |
| Quotation/payment | Quote no-reply after 2–3 days; payment owner/Finance in-app 3 days before and on due date, customer message, with owner call task on unpaid escalation. |
| Lead/Ticket | Daily idle-Lead notices after 7 days, manager after 14; Service SLA warnings at 75%, 100%, 150% to configured roles; Ticket visit notices. |
| Marketing | Draft due, approval, publish slot, gap, key date, results, and event notices from the Marketing specification. |

Marketing timing: creator day before/on draft due, approver immediately/daily and escalated after 24 hours, publisher 1 hour before/at slot, unmarked post 1 hour after, morning 7-day gap alert, idea card 14 days before key date, results day 7 then weekly digest, event staff 7 days/1 day/event morning. Only the owning module decides whether the source condition remains true.

## Delivery, access, and acceptance

Use in-app/push for staff and Messaging for customer WhatsApp/SMS/email; shared quiet-hour and consent rules apply to customer sends. The initial integration phase provides an internal calendar; Google/Outlook sync is later. FastAPI checks recipient, delegated backup, city, role, and source-record access for every notice and reassignment. React shows the bell, calendar, digest, source link, snooze/done/reassign. Audit schedule changes and staff actions.

Acceptance: a booking produces all 1-day/2-hour notices once; reschedule cancels old times; leave sends to backup; snoozed/done notices do not reappear unexpectedly; a marketing drag-and-drop updates its notices; duplicate source events never create duplicate delivery. **Open:** staff push provider, quiet-hour exception details, digest holiday behavior, snooze limits, backup grants, and later calendar-sync conflict rules.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Messaging, reminders, and feedback module specification (draft)

#### 7. Reminder scheduling and notification matrix

Each reminder is derived from a source record ID, source date/time and version, rule ID, recipient, and due time. Rescheduling/cancellation updates or cancels pending notices; already delivered notices remain in history. Snooze, Done, or Reassign changes the reminder state and audit, not the underlying meeting/task/payment date. The scheduler evaluates dates in Asia/Karachi and must avoid duplicate delivery after restart or retry. A recipient on approved leave routes staff reminders to the HR backup according to the configured rule.

| Source trigger | Recipient, channel, and timing |
| --- | --- |
| Meeting booked | Owner and engineer in-app; customer confirmation by WhatsApp. |
| Meeting upcoming | Owner/attendees in-app and push; customer by WhatsApp or SMS, 1 day and 2 hours before. Customer message includes address and engineer name. |
| Meeting passed without outcome | Owner in-app 2 hours after; manager the next morning if still missing. |
| Customer absent or meeting rescheduled | Owner rebooking task due within 1 day. |
| New Lead without first call | Manager alert when the Lead module's working-time response target is missed; proposed default is 15 working minutes. |
| Lead follow-up due/overdue | Owner on due morning; overdue to owner on day 1 and manager on day 3. |
| Task reminder date | Task owner in-app and push at the configured source reminder time. |
| Quote sent without reply | Owner follow-up after the configured 2–3 days; cancel/update if the owning module records a reply or quote change. |
| Idle Lead | Daily owner notice after 7 idle days; manager escalation after 14 days, using the Lead module's activity definition. |
| Payment due | Owner and Finance in-app, plus permitted customer message 3 days before and on due date; unpaid/overdue message can create owner call task. Finance/Quotations supplies overdue state and configurable escalation to manager, then Director. |
| Marketing draft/review | Creator day before and day of draft due; approver immediately and daily, escalating after 24 hours. |
| Marketing manual publish/results | Publisher 1 hour before and at slot; escalate unmarked publication 1 hour after; results reminder 7 days after Published and in weekly digest. |
| Marketing calendar gap/key date | Marketing lead morning alert while the next-7-day channel gap persists; Marketing creates key-date idea cards 14 days ahead from its yearly list. |
| Marketing offline event | Assigned staff 7 days, 1 day, and the morning before the event. |
| Service SLA | Service supplies clock and pause/resume/breach events; this module notifies engineer at 75% of SLA, support head and manager at 100%, and Director at 150%, without calculating ticket SLA independently. |

The reminder center shows a bell count grouped into Overdue, Today, and Upcoming, with Snooze, Done, and Reassign actions. The initial internal calendar shows meetings and dated tasks/reminders. At 08:30 Asia/Karachi, send each user a daily digest of that day's meetings, follow-ups, and tasks. Google/Outlook sync is a later integration. Marketing's post/event calendar screens and drag-to-reschedule behavior remain owned by Marketing; this scheduler replaces their pending notices when source dates change.
