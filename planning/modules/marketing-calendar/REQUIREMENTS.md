# Marketing calendar, campaigns, and offline events requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Social and offline planning, approval, manual publication, attribution, assets, results, and reminders.

## Functional requirements

- **INT-07 — Attribution.** Preserve original channel, campaign, ad, form, post, event, and tracking tags. Subsequent enquiries may add attribution but must not overwrite the original source.

### Social media calendar (PDF section 13)

- **MKT-01 — Calendar.** Under Marketing, show month, week, and list views. Cards show channel, time, status badge, and owner, colored by channel. Filter by channel, city, campaign, content type, status, and owner. Drag-and-drop reschedules unpublished posts and updates reminders; published posts cannot be rescheduled. Highlight channel/day gaps in the next 14 days; alert the marketing lead every morning until fixed when a channel has no posts planned in the next 7 days. Include offline events (such as exhibitions, dealer meets, door-to-door drives, and billboard dates) on the same calendar in their own color.
- **MKT-02 — Post record.** Store title and per-channel versions for Facebook/Instagram/TikTok, scheduled time and time zone (default Asia/Karachi), content type, English/Urdu captions and hashtags, media with channel-size validation, target city/type/audience note, campaign, tagged CTA/link, creator, approver, status, published link, and results. CTA destinations include a form, WhatsApp number, or landing page. Content types include educational, installation story, testimonial, offer, festival, load-shedding/tariff news, event, and reel or short video.
- **MKT-03 — Approval workflow.** Support Idea → Draft → In review → Needs changes → Approved → Scheduled → Published → Reported, plus Failed/Cancelled with reason. Any marketing user may suggest an Idea; the creator prepares the Draft and submits it for review; an approver returns Needs changes with comments or approves it; the system or creator schedules and publishes as permitted by the delivery phase; Marketing records results for Reported. Log user and time for each transition. Approved posts have a fixed date and time. Marketing lead approves ordinary posts; Director approves offers and price claims. A creator cannot approve their own offer post. Rescheduling a published post is blocked.
- **MKT-04 — Publishing phases.** In initial delivery, remind the owner at publish time, provide caption/media/copy action, allow manual publishing through native tools, and require the post link before marking Published. In the later integration phase, schedule/publish through official Meta/TikTok interfaces where permitted; failed API calls return the post to Scheduled with an error and owner task. Verify provider access and limits before implementation.
- **MKT-05 — Campaign attribution.** Campaigns include name, channel, objective, city, customer type, dates, budget, and linked posts/ads. Tracking tags on post links/forms store campaign and post on incoming leads; offline event tags also flow to leads. A reply to a post or ad can start a conversation that enters common Lead intake with its source attribution. Show leads, hot leads, won deals, revenue, cost per lead, and cost per sale by post/channel/city. Enter spend manually daily or weekly initially, then import ad spend later.
- **MKT-06 — Results and assets.** Capture per-post reach/views, likes, comments, shares, saves, link clicks, messages, leads, and paid cost. Initial delivery has a quick weekly manual results screen; later phase imports results. Report best content types by leads, effective posting days/times, channel/city comparisons, and no-engagement posts. Allow reusable post templates. Keep a tagged/versioned asset library for logos, images, videos, installation photos, and approved captions, with usage rights and license notes for third-party music/images/fonts. Review against brand rules for logo, colors, tone, and approved savings/payback/warranty claims. A post with customer photo/name/testimonial cannot be approved without consent recorded on the customer.
- **MKT-07 — Alerts.** Remind a creator the day before and day a draft is due; the marketing lead follows up if it is not submitted. Notify the approver immediately and daily, escalating after 24 hours. Remind the manual publisher 1 hour before and at the slot; alert the owner, then marketing lead, when a post is still unmarked 1 hour after the slot. Create idea cards for the marketing lead from a maintained yearly key-date list 14 days ahead (such as Eid, Independence Day, budget announcements, summer peak, and load-shedding season). If results are missing 7 days after publishing, send the owner one reminder, then include the item in the weekly digest. Remind the event owner and assigned staff 7 days, 1 day, and the morning before the event.
- **MKT-08 — Offline events.** Store event type/place/city/dates/budget/staff/materials/lead target. Quick-entry event leads use common deduplication and carry the event source. Issue event materials such as banners, brochures, and giveaways from inventory and report leads, cost per lead, later wins, and lessons learned. Compare campaign/event budget with spend in Finance; feed marketing scorecards with on-time posts, approval time, lead cost, and sales lead-quality rating.
- **MKT-09 — Marketing roles.** Creator edits own posts/assets and submits review; marketing lead approves/schedules/manages campaigns and sees all marketing results; Director approves offers/price claims and sees all marketing activity; regional manager sees city plan and can request local posts; optional designer/agency can upload drafts/assets only.

## Acceptance requirements

- **Scenario 8:** A social post moves from Idea to Published with an audit trail. A creator cannot approve their own offer post. Rescheduling adjusts reminders. Tagged leads retain campaign/post. Customer-photo posts require recorded consent. A calendar gap triggers a marketing reminder, and event leads retain their event source.

The PDF's seven Marketing acceptance tests are checked individually:

1. A post moves from Idea to Published; every status change records user and time.
2. A creator cannot approve their own offer post.
3. Drag-and-drop rescheduling updates reminder times.
4. A Lead from a tagged link shows campaign and post on its profile.
5. A customer-photo post cannot be approved without recorded consent.
6. The gaps strip shows a channel with no posts in the next 7 days, and the marketing lead is reminded.
7. An offline event creates staff reminders, and its Leads retain the event source.

**Module completion gate:** The Idea-to-Published trail, offer approval separation, rescheduling, tagged Leads, consent, gaps, and event reminders pass.

## Client decisions still open

- **Decision 7:** Who controls Meta/TikTok ad accounts and can grant lead and publishing API access?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
