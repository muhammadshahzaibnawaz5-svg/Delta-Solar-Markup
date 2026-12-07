# Quotation, pricing, and payment terms requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Controlled price lists, quotation versions, approval, payment templates, milestones, invoices, and payment gates.

## Functional requirements

- **INV-04 — Price lists.** Maintain these six price-list elements:

| Element | Requirement |
| --- | --- |
| Price list | Separate selling lists for Domestic, Commercial, Industrial, and Dealer, with city variants if prices differ. |
| Line | Item, selling price, minimum allowed price, valid-from date, and valid-to date. |
| Margin | Compare selling price with average cost; show the margin only to managers. |
| History | Keep every price change with its actor and reason. |
| Approval | A price change above a configured percentage requires Director approval. |
| Bundles | Support packages with a component item list and package selling price. |

- **INV-05 — Price enforcement.** Quotations must pull from the active list for the customer type; staff cannot free-type an out-of-list price. Discounts within a role limit can apply directly; higher discounts route to manager and then Director. Below-minimum selling needs Director approval. Customer documents never show cost/margin. Warn if increased supplier cost makes active price lines or quotations thin-margin.
- **FIN-02 — Invoices and receipts.** Create numbered invoices with customer details and tax lines from milestones. Invoice sequence is immutable; corrections use linked credit notes. Record partial payments, method/date/reference/proof, and issue receipts. Treat overpayment as customer credit.

### 8. Quotations and payment terms

- **QUOTE-01 — Quotation lifecycle.** Create from a lead using price-list items or bundles, quantities, discounts, tax, total, and payment terms. Keep versions with one active version, validity date, and statuses Draft, Sent, Viewed, Accepted, Rejected, Expired. Send a link/PDF and log opening. Acceptance moves to Won only after advance recording or manager approval.
- **QUOTE-02 — Term templates.** Configure milestone labels, percentage or amount, due trigger/days, late-payment note, accepted methods, and validity. **Proposed templates, subject to client confirmation:** Domestic standard 50% advance/40% material delivery/10% commissioning, with cash, bank transfer, or cheque; Domestic instalment down payment plus 6–24 months through a financing partner, requiring partner details and approval; Commercial standard 40% advance/40% delivery/20% commissioning; Industrial 30% advance/30% material delivery/30% installation/10% net-metering approval or retention; Dealer credit days/advance with credit limit; Upsell/service 100% advance or monthly service payment.
- **QUOTE-03 — Won-deal schedule.** Generate milestones from the chosen template and tie them to project stages. Completing a stage makes its milestone due and creates an invoice. Send invoice/payment details; record payment method, date, reference, and proof; close paid milestone and send receipt. Show total contract, paid, due, and overdue on the customer profile. Escalate overdue milestones to owner/finance, then manager/Director after configurable intervals.
- **QUOTE-04 — Controls.** Special terms require Director approval and a special marker. Do not schedule installation until the advance is recorded. Do not issue milestone material before payment unless a manager overrides with a reason. Refunds, cancellations, and credit notes need approval and retain original-invoice links. Enforce dealer credit limits at order time and block new dealer orders when the dealer account is overdue.

## Acceptance requirements

- **Scenario 3:** A quotation uses only active list prices; an above-limit discount enters approval. A Won Industrial deal creates payment milestones, and installation cannot be scheduled before the advance is recorded.

**Module completion gate:** Active list prices and discount approvals are enforced; Won Industrial creates milestones and advance blocks installation scheduling.

## Client decisions still open

- **Decision 3:** What are the discount and price-change approval limits per role, including below-minimum prices?
- **Decision 4:** Which payment-term templates, instalment plans, and financing partners actually apply?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
