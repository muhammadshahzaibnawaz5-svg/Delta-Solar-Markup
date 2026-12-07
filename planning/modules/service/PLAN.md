# Service and OMN module plan (draft)

**Sources:** [Service requirements](REQUIREMENTS.md) and the client-requested OMN workflow. Complaint Ticket planning and the PDF's ten Complaint rules are in the separate [Complaints plan](../complaints/PLAN.md).

## Goal and boundary

Manage post-warranty OMN work for an existing solar Customer, from system lookup and inspection through maintenance and performance verification. Keep a linked Upsell Lead when an assessment identifies a real capacity expansion. Customer/Project owns installed-system facts; Inventory owns parts and stock; Complaints owns Complaint Tickets and their SLA/closure policy.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Intake and identity | OMN receipt, existing Customer/system lookup, source attribution, retry/review handling | One request reaches one OMN work record or a visible review item; replay does not duplicate it. |
| B. Inspection | Configurable owner/stages and inspection findings/evidence | Authorized staff can identify system condition and next action under approved stage rules. |
| C. Maintenance | Work record, visit/part references as needed, and completion evidence | Maintenance history stays attached to OMN and uses Inventory for any stock movement. |
| D. Performance verification | Before/after measures and completion check | OMN completes only with the approved performance evidence. |
| E. Capacity opportunity | Linked Upsell Lead under the same Person/Customer | One identified capacity sale creates one linked Upsell Lead without replacing OMN work. |

## Dependencies and decisions

Lead Intake hands OMN intent and source receipt to Service. Customer/Project supplies the installed system and warranty dates. Inventory posts stock; Quotations owns any chargeable offer; Messaging/Feedback sends approved customer communications. Complaint Ticket stage, SLA, repeat, and closure rules stay in the [Complaints specification](../complaints/SPEC.md) and do not automatically apply to OMN.

Define OMN qualifying fields, stage names and guards, owner pool, inspection checklist, performance measure, completion evidence, customer communication, and any OMN-specific SLA before activation. The source PDF's phase-5 Ticket/stock/SLA completion gate is checked through Complaints and Inventory, not OMN.
