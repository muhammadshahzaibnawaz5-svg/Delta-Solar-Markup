# Marketing calendar, campaigns, and offline events specification (draft)

**Status:** Functional specification for discussion. This expands [PLAN.md](PLAN.md); proposed policies are not approved launch settings.

**Sources:** [module requirements](REQUIREMENTS.md), especially MKT-01–09, INT-01–08, MSG-01–06, DATA-01–04, SEC-01–02, NFR-01–07, TECH-01–04, and acceptance scenario 8; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 26–31.

**Decision labels:** **Required** is stated by the source or confirmed by the client. **Proposed** is a reviewable design choice. **Open** needs client/provider input. React, FastAPI, PostgreSQL, and Contabo hosting are confirmed; provider capabilities and deployment versions are not.

## 1. Purpose, ownership, and release boundary

Marketing owns the planning calendar, campaign/post/event records, content approval, manual publishing handoff, asset library, spend entry, results, and attribution definitions. Lead intake owns creation/deduplication of Leads and stores campaign/post/event tags. Messaging/Reminders owns delivery of notifications. Inventory owns event stock movements; Finance owns financial expense evidence; HR consumes marketing KPI source records.

The initial feature release supports planning, approval, native-tool manual publishing, manual spend/results, and offline events. Direct Meta/TikTok publishing and automated spend/results import are later integrations, conditional on official access and terms. The seven Marketing acceptance tests in the PDF and [module requirements](REQUIREMENTS.md) must pass before full product acceptance.

## 2. Calendar and scheduling contract

Under Marketing, show month, week, and list views. A card shows channel, scheduled local time, status, and owner with channel color and status badge. Filter by channel, city, campaign, content type, status, and owner. Offline events appear on the same calendar in a distinct style. All stored instants include a time-zone reference; default display is Asia/Karachi.

Unpublished posts can be rescheduled by drag-and-drop or editor action if the user is authorized. Save old/new slot, actor, time, and reason where required; notify the reminder service to replace pending notices for the changed source version. Published posts cannot be rescheduled. **Proposed:** changing an approved post's date/content returns it to review if the approved material or claims changed; whether a time-only change needs reapproval is **open**.

Highlight missing channel/day plans over the next 14 days. If a channel has no planned post in the next 7 days, notify the marketing lead every morning until fixed. **Open:** define which channels/cities require coverage, whether Approved/Scheduled posts count as planned, holidays, and what constitutes a gap. The engine must use one documented rule for the strip and the daily alert.

## 3. Post idea, channel version, and status contract

A shared idea may have separate Facebook, Instagram, and TikTok channel versions. Each version carries its own caption/media, schedule, approval evidence, published link, status, and results. **Proposed:** an idea has a parent ID, while every channel version is the publishable unit with a stable ID; this prevents one platform's failure from changing another's status. The exact parent/status aggregation rule is **open**.

| Field group | Minimum data |
| --- | --- |
| Identity | Idea/version IDs, title, channel, content type, city/customer-type target, audience note, campaign, creator, owner, approver, created/updated time. |
| Content | English/Urdu captions and hashtags, media asset/version, channel format validation, CTA destination and tagged link/form/number. |
| Schedule | Scheduled instant and time zone, prior slots, manual publisher, fixed approval slot, reminder source version. |
| Decision | Status, transition actor/time, reviewer comments, brand/claims check, consent evidence, approval scope and version. |
| Publication and learning | Published URL/time, native or later API method, failure/retry reference, weekly results, paid cost, report status. |

Supported content types include educational, installation story, customer testimonial, offer, festival, load-shedding/tariff news, event, and reel/short video. CTA destinations include a form, WhatsApp number, or landing page. Validate media against the current channel-specific size/format rules before approval; the exact limits must be maintained from provider guidance rather than hard-coded guesses.

| Transition | Entry condition and actor |
| --- | --- |
| Idea → Draft | Creator begins content; marketing staff may suggest an idea. |
| Draft → In review | Creator submits a channel version with content, target, campaign/CTA where applicable, and a proposed slot. |
| In review → Needs changes | Approver records comments; the creator can revise and resubmit. |
| In review → Approved | Authorized approver confirms content, brand/claims, consent, media, and fixed date/time. Marketing lead approves ordinary posts; Director approves offers or price claims. A creator cannot approve their own offer post. |
| Approved → Scheduled | Authorized user/system assigns the approved version to manual publishing or later provider scheduling. |
| Scheduled → Published | Manual owner enters a live post URL after native publishing; later provider callback may supply it. No Published state without a link. |
| Published → Reported | Marketing records results and the period/source. |
| Any permitted state → Failed/Cancelled | Record reason, actor/system, time, and recovery or replacement reference. Exact allowed origins and re-entry policy are **open**. |

Every transition is audited. Do not silently overwrite an approved version; preserve the reviewed content/assets and the new version after changes. **Proposed:** reject stale updates using the version number so concurrent editors cannot replace an approval or schedule without notice.

## 4. Approval, consent, brand, and asset controls

At review, show a checklist for logo, colors, tone, and approved savings/payback/warranty claims. Director approval is required for offers and price claims. A post containing a customer photo, name, or testimonial cannot be approved unless the Customer record contains publishing consent for that use. Publishing consent is separate from message opt-in. Preserve the consent record, approved asset version, reviewer, decision time, and content version used for each published post.

Assets include logos, images, videos, installation photos, and approved captions. Store tag, version, owner, usage rights, source, license note for third-party music/images/fonts, and use references. A reusable post template can point to an approved structure, but must not inherit a customer's consent or a new claim approval automatically. **Open:** consent granularity, expiry/revocation handling, rights verification, brand wording, and who may approve exceptions. If consent is revoked before publication, block the publish step and route the version for review; treatment of already published posts needs client policy.

## 5. Manual publishing and later provider path

At the initial scheduled slot, show the approved caption, hashtags, media, and copy action to the owner. Remind the owner 1 hour before and at the slot. After publishing through native tools, the owner pastes the live URL and marks the channel version Published. If the slot passes without a Published record, alert owner then marketing lead 1 hour after. Record actual publication time separately from scheduled time to support on-time reporting.

Later direct publishing uses official Meta/TikTok interfaces only after account ownership, API permissions, review requirements, and rate limits are checked. A failed API attempt returns the version to Scheduled with an error and owner task as the PDF states. **Proposed:** persist provider request ID and reconcile whether a live post was created before retrying, so a timeout cannot duplicate public content. Provider-specific retry and reconciliation behavior are **open** until access is verified.

## 6. Campaign, tracking, and attribution contract

A Campaign stores name, channel, objective, city, customer type, start/end dates, budget, tracking ID, linked posts/ads/events, and spend source. A tagged link or form carries campaign and post IDs into common Lead intake; an offline event lead carries event ID and source detail. Keep original source/campaign/post/event attribution immutable and append later enquiries as separate attribution events. Repeat enquiries do not create another Person or Lead for the same opportunity; a genuinely new opportunity after Won/Lost creates a new Lead linked to that Person.

| Direction | Required data and owner |
| --- | --- |
| Marketing → Lead intake | Stable campaign/post/event IDs, channel, tracking tags, target city/type, and source metadata. Intake validates the submitted tags and retains raw provider values. |
| Lead intake → Marketing | Lead/Person IDs, original and later touch IDs, creation/qualification status, temperature, Won/Lost result, city, and authorized value/revenue references. |
| Finance → Marketing | Approved campaign/event spend and payment evidence for reconciliation; Marketing manual spend entries retain period, source, actor, and later correction history. |

Campaign views must show leads, Hot leads, Won deals, revenue, cost per lead, and cost per sale by post/channel/city, with drill-down to authorized source records. **Open:** first-touch versus multi-touch credit, spend allocation across posts/cities, whether a repeat enquiry counts as a lead, revenue basis (contracted versus invoiced versus collected), and denominator/zero rules. Do not label a report's calculation final until these formulas are recorded in the dashboard metric catalog.

## 7. Spend, results, and learning

Initial spend is entered manually daily or weekly; store period, amount in PKR, campaign/post/channel/city, source, actor, and correction link. Later imported spend must identify provider/import time and avoid double counting the manual period. Weekly post results capture reach/views, likes, comments, shares, saves, link clicks, messages, Leads, and paid cost where applicable. Track measurement window and source because platform counters can change.

Reports compare effective content types, posting days/times, channel/city results, and no-engagement posts. A marketing lead can mark a post structure as reusable. Reported status requires results, but the required measures and handling of unavailable platform metrics are **open**. A missing result 7 days after publication creates one owner reminder, then appears in the weekly digest.

## 8. Reminder schedule and idempotency

Marketing supplies source ID/version, due time, recipient, and change/cancel events. The shared reminder service schedules and logs delivery without duplicates.

| Trigger | Recipient and timing |
| --- | --- |
| Draft due | Creator day before and on due day; marketing lead follows up on missed submission. |
| Submitted for approval | Approver immediately and daily; escalate after 24 hours. |
| Manual publish slot | Owner 1 hour before and at scheduled time. |
| Not marked Published | Owner, then marketing lead, 1 hour after slot. |
| No planned posts in next 7 days | Marketing lead each morning until coverage exists. |
| Key date | Create idea card from maintained yearly date list 14 days before. |
| Results missing | Owner once at day 7, then weekly digest. |
| Offline event | Owner and assigned staff 7 days, 1 day, and event morning. |

Reschedule, approval reversal, cancellation, publication, and result entry cancel or replace obsolete reminders. **Proposed:** deduplicate by source version + trigger + recipient + scheduled instant. Exact staff notification channel and holiday/digest handling are shared Messaging decisions.

## 9. Offline event workflow

An event stores type, place, city, start/end, budget, owner/staff, stock materials, target Leads, reminders, and later results/lessons. It appears on the calendar. Staff quick-entry Leads through the same intake path with event source ID; phone/email matching and review rules are identical to other channels. Inventory issues banners, brochures, or giveaways against the event reference and records returns. Finance compares budget with spend; Marketing records Leads, cost per Lead, later wins, and lessons.

**Open:** material tracking categories, issue/return approval limits, event cancellation behavior, event-level attribution, and which financial expenses count in event cost.

## 10. React screens, FastAPI checks, and persistence

Screens: calendar and gap strip, idea/channel editor and preview, review queue/checklist, manual-publish task, campaign and spend views, weekly results entry, assets/templates, offline-event planner and quick Lead entry, and source-linked reports. Mobile screens must support field event entry and manual publishing. FastAPI checks role, city, owner, state transition, consent, claim approval, and export permission on every action. PostgreSQL stores versioned content, decisions, consent/asset references, campaign tags, spend/results, events, reminder source references, and immutable audit entries.

Creator edits own drafts and submits review; marketing lead approves ordinary content and manages schedule/campaign/results; Director approves offers/price claims; Regional manager sees the city plan and requests local content; optional designer/agency uploads drafts/assets only. Exact cross-city edit and agency access are **open**. Restricted customer and financial data must not leak through previews, aggregates, or exports.

## 11. Acceptance scenarios and phase gate

1. An idea with separate channel versions reaches Published; each transition records actor/time and preserves the approved content and final URL.
2. A creator cannot approve their own offer; Director approval is required for an offer or price claim; customer-photo approval fails without recorded publishing consent.
3. Drag-and-drop reschedule of an unpublished version updates reminders exactly once. Published versions cannot be rescheduled.
4. A tagged link/form Lead retains campaign and post; an offline event Lead retains event source and common deduplication. Repeat enquiry does not inflate unique Lead count.
5. A seven-day channel gap appears in the 14-day strip and alerts the marketing lead until fixed; event reminders reach assigned staff at 7 days, 1 day, and event morning.
6. Manual publishing requires a live URL. Results/spend entries can be traced to actor, period, and campaign; report numbers open their authorized source rows.

## 12. Open decisions before production configuration

| Decision | Needed answer |
| --- | --- |
| Content and consent | Brand/claims wording, customer publishing-consent scope and revocation policy, and third-party asset rights review. |
| Scheduling | Required channel/city coverage, gap rule, time-only reapproval, missed-slot handling, and key-date ownership. |
| Attribution and cost | First/multi-touch model, repeat-enquiry counting, revenue basis, spend allocation, and Finance reconciliation. |
| Provider access | Meta/TikTok account owners, permitted API scopes, current media limits, later publish and results-import capabilities. |
| Offline events | Tracked materials, return rules, budget and approval limits, event cost definition. |

Initial manual publishing can proceed once its approval, consent, and attribution policies are agreed. Direct publishing and ad imports remain later integration work.
