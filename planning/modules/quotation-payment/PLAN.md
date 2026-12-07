# Quotation, pricing, and payment terms module plan (draft)

Detailed functional specification: [SPEC.md](SPEC.md).

Sources: [module requirements](REQUIREMENTS.md), especially INV-01, INV-03–05, QUOTE-01–04, FIN-02, FIN-07, and acceptance scenario 3; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 15–19 and 32. Related contracts are in [Lead Intake plan](../lead/intake/PLAN.md) and [Messaging plan](../messaging/PLAN.md). The user confirmed this as the next module. Choices marked **proposed** need discussion before implementation.

## 1. Goal and boundary

Build a controlled path from a lead's survey or proposal to a priced quotation, customer acceptance, agreed payment terms, recorded advance, Won handover, milestone invoices, payments, and receipts. Sales must use approved price lists; managers and the Director approve exceptions within configured limits.

This module includes the phase-4 operational pricing, quotation, milestone, invoice, and payment flow. It does not include the later full Finance dashboards, supplier payables, job profit, budgets, or commissions. It needs a basic item catalog and average-cost input for pricing, while the later Inventory module owns stock movements and replenishment.

| Neighbor module | Contract |
| --- | --- |
| Lead/pipeline | Provides Person, Lead, city, customer type, survey/BOQ, owner, and stage. Receives quotation status, approved terms, advance status, and Won eligibility. |
| Messaging | Sends quotation link/PDF, payment notices, and receipts; returns delivery, opening, and reply events to the timeline. |
| Inventory | Provides item/catalog, average cost, and later stock availability; receives a reservation request when the lead/deal becomes Won after quotation acceptance. Material issue must respect payment gates. |
| Customer/project | Receives the accepted quote, signed agreement/contract, payment schedule, and handover; creates/updates the Installation record with site, system size, install date, installed serials, and warranty end; reports project-stage completion for milestone due events. |
| Finance | Finance officer records and allocates payments. Finance head/Director handles approved corrections and payouts. Later Finance reports read this module's invoices, payments, and credits. |
| Admin/roles | Supplies user, city, role limits, approval hierarchy, audit, and rule configuration. |

## 2. End-to-end flow

~~~mermaid
flowchart LR
  A[Survey or BOQ completed] --> B[Select active price list]
  B --> C[Build quotation version]
  C --> D{Price, discount, or terms exception?}
  D -- Yes --> E[Approval queue]
  D -- No --> F[Send link or PDF]
  E --> F
  F --> G[Viewed, accepted, rejected, or expired]
  G --> H{Accepted and Won gates met?}
  H -- Advance or approved exception pending --> I[Collect or verify advance]
  I --> H
  H -- Yes --> J[Won and customer handover]
  J --> K[Payment milestones]
  K --> L[Project stage makes amount due]
  L --> M[Numbered invoice]
  M --> N[Payment and receipt]
~~~

Customer acceptance, Lead Won, and installation scheduling are separate decisions. Accepted means the customer accepted a particular quotation version. Won also needs the applicable pipeline documents and advance or a manager-approved exception under QUOTE-01. Installation scheduling remains blocked until the advance is actually recorded, even if an exception permits Won earlier.

## 3. Price lists and quote builder

### Controlled prices

| Element | Planned behavior |
| --- | --- |
| Price list | Maintain Domestic, Commercial, Industrial, and Dealer selling lists, with city variants when configured. |
| Line | Record item or bundle, selling price, minimum allowed price, valid-from/to dates, and approval history. |
| Margin | Show selling price against average cost only to authorized managers and the Director. Never show cost or margin in a customer-facing link or PDF. Warn authorized users when higher supplier cost makes a current price line or active quotation thin-margin. |
| History | Keep actor, time, old/new value, and reason for each list price change. |
| Approval | A price-list change above a configurable percentage requires Director approval. |
| Bundles | Support packages with component items and a package selling price. |

Build quotations only from an active price list for the lead's customer type and city. Staff cannot free-type an out-of-list selling price. Revalidate active prices and rule limits before sending a draft. Quote lines save the chosen list and line reference. **Proposed:** freeze the item, list price, discount, tax, and terms snapshot on each sent version so later list edits do not rewrite what the customer saw.

A discount within the seller's role limit applies directly; a higher discount enters manager and then Director approval. Below-minimum selling requires Director approval. Record approver, decision, reason, time, and quoted version.

### Quotation lifecycle

Create a quotation from a Lead with item/bundle lines, quantities, list prices, discounts, tax lines, total, selected payment-term template, validity date, and optional BOQ/ROI or agreement files. Domestic quotations are linked to the survey; Commercial proposals include BOQ, price, terms, and ROI summary; Industrial proposals include ROI and milestone terms. An Upsell or out-of-warranty service quotation uses the same controlled builder.

Statuses are Draft, Sent, Viewed, Accepted, Rejected, and Expired. Keep every version and exactly one active version. **Proposed:** editing a sent version creates a new version; older sent versions stay readable and cannot silently change. A pending approval blocks sending the affected version. The customer receives a link or PDF through Messaging; each opening is logged against the version. Acceptance or rejection records the version, customer action, and time on the Lead/Person timeline.

Domestic quote follow-up is due after 2 days without reply; Commercial after 3 days; Industrial after 5 days, subject to configured pipeline rules. Messaging sends the follow-up and records replies. **Proposed:** an Expired quote needs renewal or a new active version before acceptance.

## 4. Payment terms, approval, and Won

A payment-term template stores name, customer type, milestone labels, percentage or fixed amount, due trigger or days, accepted methods, late-payment note, and validity. A quotation records the chosen template version; terms outside templates are marked **special** and require Director approval. Validate that the template covers the quotation total, including tax and rounding, before sending.

These source schedules are **proposed defaults**, not final client policy:

| Template | Suggested schedule |
| --- | --- |
| Domestic standard | 50% advance, 40% on material delivery, 10% after commissioning; cash, bank transfer, or cheque. |
| Domestic instalment | Down payment, then 6–24 months through an approved financing partner; partner details and approval required. |
| Commercial standard | 40% advance, 40% on delivery, 20% on commissioning. |
| Industrial milestone | 30% advance, 30% on material delivery, 30% on installation, 10% after net-metering approval or retention. |
| Dealer | Advance or credit days by agreement; enforce credit limit and block new orders when overdue. |
| Upsell/service | 100% advance or monthly service payments. |

When the deal is Won, generate one milestone schedule from the accepted template version and tie milestones to project stages such as advance, material delivery, installation, commissioning, and net-metering approval. Completing a stage makes its related milestone due and creates a numbered invoice. A due invoice appears on the customer profile and triggers payment details and reminders.

**Pre-Won advance is a design decision:** pipeline rules require an advance before Won, while the source says the milestone schedule is created on Won. Proposed handling is to record the advance against the accepted quotation first, then generate the schedule on Won and allocate that advance to its advance milestone. Confirm invoice/receipt timing for this deposit before implementation. Industrial Contract also mentions creating a schedule before the final Won stage; avoid generating a second schedule.

The Lead module asks this module for a Won-gate result. Domestic requires recorded advance; Commercial requires signed agreement and advance; Industrial requires signed contract and advance at Contract. QUOTE-01 separately allows a manager-approved exception to the advance gate. The exact exception and Industrial schedule timing require a client decision. Regardless of that decision, installation scheduling is blocked until advance is recorded.

## 5. Invoice and payment controls

- Create immutable, sequentially numbered invoices with customer details, milestone link, tax lines, amount, issue/due dates, and status. Correct an issued invoice through a linked credit note rather than changing its number or issued amount.
- Record full or partial payments with amount, date, method, reference, and proof. Allocate each payment to an invoice/milestone and issue a receipt for every recorded payment, including partial payments. Close a milestone only when fully paid. Put excess payment into customer credit.
- Show contract total, paid, due, and overdue on the customer profile. Overdue milestones notify owner and Finance, then manager/Director at configurable intervals. Messaging owns delivery and reminder deduplication.
- Refunds, cancellations, and credit notes require the configured approval and retain links to the original invoice/payment. Finance head/Director approval follows role limits.
- Dealer orders check both credit limit and overdue status before acceptance. Material for an unpaid milestone cannot be issued unless a manager overrides with a recorded reason; Inventory enforces the actual issue when that module is built.
- Use PKR and Asia/Karachi for amounts, dates, and schedules. Tax rates and invoice formatting are configuration decisions; do not hard-code a rate from this plan.

## 6. Records, screens, and access

| Record | Minimum planned content |
| --- | --- |
| Item and bundle | Code, name, category/unit, active state, bundle components and selling price; average cost comes from Inventory or an approved imported source. |
| Price list and line | Customer type/city, item, selling/minimum price, effective dates, version, change reason, approval. |
| Quotation/version/line | Lead/Person, owner, city, status, active version, validity, item/bundle snapshots, quantities, discount, tax, totals, terms, BOQ/ROI/files, send/view/accept times. |
| Approval request | Type (discount, below-minimum, price change, special terms, Won exception, correction), subject/version, threshold, requested/decided by, reason, decision/time. |
| Term template and milestone | Template version, customer type, label, percentage/amount, trigger/days, method, validity; generated due date, invoice, paid/due status. |
| Invoice, credit note, payment, receipt, credit | Immutable number and original links, Person/project, amounts/tax, dates, method/reference/proof, allocation, approval and audit history. |

The screens are: price-list and bundle management; quotation builder and version history on the Lead profile; customer quote link/PDF; approval queue; term-template editor; milestone schedule; invoice/payment/receipt panel; dealer credit status; and exception/audit history. Sales can work its own quotations within limits. Regional managers approve within city/role limits. Director sees all cities and approves higher price/term exceptions. Finance records payments and approved corrections. Every server request checks role and city scope; customer documents and exports respect contact/cost restrictions.

## 7. Delivery slices and checks

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Item and price foundation | Basic item catalog, bundles, type/city price lists, validity and history, manager-only margin | A seller can select only an active list item; out-of-list price and unauthorized cost view are blocked. |
| B. Quote lifecycle | Builder, totals/tax, versions, status changes, link/PDF, opening log, Lead timeline | A sent version stays unchanged; the customer sees correct lines/terms and a view is logged. |
| C. Approvals and terms | Role discount limits, minimum price, price-change approvals, special terms, templates | Above-limit discount routes for approval; below-minimum and special terms cannot send without required approval. |
| D. Won and milestones | Accepted-quote gate, advance/exception result, signed documents, schedule, project triggers | Won Industrial deal produces exactly one correct schedule; installation stays blocked before advance. |
| E. Operational invoices/payments | Numbered invoices, partial payments, allocations, receipts, credits, approved corrections | Stage completion creates invoice; recorded partial/full payment updates balance and sends a receipt; invoice number is unchanged. |
| F. Cross-module gates | Messaging events, Inventory reservation/issue gates, customer profile totals, dealer controls | Won emits reservation request; unpaid material issue is blocked or has an approved override; overdue dealer order is blocked. |

The phase-4 acceptance gate is a Won deal with generated milestones and recorded payments. Inventory stock reservation/issue executes in its later phase, but this module defines the request and payment gate now. Full Finance reporting executes in its later phase.

## 8. Decisions to settle

| Decision | Why it matters |
| --- | --- |
| Real payment schedules and financing | Confirm percentages, triggers, retention, instalment partners, accepted methods, and approval path. Source examples are only proposed defaults. |
| Discount and price-change limits | Set thresholds by role, manager/Director sequence, below-minimum policy, and thin-margin warning threshold. |
| Accepted to Won exception | Decide when manager approval may replace recorded advance, given the Domestic/Commercial/Industrial stage requirements. Installation remains blocked until actual advance. |
| Pre-Won advance and invoice | Decide how a deposit is requested, numbered/invoiced, receipted, and allocated before the Won schedule exists. |
| Industrial Contract schedule | Decide whether it is created at Contract as a draft and activated at Won, or only at Won. Never create duplicates. |
| Tax and rounding | Confirm tax treatment by item/customer/city, rounding, invoice format, and required invoice sequence. |
| Dealer credit | Set limit, overdue definition, and who may approve exceptions. |
| City price variants | Confirm whether all three cities share prices or need separate lists. |
| Service quotations | Confirm whether out-of-warranty service uses the Upsell/service terms or separate templates. |
| Expired quotation | Confirm whether renewal or a new active version is required before the customer can accept an expired quote. |

All monetary limits and schedules are configurable. Approval, payment, and invoice events keep immutable audit history and link back to the original Person, Lead, and customer/project.
