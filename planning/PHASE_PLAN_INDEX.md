# CRM phase plan index

Source: [Dalta solar Developer Workflow Spec.pdf](../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 1–2 and 31–33. This index tracks both build phases and individual modules. A **draft plan or specification** describes intended behavior; it does not mean the module has been implemented or approved for launch.

**Confirmed stack for all phases:** React frontend, FastAPI backend, PostgreSQL database, and Contabo virtual machine hosting ([TECH-01–04](modules/hardening/REQUIREMENTS.md)).

| Build phase | Module plans | Source completion gate | Planning status |
| --- | --- | --- | --- |
| 1. Foundation | [Foundation](modules/foundation/PLAN.md), [Admin](modules/admin/PLAN.md), [Customer](modules/customer/PLAN.md) | Manager imports and filters leads by city. | Draft plans and specifications |
| 2. Intake and pipelines | [Lead Management](modules/lead/PLAN.md): [Intake](modules/lead/intake/PLAN.md), [Pipelines](modules/lead/pipelines/PLAN.md), [Workspace](modules/lead/workspace/PLAN.md) | Test lead from Meta, TikTok, and offline intake reaches correct pipeline, owner, and stage. | Draft plans and specifications |
| 3. Messaging and reminders | [Messaging](modules/messaging/PLAN.md), [Reminders](modules/reminders/PLAN.md), [Feedback](modules/feedback/PLAN.md), [Marketing Calendar](modules/marketing-calendar/PLAN.md) | Stage message sends once; meeting booking creates reminders; calendar planning/approval/manual publishing is covered. | Draft plans and specifications |
| 4. Quotation and payment terms | [Quotation Payment](modules/quotation-payment/PLAN.md), [Project Installation](modules/project-installation/PLAN.md) | Won deal creates milestone schedule and records payments. | Draft plans and specifications |
| 5. Complaints, Service, and inventory | [Complaints](modules/complaints/PLAN.md), [Service/OMN](modules/service/PLAN.md), [Inventory](modules/inventory/PLAN.md) | Complaint Ticket part issue reduces stock; Ticket SLA pauses and resumes. | Draft plans and specifications |
| 6. Finance, HR, performance | [Finance](modules/finance/PLAN.md), [HR](modules/hr/PLAN.md), [Performance](modules/performance/PLAN.md) | Director sees collection, job profit, and team scores. | Draft plans and specifications |
| 7. Dashboards and hardening | [Dashboards Reports](modules/dashboards-reports/PLAN.md), [Hardening](modules/hardening/PLAN.md) | Client acceptance scenarios pass with role dashboards, reports, performance, security, and training evidence. | Draft plans and specifications |

## Cross-module plan

[Project Installation plan](modules/project-installation/PLAN.md) and [Project Installation spec](modules/project-installation/SPEC.md) define the Won-to-installation handover shared by Leads, Quotations, Inventory, Service, and Messaging. The source gives this journey across several sections rather than a separate numbered build phase.

## Standalone module requirements, plans, and specifications

Each row below has separate module-specific requirements, plan, and specification files. The source PDF is the cross-module reference; module files contain the working requirements, plans, and specifications.

| Delivery area | Module | Requirements | Plan | Specification |
| --- | --- | --- | --- | --- |
| Foundation | Shared identity, cities, import, and audit base | [Foundation requirements](modules/foundation/REQUIREMENTS.md) | [Foundation plan](modules/foundation/PLAN.md) | [Foundation specification](modules/foundation/SPEC.md) |
| Foundation | Administration, users, roles, and configurable rules | [Admin requirements](modules/admin/REQUIREMENTS.md) | [Admin plan](modules/admin/PLAN.md) | [Admin specification](modules/admin/SPEC.md) |
| Foundation and handover | Customer profile and conversion | [Customer requirements](modules/customer/REQUIREMENTS.md) | [Customer plan](modules/customer/PLAN.md) | [Customer specification](modules/customer/SPEC.md) |
| Lead Management | Whole lead journey and cross-module handoffs | [Lead requirements](modules/lead/REQUIREMENTS.md) | [Lead plan](modules/lead/PLAN.md) | [Lead specification](modules/lead/SPEC.md) |
| Intake and pipelines | Lead intake and assignment | [Lead Intake requirements](modules/lead/intake/REQUIREMENTS.md) | [Lead Intake plan](modules/lead/intake/PLAN.md) | [Lead Intake specification](modules/lead/intake/SPEC.md) |
| Intake and pipelines | Sales and Complaints pipelines | [Pipelines requirements](modules/lead/pipelines/REQUIREMENTS.md) | [Pipelines plan](modules/lead/pipelines/PLAN.md) | [Pipelines specification](modules/lead/pipelines/SPEC.md) |
| Intake and pipelines | Lead workspace, meetings, and tasks | [Lead Workspace requirements](modules/lead/workspace/REQUIREMENTS.md) | [Lead Workspace plan](modules/lead/workspace/PLAN.md) | [Lead Workspace specification](modules/lead/workspace/SPEC.md) |
| Messaging and reminders | Customer messaging | [Messaging requirements](modules/messaging/REQUIREMENTS.md) | [Messaging plan](modules/messaging/PLAN.md) | [Messaging specification](modules/messaging/SPEC.md) |
| Messaging and reminders | Reminders, notifications, and internal calendar | [Reminders requirements](modules/reminders/REQUIREMENTS.md) | [Reminders plan](modules/reminders/PLAN.md) | [Reminders specification](modules/reminders/SPEC.md) |
| Messaging and reminders | Customer feedback | [Feedback requirements](modules/feedback/REQUIREMENTS.md) | [Feedback plan](modules/feedback/PLAN.md) | [Feedback specification](modules/feedback/SPEC.md) |
| Marketing | Social media calendar, campaigns, and offline events | [Marketing Calendar requirements](modules/marketing-calendar/REQUIREMENTS.md) | [Marketing Calendar plan](modules/marketing-calendar/PLAN.md) | [Marketing Calendar specification](modules/marketing-calendar/SPEC.md) |
| Quotation and payments | Pricing, quotations, payment terms, milestones, and invoices | [Quotation Payment requirements](modules/quotation-payment/REQUIREMENTS.md) | [Quotation Payment plan](modules/quotation-payment/PLAN.md) | [Quotation Payment specification](modules/quotation-payment/SPEC.md) |
| Won handover | Project, technical handover, and installation | [Project Installation requirements](modules/project-installation/REQUIREMENTS.md) | [Project Installation plan](modules/project-installation/PLAN.md) | [Project Installation specification](modules/project-installation/SPEC.md) |
| Service and inventory | Complaints and Ticket workflow | [Complaints requirements](modules/complaints/REQUIREMENTS.md) | [Complaints plan](modules/complaints/PLAN.md) | [Complaints specification](modules/complaints/SPEC.md) |
| Service and inventory | Service and post-warranty OMN | [Service requirements](modules/service/REQUIREMENTS.md) | [Service plan](modules/service/PLAN.md) | [Service specification](modules/service/SPEC.md) |
| Service and inventory | Inventory, procurement, and stock | [Inventory requirements](modules/inventory/REQUIREMENTS.md) | [Inventory plan](modules/inventory/PLAN.md) | [Inventory specification](modules/inventory/SPEC.md) |
| Finance, HR, performance | Finance | [Finance requirements](modules/finance/REQUIREMENTS.md) | [Finance plan](modules/finance/PLAN.md) | [Finance specification](modules/finance/SPEC.md) |
| Finance, HR, performance | HR, attendance, and leave | [Hr requirements](modules/hr/REQUIREMENTS.md) | [Hr plan](modules/hr/PLAN.md) | [Hr specification](modules/hr/SPEC.md) |
| Finance, HR, performance | KPI and scorecards | [Performance requirements](modules/performance/REQUIREMENTS.md) | [Performance plan](modules/performance/PLAN.md) | [Performance specification](modules/performance/SPEC.md) |
| Dashboards and hardening | Dashboards and reports | [Dashboards Reports requirements](modules/dashboards-reports/REQUIREMENTS.md) | [Dashboards Reports plan](modules/dashboards-reports/PLAN.md) | [Dashboards Reports specification](modules/dashboards-reports/SPEC.md) |
| Dashboards and hardening | Security, performance, resilience, and acceptance | [Hardening requirements](modules/hardening/REQUIREMENTS.md) | [Hardening plan](modules/hardening/PLAN.md) | [Hardening specification](modules/hardening/SPEC.md) |

## Confirmed decisions

- A genuinely new sales opportunity after Won or Lost creates a new Lead linked to the existing Person.
- A welcome event received between 21:00 and 08:00 Asia/Karachi queues until 08:00; the 1-minute delivery target applies during permitted sending hours.

## Client-requested lead extension under discussion

- Intake channel and enquiry type are separate: TikTok, Facebook, Instagram, offline, and later channels can feed the same classification path.
- In addition to the PDF's Domestic, Commercial, Industrial, Upsell, and Complaints paths, BESS is a battery energy storage system offering with a distinct sales pipeline still to define. OMN means Operation and Maintenance for an existing solar customer after warranty ends and has its own Service workflow for inspection, maintenance, and performance verification. When OMN finds a capacity expansion sale, create a linked Upsell Lead. Complaint intent hands off to the separate Complaints module with source attribution.

## Decisions still open

Each draft has a decisions section. The main cross-phase choices are working hours and first-response clocks; Commercial/Industrial threshold; provider access and approved templates; payment terms, price and approval limits; manager exception for Won without advance; ticket SLA time basis and closure without customer reply; stock and warranty policies; accounting sync and commission rules; KPI targets; and launch volume/performance/security targets.

Resolve these choices before treating the draft specifications as build-ready. Phase 7 then verifies the complete product through the acceptance scenarios in the module requirements and the Marketing calendar tests in the source PDF.
