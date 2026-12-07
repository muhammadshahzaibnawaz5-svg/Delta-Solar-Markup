# Lead Management requirements

**Status:** Draft planning requirements. See the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) and the detailed requirements for [intake](intake/REQUIREMENTS.md), [pipelines](pipelines/REQUIREMENTS.md), and the [workspace](workspace/REQUIREMENTS.md).

## Module scope

Lead Management covers a sales enquiry from intake through qualification, stage progression, meetings, follow-up, quotation handoff, and Won or Lost outcome. The same Person can have later, linked sales opportunities. Intake channel and requested enquiry type are separate fields.

## Required sections

| Section | Requirements |
| --- | --- |
| [Intake and assignment](intake/REQUIREMENTS.md) | Facebook, Instagram, TikTok, and offline entry; common validation, duplicate handling, attribution, classification, city assignment, and review. The offline form and its required and optional fields are specified here. |
| [Pipelines](pipelines/REQUIREMENTS.md) | Separate Domestic, Commercial, Industrial, Upsell, and BESS sales paths with stage rules and outcomes. BESS stages and assignment remain open for approval. |
| [Lead workspace](workspace/REQUIREMENTS.md) | Profile and timeline, meetings, tasks, notes, files, follow-up dates, quotations, and feedback visibility. |

Complaint intent goes to the [Complaints requirements](../complaints/REQUIREMENTS.md). OMN (Operation and Maintenance) for an existing solar customer after warranty goes to [Service](../service/REQUIREMENTS.md) for inspection, maintenance, and performance checks. A capacity expansion identified there creates a linked Lead in the Upsell pipeline. Lead Management keeps the intake receipt and attribution for these handoffs.

The Lead module produces events and dates consumed by the shared [Messaging](../messaging/REQUIREMENTS.md), [Reminders](../reminders/REQUIREMENTS.md), and [Feedback](../feedback/REQUIREMENTS.md) modules. Their delivery and collection rules are specified in those modules.

## Acceptance

The detailed acceptance checks remain in the section requirements. Together, they verify consistent routing across channels, correct pipeline and owner selection, no duplicate Person or Lead for the same opportunity, the offline entry form, stage gates, meetings and reminders, and the Service handoffs. Open BESS and OMN configuration decisions must be resolved before their stage-level acceptance checks can be finalized.
