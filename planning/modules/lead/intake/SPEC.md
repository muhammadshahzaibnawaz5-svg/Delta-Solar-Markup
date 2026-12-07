# Lead intake and assignment module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) CORE-01–04, INT-01–08, DATA-02–04 and acceptance scenario 1; [source PDF](../../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 3–4. Detailed phase context appears below. This file owns intake and assignment; [Pipelines specification](../pipelines/SPEC.md) owns later stage moves.

**Status:** Functional draft. Required behavior follows the source; proposed defaults and open decisions are not approved configuration. The implementation stack is React, FastAPI, PostgreSQL, and a Contabo VM.

## Inputs and normalized outcome

Meta Facebook/Instagram forms and click-to-message conversations, TikTok forms by webhook or scheduled pull, and staff-entered offline walk-ins/calls/dealers/referrals/exhibitions/door-to-door all enter one intake service. Each channel adapter returns the same normalized shape: submitted name and phone, normalized phone, email if supplied, city, requested enquiry type/customer type/property, source/channel, submission and receipt times, original campaign/ad/form/post/event tags, raw payload reference, and adapter event ID. Keep Meta ad set, TikTok ad group, bill amount/property type, and offline source detail/entering staff where available. The type is independent of the channel; future configured adapters reuse this contract.

The offline form requires name, phone, city, customer type, and source; it offers bill, roof type, notes, budget, and visiting-card/bill photos. Show possible matches while phone is entered. The client-added type choices include BESS, OMN, and Complaint alongside Domestic, Commercial, and Industrial; OMN and Complaint hand off to Service and Complaints respectively. Trim names, normalize phone to the agreed international form, and map only Lahore, Karachi, and Islamabad automatically. Missing phone, unknown city, and suspected spam enter a review queue with visible count; spam stays auditable but out of business reports.

## Match, create, classify, assign

For sales intent, match Person by normalized phone first and then email, subject to the shared-phone review policy. A repeat enquiry for the same open opportunity appends activity and new attribution, alerts the owner, and creates neither Person nor Lead. A genuinely new opportunity after Won/Lost creates a new Lead under the same Person. Preserve first attribution and append later touches without overwriting it. Ambiguous identity/opportunity decisions go to review. OMN and Complaint intent hand off to separate Service and Complaints records under the same Person.

Map home to Domestic, shop/office to Commercial, and factory/large load to Industrial. Unknown type enters Domestic with a type-to-confirm flag until first call. The Commercial/Industrial size threshold is open. Assign by city, round-robin among available Sales; Industrial goes to key accounts. Consider leave, backup, and capacity. Start the response timer at creation, create the owner's call task, and queue one welcome event. The 15-minute first-call target during working hours is a proposed default; working hours and escalation policy are open.

**Client-requested routing extension (2 December 2026):** BESS means a battery energy storage system offering and needs a distinct sales pipeline. OMN means Operation and Maintenance for an existing solar customer after warranty ends and uses a **separate Service-owned workflow** for inspection, maintenance, and performance verification. Link the OMN work record to the existing Person/Customer and installed solar system. If an assessment identifies added solar capacity to sell, create a linked Upsell Lead and keep the OMN work record. Do not infer either type from Domestic, Commercial, or Industrial answers. Complaint intent routes to the separate Complaints module and its Ticket intake, retaining Person and source attribution. Complaints creates/links a Customer first for an unknown complainant under its intake rule. An explicit BESS enquiry waits in a visible classification/review state if its pipeline is not configured. BESS stages, gates, owners, and qualifying answers have not been supplied; OMN's detailed stages, qualifying fields, and owner rules remain open.

## Reliability, records, and screens

Persist raw integration payloads securely, deduplicate provider event IDs, retry failures with backoff, and expose a restricted admin error queue. Intake outcome is accepted/linked existing/review/rejected with reason, source reference, actor/service identity, and audit entry. A retry returns the same Person/Lead result. The Lead profile shows all source touches. React supplies offline entry and review screens; FastAPI enforces city/role/owner scope on intake, review, search, files, and export.

## Acceptance and open decisions

Valid Meta, TikTok, and offline submissions for configured PDF sales types reach the right city, pipeline, owner, and pipeline entry stage: New for Domestic, Commercial, and Industrial; Identified for Upsell. A repeated provider event or same-opportunity enquiry does not duplicate Person/Lead; a post-Won/Lost new opportunity does create another Lead under the existing Person. OMN and Complaint intent reach Service and Complaints respectively without creating a sales Lead at intake. Missing-phone/unknown-city/spam cases appear in review with retained evidence. Record submission, receipt, acceptance, assignment, welcome queue/send/delivery times for the one-minute sales gate.

For the client-requested types, verify that the same type selected on different channels routes consistently; BESS has its own sales pipeline, OMN reaches a Service-owned workflow with Customer/system links, and Complaint intent reaches the Complaints Ticket workflow. A capacity expansion identified during OMN creates one linked Upsell Lead. BESS and OMN stage-level acceptance checks remain pending their client-defined rules.

**Open:** phone/shared-contact matching, what proves a new opportunity, Commercial/Industrial threshold, BESS pipeline rules, OMN stages/qualifying fields/Service assignment, assignment capacity/backup, working hours and response clock, provider access, TikTok pull feasibility, welcome delivery clock origin, and review ownership.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Lead module specification (draft)

**Document role:** Phase-level integration reference. The standalone module files are [Lead intake](SPEC.md), [Pipelines](../pipelines/SPEC.md), and [Lead workspace](../workspace/SPEC.md).

**Status:** Functional specification for discussion. It expands the [lead module plan](PLAN.md); it does not mean the module has been built or all configuration decisions are approved.

**Sources:** [module requirements](REQUIREMENTS.md), especially CORE-01–06, INT-01–08, PIPE-01–04, UPS-01–02, WORK-01–05, MSG-01–05, QUOTE-01–04, SEC-01–02, DATA-01–04, NFR-01–07, and acceptance scenarios 1–2; [Developer Workflow Spec PDF](../../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 1–7, 10–12, 24, and 32–33. The [customer/project handover plan](../../project-installation/PLAN.md) and [messaging/reminders plan](../../messaging/PLAN.md) define the adjacent module contracts.

**Decision labels:** **Required** means the source requirements or a confirmed user decision establish the behavior. **Proposed** is a design choice to review. **Open** means implementation needs a client decision. All durations marked as proposed defaults remain configurable.

#### 1. Purpose and module boundary

The Lead module turns a Meta, TikTok, or staff-entered sales enquiry into a correctly identified Person, an opportunity Lead, the right city and sales owner, a pipeline stage, and a next action. OMN and Complaint intent hand off to separate Service and Complaints workflows under the same Person. It provides one workspace for sales work and keeps the complete history after Won, Lost, reopening, and later upsell.

The module owns common intake, normalization, matching, review, attribution, classification, assignment, the PDF's four sales pipelines plus the client-requested BESS pipeline, lead tasks and follow-up source dates, lead screens, and the operational timeline. It hands OMN intent to Service and Complaint intent to Complaints; an OMN capacity sale returns as a linked Upsell Lead. BESS stage rules remain pending. It uses shared Person, city, user/role, configuration, and immutable audit services. It supplies events and record links to Messaging, Reminders, Quotations, Customer/Project, HR, Marketing, and reporting. Those modules own sending, reminder delivery, pricing/payment, installation, staff availability, campaigns, and their own reports respectively.

The configurable stage engine also contains a Complaints pipeline definition. An intake receipt marked Complaint hands off to Complaints with its Person/source context. Complaints owns Ticket records, SLA clocks, engineer work, and closure; this Lead specification does not implement that workflow.

#### 2. Business terms and invariants

| Term | Meaning and rule |
| --- | --- |
| Person | One continuing identity from first enquiry through customer, installation, service, and upsell. A Person can have multiple Leads. Customer conversion keeps the same Person ID. **Required** |
| Enquiry | One incoming expression of interest or staff entry, with its own submitted time and source attribution. Repeated enquiries are retained separately. **Required** |
| Lead | One sales opportunity for a Person. A Lead has one current pipeline, one current stage, one city, and one current owner or a visible unassigned state. A genuinely new opportunity after Won or Lost gets a new Lead linked to the existing Person. **Required/confirmed** |
| Intake receipt | The provider delivery or manual submission before it is accepted as an Enquiry. It supports retries, validation, review, and error investigation. **Proposed record design for INT-08** |
| Lead status | Open, Won, or Lost is the stable business outcome; stage is the configurable workflow position. Stale is a flag on an open Lead, not a fourth outcome. **Proposed data model** |
| Original attribution | Each Lead keeps the source and campaign/ad/form/post/event/tracking identifiers of the Enquiry that established that opportunity. Later Enquiries add attribution rows and never rewrite that original source. The Person retains the separate histories of all linked Leads. Which Enquiry wins if provider events arrive out of order is **open**. |

Every accepted sales Enquiry links to exactly one Person and Lead. A Complaint-classified receipt links to a Person and hands off to one Complaint Ticket or visible Complaints review item; an OMN receipt hands off to one Service-owned work record or review item linked to the existing Customer/system. **Proposed:** one Person may have several open Leads only when they represent distinct opportunities; ambiguous submissions go to review. One provider delivery must not create duplicate Enquiries, Tickets, or OMN work records, and replaying an event must not repeat its side effects.

#### 3. Intake inputs and validation

| Input | Required capture and handling |
| --- | --- |
| Common accepted Enquiry | Name, phone, city, source/channel, submission time, and available campaign/ad/form metadata. Keep raw submitted values alongside normalized values. **Required** |
| Meta | Facebook/Instagram lead-form webhook and click-to-message conversation intake; retain campaign, ad set, ad, form, post/tracking identifiers when supplied, plus bill amount and property type when supplied. **Required** |
| TikTok | Lead form webhook or scheduled pull; retain campaign, ad group, ad, form, and tracking identifiers when supplied. **Required** |
| Offline | Walk-in, phone call, dealer, referral, exhibition, and door-to-door source. Require name, phone, city, customer type, and source; record entering staff member and source detail where relevant. Offer bill amount, roof type, expected budget, notes, and visiting-card/bill photos. Authorized event staff can use quick entry with the event source/tag. **Required** |
| Time and place | Store provider submission time and CRM receipt time separately. Use Asia/Karachi for display, business-hour rules, and reporting; retain an unambiguous stored instant. City is Lahore, Karachi, or Islamabad. **Required** |

Normalize phone into one international form and trim names. **Proposed:** use E.164 when enough country information is present; retain the raw phone and do not guess a country code for an ambiguous number. Normalize common city spellings to the three supported city values. A missing/invalid phone, unknown city, or suspected spam entry waits in the lead review queue. Offline form validation stops a submission with missing required fields before acceptance; imported or provider data may enter review instead. Matching checks normalized phone first, then email when supplied. A phone or email match that could identify several people must be reviewed instead of silently merged. **Proposed:** conflicting verified name, phone, or city values are shown to a reviewer and do not silently overwrite the Person.

##### 3.1 Intake outcome decision table

| Situation | Outcome | Side effect |
| --- | --- | --- |
| OMN intent with verified existing Customer/system | Hand off to Service for one OMN work record. | Preserve receipt and attribution; inspection, maintenance, and performance verification follow OMN rules. Any capacity sale creates a linked Upsell Lead. |
| OMN intent without a clear Customer/system match | Hand off to Service review. | Retain the receipt and possible matches; do not create an unrelated sales Lead. |
| Complaint intent with valid identity and required Ticket details | Hand off to Complaints for Person/Customer link and one Ticket. | Preserve source receipt and attribution; Complaints applies its Ticket stages and SLA. |
| Complaint intent missing Ticket category or description | Hand off to Complaints review. | Retain source receipt and show incomplete Ticket item; do not create a sales Lead. |
| No matching Person and valid, clear sales opportunity | Create Person, Enquiry, and Lead. | Classify, assign, start first-response clock, create call task, emit welcome event. |
| Matched Person; enquiry is clearly for the same open opportunity | Append Enquiry and attribution to that Lead. | Keep original attribution and current owner; add timeline activity and notify owner. Do not reset the first-response clock. |
| Matched Person; clearly distinct opportunity after Won/Lost | Create a new Lead under the same Person. | Keep earlier Lead/history unchanged; classify and assign the new Lead. **Confirmed user decision** |
| Matched Person; unclear whether the sale is new or the same | Hold for review. | Reviewer selects the existing Lead or creates a distinct linked Lead with a recorded reason. **Proposed review rule** |
| Multiple plausible Person/Lead matches or conflicting verified identity | Hold for review. | Reviewer selects/updates the Person and target Lead; no automatic merge. **Proposed** |
| Missing phone, unknown city, or suspected spam | Hold in lead review queue with a visible count and reason. | Reviewer can correct and accept or mark spam; spam stays auditable but is excluded from business reports. |
| Provider delivery cannot be parsed or persisted | Hold in the admin integration-error queue, not the lead review queue. | Retain raw receipt/error, retry with backoff, and allow authorized reprocessing. |
| Same provider event delivered again | Return the prior processing result. | Do not create a second Enquiry, Person, Lead, Ticket, OMN work record, task, or event. **Proposed idempotency design for required deduplication** |

The matching decision is about the **opportunity**, not only the phone number. A shared phone, multiple live opportunities, and a later enquiry after Won/Lost are never grounds for an automatic Person merge or automatic duplicate Lead. The PDF's general duplicate-phone wording is narrowed by the confirmed decision about a genuinely new opportunity.

##### 3.2 Processing and recovery contract

1. Authenticate/identify the provider or staff actor, capture the source event identifier and raw receipt, and record received time. Verify current provider permissions and payload rules before implementation.
2. Map every source into the common intake fields, then normalize and validate. Provider-specific fields remain available as attribution/raw data.
3. Resolve Person and sales opportunity or OMN/Complaint handoff as in the decision table. Accepting a sales Enquiry, creating a Lead when needed, and recording the processing result must be one consistent operation; a concurrent retry must produce the same result. An OMN or Complaint handoff records its destination outcome against the same receipt. **Proposed technical invariant**
4. On a new Lead, classify and assign, create the call task, and emit the welcome event. On a repeat sales Enquiry, notify the current owner and append attribution. On OMN or Complaint intent, deliver the receipt once to the corresponding Service or Complaints intake. Failures remain visible and retryable; no receipt is silently discarded.
5. Review resolution records reviewer, time, chosen action, corrections, and reason. Reprocessing a reviewed or failed receipt cannot repeat previously completed side effects.

#### 4. Classification, assignment, and first response

| Rule | Specification |
| --- | --- |
| Pipeline choice | Home → Domestic; shop/office → Commercial; factory/large load → Industrial; existing-customer additional offer → Upsell. BESS → distinct battery energy storage system sales pipeline once configured. OMN → separate Service-owned operations workflow linked to the existing Customer/system; a capacity sale creates a linked Upsell Lead. BESS and OMN stages and qualifying answers are **open**. Complaint intent hands off to the separate Complaints module. Unknown sales type enters Domestic with `type_to_confirm` until the first call, but an explicit BESS selection is not silently remapped. The Commercial/Industrial size or load threshold is **open**. |
| City pool | Select eligible staff in the Lead's city before choosing an owner. Lahore, Karachi, and Islamabad are the supported cities. **Required** |
| Owner selection | Industrial goes to the key accounts pool; other new sales Leads use round-robin among eligible sales executives. Eligibility considers role, city, active availability, leave/backup, and capacity. **Required** |
| No eligible owner | **Proposed:** place the Lead in a visible unassigned queue and alert the city regional manager. Do not assign across cities silently. |
| Repeat enquiry | Keep the current owner and notify them. Reassignment, if needed, is a separate audited action. **Required/proposed boundary** |
| Assignment history | Record previous/new owner, actor or rule, time, city, reason, and rule version for every automatic or manual assignment. **Proposed record detail supporting audit** |
| First response | Start the clock when an accepted new Lead is created; create the owner's call task. The proposed target is the first logged call within 15 working minutes, with manager alert on breach. Working hours, holidays, after-hours start/resume, and whether an attempted unanswered call counts are **open**. |

**Proposed round-robin behavior:** choose from the currently eligible pool in a transaction-safe sequence; advance its pointer only after a successful assignment. Manager reassignment requires a reason and does not erase the original assignment. HR supplies leave, backup, and availability; Lead Management applies the current rules and exposes the result.

#### 5. Records and field contract

| Record | Key fields and relationships |
| --- | --- |
| Person (shared) | Stable `person_id`, name, normalized and raw phone, email, default city/type, language, channel consent/opt-out, created/updated time. Customer status links to this ID. |
| Lead | `lead_id`, `person_id`, city, opportunity type, pipeline and configuration version, current stage, status, `type_to_confirm`, owner, estimated value in PKR if known, Hot/Warm/Cold, next follow-up, created/closed time, first-response time, stale flag/last meaningful activity, loss reason if Lost. |
| Enquiry/attribution | `enquiry_id`, Person ID and Lead ID for sales, Ticket reference for Complaint, or OMN work-record reference, source/channel, submitted/received time, original/repeat marker, campaign, Meta ad set or TikTok ad group, ad, form, post, event, tracking tags, source detail, entering staff member, optional bill/property/roof/budget, raw submitted values. |
| Intake receipt | Provider, provider event ID or manual submission ID, raw payload reference, received/processed times, processing state, attempt count, error, review reason/resolution. Raw personal data has restricted access. |
| Assignment and transition | Lead, before/after owner or stage, actor, time, reason, rule/configuration version, and related event ID. |
| Lead activity | Typed chronological record for call and outcome, note, meeting, task, file, message/reply, feedback, quotation, payment, and system event. Keep a reference to the source record. |
| Note and file | Author/uploader, time, Lead/Person links, visibility, file type/reference; notes can be pinned. Files may include bill, visiting card, site photo, survey, quote, or contract. |
| Meeting and task | Meeting type, start, duration, address/map or online link, attendees, agenda, outcome, notes, next step; task owner, due/reminder time, state, source Lead/Meeting, completion time. |
| Pipeline configuration | Pipeline/stage IDs, ordered labels, required-field and allowed-move rules, role limits, entry/exit actions, task/message/reminder triggers, follow-up intervals, effective version. |
| Audit entry (shared) | Immutable actor, time, entity/action, before and after values for creates, updates, deletes, assignments, transitions, and exports. The operational timeline is a view of work events and does not replace the audit log. |

Stable IDs must link the Person, Lead, Enquiry, and related records. Configuration revisions must not rewrite past transitions. If an admin removes or reorders a stage used by live Leads, migration behavior must be reviewed before activation. Personal contact details, files, and raw receipts obey server-side field/role checks and the shared retention and backup policy.

#### 9. Access and audit

| Role | Lead-module access |
| --- | --- |
| Sales executive / key account manager | View and work assigned Leads, activities, tasks, and meetings; enter offline Leads within authorized city; see only allowed contact fields. Key accounts receives Industrial routing. |
| Regional manager | View city Leads and queues, assign/reassign within city, handle breaches, and reopen Lost under the configured rule. |
| Director | View and report across cities, including pipeline outcomes and escalations. |
| Marketing | View permitted source/campaign attribution and lead-quality outcomes; authorized event staff may enter event leads through the offline form. No general edit access to sales stage or private notes. |
| Admin | Configure pipelines, assignment/rules, users/roles, and integration-error handling; access to raw payloads is separately restricted. |
| Other module users | Read only the Lead/Person context needed for their quotation, finance, service, engineer, or customer handoff task. |

Every list, detail, change, export, and integration endpoint applies server-side role, owner/city, and field-level checks. Restrict phone and address to roles that need them. Log creates, updates, deletes, assignments, transitions, review decisions, settings changes, and exports with actor/time and before/after values. The exact permission matrix and export limits are **open** for role-by-role approval.

#### 10. Cross-module event and handoff contract

| From Lead | Consumer and result |
| --- | --- |
| Lead created / stage changed | Messaging receives stable event ID, Person/Lead IDs, city, pipeline/stage, actor/time, and approved template variables. Messaging checks consent, lead-level pause, quiet hours, language, and provider rules; returns queued/sent/delivered/read/failed and reply events for the timeline. A welcome created from 21:00–08:00 Asia/Karachi queues until 08:00. The 1-minute welcome target applies during permitted sending hours. |
| Lead meeting or follow-up date created/changed | Reminders receives source record ID, version, recipients, and due date; it schedules, updates, or cancels notices without duplicates and returns status to the Lead profile. |
| First survey/meeting completed | Messaging/Feedback requests the source-defined 1–5-star rating and comment, links it to the Person, Lead, stage, and staff member, and returns it to the timeline. Poor feedback creates a manager alert/callback under the configured threshold. |
| Lead assigned or first-response breached | HR supplies availability/backup; the notification service alerts owner/manager and records the event. |
| Quotation/approval/advance result | Quotations/Finance returns accepted quote/version, signed-document link, discount approval, and payment gate result. Lead validates the relevant stage and Won transition; it does not invent payment state. |
| Won | Customer/Project activates a Customer under the same Person, links the Lead and accepted quote, and starts handover idempotently. Industrial Contract may already have a draft handover/schedule; Won reuses it. Installation scheduling remains blocked until advance is recorded. |
| Source and campaign identifiers | Marketing receives attributable lead outcomes without changing original attribution; reports can connect posts/events and later wins. |

**Proposed event envelope:** unique event ID, event type, schema version, occurred time, Person ID, Lead ID, source record/version, city, actor, and allowed payload. Consumers must be able to retry safely. The Lead timeline displays returned message, reminder, quotation, payment, and handover statuses but their source modules own those records.

#### 11. Reports and operational measures

Show Lead count and value by city, owner, pipeline, stage, source/campaign, and temperature; overdue follow-ups, first-response breaches, Stale Leads, stage duration, wins/losses, conversion, and selected loss reasons. Drill down to the authorized underlying Leads. Distinguish **unique Leads**, **Enquiries**, and **People** so a repeat Enquiry does not inflate opportunity count. Preserve first-touch and later-touch attribution separately; the chosen attribution model for cost per lead/sale is **open**. Export only authorized fields and audit the export.

Measure the source's one-minute intake gate from a valid Meta/TikTok **submission time** to an accepted, classified, assigned Lead with stage `New`. Also record CRM receipt, acceptance, and assignment times to separate provider/pull delay from CRM processing. Review and provider-error cases are reported separately, not counted as successful Leads. The PDF says the welcome is sent within a minute of the Lead-created event; the [Lead Intake requirements](REQUIREMENTS.md) call for one welcome received within a minute during permitted sending hours, but do not define that delivery clock's start precisely. Track submission, Lead creation/event, queue, send, and delivery times, and report total submission-to-delivery time too. The delivery clock origin, provider-timestamp/clock-skew convention, and whether TikTok pull can meet the intake gate are **open**. Overnight welcomes queue until 08:00 under the confirmed quiet-hours rule.

#### 13. Acceptance scenarios

| ID | Given / when | Expected result |
| --- | --- | --- |
| L-01 | A valid Meta form is submitted with a known city and new phone. | One Person, Enquiry, and Lead are accepted, classified, assigned in the correct city, and placed in `New` within 1 minute of source submission; one welcome event is emitted. |
| L-02 | A valid TikTok form is submitted through webhook or scheduled pull. | The same one-minute submission-to-assignment behavior as L-01; TikTok ad group and other supplied attribution are retained. Provider/pull latency is measured separately. |
| L-03 | Staff enter a valid walk-in/call/dealer/referral/event/door-to-door enquiry. | Required offline fields are validated, possible matches shown, staff/source detail retained, and one Lead follows the common path. |
| L-04 | A provider resends the same event. | No second Enquiry, Person, Lead, call task, or welcome event is created. |
| L-05 | The same Person asks again about the same open sale through another campaign. | One existing Lead remains; a new Enquiry/activity and attribution row appear, first-touch stays unchanged, and its owner is notified. |
| L-06 | A Person with an earlier Won or Lost opportunity starts a clearly new sale. | A new Lead links to the same Person; prior Lead, customer link, history, and attribution remain intact. |
| L-07 | A phone matches several plausible identities or the opportunity is unclear. | The receipt enters review; no automatic merge or new duplicate Lead is made. |
| L-08 | Incoming data lacks a phone, has an unknown city, or is suspected spam. | The review count and reason are visible; correction can accept it, and spam stays auditable but is absent from business reports. |
| L-09 | An integration receipt fails to process and is retried. | It appears in the integration-error queue, retains raw/error/attempt history, and successful reprocessing creates the business records once. |
| L-10 | Domestic, Commercial, Industrial, and Upsell examples are entered. | Each reaches the correct pipeline and eligible city owner; Industrial routes to key accounts. Unknown type uses Domestic with type-to-confirm. |
| L-11 | A user attempts a forward stage move without a required field, or selects Lost without a reason. | The server rejects the move. A valid transition records actor/time and emits its configured actions once. |
| L-12 | A Domestic survey meeting is booked, rescheduled, then completed. | Its stage/source dates update; owner/engineer in-app and customer WhatsApp confirmations are issued. Staff in-app/push and customer WhatsApp/SMS 1-day/2-hour reminders use the latest booking; customer reminders include address and engineer name. The outcome and next step appear on the Lead, and the first completed survey creates one feedback request. |
| L-13 | An open Lead has no qualifying activity for 7 then 14 days. | Stale flag and daily owner notices start at day 7; manager notification occurs at day 14 under configured business rules. |
| L-14 | A manager reopens Lost with a reason. | The Lead resumes without erasing its earlier loss reason/event; the action is visible in timeline and audit. |
| L-15 | A sales user attempts an unauthorized other-city Lead read/export or a stage edit outside their role. | Server denies it and restricted contact fields stay hidden; permitted changes/exports are audited. |
| L-16 | A Domestic/Commercial/Industrial Lead is marked Won. | Applicable quote, document, and advance gates are checked; Customer uses the existing Person; handover runs once; installation cannot be scheduled before recorded advance. Test the approved manager exception only after that decision is resolved. |
| L-17 | A valid Lead submission occurs during 21:00–08:00 Asia/Karachi, or during permitted hours. | An overnight welcome queues until 08:00. A permitted-hours Lead-created event produces one welcome within the 1-minute target when consent/provider conditions allow; measure both send and delivery, and retain submission-to-delivery time. Final delivery clock origin remains open. |
| L-18 (client extension) | Domestic, BESS, OMN, and Complaint intent arrive from different configured channels. | Channel attribution remains intact; BESS uses its own sales pipeline when configured, OMN creates/links one Service work record under the existing Customer/system, and Complaint intent reaches the Complaints Ticket workflow. An OMN capacity sale creates one linked Upsell Lead. BESS/OMN stage checks await their definitions. |

#### 14. Delivery slices and dependencies

| Slice | Lead deliverable | Completion gate |
| --- | --- | --- |
| A. Foundation | Shared Person/Lead IDs, city/role checks, audit, Excel import. | Repeat phone does not create an automatic duplicate Person; manager can import and filter by city. |
| B. Common and offline intake | Normalization, matching/review, Enquiry/attribution, staff form. | Valid offline intake is classified; incomplete/ambiguous data is visible for review. |
| C. Assignment and stages | Eligibility/round-robin, the PDF's four sales pipelines, transition rules, call task, follow-up/Stale; BESS stage definition follows separately and OMN hands off to Service. | Valid Lead on a configured path reaches correct owner/stage; invalid move/Lost without reason is blocked. |
| D. Sales workspace | List/board, profile/timeline, notes/files, meetings/tasks, manager/review views, mobile layout. | Authorized staff can work the Lead end to end and see audit-backed history. |
| E. Online adapters | Meta and TikTok adapters, receipts, retries, integration-error queue. | Valid submissions meet the 1-minute intake gate; retries do not duplicate. |
| F. Cross-module journey | Messaging/reminders and quotation/payment/customer handoff. | Welcome, meeting reminders, Won gates, and customer/project continuity pass end-to-end. |

Slice F depends on later build phases; it is an acceptance gate for the complete Lead journey, not a transfer of those modules' ownership into Lead Management.

#### 15. Decisions to resolve before build configuration

1. What facts or staff action prove a matched Enquiry is a genuinely new opportunity, especially when another Lead is open or a phone is shared? Who resolves ambiguous matches and verified-detail conflicts?
2. What connected-load or system-size rule separates Commercial and Industrial, and who can correct a pipeline or map an in-progress stage?
3. What working hours/holidays apply to the first-call clock? Does an unanswered attempt count? When does an after-hours clock start or resume?
4. How is initial Hot/Warm/Cold selected, what qualifies as meaningful activity for Stale, and who may alter temperature or next follow-up?
5. What are capacity limits, leave backup order, round-robin pool membership, and fallback owner or queue when no one is eligible?
6. Who can skip/backtrack a stage, reopen Lost, reassign a Lead, or approve a reviewed receipt? Which reason codes and role limits apply?
7. Does manager approval allow Won without advance despite the stage tables, and for which pipelines? Installation scheduling remains blocked until the advance is recorded.
8. At Industrial Contract, is the milestone schedule a draft or active schedule, and how is it reused at Won?
9. Which Meta/TikTok account owners, provider permissions, form fields, approved message templates, and production access are available?
10. What exact role/field/export matrix, retention period, launch volume, search/list latency targets, and attribution report model should be approved? How is original attribution selected for out-of-order provider deliveries?
11. Can Meta/TikTok delivery and the chosen TikTok pull cadence meet the source submission-to-assignment target? Does the permitted-hours welcome delivery minute start at source submission or Lead creation/event, and which provider timestamp and clock-skew convention applies?
12. Which form answers select BESS and OMN? What are BESS stages, required data, actions, owners, and close gates? What are OMN's stages, inspection evidence, Service owner rules, and completion checks?

The first confirmed exception to the PDF's blanket same-phone rule is already settled: a **genuinely new** opportunity after Won or Lost creates a **new Lead under the existing Person**. The other items above remain open and must not be treated as confirmed defaults.
