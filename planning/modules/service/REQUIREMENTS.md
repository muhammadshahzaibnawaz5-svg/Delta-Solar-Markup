# Service and OMN requirements

**Origin:** The post-warranty OMN workflow is a client extension. The PDF's Complaint Ticket rules, SERV-01–06, are owned by the separate [Complaints requirements](../complaints/REQUIREMENTS.md).

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md).

## Module scope

Own post-warranty Operation and Maintenance (OMN) work for an existing solar Customer: inspection, maintenance, performance verification, and any linked capacity-expansion opportunity. OMN is distinct from a Complaint Ticket and a sales Lead. Complaint intake, stages, SLA, parts, warranty, closure, and the ten PDF Complaint rules are specified in the [Complaints module](../complaints/REQUIREMENTS.md). Inventory owns stock movements.

## Functional requirements

**CLIENT-SERV-02 — Separate OMN work (2 December 2026).** Accept OMN-classified requests for an existing solar Customer after warranty. Create one Service-owned OMN work record linked to Person, Customer, and installed system; preserve channel/source attribution and intake receipt reference. Track inspection findings, maintenance work, and evidence that performance was checked after work. OMN has its own configurable stages, owner rules, and completion checks, separate from Complaints and Upsell. If the assessment identifies added solar capacity to sell, create one linked Upsell Lead while retaining OMN history. Replaying the intake receipt must not duplicate OMN work or the linked Upsell Lead.

## Acceptance requirements

- An OMN request links to the existing Customer and installed system and follows Service work stages.
- Inspection findings, completed maintenance, and after-work performance evidence remain on the OMN record.
- A capacity sale creates one linked Upsell Lead without changing the OMN work into a sales Lead; replay does not duplicate either record.
- Complaint SLA and customer-confirmed Ticket closure rules are not applied to OMN without a separate decision.

## Client decisions still open

- What qualifying fields prove an existing Customer/system and post-warranty OMN request?
- What are OMN stages, entry/exit checks, inspection checklist, performance measures, evidence, and completion rule?
- Which Service staff can own, assign, inspect, approve, and complete OMN work? Does OMN need its own SLA or escalation policy?
- When does an OMN assessment create a capacity-expansion Upsell Lead, and who confirms the opportunity?
