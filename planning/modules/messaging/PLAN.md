# Customer messaging module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) MSG-01–07 and build phase 3. Detailed phase context appears below; see [SPEC.md](SPEC.md) for behavior.

## Goal and boundary

Send the right approved customer message once for each business event, log delivery/replies, honor consent and quiet hours, and recover from provider failures. Source modules own Lead/Ticket/quote/payment facts; this module owns templates, sends, callbacks, and customer communication history.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Event/template core | Durable event IDs, versioned templates/variables, render preview | Duplicate stage event plans one message. |
| B. Consent and time | Opt-in/out, STOP, language, lead pause, quiet-hour queue | STOP cancels future automated work; overnight welcome waits until 08:00. |
| C. Providers | Official WhatsApp, SMS fallback, email, status callbacks | Queued/sent/delivered/read/failed states are visible and traceable. |
| D. Replies and staff control | Inbound matching, owner alert, custom send/history | Reply appears on correct Person/Lead/Ticket timeline once. |
| E. Failure recovery | Retry/backoff, fallback, owner call task, error queue | Provider failure does not duplicate a customer message. |
| F. BESS/OMN event mapping | Add approved templates for BESS sales stages and OMN Service work events after those workflows are defined | Linked OMN-to-Upsell events send only the eligible messages once. |

## Dependencies and decisions

Lead, Pipelines, Quotation, Project, Service, and Finance emit source events; Foundation supplies consent/identity. Verify provider access and current template/session rules before live integration. Confirm template wording/languages, opt-in capture, custom-send permissions, retry/fallback policy, meeting quiet-hour exception, and one-minute welcome clock origin. The phase gate is one eligible stage message and one welcome with the confirmed overnight rule.

BESS and OMN use the shared Messaging engine, but their event/template mapping remains open until their separate stage contracts are approved. OMN capacity expansion hands a linked Upsell Lead to the existing Upsell message rules; use source event IDs to avoid duplicate customer sends.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Messaging, reminders, and feedback module plan (draft)

Detailed functional specification: [Messaging spec](SPEC.md).

Source: [module requirements](REQUIREMENTS.md), especially MSG-01–08, WORK-03–05, DATA-02–04, and acceptance scenarios 1, 2, and 6. Related handoffs are in [Lead Intake plan](../lead/intake/PLAN.md). The user confirmed Messaging and Reminders as module two. Choices marked **proposed** remain open for discussion.

**Confirmed decision:** Welcome events received between 21:00 and 08:00 Asia/Karachi queue until 08:00. The 1-minute welcome delivery target applies during permitted sending hours.

#### 1. Goal and boundaries

Deliver the right customer message or staff reminder after a business event, once, at the right time, with a visible result. Keep customer replies and feedback attached to the same Person and relevant lead, ticket, meeting, or payment.

This module owns event handling, template selection, consent checks, message scheduling and delivery, inbound replies, delivery history, derived reminders, staff notifications, the reminder center, daily digests, an internal calendar view, and feedback collection/actions.

Other modules own the underlying business state and dates:

| Source module | What it provides | What this module returns |
| --- | --- | --- |
| Lead and pipeline | Lead-created/stage events, owner, Person, pipeline/stage, temperature, follow-up dates | Welcome/stage delivery status, inbound replies, owner alerts, reminder state, feedback |
| Meetings and tasks | Booking, reschedule, cancellation, outcome, attendees, task due/remind dates | Confirmations, reminders, missing-outcome alerts, rebooking task request |
| Quotation and Finance | Quote link/validity, invoice and milestone due dates, payment events | Quote/payment messages, no-reply follow-up, owner/finance reminders |
| Service | Ticket number/status, engineer, visit, SLA events, closure | Ticket messages, customer confirmation/feedback, support alerts |
| HR | Leave, backup user, staff status | Backup routing for staff reminders and digests |
| Marketing | Post/event dates and owners | Draft, approval, publish, results, and event reminders; Marketing owns its calendar content and approval workflow |

The Marketing calendar's planning, approval, and manual-publishing screens are a separate feature plan, although the requirements place them in the same build phase as Messaging and Reminders. Google/Outlook calendar sync and direct social publishing are later integrations.

#### 2. Event-to-message flow

~~~mermaid
flowchart LR
  A[Business event] --> B[Durable event record]
  B --> C[Select rule and template]
  C --> D{Consent and pause checks}
  D -- Blocked --> E[Log suppression]
  D -- Allowed --> F{Quiet hours or future send?}
  F -- Yes --> G[Scheduled queue]
  F -- No --> H[Delivery attempt]
  G --> H
  H --> I[WhatsApp, SMS, or email]
  I --> J[Status callback and timeline]
  I --> K[Inbound reply]
  K --> L[Person and record timeline]
  K --> M[Owner notification or STOP]
~~~

1. A source module publishes a stable event ID, event type, Person ID, related record ID, actor/time, and variables. This module stores the event before processing so a retry cannot cause a second send.
2. Select the configured rule/template by event, pipeline, and stage, then choose the Person's English or Urdu preference. Merge only available, approved variables such as name, owner contact, meeting address/time, quote link, and ticket number. Preview and validate templates in Admin before activation.
3. Check the customer's channel consent/opt-out, lead-level automation pause, suppression window, and quiet hours before queuing. Recheck consent and pause state immediately before every scheduled send, retry, or SMS fallback so an opt-out between attempts cannot send. Log each blocked send with a reason.
4. Send through the approved official WhatsApp Business connection where eligible; use SMS fallback on failure and email where the event calls for it. Provider approvals, current conversation rules, permissions, and rate limits must be verified before implementation.
5. Record queued, sent, delivered, read, and failed states with timestamps and channel. Keep each attempt and provider result; show the customer-facing message and inbound replies on the linked timeline. Notify the owner of a reply.
6. Retry failed attempts with backoff. If delivery still fails, try SMS when permitted; if that fails, create an owner call task. A staff member may pause automation for a lead, inspect history, or explicitly edit/send a custom message; the custom send is logged.

##### Sending safeguards

- One automated customer message is allowed per event/customer key. Reprocessing an event or a provider callback does not produce another message.
- If a stage is revisited within 24 hours, suppress its repeated stage message. A later valid transition is a new event and remains visible in the audit/timeline.
- Queue routine sends between 21:00 and 08:00 Asia/Karachi until morning. The stated exception is an already confirmed meeting reminder. Overnight welcome messages queue until 08:00; the one-minute welcome target applies during permitted sending hours.
- A STOP reply immediately records opt-out on the Person, stops future automated sends, and cancels any queued automated sends for that Person. Keep the opt-out visible on the profile. A later opt-in must be explicit and audited.
- Language is stored per Person. Start with an allowed channel default and update it from the customer's first reply or staff selection; retain both English and Urdu template versions.
- **Proposed routing rule:** if a reply could belong to more than one open lead or ticket, attach it to the Person and place its record link in an owner review queue rather than guessing.

#### 5. Records and screens

| Record | Minimum planned content |
| --- | --- |
| Event/outbox | Stable event ID, source record, type, pipeline/stage, occurred time, variables, processing state. |
| Template and rule | Event/pipeline/stage selector, channel, language, version, variables, approval/active state, quiet-hour and follow-up behavior. |
| Message and attempt | Person/record links, direction, channel, content/template version, send schedule, status/timestamps, provider reference, failure reason, idempotency key. |
| Consent/preference | Person, channel, opt-in/out, source and time of change, language, automation pause scope. |
| Reminder/notification | Source record/date, recipient, scheduled time, type, state, snooze/reassignment history, staff delivery channel. |
| Feedback request/answer | Moment, linked records/staff, question/template version, response, score/comment, action taken. |

The main screens are: Admin templates and automation rules; provider/error queue; message history and custom-send panel on the person/lead/ticket; reminder bell and list; internal calendar; feedback history and results. All actions use server-side role checks. Customer contact details and raw provider payloads are restricted; changes, manual sends, consent changes, exports, and rule edits are audited.

#### 6. Delivery slices and acceptance checks

| Slice | Deliverable | Gate |
| --- | --- | --- |
| A. Event and template foundation | Durable events, versioned templates/rules, variable validation, idempotency, audit | A repeated event creates one planned customer message. |
| B. Consent and outbound | Opt-in/out and STOP, quiet-hour scheduling, WhatsApp/SMS/email adapters, retries/fallback, delivery callbacks | STOP cancels queued automated sends; a permitted welcome delivers once within 1 minute; failures end in fallback or an owner call task. |
| C. Inbound and timeline | Reply webhook intake, Person/record matching, owner alerts, history | A reply appears once on the correct timeline and alerts the owner. |
| D. Reminder center | Date-derived jobs, rescheduling, staff notifications, backup routing, bell, 08:30 digest, internal calendar | Booking creates all 1-day/2-hour reminders; changing its time replaces them without duplicates. |
| E. Feedback | Configurable requests, answers, poor-score actions, reporting | A poor survey answer creates a manager callback; unresolved ticket feedback offers reopening. |
| F. Cross-module completion | Lead, meeting, quotation, payment, service, and marketing events connected | Stage messages send once; follow-ups, payment notices, and ticket events reach the intended timeline and recipient. |

Use test delivery adapters and test customer records before connecting production accounts. Validate status callbacks, retries, duplicate callbacks, after-hours scheduling, consent changes, and backup routing. The one-minute welcome target is measured for allowed sends, and delayed sends remain visible as queued.

#### 7. Decisions to settle

| Decision | Current position |
| --- | --- |
| WhatsApp and SMS readiness | Confirm account owner, approved provider access, template approvals, and English/Urdu wording before live sending. |
| Consent | Decide how opt-in is captured for each channel and whether an opt-out also blocks staff-initiated custom messages. Automated sends stop on STOP. |
| Delivery failures | Set retry count/delays, SMS fallback eligibility, and the time before an owner call task. |
| Feedback thresholds | Define poor 1–5 scores, low 0–10 scores, and which response triggers a referral prompt. |
| Meeting reminder exception | Define which reminders count as "already confirmed" and may send during quiet hours. |
| Inbound reply routing | Define owner review when a reply has more than one plausible lead/ticket link. |
| Ticket closure | Confirm whether customer confirmation is required before Closed and the no-response policy. |

All timing is evaluated in Asia/Karachi. Rules and templates remain admin-configurable, and provider-specific behavior is finalized only after checking the current official provider requirements.
