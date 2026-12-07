# Sales and complaints pipeline module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) CORE-03/05/06, PIPE-01–04, Domestic/Commercial/Industrial/Upsell/Complaints stage tables and acceptance scenarios 2–3; [source PDF](../../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 4–7; [Lead phase specification](../intake/SPEC.md) section 6. Intake is in [Lead Intake specification](../intake/SPEC.md); Complaint Ticket SLA/closure is in [Complaints specification](../../complaints/SPEC.md).

**Status:** Functional draft. The PDF stage names and gates below are required unless explicitly marked proposed/open. Client-requested BESS and OMN stages are pending. Admin configuration may add, rename, or reorder stages without changing code.

## Shared transition contract

Each Lead/Ticket has one current pipeline and stage. A forward move validates the configured required fields and evidence; Lost needs a selected reason. Record from/to stage, actor, time, source record version, reason/evidence, and rule version in immutable audit and operational timeline. Emit stable stage-event IDs for messages, tasks, reminders, and reporting so retries do not repeat effects. Reopening Lost is manager-controlled. Open sales Leads have Hot/Warm/Cold temperature and next follow-up date. Stale after 7 days and manager alert after 14 days are stated requirements; Hot/Warm/Cold follow-up intervals are proposed configurable defaults.

## Stage paths and gates

| Pipeline | Required path and key gates |
| --- | --- |
| Domestic | New → Contacted (call outcome) → Survey scheduled (meeting date/address/contact) → Survey done (roof/shading/load/bill/photos) → Quotation sent (controlled quote/terms) → Negotiation (customer feedback) → Won (advance recorded) or Lost (reason). |
| Commercial | New → Contacted (decision maker/business/call) → Site survey (visit/contact/load) → Design and BOQ (survey) → Proposal sent (BOQ/price/terms/ROI) → Negotiation (decision-maker meeting) → Won (signed agreement and advance) or Lost (reason). |
| Industrial | New → Qualified (load/bills/connection) → Technical visit (engineer/manager booking) → Study and design (site data) → Proposal and finance (proposal/ROI/milestones) → Management approval (decision tracking) → Contract (signed contract and advance) → Won or Lost (reason if Lost). |
| Upsell | Identified → Contacted → Offer sent → Won/Lost. Won creates invoice and installation task when applicable; Lost requires reason. |
| Complaints | New → Assigned → Visit scheduled → Under inspection → Waiting for part → Resolved → Closed. Complaints owns SLA clocks, pause/resume, evidence, confirmation, and reopening. |
| BESS (client extension) | Battery energy storage system supply; separate sales pipeline identity. Stage sequence, entry evidence, actions, owner rules, and outcome gates are open. |
| OMN (client extension) | Separate Service-owned Operation and Maintenance path for an existing Customer/system after warranty. Inspection, maintenance, and performance verification require their own stage sequence, evidence, actions, and outcome gates. An added-capacity sale creates a linked Upsell Lead. Exact stages remain open. |

The source PDF defines the first five paths. The client added BESS as a distinct sales pipeline and OMN as a distinct Service workflow. Intake channel is recorded separately; a TikTok, Facebook, Instagram, or offline enquiry may route to any configured type supported by that intake. Explicit BESS/OMN selections stay in review until their respective paths are configured. OMN retains its Customer/system link and creates a linked Upsell Lead only for a capacity sale. Complaint intent hands off to a separate Complaints-owned Ticket under the shared Person, rather than progressing as an ordinary sales Lead. Complaints creates/links a Customer first if a complainant is unknown.

Stage events trigger the configured message/task/reminder rules. The Won gate asks Quotation/Payments for accepted version, signed documents where applicable, and advance/exception evidence. QUOTE-01's manager-approved Won exception conflicts with stage-specific advance requirements; until client policy resolves it, enforce the stage table. Installation scheduling always waits for actual advance. Industrial Contract/Won must reuse one handover and milestone schedule.

## Records, access, and acceptance

Store versioned pipeline/stage definitions, ordered transitions, required fields, rule versions, approvals, and event outcomes. React shows valid next moves and blocking reasons; FastAPI revalidates every transition, city/owner/role scope, and approval. Reports use transition history for stage duration, funnel, Lost reason, and conversion; current stage alone is insufficient.

Acceptance: missing required survey evidence blocks a forward move; Lost without reason fails; repeated stage event sends at most one eligible message; Domestic survey booking generates the configured meeting action; Won preserves Person and creates one Customer/Project handoff; Waiting for part pauses Service SLA. Verify BESS has its own sales path, OMN has its own Service path and Customer/system links, and one OMN capacity sale creates one linked Upsell Lead. BESS/OMN stage checks await client-defined tables.

**Open:** exact stage configuration/permission matrix, Commercial/Industrial threshold, BESS and OMN stage contracts, OMN inspection/performance evidence and owner rules, follow-up intervals, manager Won exception, Industrial Contract timing, Complaint closure without customer reply, and which changes require stage revalidation.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Lead module specification (draft)

#### 6. Sales pipeline stage contracts

Each row describes the minimum data needed to **enter** the stage and the action triggered once on entry. Admins may configure stages, required fields, and actions, but the initial configuration must cover these source-defined rules. The server validates required fields and allowed moves; editing the UI is not sufficient. Every transition records actor/time, a timeline entry, an immutable audit entry, and a stable event for configured downstream actions.

##### 6.1 Domestic

| Stage | Entry data/gate | Entry action |
| --- | --- | --- |
| New | Accepted intake. | Welcome event, owner call task, first-response clock. |
| Contacted | Logged call outcome. | Stage message; set temperature and next follow-up. |
| Survey scheduled | Meeting date, address, and contact. | Customer/engineer confirmation and reminders. |
| Survey done | Roof, shading, load, bill, and photos. | Thank-you message and quotation task. |
| Quotation sent | Price-list quotation and payment terms. | Send quote; follow up in 2 days. |
| Negotiation | Customer feedback. | Discount approval task if the request exceeds the role limit. |
| Won | Advance recorded, subject to the **open** QUOTE-01 manager-exception conflict. | Customer activation, congratulations, technical handover. Installation scheduling still waits for a recorded advance. |
| Lost | Selected loss reason. | Optional feedback and nurture list. |

##### 6.2 Commercial

| Stage | Entry data/gate | Entry action |
| --- | --- | --- |
| New | Accepted intake. | Welcome event and call task. |
| Contacted | Decision maker, business name, and call outcome. | Stage message. |
| Site survey | Visit date, contact, and load details. | Engineer task and reminders. |
| Design and BOQ | Completed survey. | Design task and internal deadline. |
| Proposal sent | BOQ, price, terms, and ROI summary. | Send proposal; follow up in 3 days. |
| Negotiation | Decision-maker meeting. | Special-rate approval task when applicable. |
| Won | Signed agreement and recorded advance, subject to the **open** manager-exception conflict. | Customer activation, handover, then installation scheduling only when the advance is recorded. |
| Lost | Selected loss reason. | Nurture list. |

##### 6.3 Industrial

| Stage | Entry data/gate | Entry action |
| --- | --- | --- |
| New | Accepted intake. | Welcome event and key account manager assignment. |
| Qualified | Load profile, bill history, and connection details. | Request electricity bills. |
| Technical visit | Engineer and manager visit scheduled. | Remind all attendees. |
| Study and design | Complete site data. | Design review and internal deadline. |
| Proposal and finance | Proposal, ROI, and milestone terms. | Send proposal; follow up in 5 days. |
| Management approval | Customer board/finance decision tracked. | Key account manager reminder. |
| Contract | Signed contract and advance. | Handover and milestone schedule. The schedule must be created at most once; exact Contract-versus-Won timing is **open**. |
| Won | Contract-stage gate satisfied, subject to the **open** manager-exception conflict. | Activate Customer on the same Person; reuse any Contract handover/schedule. |
| Lost | Selected loss reason. | Record outcome and keep history. |

##### 6.4 Upsell

| Stage | Entry data/gate | Entry action |
| --- | --- | --- |
| Identified | Existing Customer/Person and a separate upsell opportunity. | Owner task. Candidate triggers: outage battery need, extra panels, cleaning six months after installation, warranty/AMC expiry, or staff entry. |
| Contacted | Logged call. | Stage message. |
| Offer sent | Price-list offer. | Offer message and 3-day follow-up. |
| Won | Order. | Invoice and installation task when applicable; retain existing Customer/Person. |
| Lost | Selected loss reason. | Record outcome. |

##### 6.5 Shared move and outcome rules

- An open sales Lead has a current temperature (Hot, Warm, Cold) and next follow-up date. The proposed intervals are Hot 1 day, Warm 4 days, Cold 20 days; admins can change them. The initial temperature rule is **open**.
- Forward moves require the stage's configured fields. Lost always requires a selected reason. Skip/backward moves and who may make them are **open**; any permitted exception must be audited with a reason.
- A manager may reopen Lost with a recorded reason. Reopening preserves the old loss event and attribution. **Proposed:** reopening the same opportunity resumes its existing Lead; a genuinely new opportunity creates a separate linked Lead.
- Pipeline correction after customer type is confirmed requires an explicit old-to-new stage mapping and audit; it cannot silently erase activity. The authorized roles and mapping are **open**.
- Stage entry actions use the transition/event ID so a retry does not create a second task or message request. Messaging also suppresses a repeat stage message on a revisit within 24 hours.
- Won requires the quotation/payment module's accepted version and applicable signed document/advance result before conversion. Until the source conflict is resolved, the pipeline stage's stated advance requirement is the working gate. Manager approval may change the Won gate only after a recorded client decision; it never permits installation scheduling before an actual advance.
