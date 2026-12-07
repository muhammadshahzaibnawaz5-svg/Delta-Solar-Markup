# Reminders, notifications, and internal calendar requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Date-derived meeting, task, follow-up, payment, Service, and Marketing notices with bell/digest and backup routing.

## Functional requirements

- **WORK-03 — Meeting reminders.** On booking, notify owner and engineer in-app and confirm with the customer by WhatsApp. Remind owner/attendees in-app and by push, and the customer by WhatsApp or SMS, 1 day and 2 hours before; the customer reminder includes the address and engineer name. If no outcome is logged, remind owner in-app 2 hours after and manager the next morning. An absence or reschedule creates a rebooking task due within 1 day.
- **WORK-04 — Other reminders.** Remind the owner on follow-up day; escalate overdue follow-up on day 1 to owner and day 3 to manager. Remind a task owner in-app and by push on its configured reminder date. Trigger quotation follow-up after 2–3 days without a reply and daily idle-lead notices after 7 days. Remind owner and finance in-app 3 days before and on a payment due date, with a customer payment message.
- **WORK-05 — Reminder center.** Derive reminders from source dates, avoiding duplicate manual entry. Provide a bell count grouped as overdue/today/upcoming, with snooze, done, and reassignment. Send each user an 08:30 daily digest. Route reminders to the HR backup while someone is on leave. Provide an internal calendar in the first integration phase; Google/Outlook sync is a later integration.
- **MKT-07 — Alerts.** Remind a creator the day before and day a draft is due; notify approver immediately and daily, escalating after 24 hours; remind manual publisher 1 hour before and at the slot; escalate an unmarked publication 1 hour after the slot; create idea cards from a maintained yearly key-date list 14 days ahead; remind on missing results 7 days after publishing and in weekly digest. Offline event staff receive reminders 7 days, 1 day, and the morning before the event.
- **MSG-05 — Timing and idempotency.** Queue routine sends between 21:00 and 08:00 Asia/Karachi until morning, except already confirmed meeting reminders. **Confirmed client decision:** a welcome event received during quiet hours queues until 08:00; the 1-minute welcome delivery target applies during permitted sending hours. Send at most one message for a given event/customer, and suppress a repeated stage message if the stage is revisited within 24 hours.

## Acceptance requirements

- **Scenario 2:** A Domestic survey booking moves the lead appropriately, sends confirmation, and creates customer/engineer reminders 1 day and 2 hours before. Lost cannot be selected without a reason.
- **Scenario 8:** A social post moves from Idea to Published with an audit trail. A creator cannot approve their own offer post. Rescheduling adjusts reminders. Tagged leads retain campaign/post. Customer-photo posts require recorded consent. A calendar gap triggers a marketing reminder, and event leads retain their event source.

**Module completion gate:** Booking creates one 1-day and one 2-hour notice for each intended recipient; rescheduling replaces them.

## Client decisions still open

- **Decision 2:** Is the WhatsApp Business account approved, and who owns it? Which WhatsApp/SMS templates and languages are approved?
- **Decision 5:** What SLA targets and working hours apply by customer type and priority?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
