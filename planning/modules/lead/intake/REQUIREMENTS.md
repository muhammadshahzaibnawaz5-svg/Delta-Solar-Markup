# Lead intake and assignment requirements

**Origin:** Module requirements derived from the [source PDF](../../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../../hardening/REQUIREMENTS.md) also apply.

## Module scope

Meta, TikTok, and offline enquiries through one intake, with normalization, deduplication, attribution, assignment, review, and channel-independent routing by enquiry type.

## Functional requirements

- **CORE-02 — One intake path.** Meta, TikTok, and offline leads must enter a common intake service. Channel is an attribute of the record, not a separate CRM. Online channel adapters must produce the same normalized output so more channels can be added later.
- **CORE-04 — City scope.** Tag records with Lahore, Karachi, or Islamabad. City controls assignment, access, stock, and reporting. Unrecognized cities enter a review queue.
- **DATA-04 — Resilience.** For each integration, retain raw payloads, retry failures, surface an admin error queue, and verify the current provider terms, permissions, review requirements, and rate limits before building.

### 2. Lead intake and assignment

- **INT-01 — Sources and fields.** Accept Meta Facebook/Instagram lead forms by webhook and click-to-message conversations; TikTok forms by webhook or scheduled pull; and offline walk-ins, calls, dealers, referrals, exhibitions, and door-to-door entries. Capture name, phone, city, source, channel, submission time, and available campaign, ad, and form metadata, including Meta ad set and TikTok ad group. Capture bill amount and property type for Meta when supplied, and source detail plus entering staff member for offline records.
- **INT-02 — Offline form.** Require name, phone, city, customer type, and source. Offer bill amount, roof type, notes, expected budget, and visiting-card/bill photo attachments. Show possible duplicate matches while a phone number is entered.
- **INT-03 — Normalize and deduplicate.** Normalize phone numbers into one international format, trim names, and map city to the supported values. Match existing people by phone first, then email. For a repeat enquiry about the same opportunity, add an activity and the new campaign/source attribution, notify the owner, and avoid a duplicate lead/person. **Confirmed client decision:** a genuinely new opportunity after Won or Lost creates a new Lead linked to the same Person.
- **INT-04 — Pipeline selection.** Map home to Domestic, shop/office to Commercial, and factory/large load to Industrial. Unknown type enters Domestic with a **type to confirm** flag until the first call; the Commercial/Industrial size threshold remains to be agreed.
- **INT-05 — Assignment.** Assign by city, then round-robin among available sales executives; send Industrial leads to key accounts. Account for leave, backup, and capacity limits.
- **INT-06 — First response.** Start the response timer on creation. **Proposed default:** first call within 15 minutes during working hours; alert the manager if missed. Create the owner's call task and queue a welcome message.
- **INT-07 — Attribution.** Preserve original channel, campaign, ad, form, post, event, and tracking tags. Subsequent enquiries may add attribution but must not overwrite the original source.
- **INT-08 — Failure and review queue.** Retain raw integration payloads; retry failed ingestion with backoff. Surface missing-phone, unknown-city, and suspected-spam entries in a review queue with a visible "leads waiting for review" count. Spam is excluded from business reports but remains auditable.

### Client-requested extension (2 December 2026)

The following additions come from the client conversation, not the source PDF. They extend the PDF's Domestic, Commercial, Industrial, Upsell, and Complaints paths.

- **CLIENT-INT-01 — Channel-independent type.** TikTok, Facebook, Instagram, offline, and future configured channels use the same intake path. Capture the requested enquiry type separately from the source channel. Supported requested types are Domestic, Commercial, Industrial, Complaint, BESS, and OMN; retain the existing Upsell route for an additional opportunity from a customer. A channel does not determine the type.
- **CLIENT-INT-02 — Type routing.** Route a clearly selected Domestic, Commercial, or Industrial sales enquiry to its PDF-defined pipeline. BESS means a battery energy storage system offering and needs its own sales pipeline. OMN means Operation and Maintenance: route an existing solar customer's post-warranty request to a separate Service-owned OMN workflow linked to the existing Person, Customer, and solar system. That workflow covers inspection, maintenance, and performance verification. If the assessment identifies added solar capacity to sell, create a linked Upsell Lead; keep the OMN work record distinct. Route Complaint intent to the separate Complaints module, with the same Person and source attribution retained. Complaints' intake rule creates/links a Customer first if the complainant is not yet a Customer.
- **CLIENT-INT-03 — Incomplete classification.** Keep the PDF's Domestic `type to confirm` default for an unspecified sales type. A selected BESS type whose pipeline has not yet been configured must remain visible for review rather than enter an unrelated pipeline. An OMN request without a verified Customer/system link waits for Service review; its exact qualifying fields and assignment rules remain open.

## Acceptance requirements

- **Scenario 1:** A valid Meta and TikTok submission each becomes a correctly assigned city lead within 1 minute and receives one welcome message within 1 minute during permitted sending hours; an overnight welcome queues until 08:00. Repeating a phone number for the same opportunity adds an activity without creating another person/lead; a genuinely new opportunity after Won or Lost gets a new Lead linked to the same Person.
- **Client extension check:** The same requested type from different intake channels reaches the same intended pipeline or Service workflow. BESS remains distinct; OMN reaches its own Service workflow with Customer/system links; Complaint intent reaches the Complaints workflow. An OMN capacity sale creates a linked Upsell Lead without replacing its OMN record. Final BESS stage and assignment checks await the client-defined rules.

**Module completion gate:** A valid sales submission from each channel reaches the correct city, pipeline, owner, and that pipeline's entry stage without duplicate Person/Lead records. Domestic, Commercial, and Industrial start at New; Upsell starts at Identified. OMN and Complaints hand off to Service and Complaints respectively.

This PDF-derived gate applies to its configured sales paths. BESS has a separate activation gate: approve its stages and assignment rules before routing automatically.

## Client decisions still open

- **Decision 1:** What size or connected-load threshold separates Commercial from Industrial?
- **Decision 7:** Who controls Meta/TikTok ad accounts and can grant lead and publishing API access?
- **Client extension:** Which intake answers identify BESS and OMN? Define BESS stages, gates, owners, and outcomes; confirm OMN qualifying fields, Service assignment, and the linked Upsell trigger for capacity expansion.

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
