# Lead Management specification (draft)

**Sources:** [Lead requirements](REQUIREMENTS.md), [Lead plan](PLAN.md), and the detailed [intake](intake/SPEC.md), [pipelines](pipelines/SPEC.md), and [workspace](workspace/SPEC.md) specifications. The [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) defines the original journey.

## End-to-end contract

An incoming Facebook, Instagram, TikTok, or offline enquiry enters common intake. Intake retains its channel and attribution, validates and matches the Person, and classifies the requested type independently of channel. A sales enquiry creates or links a Lead, receives a city owner, and enters the correct pipeline. The Lead workspace records stages, meetings, tasks, follow-up, quotations, and outcome in its timeline. A genuinely new opportunity after Won or Lost receives a new Lead linked to the same Person.

Domestic, Commercial, Industrial, and Upsell use the stages and gates in the [pipeline specification](pipelines/SPEC.md). BESS is a separate battery energy storage system sales pipeline whose detailed configuration is still open. Complaint intent hands off to the Complaints module for a Ticket; OMN intent hands off to a Service-owned Operation and Maintenance work record for an existing solar customer after warranty. An OMN capacity sale creates a linked Upsell Lead.

## Shared module interfaces

| Interface | Owner and contract |
| --- | --- |
| [Messaging](../messaging/SPEC.md) | Lead emits idempotent welcome, stage, and meeting events; Messaging applies templates, consent, quiet hours, and delivery tracking. |
| [Reminders](../reminders/SPEC.md) | Lead supplies meeting, task, follow-up, and stage dates; Reminders handles delivery, escalation, digest, and calendar behavior. |
| [Feedback](../feedback/SPEC.md) | Lead displays linked feedback; Feedback owns collection, ratings, and response handling. |
| [Complaints](../complaints/SPEC.md) | Intake sends Complaint intent with Person, Customer/system links when available, and source attribution. Complaints owns Ticket execution, SLA, and closure. |
| [Service](../service/SPEC.md) | Intake sends OMN intent with Person, Customer/system links when available, and source attribution. Service owns OMN work execution. |

Detailed fields, state transitions, error handling, acceptance tests, and unresolved choices remain in the section specifications and the shared module specifications linked above.
