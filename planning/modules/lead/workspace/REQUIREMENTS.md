# Lead workspace, meetings, and tasks requirements

**Origin:** Module requirements derived from the [source PDF](../../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../../hardening/REQUIREMENTS.md) also apply.

## Module scope

The Lead-facing profile, meetings, notes, files, tasks, follow-ups, timeline, and source dates for reminders.

## Functional requirements

- **CORE-06 — Traceability.** Log state changes and all creates, updates, and deletes with actor, time, entity, old value, and new value in an immutable audit log. Show operational events in the relevant record timeline.

### 5. Lead workspace, meetings, tasks, and reminders

- **WORK-01 — Profile.** Show identity, phone, city, type, channel/campaign, owner, stage, temperature, next follow-up, value, chronological timeline, meetings, tasks, notes, files, quotation versions with price list/payment terms/status, payment milestones, and feedback stars/comments. Notes show author/time and may be pinned. Files include bills, site photos, surveys, quotes, and contracts.
- **WORK-02 — Meetings.** Store type (call, office visit, site survey, technical visit, proposal presentation, negotiation, handover), date/time/duration, address, map or online link, attendees (customer contact, sales owner, engineer, manager as applicable), agenda, outcome, notes, and next step. Show the meeting on the owner's internal calendar. Outcomes include done, rescheduled, customer absent, and cancelled. Saving may move the stage, set the next follow-up, create the next task, and send confirmation.
- **WORK-03 — Meeting reminders.** On booking, notify owner and engineer in-app and confirm with the customer by WhatsApp. Remind owner/attendees in-app and by push, and the customer by WhatsApp or SMS, 1 day and 2 hours before; the customer reminder includes the address and engineer name. If no outcome is logged, remind owner in-app 2 hours after and manager the next morning. An absence or reschedule creates a rebooking task due within 1 day.
- **WORK-04 — Other reminders.** Remind the owner on follow-up day; escalate overdue follow-up on day 1 to owner and day 3 to manager. Remind a task owner in-app and by push on its configured reminder date. Trigger quotation follow-up after 2–3 days without a reply and daily idle-lead notices after 7 days. Remind owner and finance in-app 3 days before and on a payment due date, with a customer payment message.
- **WORK-05 — Reminder center.** Derive reminders from source dates, avoiding duplicate manual entry. Provide a bell count grouped as overdue/today/upcoming, with snooze, done, and reassignment. Send each user an 08:30 daily digest. Route reminders to the HR backup while someone is on leave. Provide an internal calendar in the first integration phase; Google/Outlook sync is a later integration.

## Acceptance requirements

- **Scenario 2:** A Domestic survey booking moves the lead appropriately, sends confirmation, and creates customer/engineer reminders 1 day and 2 hours before. Lost cannot be selected without a reason.

**Module completion gate:** A Domestic survey booking changes the Lead appropriately and generates the required customer/engineer confirmations and reminders.

## Client decisions still open

- **Decision 5:** What SLA targets and working hours apply by customer type and priority?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
