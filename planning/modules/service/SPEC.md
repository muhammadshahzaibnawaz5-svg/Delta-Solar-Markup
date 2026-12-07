# Service and OMN module specification (draft)

**Sources:** [Service requirements](REQUIREMENTS.md) and the client-requested OMN extension. The PDF's Complaint Ticket behavior is specified in the separate [Complaints specification](../complaints/SPEC.md).

**Status:** Functional draft. OMN stages, owner rules, performance measures, and completion checks need client definition.

## Intake and identity

An OMN-classified receipt for an existing solar Customer after warranty creates one Service-owned OMN work record or a visible review item if Customer/system identity is unclear. Link Person, Customer, installed system, city, source channel/campaign, and intake receipt ID. A retry returns the same outcome. Do not turn OMN into a Complaint Ticket or sales Lead at intake.

## Work and evidence

OMN has its own configurable stage path and assignment rules. Record inspection findings, maintenance performed, parts/visit references where applicable, and before/after performance evidence. Customer/Project supplies installed-system and warranty facts; Inventory posts any stock movement; Quotations owns chargeable offers. Completion requires the approved inspection, maintenance, and performance checks. The exact stage table, fields, measures, owner eligibility, and completion gate are **open**.

If assessment identifies added solar capacity to sell, create one distinct Upsell Lead linked to the OMN work and the same Person/Customer. Retries cannot create a second Lead for the same opportunity. The OMN record remains under its own workflow regardless of the Upsell result.

## Access and integration

Server checks role, city, owner, and field access for OMN lookup, assignment, work evidence, actions, and export. Record actor/time and source links in the timeline and audit log. Messaging/Feedback receives approved OMN events after its triggers and templates are defined. Complaint first-response/resolution SLA, customer-confirmed Closed stage, and 14-day repeat policy are owned by the [Complaints module](../complaints/SPEC.md) and do not automatically apply to OMN.

## Acceptance checks

| ID | Scenario | Expected result |
| --- | --- | --- |
| OMN-01 | Existing Customer requests post-warranty OMN work. | One Service work record links the correct Person, Customer, system, city, and source receipt. |
| OMN-02 | Customer/system match is unclear or receipt is replayed. | The case remains visible for review; replay creates no second work record. |
| OMN-03 | Staff inspects, maintains, and verifies performance. | Findings, work, and approved before/after evidence are retained before completion. |
| OMN-04 | Assessment identifies a capacity expansion. | One linked Upsell Lead is created while OMN history and outcome remain separate. |

**Open:** OMN stages, qualifying questions, inspection checklist, performance measures, owner and approval matrix, SLA, customer messages/feedback, and completion rule.
