# Customer messaging module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) MSG-01–07, DATA-02–04 and acceptance scenarios 1/6; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 7–9. Detailed phase context appears below. Scheduling is in [Reminders specification](../reminders/SPEC.md); answers and feedback actions are in [Feedback specification](../feedback/SPEC.md).

**Status:** Functional draft. Provider rules/template approval need verification before production. React, FastAPI, PostgreSQL, and Contabo VM are confirmed.

## Event, template, and delivery contract

Lead creation/stage, meeting, quotation, payment, installation, ticket, upsell, and configured business events select an approved English/Urdu template by event, pipeline/stage, language, and version. Merge only available approved variables such as name, owner, company, meeting time/address, quote link, ticket number, amount, due date, receipt, and warranty. Keep the source event ID, Person and linked record, template version, rendered content or safe reference, consent decision, queue time, provider request ID, and direction.

Outbound state is queued, sent, delivered, read, or failed, with timestamps and provider evidence. Inbound replies attach to the same Person/Lead/Ticket timeline and notify owner. At most one message is sent for a given event/customer; revisiting a stage within 24 hours suppresses its repeated stage message. Retried webhooks and workers return the existing send result. Staff may pause automation per Lead, inspect send history, and edit/send a custom message with audit.

## Consent, quiet hours, and failure path

Store opt-in/opt-out by Person and channel as policy requires. A STOP reply stops subsequent automated messages, including queued work; the profile shows the status. Choose language per customer, defaulting from channel or first reply where configured. Queue routine sends between 21:00 and 08:00 Asia/Karachi until 08:00, except already confirmed meeting reminders under the approved policy. A welcome received overnight waits until 08:00; the one-minute delivery target applies during permitted hours. Delivery clock origin remains open.

Prefer official WhatsApp Business API, SMS fallback, and email where appropriate. Check approved templates and current provider conversation rules before send. On failure, retry safely, then fall back to SMS when permitted, then create an owner call task. Record attempts and final failure in an operator queue, without duplicating the customer message. Retain raw callbacks securely with restricted access.

## Minimum templates, access, and acceptance

Configurable templates cover welcome, Contacted, survey/visit booked and done, quote/proposal and no-reply follow-up, Negotiation, Won, installation scheduled/done, Lost, upsell offer, ticket opened/changed/closed, payment due/overdue, and receipts. Content includes next step, schedule/preparation, quote validity/terms/acceptance, expected response, warranty, or payment details as applicable. No customer document exposes cost/margin.

The client-added BESS sales pipeline and separate Service-owned OMN workflow will emit stable events into this same engine. Their exact customer-facing triggers, template wording, and variables are open until the stage tables are defined and approved. A capacity expansion identified during OMN creates a linked Upsell Lead; its sales events use Upsell templates, while idempotency and consent checks prevent duplicate messages from the OMN source event.

FastAPI enforces contact permission, consent, approved template status, quiet hours, role and city; React shows send history and authorized custom-send controls. Acceptance: one welcome per valid event, overnight queue until 08:00, STOP cancels future automated sends, replies appear on the correct timeline, and failed WhatsApp follows retry/fallback/call-task policy. **Open:** provider accounts/access, approved wording/languages, WhatsApp session rules, custom-message grants, exact clock target, and exceptional reminder policy.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Messaging, reminders, and feedback module specification (draft)

**Document role:** Phase-level integration reference. The standalone module files are [Messaging](SPEC.md), [Reminders](../reminders/SPEC.md), and [Feedback](../feedback/SPEC.md).

**Status:** Functional specification for discussion. It expands the [module plan](PLAN.md); it does not mean the module is implemented or that provider/template decisions are approved.

**Sources:** [module requirements](REQUIREMENTS.md), especially MSG-01–08, WORK-02–05, MKT-07, DATA-01–04, SEC-01–02, NFR-01–07, and acceptance scenarios 1, 2, 6, and 8; [Developer Workflow Spec PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). The [Lead specification](../lead/intake/SPEC.md), [Marketing plan](../marketing-calendar/PLAN.md), [Complaints plan](../complaints/PLAN.md), and [Service plan](../service/PLAN.md) supply the adjacent business events.

**Confirmed decisions:** The CRM uses React for the frontend, FastAPI for the backend, PostgreSQL for the primary database, and a Contabo virtual machine for hosting ([TECH-01–04](REQUIREMENTS.md)). A welcome event received from 21:00 to 08:00 Asia/Karachi waits until 08:00; the one-minute welcome target applies during permitted sending hours.

**Decision labels:** **Required** means stated in the source requirements or confirmed by the user. **Proposed** is an implementation rule to review. **Open** needs a client/provider decision before production configuration.

#### 1. Purpose and ownership

This module turns a business event into the appropriate customer message, staff notification, reminder, or feedback request, records what happened, and prevents duplicate sends. It keeps inbound replies and delivery results on the relevant Person and Lead, Ticket, Meeting, Quote, Payment, or Project timeline.

| Owner | Responsibility |
| --- | --- |
| Messaging/Reminders/Feedback | Event intake, template/rule selection, consent and quiet-hour enforcement, outbound scheduling, provider attempts and callbacks, inbound replies, reminder derivation/delivery, bell/digest/internal calendar, feedback requests/answers/actions. |
| Lead and pipeline | Lead/stage/assignment state, first-response clock, follow-up source date, meetings/tasks, owner, and their stable events. |
| Quotation and Finance | Quote/payment state, validity and due dates, accepted terms, and invoice/receipt events. |
| Service and Customer/Project | Ticket/SLA state, engineer/visit dates, customer confirmation, installation/warranty dates, and their events. |
| HR | Leave/backup/manager information for staff notification routing. |
| Marketing | Post/event records, approval and publication state, campaign calendar, and source dates. Messaging/Reminders delivers the defined alerts; Marketing owns the calendar content and workflow. |

Direct social publishing and Google/Outlook calendar sync are later integrations. This module's initial internal calendar displays dated work and reminders; it does not replace the Marketing content calendar.

#### 2. Core terms and invariants

| Term | Rule |
| --- | --- |
| Business event | A durable source-module fact with a stable event ID, type, occurrence time, Person ID when customer-facing, related record ID/version, and permitted context variables. A retry of the same event has the same result. |
| Message intent | One planned customer communication selected from an event, rule, template version, Person, and channel policy. A suppressed intent records why no send occurred. **Proposed data separation** |
| Message attempt | One provider/channel submission and its result. One logical message may have multiple attempts or an allowed SMS fallback, but retries cannot create duplicate customer-visible messages. |
| Staff notification/reminder | A notice derived from a source record/date and recipient; changing the source date changes or cancels pending notices rather than creating another independent date. |
| Feedback request/answer | A request tied to a specific business moment and record, with a single linked answer or an explicit later update history. |

For automated customer communication, the logical uniqueness key is `event_id + person_id` (**proposed**). Rule selection must choose at most one customer message for that pair; channel retries and an allowed fallback are attempts on that same logical message. The source requirement is at most one message for a given event/customer. A second provider callback, event replay, scheduler retry, or page refresh must not create another intent. A repeat stage transition remains visible as a new business event, but its customer stage message is suppressed if the same stage was messaged to that Person within 24 hours. Whether the suppression rule is per Lead or across all simultaneous Leads for one Person is **open**.

#### 3. Event-to-delivery workflow

1. Accept the source event, verify its identity/schema, and store it durably before work begins. Duplicate event IDs return the previous processing result. **Proposed implementation contract**
2. Select active rules by event type, pipeline, stage, and applicable record context. Select a versioned English or Urdu template and validate required variables. A missing required variable holds the intent in a visible error state; it never sends a broken message.
3. Check Person channel consent/opt-out, Lead-level automation pause, message suppression, and send timing. Record a suppression reason or scheduled time. Recheck the same restrictions immediately before every actual attempt, retry, and fallback.
4. Send through the approved official WhatsApp Business integration where eligible. Use SMS as an allowed fallback when WhatsApp fails; use email for appropriate quote, invoice, or digest communications. Record attempts and provider references. Current provider approval, conversation/template rules, rate limits, and exact fallback policy require verification before implementation.
5. Process provider status callbacks and inbound replies idempotently. Update message state/timestamps, append to the authorized timeline, and notify the relevant owner of a reply. An unresolved failure after permitted retries/fallback creates an owner call task.

##### 3.1 Outbound state rules

| State | Meaning and permitted next step |
| --- | --- |
| Planned | Event/rule/template have produced an intent; consent/timing checks are pending. |
| Suppressed | No automated send because of opt-out, no consent, Lead pause, 24-hour stage-repeat rule, or another logged policy reason. It is not silently retried. |
| Scheduled | Send is held for a future source date or the end of quiet hours. Recheck consent and source-record version before dispatch. |
| Queued | Ready for provider submission; a worker claims it once. |
| Sent | Provider accepted a submission. This does not by itself prove customer delivery. |
| Delivered / Read | Provider confirms these states when supported; record callback time and provider reference. |
| Failed | Attempt failed or the configured wait expired; retry/backoff, permitted fallback, or owner call task follows. Unknown provider outcome needs a defined reconciliation policy before fallback. |

The source names queued, sent, delivered, read, and failed. Planned, suppressed, and scheduled are **proposed internal states** to make quiet hours, consent, and retries visible. Keep provider attempts separately so an SMS fallback does not erase a failed WhatsApp attempt. **Proposed:** do not automatically send the fallback while a WhatsApp attempt has an unknown outcome that might later succeed; the timeout/reconciliation rule is **open**.

#### 4. Template catalog and variables

Templates are admin-configurable by event, pipeline, stage, channel, and language. Each version has required variables, preview/test rendering, activation/approval state, effective time, and audit history. A message stores the exact template version and rendered content used. Customer-facing cost, margin, or private internal notes must never be merged into a template. Final English/Urdu wording and official WhatsApp approval are **open**.

| Event/template | Minimum content and linked action |
| --- | --- |
| Lead created / welcome | Thank the Person, give owner name/contact, describe the next step and that a call follows. Target one welcome within the permitted-hours one-minute rule; overnight welcome waits until 08:00. |
| Contacted | Call summary and next step when useful. |
| Survey/visit scheduled | Date, time, address, engineer name, and preparation guidance; schedule the 1-day and 2-hour reminders. |
| Survey/visit done | Thank the Person, state next step and expected quotation date, and request first-meeting feedback when this is the first qualifying meeting. |
| Quotation/proposal sent | Approved link/file, validity date, terms summary, and acceptance method; schedule no-reply follow-up in the configured 2–3 days. |
| Negotiation | Optional acknowledgement of requested changes; do not expose unapproved rates. |
| Won | Payment instructions, installation steps, and expected timeline from the owning modules. A recorded payment can emit a separate receipt message. |
| Lost | Polite closure and optional reason/feedback request; the Lead's required selected loss reason stays the source of truth. |
| Upsell offer | Offer summary and link; 3-day follow-up. |
| Installation scheduled/done | Schedule first; completion and warranty details after recorded completion; request installation feedback. |
| Ticket opened/status/closed | Ticket number, expected response time, engineer/visit/part-wait/resolution context as applicable; closure confirmation/feedback follows the unresolved Service policy. |
| Payment due/overdue | Amount and due date; an unpaid due/overdue event escalates to an owner call task under configured timing. |

Do not infer a variable that the source module has not supplied. If a quote, invoice, engineer, or warranty detail changes, the owning module emits a new versioned event; an existing sent message and its audit remain unchanged.

#### 5. Consent, language, pause, and quiet hours

| Condition | Required behavior |
| --- | --- |
| Channel consent | Store opt-in/opt-out with Person, channel, source, actor where applicable, and time. Check it before scheduling and again before each attempt/fallback. A channel lacking required permission cannot be used. |
| STOP reply | Record opt-out on the Person immediately, make it visible on the profile, cancel queued automated sends to that Person, and prevent later automated sends. A later opt-in must be explicit and audited. **Required** |
| Lead automation pause | Authorized staff may pause automation for a Lead. Record actor/time/reason and recheck pause before a queued send. A paused Lead does not block unrelated staff notifications. The effect on other Leads under the same Person is **open**. |
| Language | Maintain English and Urdu template versions. Use the Person's saved choice; the initial default may come from the channel or first reply, then staff/customer preference can update it with history. |
| Quiet hours | Queue routine customer sends from 21:00 to 08:00 Asia/Karachi until 08:00. Only an already confirmed meeting reminder is exempt. An overnight welcome always queues until 08:00. |
| Manual custom send | Authorized staff can edit/send a custom message and see history. Audit sender, recipient, content, channel, and time. Whether a STOP opt-out also forbids a manual custom send is **open**; do not treat custom sends as an automatic bypass. |

Staff in-app notices, push notifications, and digests have their own recipient/access rules. Customer STOP applies to automated customer messages; it does not erase historical message or feedback records. The exact one-minute welcome **delivery clock origin** remains open: the PDF describes a send within one minute of Lead creation, while the requirements call for receipt within one minute during permitted hours. Measure submission, event creation, queue, send, and delivery times separately.

#### 6. Provider failures, callbacks, and inbound replies

Retain the raw inbound/provider delivery payload under restricted access, provider event/reference ID, received time, processing attempts, and errors. Retry transient failures with backoff and show unresolved failures in an admin integration-error queue. Provider-specific retry count, timeout, and rate-limit strategy remain open. A callback replay cannot move a message backward or create duplicate timeline entries. **Proposed:** retain status history and compute the current status from valid provider events rather than overwriting attempts.

An inbound reply is matched to a Person through the provider identifier/phone, stored once, linked to the relevant Lead/Ticket/record when unambiguous, shown on the timeline, and sent as an owner alert. A STOP reply triggers opt-out even if its Lead/Ticket link is ambiguous. **Proposed:** if several active records could own a non-STOP reply, attach it to the Person and place record linking in a review queue; do not guess. A failed or unlinked reply must remain visible to an authorized reviewer.

#### 9. Records and persistence contract

| Record | Minimum fields and rule |
| --- | --- |
| Event/outbox | Stable ID, source module/record/version, event type, Person ID when relevant, pipeline/stage, actor, occurred/received time, allowed variables, processing state/error. |
| Automation rule | Event/pipeline/stage selector, audience, priority, channel order, template reference, active/effective version, quiet-hour and suppression options. |
| Template version | Channel/language, approved content, required variables, preview result, approval/activation state, effective time, actor/audit. |
| Message intent | Event, Person, related record, rule/template version, rendered content, planned/scheduled time, state, suppression reason, logical idempotency key. |
| Delivery attempt/callback | Message, channel, provider reference, attempt number, submitted/status times, provider result/error, callback ID and raw reference. |
| Inbound reply | Provider event ID, channel, sender/Person, received time, text/attachment reference, linked record or review state, STOP classification, owner notification. |
| Consent and preference | Person, channel opt-in/out, source/actor/time, language and change history; Lead automation pause is separately scoped. |
| Reminder and staff notification | Source record/version/date, rule, recipient or HR backup, due/sent time, channel, state, snooze/done/reassignment history. |
| Feedback request/answer | Moment, Person/source record/staff, question version, request status, scale/answers/comment, linked action IDs and timestamps. |
| Audit entry (shared) | Actor or integration identity, time, entity, old/new state for rule/template edits, consent/pause, custom send, reminder actions, feedback actions, and exports. |

PostgreSQL is the primary store for these durable records. The exact table layout, job-claiming mechanism, retention period, and provider payload storage strategy are implementation decisions. Message/reply history appears in business timelines without copying source-of-truth Lead, Ticket, Invoice, or Meeting state into this module.

#### 10. React screens and role access

| Screen | Behavior |
| --- | --- |
| Message pane on Person/Lead/Ticket | Ordered outbound status/attempts and inbound replies; channel/template details allowed by role; custom send and Lead pause for authorized staff. |
| Reminder bell and list | Overdue/Today/Upcoming counts, source link, due time, Snooze/Done/Reassign; clearly show backup routing and failed delivery. |
| Internal calendar | User's authorized meetings, tasks, follow-ups, and reminders at their source dates; links back to source records. |
| Feedback panel and report | Request/answer history, linked callback/ticket, averages and drill-down by permitted staff/team/city. |
| Admin templates and rules | English/Urdu preview, variables, versions, activation, channel order, suppression/quiet-hour rules, audit history. |
| Admin provider/error queue | Failed sends/callbacks/replies, retries and raw references with restricted access; safe reprocessing and result. |

Sales and key accounts work communication for their own Leads; regional managers work their city's team/alerts; Support works its tickets; Finance sees payment communication needed for its role; Marketing sees its post/event reminders; Director has authorized cross-city oversight; Admin manages rules/templates/integrations. Server-side FastAPI authorization applies to every list, detail, export, file, callback-management, and action endpoint. Restrict phone/address, message content, and raw provider payloads to roles that need them; audit manual sends, consent/pause changes, rule edits, reminder reassignment, feedback actions, and exports. Exact custom-send/feedback visibility and approval limits are **open**.

#### 11. Confirmed technology and deployment mapping

| Layer | Confirmed choice and module use |
| --- | --- |
| React frontend | Responsive message history, custom-send controls, reminder bell/calendar, feedback panels, and Admin rule/template screens. It calls the backend API and does not enforce permissions alone. |
| FastAPI backend | Authenticated business APIs, source-event intake, provider callback endpoints, server-side permissions, template/consent checks, and integration logic. Durable scheduled sends and reminders need background execution; the worker/scheduler design is **open**. |
| PostgreSQL database | Primary durable store for event, intent, attempt, callback/reply, consent, reminder, feedback, and audit links. It must support unique idempotency keys and safe concurrent processing. |
| Contabo virtual machine | Production hosting target for the CRM. VM OS/size, service layout, background worker placement, separate environment topology, HTTPS termination, monitoring, and off-VM backup destination are **open**; the existing encryption, daily backup/test restore, and environment-separation requirements still apply. |

WhatsApp Business, SMS, and email remain external integrations used by the FastAPI backend. No provider account, template approval, delivery SLA, software version, or extra infrastructure component is assumed from the stack choice alone.

#### 13. Acceptance scenarios

| ID | Given / when | Expected result |
| --- | --- | --- |
| M-01 | A Lead-created event is delivered twice. | One welcome intent and one customer-visible message are produced; both event receipts share the same processing result. |
| M-02 | A Lead returns to a stage within 24 hours. | The transition remains in Lead history, but the repeat stage message is suppressed with a visible reason. |
| M-03 | A welcome event is received at 22:00 Asia/Karachi. | It remains queued until 08:00; it is not sent during quiet hours. A permitted-hours event follows the separate one-minute welcome target. |
| M-04 | The Person replies STOP before a scheduled send or fallback. | Opt-out is recorded on the Person, pending automated sends are cancelled, subsequent automated sends are blocked, and the Lead profile shows the state. |
| M-05 | A Person prefers Urdu and the matching rule has English/Urdu versions. | The approved Urdu version and only available variables are used; the exact version appears in history. |
| M-06 | An approved WhatsApp send fails and SMS is permitted. | Retry/backoff and then SMS fallback follow the configured policy; attempts remain visible. If all permitted attempts fail, an owner call task is created once. |
| M-07 | A provider callback or inbound reply is delivered twice. | One state/timeline update or one stored reply results; the owner is notified once. |
| M-08 | A reply could belong to two active records for one Person. | It remains on the Person and waits for authorized record-link review rather than attaching to the wrong Lead/Ticket. |
| M-09 | Authorized staff pause a Lead's automation or send a custom message. | Pending automated sends for the paused Lead are blocked; custom content/channel/actor/time are audited subject to the approved consent policy. |
| M-10 | A meeting is booked and then rescheduled. | Owner/engineer confirmation and 1-day/2-hour staff/customer reminders follow the latest source date once; old pending reminders are cancelled. Customer reminders include address and engineer name. |
| M-11 | A meeting passes with no outcome, or customer is absent. | Owner is prompted 2 hours after; manager next morning if still missing. Absence/reschedule creates a rebooking task due within 1 day. |
| M-12 | A follow-up is due, a quote gets no reply, and a Lead becomes idle. | Due/overdue day 1/day 3 routing, configurable 2–3-day quote follow-up, daily owner idle notices after day 7, and manager escalation after day 14 occur from source state. |
| M-13 | A payment milestone has a due date. | Owner/Finance in-app and permitted customer notices are scheduled 3 days before and on the due date; unpaid escalation creates the configured owner call task once. |
| M-14 | A staff member is on approved leave at 08:30. | Relevant staff reminders route to the configured HR backup while original ownership remains traceable. The daily digest is sent at 08:30 to each user; redirecting or copying an absent user's digest is **open**. |
| M-15 | First-meeting feedback is low. | One linked 1–5-star answer creates the configured manager alert and callback task; result appears in the Lead timeline. |
| M-16 | Installation feedback is low. | A linked ticket is created once and technical head is alerted; the Customer/Project timeline shows the answer. |
| M-17 | Ticket feedback says `not resolved`. | Support head is alerted and customer is offered reopening; Closed/confirmation policy remains configurable until approved. |
| M-18 | 90 days pass after a recorded installation date. | One 0–10 request is scheduled; a 9–10 score can trigger the approved referral prompt, while a low score creates support follow-up. |
| M-19 | A Marketing post/event date or status changes. | Pending creator/approver/publisher/results/event reminders follow MKT-07 timing without duplication; Marketing remains the source of truth for the post/event. |
| M-20 | An unauthorized user requests another city's messages, raw payloads, or feedback export. | FastAPI denies access; permitted changes and exports produce immutable audit entries. |

#### 14. Delivery slices and completion gates

| Slice | Deliverable | Gate |
| --- | --- | --- |
| A. Event and template base | Durable source events, rules, versioned English/Urdu templates, preview, idempotency, audit. | Replayed event creates one intent; invalid variables cannot send broken content. |
| B. Consent and outbound | Channel consent/STOP, pause, quiet hours, provider attempts, retries/fallback, callbacks. | STOP blocks automation; permitted welcome sends once and meets the agreed one-minute clock. |
| C. Inbound and timelines | Reply intake/matching, owner alerts, message history and admin errors. | Duplicate replies/callbacks do not duplicate history or alerts; ambiguity remains reviewable. |
| D. Reminder center | Date-derived notices, backup, bell, daily digest, internal calendar. | Meeting reschedule replaces 1-day/2-hour notices; 08:30 digest and backup routing work. |
| E. Feedback | Requests, answers, actions, reporting. | Low survey feedback creates callback; unresolved ticket feedback offers reopening. |
| F. Cross-module completion | Lead, meeting, quotation, payment, service, installation, and Marketing event connections. | Each source state produces the intended authorized communication/reminder once and returns visible status. |

#### 15. Open decisions before production configuration

1. Who owns the official WhatsApp Business account and SMS/email connections? Which English/Urdu templates are approved, and what are the current provider conversation, approval, and rate-limit rules?
2. Does the permitted-hours welcome delivery minute start at the original source submission or the Lead-created event? Which provider timestamp and callback prove delivery?
3. How is consent collected and recorded by channel? Does STOP also block a staff-initiated custom message? How does a Lead-level pause affect another Lead under the same Person?
4. What retry count/backoff, provider timeout, unknown-outcome reconciliation, and SMS fallback conditions avoid duplicate customer-visible sends?
5. Which meeting reminders qualify as "already confirmed" and may send during quiet hours? Do any other messages have a permitted exception?
6. If an inbound reply could match several Leads/Tickets, who reviews and links it, and who receives the interim alert?
7. What score is "poor" for each 1–5 request, what 0–10 score is "low," and when may a referral prompt be sent?
8. When may a Complaint Ticket move from Resolved to Closed if the customer does not confirm, and when should ticket-closure feedback be requested?
9. Who may approve/activate/edit templates and rules, send custom messages, snooze/reassign another person's reminders, view raw payloads, or export feedback?
10. What React/FastAPI/PostgreSQL versions, Contabo VM size/OS, worker/scheduler design, environment layout, backup destination, retention, and monitoring targets will be used?

The confirmed framework/database/hosting choices do not decide provider readiness, production template wording, worker architecture, or the open policy values above.
