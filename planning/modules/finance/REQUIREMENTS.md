# Finance requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially the Finance feature table and roles on page 19, dashboard on page 20, payment workflow on page 18, and phase gate on page 32. Original requirement IDs are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Operational invoices/receipts, receivables, supplier bills/payables, staff expenses, job profit, commissions, weekly/city cash, optional budgets, dashboard, and access. Quotation/Payments creates operational invoices, records customer payments, and issues receipts; Finance consumes those records for balances, collections, cash, and commission eligibility. Inventory owns stock movements and average cost. This ownership does not remove any Finance feature required by the PDF.

## PDF feature contract

The two middle columns retain the PDF's **What it does** and **Key rules** distinction. Implementation details in the [specification](SPEC.md) must preserve both columns.

| PDF feature | What it does | Key rules | Requirement |
| --- | --- | --- | --- |
| Invoices | Create an invoice from a due payment milestone with a number, customer details, and tax lines. | Issued invoice sequence cannot be edited. Changes use an approved credit note linked to the original invoice. | FIN-02 |
| Payments and receipts | Record amount, date, method, reference, and proof; send a receipt to the customer for a recorded payment. | Allow partial payments. Treat an amount above the due balance as customer credit rather than changing the invoice amount. | FIN-02 |
| Receivables | Show what each customer owes in 0–30, 31–60, 61–90, and over-90-day ageing buckets. | Alert the deal owner and Finance when overdue; provide a customer collection follow-up list. | FIN-03 |
| Supplier bills | Enter a supplier bill against the purchase receipt and obtain approval before payment. | Match purchase order, goods receipt, and bill before ordinary payment approval. | FIN-04 |
| Payables | Show supplier amounts due in the next 7, 30, and 60 days. | Alert responsible users before the due date. | FIN-04 |
| Expenses | Let staff submit fuel, travel, and site expenses with a receipt photo; a manager approves the claim. | Link the claim to a job or ticket where possible. Claim approval and actual payout remain separate events. | FIN-04 |
| Job costing | Include stock material at average cost, labor, travel, commission, and warranty cost for each project. | Show profit and margin by project, city, and customer type. | FIN-05 |
| Commissions | Configure sales, dealer, and engineer-bonus rules calculated from Won deals or paid milestones. | Related customer payment must be received before commission is paid; payout requires approval. | FIN-05 |
| Cash view | Show cash in, cash out, and expected receipts by week and city. | Derive the operational view from payments and bills; it is not a full general ledger. | FIN-06 |
| Budgets | Optionally compare actuals with a monthly budget by department and city. | Alert when actuals reach 80% and 100% of the budget. | FIN-06 |

## Functional requirements

### 9. Finance

- **FIN-01 — Scope.** Cover the ten features in the PDF feature contract. Full accounting and tax filing remain in existing accounting software. The PDF schedules accounting invoice/payment sync for Phase 2; the client question about requiring invoice sync in Phase 1 remains open.
- **FIN-02 — Invoices, payments, and receipts.** Create numbered invoices with customer details and tax lines when payment milestones become due. Send invoice and payment details to the customer. Keep the issued sequence immutable; approve corrections through linked credit notes. Record each full or partial payment with amount, date, method, reference, and proof; **send a receipt for each recorded payment** and close the milestone when fully paid. Keep overpayments as customer credit, with a link to the original payment.
- **FIN-03 — Receivables.** Show each customer's contract total, paid, due, and overdue amounts and age outstanding receivables in 0–30, 31–60, 61–90, and over-90-day buckets. Alert owner and Finance when overdue, escalate later to manager and Director at configured intervals, and provide a collection follow-up list.
- **FIN-04 — Supplier bills, payables, and expenses.** Enter a supplier bill against the purchase receipt; match its purchase order, goods receipt, and bill before ordinary payment approval. Show payables due in the next 7, 30, and 60 days and alert before due date. Let staff submit fuel, travel, and site expense claims with a photo; require manager approval and a job/ticket link where possible. Finance officer records and manages the financial entries; staff submission and manager approval remain visible.
- **FIN-05 — Job profit and commissions.** Cost each project with material from stock at average cost, labor, travel, commission, and warranty cost. Report profit and margin by project, city, and customer type. Configure sales, dealer, and engineer-bonus rules calculated from Won deals or paid milestones. A commission may be calculated before payment, but it cannot be **paid** until the related customer payment is received and payout approval is recorded.
- **FIN-06 — Cash, budgets, and Finance dashboard.** Show actual cash in/out and expected receipts by week and city from payments and bills, as an operational view rather than a full ledger. Optionally compare actuals against monthly department/city budgets and alert at 80% and 100%. Dashboard must show total receivable, overdue amount, top overdue customers, payables due this week and this month, collection this month against target, profit by project/city/customer type, projects below the margin threshold, and commission due and paid.
- **FIN-07 — Finance access.** Finance officer records payments, bills, and expenses; Finance head approves payouts, credit notes, and write-offs; Director sees all figures and approves above limits. Other users see only their own commissions and payment status for their own deals. Shared server-side permission and audit requirements also apply.

## Finance roles from the PDF

| Role | Can see | Can record or approve | Boundary |
| --- | --- | --- | --- |
| Finance officer | Invoices, payments, supplier bills, expenses, and Finance worklists needed for the role, within authorized scope. | Record customer payments, supplier bills, and expenses. | Recording is distinct from payout, credit-note, and write-off approval. |
| Finance head | Finance figures and approval requests within authorized scope. | Approve payouts, credit notes, and write-offs within configured limits. | Above-limit approval goes to Director. |
| Director | All Finance figures across cities. | Approve above-limit Finance actions. | Approval thresholds and audit evidence must be visible. |
| Other users | Only their own commissions and payment status of their own deals. | No Finance approval is granted by this visibility. | Do not expose unrelated customer balances, supplier bills, job costs, or another person's commission. |

Staff expense submission and manager approval are required by FIN-04 and do not give the claimant Finance-officer access. Server-side role/ownership checks and logged, role-limited exports follow [Admin requirements](../admin/REQUIREMENTS.md) SEC-01–02.

## Finance dashboard from the PDF

| Dashboard group | Required figures | Source and required drill-down |
| --- | --- | --- |
| Receivables | Total receivable, overdue amount, top overdue customers. | Issued invoices, linked credits, and allocated payments; open the customers and invoices behind each number. |
| Payables | Amounts due this week and this month. | Unpaid supplier bills and due dates; open the bills and payout state behind each number. |
| Collection | Collection this month against target. | Recorded customer payments and configured target; open payments contributing to the actual. |
| Profit | Profit by project, city, and customer type; projects below the margin threshold. | Project revenue and the five FIN-05 cost components; open authorized project/cost evidence. |
| Commissions | Due and paid commission. | Commission earnings, related customer payments, approvals, and disbursements; open only authorized entries. |

Every dashboard number must open its contributing authorized records. Lists can be filtered and sorted and exported only by roles allowed to export, as required by [Dashboard requirements](../dashboards-reports/REQUIREMENTS.md) DASH-02. Exact calculation bases, targets, thresholds, and the meaning of commission "due" remain client configuration decisions; no dashboard figure may silently choose one.

## Acceptance requirements

- No separate numbered end-to-end scenario is assigned to this module in the consolidated source.

**Module completion gate:** Director sees collection and job profit linked to the underlying payment and cost records.

## Client decisions still open

- **Decision 6:** Which accounting system is used, and is invoice sync required in the initial integration phase?
- **Decision 8:** What commission rules apply to sales, dealers, and engineers?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
