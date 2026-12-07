# Customer profile and conversion module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) CORE-01, PIPE-04, DATA-01, WORK-01, SERV-01 and acceptance scenarios 1/3; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 1–2, 10, 24; [Customer/Project handover specification](../project-installation/SPEC.md) sections 1–4. Project execution is in [Project Installation specification](../project-installation/SPEC.md).

**Status:** Functional draft. One Person identity and preserved history are required; details of ambiguous identity matching remain open.

## Conversion and linked history

A Won Lead activates or creates one Customer link under the existing Person ID. Do not re-enter name, contact, consent, or city just to convert, and do not delete or rewrite the Lead. A Person can have multiple distinct Leads and Projects; a genuinely new opportunity after Won/Lost creates a new Lead under the same Person. Customer activation stores source Lead, time, actor/system event, status, and audit reference. Repeated Won events return the existing Customer link. Industrial Contract may prepare a draft handover, but final Won reuses rather than duplicates it.

Customer profile shows authorized identity/contact/language/consent; original and later enquiry/source history; Leads, accepted quotes, Projects, Installations, invoices/payments, Tickets, feedback, and Upsell Leads in chronological order. Show contract/paid/due/overdue values supplied by Finance/Quotation, not independently editable copies. Service lookup by phone/name shows installed system size/date, warranty, and prior Tickets under access rules. A current-city correction does not rewrite historical transaction city.

## Access, audit, and acceptance

FastAPI checks role/city/field scope for list, search, detail, file, export, and customer activation. Phone/address, financial amounts, and service/feedback details are masked when the role lacks need. React provides customer search, profile, linked-record tabs/timeline, and authorized correction/review actions. Audit conversion, identity correction, consent change, profile edit, and export with safe old/new evidence.

Acceptance: one Person and one Customer survive repeated conversion events; the original Lead and all prior activity remain; a later Upsell/new opportunity links to the same Person; Service can open the authorized Installation context without copying Person. **Open:** manual customer creation for unknown service callers, shared phone/email resolution, customer deactivation/merge, cross-city customer scope, and profile correction authority.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Customer, project, and installation handover specification (draft)

#### 1. Ownership and non-negotiable links

Lead owns the stage transition to Won and its history. Quotation/Payments owns accepted quote, signed-document evidence, terms, advance, milestones, invoices, and payment state. This module activates Customer under the existing Person and owns Project, technical handover, installation schedule/completion, and as-built Installation record. Inventory owns reservations, movements, serials, and stock costs; Messaging owns customer messages/feedback; Service reads Installation/warranty context; Finance reads receivables and job cost.

One Person ID follows enquiry, customer conversion, installation, service, and later upsell. A Person has at most one Customer link and may have multiple Leads, Projects, Installations, and Tickets. A genuinely new opportunity after Won/Lost creates another Lead under that Person. Neither Won nor handover creates a second Person or discards the original Lead/quote history.
