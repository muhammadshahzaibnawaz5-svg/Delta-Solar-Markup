# Pipelines module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) CORE-03/05/06, PIPE-01–04, pipeline stage tables and build phase 2; [Lead phase plan](../intake/PLAN.md). Detailed behavior: [SPEC.md](SPEC.md).

## Goal and boundary

Use one configurable stage engine for the PDF's Domestic, Commercial, Industrial, Upsell, and Complaints paths, plus distinct BESS sales and OMN Service paths. Intake creates sales Leads or hands OMN intent to Service and Complaint intent to Complaints; this module validates transitions and emits events. Service owns OMN work; Complaints owns Ticket SLA/closure policy; Quotation supplies Won evidence for sales paths.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Engine | Versioned stage order, entry/exit fields, transition audit and events | Invalid forward move and Lost without reason are blocked server-side. |
| B. Sales paths | Domestic, Commercial, Industrial required fields/actions | Survey/proposal/contract gates use source evidence; stage history supports duration reports. |
| C. Upsell and Complaints | Customer-linked Upsell and Ticket stage path | Upsell Won triggers order/invoice task; Waiting for part calls the Complaints SLA pause. |
| D. Follow-up and recovery | Temperature, next follow-up, Stale alerts, Lost reopen | Manager can reopen Lost; repeated event does not repeat automation. |
| E. Handover | Accepted quote, signed-document and advance gate, one Won event | Customer/Project activates once; installation booking waits for actual advance. |
| F. BESS and OMN definition | Elicit and configure separate BESS sales and OMN Service stages, gates, owners, and automations | Both paths have approved independent stage definitions; an OMN capacity sale creates one linked Upsell Lead. |

## Dependencies and decisions

Admin supplies configurable rules; Messaging/Reminders consume transition events; Customer/Project and Quotation return gate results. Set stage-skip/backtrack roles, Commercial/Industrial threshold, follow-up defaults, manager Won exception, Industrial Contract schedule timing, and Complaint closure policy. The sales phase gate is correct pipeline, owner, entry stage, and enforced transitions for each channel: New for Domestic/Commercial/Industrial and Identified for Upsell. BESS and OMN entry stages await their definitions.

**Client-requested extension:** BESS is battery energy storage system supply and needs a separate sales pipeline not in the PDF. OMN means Operation and Maintenance for an existing solar customer after warranty and needs a separate Service workflow for inspection, maintenance, and performance verification. Added capacity becomes a linked Upsell Lead. Confirm both paths' stages, evidence, assignment, messages/reminders, and outcome handoffs. Until configured, intake shows explicitly selected BESS/OMN enquiries in review.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Lead module plan (draft)

#### 4. Pipeline and follow-up rules

Seed the PDF-defined stage names and required fields/actions from the [Pipelines requirements](REQUIREMENTS.md); store them as admin-editable data. BESS and OMN remain placeholders until the client defines their separate stages. A Lead or Service work record has exactly one current pipeline and stage. Keep configuration revisions so edits do not rewrite old transitions; review how active records move when an admin removes or reorders a stage.

| Pipeline | Default stages |
| --- | --- |
| Domestic | New → Contacted → Survey scheduled → Survey done → Quotation sent → Negotiation → Won or Lost |
| Commercial | New → Contacted → Site survey → Design and BOQ → Proposal sent → Negotiation → Won or Lost |
| Industrial | New → Qualified → Technical visit → Study and design → Proposal and finance → Management approval → Contract → Won or Lost |
| Upsell | Identified → Contacted → Offer sent → Won or Lost |
| Complaints | New → Assigned → Visit scheduled → Under inspection → Waiting for part → Resolved → Closed; the Complaints module owns Ticket-specific execution. |
| BESS | Battery energy storage system supply; independent sales stages and gates to be defined. |
| OMN | Separate Service workflow for post-warranty inspection, maintenance, and performance verification; stage names and gates to be defined. Capacity sale creates a linked Upsell Lead. |

The server validates required fields for forward moves. Lost needs a selected reason. Every move records actor and time, updates the timeline and audit, and emits configured tasks/messages/reminders idempotently for that transition. Messaging suppresses a repeated stage message when the stage is revisited within 24 hours. A manager may reopen Lost with a recorded reason. Changing pipeline after type confirmation needs an explicit, audited mapping from old to new stage.

Every open sales lead has Hot, Warm, or Cold temperature and a next follow-up date. Seed the proposed intervals of 1, 4, and 20 days, respectively, as editable rules. Mark an idle lead Stale after 7 days and notify the owner; notify the manager after 14 days. Meeting dates, follow-up dates, and task reminder dates generate reminders without duplicate manual entry.

An Upsell lead may be raised by staff or by rules for outage-related battery interest, extra panels, a cleaning contract six months after installation, or warranty/AMC expiry. It uses the existing Person and customer link, and Won hands off to invoicing and an installation task when applicable.

For a lead-linked meeting, capture type, time, duration, location/link, attendees, agenda, outcome, notes, and next step. Booking can move the stage, set the next follow-up, and notify the owner and engineer in-app and the customer by WhatsApp. Remind staff in-app/push and the customer by WhatsApp/SMS 1 day and 2 hours before, giving the customer the address and engineer name. A missing outcome prompts the owner two hours later and the manager the next morning; absence or rescheduling creates a rebooking task due within one day.

Won keeps the Person and history, creates or activates the customer link, and starts handover. The lead module must receive the quote/advance/approval result before allowing Won: Domestic requires an advance, Commercial a signed agreement and advance, and Industrial a signed contract and advance at Contract. The exact manager-approval exception in QUOTE-01 is an open decision. Installation scheduling stays blocked until the advance is recorded.
