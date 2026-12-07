# Customer messaging requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Event templates, consent/language, WhatsApp/SMS/email delivery, status/reply history, and failure recovery.

## Functional requirements

- **MSG-01 — Event engine.** On lead creation, stage change, meeting booking, ticket change/closure, payment event, and other configured events, select a template by event, pipeline, and stage. Merge customer name, owner details, company, meeting time/address, quotation link, and ticket number as available.
- **MSG-02 — Delivery log.** Log outbound status (queued, sent, delivered, read, failed), timestamps, channel, and inbound replies on the same person/lead/ticket timeline. Notify the owner of replies.
- **MSG-03 — Channels.** Prefer official WhatsApp Business API; use SMS as fallback and email where appropriate. Obtain provider approval for templates sent outside an active WhatsApp conversation window. Verify current provider rules before implementation.
- **MSG-04 — Consent and language.** Store opt-in and opt-out per customer. A STOP reply must stop automated messages and be visible on the profile. Support English and Urdu templates, with language chosen per customer and defaulted from channel or first reply.
- **MSG-05 — Timing and idempotency.** Queue routine sends between 21:00 and 08:00 Asia/Karachi until morning, except already confirmed meeting reminders. **Confirmed client decision:** a welcome event received during quiet hours queues until 08:00; the 1-minute welcome delivery target applies during permitted sending hours. Send at most one message for a given event/customer, and suppress a repeated stage message if the stage is revisited within 24 hours.
- **MSG-06 — Staff control and failures.** Allow staff to pause automation per lead, edit/send a custom message, and inspect send history. Retry failed sends, fall back to SMS, then create a call task for the owner.
- **MSG-07 — Templates.** Provide configurable messages for welcome, Contacted, survey/visit scheduled and done, quotation/proposal sent and no-reply follow-up, Negotiation, Won, installation scheduled/done, Lost, upsell offer, ticket opened/status/closed, and payment due/overdue. Include quotation validity, terms, acceptance link, meeting preparation, receipt, warranty details, and expected response time as applicable. Escalate unpaid payment-due or overdue messages to a call task for the owner.
- **Client extension — BESS and OMN events.** BESS sales stages and the separate Service-owned OMN workflow use the same consent, language, quiet-hour, idempotency, and delivery-log rules. Define their event-to-template maps after their stages are approved. An OMN capacity sale creates a linked Upsell Lead, whose sales messages follow Upsell rules; do not send a second welcome or stage message for the same source event.
- **DATA-02 — Integration first phase.** Meta lead ads, TikTok lead forms, WhatsApp Business API, SMS gateway, and email for quotes/invoices/digests. Capture replies and delivery status where supported.
- **DATA-04 — Resilience.** For each integration, retain raw payloads, retry failures, surface an admin error queue, and verify the current provider terms, permissions, review requirements, and rate limits before building.

The configurable MSG-07 templates should cover this source content; final wording and provider approval remain client decisions:

| Event | Message content and linked action |
| --- | --- |
| Lead created | Thank the person, give the owner name and number, explain what happens next and that a call will follow; target delivery within 1 minute during permitted sending hours. |
| Contacted | Summarize the call and next step when a message is useful. |
| Survey or visit scheduled | Give date, time, address, engineer name, and preparation guidance; remind 1 day and 2 hours before. |
| Survey or visit done | Thank the person, give the next step and expected quotation date, and ask for first-meeting feedback. |
| Quotation or proposal sent | Share link or file, validity date, terms summary, and how to accept; follow up after 2–3 days without a reply. |
| Negotiation | Optionally acknowledge requested changes. |
| Won | Give payment instructions, installation steps, and timeline; send a receipt after payment is recorded. |
| Installation scheduled or done | Give the schedule, then completion and warranty details; request installation feedback. |
| Lost | Close politely, offer to stay in touch, and ask for the loss reason. |
| Upsell offer | Give the offer summary and link; follow up after 3 days. |
| Ticket opened or changed | Give the ticket number and expected response time; report engineer assignment, visit time, part wait, or resolution as applicable. |
| Ticket closed | Request service confirmation and rating, subject to the closure-confirmation decision in section 17. |
| Payment due or overdue | State amount and due date; escalate to an owner call task. |

## Acceptance requirements

- **Scenario 1:** A valid Meta and TikTok submission each becomes a correctly assigned city lead within 1 minute and receives one welcome message within 1 minute during permitted sending hours; an overnight welcome queues until 08:00. Repeating a phone number for the same opportunity adds an activity without creating another person/lead; a genuinely new opportunity after Won or Lost gets a new Lead linked to the same Person.
- **Scenario 6:** STOP prevents all subsequent automated messages to that customer.

**Module completion gate:** One permitted welcome/stage message is delivered for one source event; STOP prevents further automated sends.

## Client decisions still open

- **Decision 2:** Is the WhatsApp Business account approved, and who owns it? Which WhatsApp/SMS templates and languages are approved?
- **Client extension:** Which BESS and OMN events should message the customer, what should each template say, and should routine OMN inspection updates be customer-facing?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
