# Quotation, pricing, and payment terms module specification (draft)

**Status:** Functional specification for discussion. It expands the [module plan](PLAN.md); proposed rules and open decisions below are not approved production policy.

**Sources:** [module requirements](REQUIREMENTS.md), especially INV-01, INV-03–05, QUOTE-01–04, FIN-02, FIN-07, MSG-07, PIPE-04, DATA-01–04, SEC-01–02, NFR-01–07, and acceptance scenario 3; [Developer Workflow Spec PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 15–19 and 32. The [Lead specification](../lead/intake/SPEC.md), [Messaging specification](../messaging/SPEC.md), and [Customer/Project handover plan](../project-installation/PLAN.md) define linked module behavior.

**Confirmed stack:** React frontend, FastAPI backend, PostgreSQL primary database, and Contabo virtual machine hosting ([TECH-01–04](REQUIREMENTS.md)). Versions, VM sizing, and worker/deployment topology remain open.

**Decision labels:** **Required** means directly stated by the requirements or confirmed by the user. **Proposed** is a design choice for review. **Open** requires a client decision before final configuration.

## 1. Purpose and module boundary

This module turns a qualified Lead into a controlled priced offer, records the customer's decision, applies approved payment terms, checks the Won gate, and tracks the resulting milestone invoices, payments, and receipts. Sales uses active price lists; exceptions pass through the configured manager/Director approval path. The same Person and Lead links remain attached to every version and payment record.

| Owner | Responsibility |
| --- | --- |
| Quotation/Pricing/Payments | Basic item/bundle catalog for quoting, selling price lists, quote versions and approvals, payment-term templates, milestone instances, operational invoices, payment allocation, receipts, credit notes, customer credit, and dealer credit checks. |
| Lead/pipeline | Person, Lead, city, customer/opportunity type, survey/BOQ, owner, stage, and the final audited Won transition. It asks this module for quote/terms/advance evidence. |
| Messaging/Reminders | Quote/proposal links and no-reply follow-ups, payment notices, receipts, delivery/reply state, and due-date reminders. This module supplies approved content and source dates. |
| Customer/Project | Customer activation on the same Person, signed document and handover context, project-stage completion events, installation scheduling, and as-built records. |
| Inventory | Authoritative item/cost/stock data when built, reservation after Won, job-linked material issue, and the unpaid-milestone issue gate. The phase-4 quote builder needs a basic item catalog before full Inventory. |
| Finance | Finance officer records/allocates payments; Finance head/Director approves corrections within limits. Later Finance adds receivables, payables, job profit, cash view, commissions, and accounting sync. |

Full tax filing and general accounting remain outside this module. No tax rate, financing product, payment gateway, or provider integration is inferred from the source examples.

## 2. Business objects and non-negotiable relationships

| Object | Meaning and invariant |
| --- | --- |
| Item/bundle | Sellable item or priced package. Catalog item IDs are stable; bundle components are explicit. Inventory later owns physical stock and average cost. |
| Price list/version/line | Selling prices by Domestic, Commercial, Industrial, or Dealer type, with optional city variant, effective dates, minimum price, and change/approval history. A quotation line references the exact selected list/line version. |
| Quotation/version | One Lead-linked offer with retained revisions. Exactly one version is active at a time; each version has its own status, lines, totals, terms, validity, send/view/decision evidence, and approval state. **Proposed version model implementing QUOTE-01** |
| Payment-term template/version | Configured milestone labels, percentage or fixed amount, due trigger/days, accepted methods, late note, and validity. A sent quotation records the selected template version or an approved special-terms version. |
| Milestone schedule | One set of obligations tied to one accepted quotation/deal and relevant project-stage triggers. A retry or Industrial Contract→Won transition cannot create it twice. |
| Invoice/payment/receipt | Numbered invoice for a due milestone; full/partial payments allocated to invoice or advance; receipt for recorded payment; immutable links and correction history. |
| Approval | Version-specific decision on discount, below-minimum price, price-list change, special terms, Won exception, credit note/refund/cancellation, or payment/material exception. Actor, threshold, reason, and time are retained. |

Transaction records retain the relevant stable Person/Lead and city/actor links; Customer/Project links are added when those records exist. Shared item catalogs, price lists, and term templates are configuration records and need their own scope, version, and actor history rather than a Person/Lead link. Customer conversion does not duplicate the Person. Monetary values are stored and displayed in PKR with a documented precision/rounding rule; that rule and tax treatment are **open**. Historical sent documents, price versions, invoices, payments, and audit entries cannot be silently rewritten.

## 3. Price lists, items, and bundles

### 3.1 Catalog and list configuration

Maintain a basic quote catalog with unique item code, name, brand/model, category, unit, active/discontinued state, and bundle components where applicable. The full item master, serials, stock ledger, warranty, suppliers, and average-cost calculation belong to Inventory. Until Inventory is live, the approved source of item and average-cost inputs is **open**.

| Element | Specification |
| --- | --- |
| Price list | Maintain separate selling lists for Domestic, Commercial, Industrial, and Dealer. City variants for Lahore, Karachi, and Islamabad are optional; if introduced, select them by a configured precedence rule. |
| Line | Record the item or bundle, selling price, minimum selling price, valid-from/to dates, active status, and version. |
| Margin | Compare selling price with average cost. Show margin only to managers/Director; customer documents and Sales screens never expose cost or margin. Increased supplier cost that makes an active line or quotation thin-margin produces an authorized warning; the warning threshold is **open**. |
| History | Keep actor, time, old value, new value, and reason for every price change. |
| Approval | A price change above a configurable percentage waits for Director approval before activation. |
| Bundles | Store the component item list and a package selling price for each priced bundle/package. |

### 3.2 Quote price selection and discount rules

| Rule | Specification |
| --- | --- |
| List selection | Choose the active list for customer type and applicable city/effective date. A seller cannot type a selling price that has no active list source. If no list line applies, block sending and route the gap to authorized price-list management. |
| Upsell/service list | The source defines Upsell/service payment terms but only four selling-list types. The mapping of Upsell and out-of-warranty service items to a list is **open**; do not silently treat them as Dealer. |
| Quote-line snapshot | **Proposed:** each sent version retains item/bundle description, component/quantity basis, list ID/version, list price, minimum price, discount, tax treatment, and final price so later catalog changes cannot alter the customer offer. |
| Within-limit discount | Seller may apply a discount within their configured role limit, provided the final price is not below the minimum. |
| Above-limit discount | Route to manager and then Director according to configured limits; pending or rejected approval blocks sending the affected version. |
| Below-minimum sale | Director approval is required regardless of the seller's ordinary discount limit. Record the final approved price and reason against the exact quote version. |
| Revalidation | Recheck active list, discount/minimum rules, term validity, and approvals when a draft is submitted for sending. **Proposed:** material edits to lines, quantities, discounts, tax, or terms invalidate approvals for the previous version. |

Do not hard-code approval percentages, discount caps, city overrides, or thin-margin limits. The order of manager/Director approvals and whether a manager can reject/return for edits are configured and audited. A customer-facing quotation uses only the approved selling amounts and never includes cost or margin.

## 4. Quotation builder, versions, and customer decision

### 4.1 Builder fields and calculation

Create from an authorized Lead. Capture Person/Lead/customer type/city, owner, quote number/version, line item or bundle, quantity and unit, active list reference, list price, allowed discount, tax line, line total, quote total, selected payment-term version, issue and validity dates, and optional BOQ/ROI, survey, agreement, or supporting files. Domestic uses survey context; Commercial proposal includes BOQ, price, terms, and ROI summary; Industrial proposal includes ROI and milestone terms. Upsell and out-of-warranty Service use the same controlled builder once their list/terms mapping is agreed.

**Proposed calculation contract:** show a reproducible line subtotal, discount, taxable amount, tax, and final total; validate quantities and non-negative money; keep a snapshot of the calculation inputs on every sent version. Tax categories, rates, whether discounts apply before tax, and rounding allocation are **open**. Do not label an unapproved tax assumption as a production rule.

### 4.2 Version/status lifecycle

| Version status | Entry rule and visible result |
| --- | --- |
| Draft | Editable by authorized staff. The active list/terms/approval checks run before send. |
| Sent | Approved active version is shared as a link or PDF through Messaging; retain send time/channel/recipient and document snapshot. **Proposed:** a sent version is immutable; edits create a new draft version. |
| Viewed | Hosted customer link opening is logged with version and time, potentially more than once; status can advance from Sent to Viewed. Tracking a PDF attachment opened offline is **open**. |
| Accepted | Record the exact active version, customer decision/evidence, and time. Acceptance is distinct from Lead Won and installation scheduling. |
| Rejected | Record the version, customer decision/time, and optional reason; preserve it for history. |
| Expired | Validity has elapsed without acceptance; keep the historical version. **Proposed:** renewal or a new active version is required before later acceptance. |

Exactly one version is active for customer action. A new version retains previous versions and their messages/views/decisions; it cannot erase a prior acceptance or invoice. **Proposed:** pending approval prevents Sent, a newer active version supersedes an older unaccepted one, and old customer links display that they are no longer active. How to handle a customer accepting an older link or a quote after expiry is **open**. Acceptance proof may be a customer link action, signed document, or staff-recorded evidence; approved proof and any identity verification are **open**.

On Send, emit a stable version-specific event with link/PDF, validity, terms summary, and acceptance method. Messaging sends it, logs delivery/replies, and schedules no-reply follow-up: Domestic after 2 days, Commercial after 3, Industrial after 5, subject to configured pipeline rules. A view alone is not necessarily a customer reply; the exact stop condition for no-reply follow-up is **open**.

## 5. Payment-term templates and special terms

Each template version records customer type, name, milestone label/order, percentage or fixed amount, due trigger and/or days, accepted methods, late-payment note, and validity. A quotation retains that version and displays the resulting schedule before customer send. Terms outside the template are visibly marked **Special** and require Director approval on the exact quote version. **Proposed:** validate that the milestone amounts reconcile to the accepted quotation total under the approved tax/rounding method; block send if they do not.

The following are **proposed source examples**, not agreed payment policy:

| Template | Example schedule |
| --- | --- |
| Domestic standard | 50% advance / 40% material delivery / 10% commissioning; cash, bank transfer, or cheque. |
| Domestic instalment | Down payment, then 6–24 months via an approved financing partner; partner details and approval required. |
| Commercial standard | 40% advance / 40% delivery / 20% commissioning. |
| Industrial milestone | 30% advance / 30% material delivery / 30% installation / 10% net-metering approval or retention. |
| Dealer | Agreed advance or credit days with a credit limit. |
| Upsell/service | 100% advance or monthly service payment. |

Term effective dates and changes are versioned. A later template edit does not change a sent/accepted quote or its generated schedule. Accepted payment methods, actual percentages, partner arrangements, late notes, credit days, and trigger evidence need client approval.

## 6. Accepted quote, Won gate, and customer handover

Customer acceptance records agreement to one quote version; it does not automatically prove signed documents or advance. Lead Management asks this module for a versioned Won-gate result that includes quote/terms acceptance, signed agreement or contract where applicable, recorded advance or approved exception state, and any blocking reason.

| Pipeline | Source stage gate | Open conflict |
| --- | --- | --- |
| Domestic | Won row requires recorded advance. | QUOTE-01 also permits manager-approved Won after acceptance without advance. |
| Commercial | Won row requires signed agreement and recorded advance. | Define whether manager exception can replace only advance, never the signed agreement. |
| Industrial | Contract row requires signed contract and advance; Won follows. | Decide Contract versus Won schedule timing and whether manager exception applies at Contract or Won. |
| Upsell | Won has an order and triggers invoice/install task when applicable. | Define advance/terms requirements for Upsell products and services. |

Until the conflict is resolved, the stage-specific advance and document requirements are the working gate. A manager exception must be a recorded approval tied to the accepted quote/deal if later allowed by policy. **Regardless of Won policy, installation cannot be scheduled until an actual advance is recorded.** Customer/Project activates the Customer under the existing Person and reuses any Industrial Contract handover/schedule. This module sends the accepted quote, terms, signed-document, and payment evidence; it does not create a second Person or silently move the Lead stage.

## 7. Advance, milestones, invoices, and payments

### 7.1 Pre-Won advance and schedule creation

The stage tables require advance before Won, while QUOTE-03 generates a milestone schedule for a Won deal. **Proposed:** capture a pre-Won advance against the accepted quotation with a unique payment reference, then allocate it to the advance milestone when the Won schedule is created. Whether the deposit needs an invoice before Won, when a receipt is issued, and how it is treated if the deal is cancelled are **open**. Do not create an unlinked payment or duplicate it at Won.

Generate one milestone schedule from the accepted template version and link it to the Person, Lead, quote version, Customer/Project, and stage trigger. Domestic/Commercial normally create it at Won. Industrial Contract already names handover and a milestone schedule before final Won; exact draft/active timing is **open**, but Contract→Won must reuse the same schedule. **Proposed idempotency key:** accepted quote version + deal/project ID. Reprocessing a Won/Contract event must not create a second schedule, invoice, or reservation request.

### 7.2 Milestone lifecycle

| Step | Required behavior |
| --- | --- |
| Planned | Keep label, percentage/amount, source template version, due trigger/days, responsible project stage, and any advance allocation. **Proposed status name** |
| Due | Customer/Project supplies evidence that its stage is complete; this module calculates the due date and creates the corresponding numbered invoice once. Do not infer a stage completion from the calendar alone unless the chosen term explicitly uses elapsed days. |
| Partially paid / Paid | Allocate recorded payments to the invoice/milestone. The remaining balance stays due until full allocation; close the milestone when fully paid. **Proposed status names** |
| Overdue | Unpaid balance past the agreed due date appears on customer profile and triggers owner/Finance reminders, then manager/Director at configurable intervals. |
| Corrected/cancelled | Use approved linked credit/correction records, preserving the original schedule and invoice history. |

The customer profile shows contract total, paid, due, and overdue. Payments can be partial; an overpayment becomes customer credit. **Proposed:** allocation records retain amount, invoice/milestone, actor, and time so the balance can be reproduced. Project-stage completion, invoice creation, payment, receipt, and overdue transitions emit stable events for Messaging and downstream Finance.

### 7.3 Invoice, receipt, and correction controls

- Create numbered invoices from due milestones with customer details, tax lines, issue/due dates, amount, and source links. The issued sequence is immutable; corrections use an approved linked credit note, not a rewritten invoice number or amount.
- Record payment amount, date, accepted method, reference, proof, payer/customer, and allocation. Finance officer records payments; authorized head/Director approves corrections within configured limits. Issue a receipt for recorded full or partial payment; preserve its link to the payment and invoice/advance.
- Refunds, cancellations, and credit notes require approval and a link to the original invoice/payment. The approval actor, amount, reason, and time remain auditable. Define the exact approval limits and accounting treatment before launch.
- Show due and overdue amounts on the customer profile. Messaging sends invoice/payment details and receipts, and derives due/overdue reminders from these records. The later Finance module provides ageing, collection lists, payables, profit, and accounting integration.

## 8. Dealer credit, stock, and installation gates

Dealer orders check the configured credit limit and overdue status before acceptance; an overdue dealer account blocks new orders. The credit limit, what counts as an order, overdue grace period, and any override role are **open**. Keep the decision/result and account balance reference with the order.

After Won, emit a stock reservation request linked to the accepted quote/project. Inventory owns available stock, reservations, issues, returns, and serials. Material cannot be issued for an unpaid milestone unless a manager records an override reason; Inventory must enforce that gate at actual issue time. A quoted item or Won reservation is not proof of stock availability. Installation scheduling is checked separately by Customer/Project and remains blocked until advance is recorded, including when a Won exception is approved.

## 9. Approval matrix and audit

| Decision | Required authority and record |
| --- | --- |
| Price-list change above configured percentage | Director approval before activation; keep old/new price, percentage, reason, actor, and time. |
| Seller discount within role limit and above minimum | Seller may proceed; record discount and role rule version. |
| Above-limit discount | Manager, then Director according to configured limits; block affected version while pending. |
| Below-minimum selling | Director approval regardless of ordinary discount limit. |
| Special payment terms | Director approval and visible Special marker on quote/deal. |
| Manager Won exception | Only if the open policy explicitly permits it; signed-document and installation advance gates still apply. |
| Credit note, refund, cancellation | Credit notes require Finance head approval, with Director above configured limits. Refunds and cancellations require approval and original links; their exact approver/limits are **open**. Write-offs and payouts belong to the later Finance module. |
| Material issue without paid milestone | Manager override with reason, enforced by Inventory. |

Each approval has request type, subject record/version, requested by/time, computed threshold and rule version, decision maker/time, status, reason, and effect. A material quote edit invalidates an approval for the old version (**proposed**). Every price, quote, term, approval, payment, invoice, allocation, correction, export, and status change is logged in the shared immutable audit with actor/time/old/new values. Customer-facing documents never include internal cost/margin or approval notes.

## 10. Records and field contract

| Record | Minimum fields/links |
| --- | --- |
| Item/bundle | Stable code/ID, name, brand/model, category/unit, active state, package components and selling price; average cost source when available. |
| Price list/version/line | Customer type/city, item/bundle, selling and minimum price, effective dates, active status, version, approval/change history. |
| Quote/version/line | Person, Lead, city/type, owner, status/active version, validity, item/list snapshot, quantity, discount, tax, total, terms version, BOQ/ROI/files, send/view/decision evidence. |
| Approval request | Type, exact subject/version, requester, role rule/threshold, approver, decision/reason/time, effect and audit reference. |
| Term template/version | Customer type, name, milestone order/label, percentage or amount, trigger/days, late note, accepted methods, validity and special flag. |
| Milestone instance | Accepted quote and project, template version, amount, trigger evidence, due date, advance allocation, invoice, paid/due/overdue balance and state. |
| Invoice/credit note | Immutable sequence number, Person/Customer/Project, milestone and tax lines, issue/due dates, original invoice link, approval and state. |
| Payment/allocation/receipt/credit | Amount, date, method, reference/proof, payer, invoice/advance allocation, receipt identifier, excess customer credit, correction/refund links. |
| Dealer credit check | Dealer/Customer, limit, current balance, overdue flag, order/deal, outcome, override if allowed, time and rule version. |

Restrict raw payment proof, customer contact, cost/margin, and approval details by role. Use explicit IDs and version references to preserve what the customer saw and what Finance recorded. Retention, backup, and restore follow the shared Foundation requirements.

## 11. React screens and role access

| Screen | Required behavior |
| --- | --- |
| Price list and bundle management | Type/city/effective-date filters, item prices/minima, history, proposed changes and approval status, authorized margin warning. |
| Quote builder on Lead | Item/bundle selection from active list, quantities, discount/tax/terms preview, validation and approval state, responsive mobile view where field staff use it. |
| Quote version history | One active version, immutable sent snapshots, send/view/decision events, validity, files, and links to Lead/Person timeline. |
| Customer quote link/PDF | Approved selling amounts, taxes, terms, validity, and acceptance method; no cost/margin. Hosted link openings are logged. |
| Approval queue | Pending/approved/rejected requests by role and city, with reason, exact quote/list/term version, threshold, and actor history. |
| Terms and milestone editor | Admin template versions and preview; deal schedule, due trigger/evidence, invoice and balance state. |
| Invoice/payment panel | Numbered invoice, partial/full allocation, method/reference/proof, receipt, customer credit, approved correction, and due/overdue total. |
| Dealer credit and exception view | Limit, current balance/overdue state, blocked order reason, authorized override and audit. |

Sales can create/send its own quotations within limits and see only permitted payment status for its deals. Regional managers approve within city/role limits. Director sees cross-city pricing and approvals. Finance officer records payments; Finance head approves authorized corrections. Admin configures roles and thresholds; **proposed:** Admin maintains list/term configuration subject to the same required commercial approvals. Configuring a rule does not by itself approve an Admin's commercial exception. Store/Engineer only see the payment/reservation gate needed for their job. Every React view is backed by FastAPI server-side role, city, ownership, and field checks; exports are restricted and audited.

## 12. Cross-module commands, events, and failure handling

| Input or output | Contract |
| --- | --- |
| Lead → Quote | Person/Lead IDs, city/type, owner, survey/BOQ and stage context; quote creation never duplicates Person. |
| Quote sent/viewed/accepted/rejected/expired | Version-specific event with occurred time, actor/customer evidence, validity, and safe link; Lead timeline and Messaging consume status. A retry does not duplicate a message or decision. |
| Payment/approval → Lead | Versioned Won-gate result: accepted quote, required signed documents, advance or approved exception, and blocking reason. Lead owns the final stage move. |
| Won → Customer/Project/Inventory | Accepted quote/terms and payment context, one idempotent schedule/handover/reservation request; Industrial Contract draft is reused at Won. |
| Project stage → Milestone | Stable project-stage completion ID, actor/time/evidence; one due milestone and one numbered invoice per trigger. |
| Invoice/due/payment/receipt → Messaging/Finance | Amount, due date, link, approved customer-facing details, payment status, and stable event ID; Messaging applies consent/quiet hours and returns delivery/reply state. |
| Cost/list update → Pricing | Inventory cost input may raise thin-margin warning for authorized users; it does not rewrite a sent quote or customer document. |

**Proposed reliability rule:** persist the business change and outgoing event together, then process dependent messages, schedules, and reservations idempotently. If a provider or downstream module is unavailable, retain a retryable error with source record/version instead of creating an incomplete duplicate. The exact worker/queue mechanism is **open**.

## 13. Confirmed technology and deployment mapping

| Layer | Use in this module |
| --- | --- |
| React | Price-list, quote-builder, approval, schedule, invoice/payment, and customer quote views. The browser shows validation but is not the authority for discounts, prices, or access. |
| FastAPI | Authenticated pricing/quote/payment APIs; server-side calculations, approval and Won-gate checks; document/link events and downstream integration handlers. Background work design remains open. |
| PostgreSQL | Primary durable store for versions, approvals, milestones, invoice sequence, payments/allocations, and audit links; enforce uniqueness and concurrency-safe financial state changes. |
| Contabo VM | Hosting target subject to HTTPS, data protection, development/test/production separation, daily backup/test restore, and monitoring. OS, size, service topology, and backup destination remain open. |

Use PKR and Asia/Karachi for displayed values and business dates. The exact tax, invoice, payment-method, and security implementation must be approved for this deployment; this specification does not assert a legal tax rule.

## 14. Acceptance scenarios

| ID | Given / when | Expected result |
| --- | --- | --- |
| Q-01 | Sales starts a Domestic quote for an item on an active list. | Builder uses the correct type/city list and current version; the seller cannot free-type an out-of-list price. |
| Q-02 | A selected price line is expired or inactive. | The quote cannot be sent with it; authorized staff see a clear price-list correction path. |
| Q-03 | A priced bundle is quoted. | Component/quantity basis and package selling price are shown; the sent version retains the snapshot. |
| Q-04 | Sales requests a within-limit discount above minimum. | It can proceed under the configured role rule and appears in quote/audit history. |
| Q-05 | Discount exceeds role limit or final price falls below minimum. | Required manager/Director approval is created for that exact version; sending is blocked pending approval. |
| Q-06 | A price-list change exceeds the configured percentage. | Director approval is required before the new line becomes active; old price/history remain intact. |
| Q-07 | A supplier-cost update makes an active price thin-margin. | Authorized managers see a warning; customer documents and unauthorized users do not see cost/margin. |
| Q-08 | A sent quote is edited. | A new version is created; the old sent version and its lines/terms/messages/views remain unchanged; prior approval does not authorize changed content. |
| Q-09 | A customer opens a hosted quote link and accepts the active version. | Opening and exact accepted version/time/evidence are logged; status becomes Viewed/Accepted as applicable, while Won remains a separate gated action. |
| Q-10 | Quote validity passes before acceptance. | Historical version becomes Expired; post-expiry acceptance follows the approved renewal policy rather than silently accepting stale prices. |
| Q-11 | Sales selects a standard term template or requests terms outside templates. | A versioned schedule preview reconciles to the quote; special terms are marked and block send until Director approval. |
| Q-12 | A Domestic Lead requests Won without advance, or a Commercial Lead requests Won without its signed agreement or advance. | The Lead receives a blocking Won-gate result under current rules; any future manager exception is explicitly approved/audited. Installation remains blocked without actual advance. |
| Q-13 | An Industrial deal enters Contract and later Won. | Signed contract/advance evidence is checked; handover and milestone schedule exist once, regardless of event retries or the final timing policy. |
| Q-14 | An advance is recorded before Won. | It remains linked to the accepted quote; after schedule creation it is allocated to the advance milestone once, under the approved deposit invoice/receipt policy. |
| Q-15 | A project stage makes a milestone due. | One numbered invoice with correct customer/tax lines is created; repeating the same stage event does not duplicate it. |
| Q-16 | Finance records a partial payment and then the remainder. | Each payment retains method/date/reference/proof and receipt; allocations update due balance, and milestone closes only when fully paid. |
| Q-17 | A payment exceeds the due amount or an issued invoice needs correction. | Excess becomes customer credit; correction uses an approved linked credit note without changing the original invoice sequence. |
| Q-18 | A milestone becomes overdue. | Customer profile shows the balance; owner/Finance, then manager/Director receive configured escalations and authorized customer notices. |
| Q-19 | A dealer is overdue or over credit limit. | New order is blocked before acceptance under configured dealer policy; decision is audited. |
| Q-20 | Material is requested for an unpaid milestone or installation is scheduled before advance. | Inventory blocks issue without a reasoned manager override; Customer/Project blocks installation scheduling until advance is actually recorded. |
| Q-21 | An unauthorized seller opens another city's quote, edits approved terms, or requests cost/margin. | FastAPI denies the action/data; authorized changes and exports are audited. |

## 15. Delivery slices and completion gates

| Slice | Deliverable | Gate |
| --- | --- | --- |
| A. Item and pricing base | Quote catalog, bundles, active lists, validity/history, margin warning, permissions. | Seller selects only approved list prices; unauthorized cost view is denied. |
| B. Quote lifecycle | Builder, calculations, versions/statuses, hosted link/PDF, opening log. | One active version; sent snapshots stay unchanged and customer decision identifies exact version. |
| C. Approvals and terms | Discount/minimum/price-change approvals, special terms, template versions. | Above-limit/below-minimum/special terms cannot send without correct approval. |
| D. Won and milestones | Accepted quote/document/advance gate, pre-Won advance link, one schedule, project trigger contract. | Won Industrial deal yields one milestone schedule; installation remains blocked before advance. |
| E. Operational invoices/payments | Numbered invoices, partial allocation, receipts, customer credit and approved corrections. | Project stage creates invoice once; payments/receipts reconcile without changing issued invoice history. |
| F. Cross-module controls | Messaging reminders, Inventory reservation/issue gate, Customer/Project profile, dealer credit. | Handoff keeps same Person, payment/material gates hold, and overdue dealer order is blocked. |

Phase 4 is complete when a Won deal generates its correct milestones and records payments. Full stock execution and full Finance analytics arrive in their later phases, but this module defines their interfaces now.

## 16. Open decisions before final configuration

1. Which payment-term templates, percentages, triggers, accepted methods, financing partners, late notes, and validity rules are actually offered?
2. What are role discount limits, manager/Director sequence, below-minimum exception policy, price-change percentage, and thin-margin warning threshold?
3. Can manager approval replace recorded advance for Won in Domestic, Commercial, or Industrial, despite the stage tables? Can it ever affect signed-document requirements? Installation still waits for advance.
4. How is a pre-Won advance requested, invoiced, receipted, allocated, refunded, or credited if the sale changes or fails?
5. Is the Industrial Contract milestone schedule created as a draft at Contract or first activated at Won? Which event creates the handover/reservation exactly once?
6. What item/customer/city tax treatment, calculation order, PKR rounding, invoice layout, and immutable sequence are approved?
7. Which cities need distinct selling lists, and what is the fallback when a city variant is missing? Which list applies to Upsell and out-of-warranty Service?
8. What is the Dealer credit limit, overdue definition, order gate, and permitted override path?
9. What constitutes customer acceptance and signed agreement/contract evidence? Can an expired or superseded quote link be accepted, and can a PDF-only opening be tracked?
10. What are the exact payment proof/access, refund/cancellation/credit-note approval limits, and retention rules?
11. What React/FastAPI/PostgreSQL versions, Contabo VM size/OS, background-worker design, environment layout, and off-VM backup destination will be used?

These decisions can change configuration and approval paths, but they do not change the confirmed stack, stable Person/Lead links, immutable invoice history, or advance gate on installation scheduling.
