# Marketing calendar, campaigns, and offline events plan (draft)

Sources: [module requirements](REQUIREMENTS.md), especially MKT-01–09 and acceptance scenario 8; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 26–31. This plan completes the Marketing calendar feature listed in build phase 3. The shared reminder engine is planned in [Messaging plan](../messaging/PLAN.md), and lead intake/attribution is planned in [Lead Intake plan](../lead/intake/PLAN.md). Choices marked **proposed** need client confirmation.

## 1. Goal and boundaries

Give Marketing one calendar to plan, approve, manually publish, and measure Facebook, Instagram, TikTok, and offline activity. Preserve campaign/post/event tags on incoming leads so the company can trace content and spend through to sales.

| Neighbor module | Marketing contract |
| --- | --- |
| Lead intake | Marketing owns campaign, post, event, and tracking identifiers; intake records those tags on the lead without overwriting original attribution and applies common duplicate checks to event leads. |
| Messaging and reminders | Marketing publishes post/event due dates and owners; the shared scheduler delivers draft, approval, publishing, results, gap, and event reminders. Replies from posts/ads can start a conversation and pass through lead intake. |
| Inventory | Event materials and giveaways are issued against an event reference from city stock. Marketing sees requested/issued quantities, not a separate stock ledger. |
| Finance | Campaign/event budgets and manually entered spend feed cost reports and can be compared with Finance spending. |
| HR and performance | Marketing measures include on-time posts, approval turnaround, leads/cost, and sales-rated lead quality. |

Phase 1 of this feature means calendar planning, approval, and **manual publishing** from native tools. Direct Meta/TikTok scheduling/publishing, imported ad spend, and imported engagement results belong to a later integration phase where official provider access permits them. Verify current provider permissions, review requirements, and limits before implementing any direct API path.

## 2. Calendar and post lifecycle

~~~mermaid
flowchart LR
  A[Idea] --> B[Draft]
  B --> C[In review]
  C --> D{Approval}
  D -- Changes --> B
  D -- Approved --> E[Approved with time]
  E --> F[Scheduled]
  F --> G[Manual publish and link]
  G --> H[Published]
  H --> I[Results entered]
  I --> J[Reported]
~~~

Show month, week, and list views under Marketing. Each card shows channel, time, status, and owner, with a status badge and channel color. Filter by channel, city, campaign, content type, status, and owner. Include offline events in the same calendar with their own color. A 14-day gaps strip highlights missing channel/day plans; if a channel has no post planned in the next 7 days, alert the marketing lead every morning until fixed.

Drag-and-drop may reschedule an unpublished post and must update its reminder jobs. A Published post cannot be rescheduled; a correction requires a new post/version or a documented follow-up action. Every schedule/status change records actor, time, old/new value, and reason where required.

### Post data and status rules

A post idea can have channel-specific Facebook, Instagram, and TikTok versions while sharing one overall idea. Store title, channel/version, scheduled time and Asia/Karachi timezone, content type, English/Urdu captions and hashtags, media with channel-size validation, target city/customer type/audience note, campaign, tagged CTA link, creator, approver, status, published link, and results. CTA destinations may be a form, WhatsApp number, or landing page. Content types include education, installation story, testimonial, offer, festival, load-shedding/tariff news, event, and short video.

The allowed path is Idea → Draft → In review → Needs changes → Approved → Scheduled → Published → Reported, plus Failed/Cancelled with a recorded reason. Needs changes returns the item to the creator with comments. Approved requires a fixed date/time. The marketing lead approves ordinary posts; Director approves offers and price claims. A creator cannot approve their own offer post. A customer photo, name, or testimonial cannot be approved without **publishing consent** recorded on the customer; this is distinct from messaging opt-in.

At the manual publishing slot, show the approved caption/media and a copy action. Remind the owner, who publishes in the native app/business tool, pastes the live post link, and marks Published. A post cannot be marked Published without that link. If the later direct-publishing API fails, return it to Scheduled with the error and create an owner task; avoid a duplicate live post on retry.

## 3. Campaign attribution, results, and assets

A campaign stores name, channel, objective, city, customer type, start/end dates, budget, and linked posts/ads. Tracking tags on post links and forms carry campaign and post IDs into the common lead intake; offline-event leads carry the event ID. The lead profile shows the source, and later enquiries add attribution without erasing the first source. The campaign view shows leads, hot leads, won deals, revenue, cost per lead, and cost per sale by post/channel/city.

Enter ad spend manually daily or weekly in the initial delivery; later import spend from platforms. Enter post results through a quick weekly screen: reach/views, likes, comments, shares, saves, clicks, messages, leads, and paid cost. Later results import must retain source and import time. Report content types that produced leads, effective posting days/times, channel and city comparisons, and no-engagement posts. A marketing lead may mark a post template for reuse.

Keep an asset library for logos, images, videos, installation photos, and approved captions. Store tags, version, usage rights, and license notes for music, stock images, and fonts. The review checklist covers logo, colors, tone, and approved wording for savings, payback, and warranty claims. Preserve the consent record and asset version used for each published post so an audit can show what was approved.

## 4. Reminder and offline-event rules

Marketing owns the due date and recipient; the shared Messaging/Reminder module schedules, reschedules, delivers, and logs each reminder.

| Trigger | Recipient and time |
| --- | --- |
| Draft due | Creator the day before and on the due day; marketing lead follows up if missed. |
| Post submitted for approval | Approver immediately, then daily; escalate after 24 hours. |
| Manual publishing slot | Owner 1 hour before and at the scheduled time, with caption/media/copy action. |
| Post not marked Published | Owner, then marketing lead, 1 hour after slot. |
| Channel with no posts in next 7 days | Marketing lead every morning until fixed. |
| Key date approaching | Create an idea card from a maintained yearly list 14 days before. |
| Results missing after publication | Owner once at day 7, then in weekly digest. |
| Offline event approaching | Event owner and assigned staff 7 days, 1 day, and the morning before. |

An offline event stores type, place, city, dates, budget, assigned staff, stock materials, and lead target. Examples include exhibitions, dealer meets, door-to-door drives, and billboard dates. Staff use a quick lead-entry form with the event as source and the common phone/email deduplication rules. Issue banners, brochures, or giveaways from Inventory against the event reference. Afterward, record leads gained, cost per lead, later won deals, and lessons learned; compare budget with spend in Finance.

## 5. Records, screens, and access

| Record | Minimum planned content |
| --- | --- |
| Campaign | Channel/objective/city/type, date window, budget/spend, linked ads/posts/events, tracking ID. |
| Post idea and channel version | Title, type, channel, scheduled time, captions/hashtags, media/CTA, target, owner/approver, status, published link, results. |
| Post transition/approval | From/to status, actor/time, comments/reason, approval rule, consent and brand-check result. |
| Asset and consent link | Asset tag/version/rights/license, customer identity and publishing-consent evidence where applicable. |
| Spend and results | Period, campaign/post/channel/city, manual/import source, amount and engagement measures. |
| Offline event | Type/place/city/dates, budget, staff, materials/stock reference, lead target, reminder state, actual leads/results. |

Screens: month/week/list calendar and gaps strip; post editor and per-channel preview; approval queue with brand/consent checks; manual-publishing view; campaign and spend view; weekly results entry; asset library; offline-event planner and quick lead-entry; reports with source drill-down.

Marketing creator edits own posts/assets and submits review. Marketing lead approves ordinary posts, schedules, manages campaigns, and sees results. Director approves offers and price claims. Regional manager sees the city plan and requests local posts. An optional designer/agency can upload drafts/assets only. Server checks each city/role action, status transition, consent, and export; all creates/edits/deletes and approvals enter the immutable audit.

## 6. Delivery slices and acceptance checks

| Slice | Deliverable | Gate |
| --- | --- | --- |
| A. Calendar and data | Month/week/list, filters, post/campaign/event records, channel versions, gaps | Staff can find planned activity by channel/city/campaign; a 14-day gap is visible. |
| B. Review and assets | Status engine, role approvals, consent/brand checks, asset library | Idea reaches Approved with actor/time trail; creator cannot approve own offer; customer-photo approval is blocked without consent. |
| C. Manual publishing | Scheduled slots, reminders, caption/media copy, native-tool workflow, published link | Rescheduling changes reminders; Published requires live link and cannot be rescheduled. |
| D. Attribution and events | Tagged links/forms, lead intake connection, event quick entry, Inventory material reference | Tagged lead keeps campaign/post; event lead keeps event source without a duplicate Person/Lead. |
| E. Spend and results | Manual spend, weekly results, campaign/post reports, budget comparison | Leads, hot leads, wins, revenue, cost per lead/sale drill into source records; missing results generate a reminder. |
| F. Later integrations | Direct publishing and spend/results import after provider approval | A failed API publish returns to Scheduled with error/owner task and does not silently duplicate a live post. |

The source's seven Marketing acceptance tests must pass: audited Idea-to-Published path, offer approval separation, reminder updates on reschedule, tagged-lead attribution, customer-photo consent, seven-day channel-gap alert, and event reminders/source attribution. These are also prerequisites for the final phase-7 client acceptance.

## 7. Decisions to settle

| Decision | Needed input |
| --- | --- |
| Brand and claims | Approved logo/colors/tone and exact savings, payback, warranty, and offer wording. |
| Publishing consent | How customer photo/name/testimonial consent is recorded, checked, and revoked. |
| Account access | Who owns Meta/TikTok accounts and can grant current API permissions for later publishing/results import. |
| Media rules | Channel size/format limits and who reviews failures before approval. |
| Attribution | First-touch versus later-touch reporting and treatment of multi-post/multi-channel leads. |
| Spend and budgets | Daily/weekly spend owner, cost attribution, and Finance reconciliation. |
| Key dates | Maintained yearly list, city-specific dates, and idea-card owner. |
| Offline materials | Which event materials are inventory-tracked, approval thresholds, and return handling. |

Phase 1 can launch with manual publishing after these policy choices are recorded. Direct provider publishing and automated ad data imports remain later integration work.
