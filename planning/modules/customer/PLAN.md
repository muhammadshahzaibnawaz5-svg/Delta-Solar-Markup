# Customer profile and conversion module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) CORE-01, PIPE-04, DATA-01 and build phases 1/4; [Customer and project handover plan](../project-installation/PLAN.md). Detailed behavior: [SPEC.md](SPEC.md).

## Goal and boundary

Keep one Person identity through Lead, Customer, installation, service, and upsell. This module owns Customer activation/profile and linked history; [Project Installation plan](../project-installation/PLAN.md) owns delivery after Won. Foundation owns identity matching; Quotation/Lead own the Won gate.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Shared identity | One Customer link per Person and authorized profile/search | Repeated phone or conversion does not create another Person/Customer. |
| B. Conversion | Idempotent Won activation with source Lead, actor/time, audit | Lead history remains; a later opportunity creates another Lead under the same Person. |
| C. Linked profile | Leads, Projects, Installations, Tickets, invoices/payments, feedback, upsell timeline | Authorized source record opens from the profile without copied identity. |
| D. Service continuity | Installation size/date/warranty and ticket history lookup | Support can find the correct system while unrelated roles see masked contact/finance fields. |

## Dependencies and decisions

Deliver basic Customer link with Foundation; complete Won conversion and cross-module profile when Quotation/Project/Service records exist. Confirm shared-phone/identity review, manual Customer creation for unknown service callers, cross-city profile access, merge/deactivation authority, and field masking. The phase gate is same Person ID and preserved history from enquiry to Customer.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Customer and project handover plan (draft)

#### 1. Goal and ownership

Carry a Won lead into customer, project, installation, service, and later upsell without re-entering or duplicating the person. Connect the accepted quotation, contract, advance, technical handover, reserved/issued materials, project-stage payment milestones, installed equipment, warranty, and customer follow-up.

| Owner | Responsibility at handover |
| --- | --- |
| Lead/pipeline | Decides and audits the Won transition; preserves the Lead and its full history. |
| Quotation and payments | Supplies the accepted quotation/version, signed agreement or contract, terms, advance/exception result, milestone schedule, invoices, and payment state. |
| Customer/project handover | Activates Customer on the same Person ID; creates and maintains the linked Project and Installation record, technical handover, scheduling and completion evidence. |
| Inventory | Receives a Won-deal reservation request; issues permitted material to a referenced job and links tracked serials to the installation. |
| Messaging and reminders | Sends Won, installation scheduled/done, receipt, and warranty messages; schedules feedback and later follow-up. |
| Service | Reads system size/date, warranty, installed serials, and ticket history from the customer/installation context. |
| Finance | Reads project milestones and cost evidence for receivables, job profit, and warranty cost. |

#### 2. Confirmed source rules

1. One Person ID follows the enquiry through customer conversion, installation, tickets, and upsell. A customer can have linked leads and projects; a distinct later opportunity gets a new Lead under the same Person.
2. Domestic Won requires recorded advance. Commercial Won requires signed agreement and recorded advance. Industrial Contract requires signed contract and advance; the source also says accepted quotation may lead to Won by manager approval. The manager exception remains unresolved in [Quotation Payment plan](../quotation-payment/PLAN.md). Installation scheduling is **always blocked until advance is recorded**.
3. Won triggers customer creation/activation. Domestic and Commercial Won trigger technical handover; the Industrial Contract stage already calls for handover and a milestone schedule before the final Won stage. The chosen payment-term template creates obligations tied to project stages; completing a stage makes its milestone due and creates an invoice. The Industrial timing must be reconciled so the schedule is created only once.
4. Reserve stock on a Won deal. Do not issue material for an unpaid milestone unless a manager approves an override with a reason. Every material issue needs a job/ticket reference and cannot exceed available city stock.
5. The customer receives installation schedule and completion messages, with warranty details at completion. Installation feedback is requested afterward; poor feedback creates a ticket and alerts the technical head. Ninety days after installation, ask for a 0–10 recommendation score; high scores may prompt a referral and low scores prompt support follow-up.
6. The Installation record must show site, system size, installation date, and warranty end. Service intake uses these details. Panel, inverter, and battery serials are tracked by Inventory.
7. An Upsell Won creates an invoice and an installation task when applicable, linked to the existing Customer/Person.
