# Finance module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) FIN-01–07, the PDF Finance feature table (page 19), dashboard (page 20), and build phase 6 (page 32). Detailed phase context appears below; see [SPEC.md](SPEC.md) for behavior.

## Goal and boundary

Deliver the PDF's ten Finance features with traceable source records and the exact key rules in the [feature contract](REQUIREMENTS.md#pdf-feature-contract). Quotation/Payments owns the milestone schedule, numbered invoice, customer payment, receipt, credit note, and customer credit. Finance officers enter payments through that workflow; this module consumes the records and owns receivable/collection views, supplier bills and payout controls, expense workflow, job profit, commission rules and payout, cash, budgets, and Finance dashboard. Inventory owns stock quantities and average-cost evidence. Full accounting and tax filing remain in existing accounting software; accounting sync is planned for Phase 2 unless the client chooses earlier invoice sync.

## Feature-by-feature delivery plan

| PDF feature | Build work and source hand-off | Completion check |
| --- | --- | --- |
| Invoices | Connect Finance to Quotation/Payments' due-milestone invoice, customer/tax lines, immutable number, and linked approved credit notes. | A Finance balance opens the original invoice and correction; Finance never creates a duplicate invoice or renumbers one. |
| Payments and receipts | Consume payment amount/date/method/reference/proof and invoice allocation; pass receipt delivery to Messaging through Quotation/Payments. | Partial payment reduces only its allocated balance, excess becomes customer credit, and a receipt is sent and linked to each recorded payment. |
| Receivables | Derive customer balance, four ageing buckets, owner/Finance overdue alert, escalation, and collection worklist from invoices, credits, and payments. | Customer total, paid, due, and overdue reconcile; each ageing row and alert opens its source. |
| Supplier bills | Build bill entry with purchase order and inspected goods-receipt links, line match, variance review, and approval state. | A bill without a valid match or approved exception cannot enter ordinary payment approval; payout remains distinct from approval. |
| Payables | Derive next-7/30/60-day supplier due views and advance alerts from approved bill due dates and unpaid balances. | Due amounts appear in the configured window and an alert reaches the responsible Finance user before due date. |
| Expenses | Build staff claim submission with fuel/travel/site category, photo, job/ticket link, manager decision, and Finance settlement record. | Staff can submit; a claim without a photo or manager approval cannot be settled; the job/ticket and payout evidence remain linked. |
| Job costing | Join Inventory average-cost material issue, labor, travel, commission, and warranty costs to each project; expose profit/margin dimensions. | Authorized users can trace project, city, and customer-type profit to revenue and every cost component; low-margin projects are visible. |
| Commissions | Configure sales/dealer/engineer-bonus rules on Won deal or paid milestone sources; separate calculation, related-payment eligibility, approval, and actual payout. | An unpaid related customer amount cannot produce a paid commission; a received payment alone cannot bypass payout approval. |
| Cash view | Aggregate recorded customer payments as actual cash in and paid supplier/expense payouts as actual cash out; show expected receipts and due outflow by week and city. | Actual and forecast figures are distinct, drill into source records, and do not claim to be a general ledger. |
| Budgets | If enabled, compare monthly department/city actuals with approved budget and emit 80% and 100% alerts. | Each enabled threshold is based on the chosen actual-spend rule and creates one auditable alert. |

## Finance roles and dashboard delivery

| Role/access work | Implementation | Completion check |
| --- | --- | --- |
| Finance officer | Allow payment entry through Quotation/Payments and bill/expense recording in Finance, within authorized scope. | Officer can record these three types and see the resulting source links, but cannot exercise head/Director approval rights by using a direct API call. |
| Staff and manager expense path | Let staff submit own photo-backed claims and their manager approve/reject; send approved entries to Finance for settlement. | Staff submission, manager decision, Finance entry, and actual payout are separate, visible events. |
| Finance head | Route payout, credit-note, and write-off approvals within configured limits to the head. | Decision records subject, amount, limit, actor/time, and reason; above-limit request does not complete under head authority. |
| Director | Provide all-city Finance figures and above-limit approval queue. | Director can see source-backed figures across cities and approve above-limit actions with audit history. |
| Other users | Scope commission to self and deal-payment status to own deals; apply row/field/export checks on the server. | A direct request or export cannot reveal another person's commission, unrelated customer payment, bill, cost, or margin. |

| Dashboard work | Source and display | Completion check |
| --- | --- | --- |
| Receivables cards | Total receivable, overdue amount, top overdue customers from invoice, credit, and allocated-payment balances. | Each card reconciles to the same authorized invoice/customer list that opens from it. |
| Payables cards | Supplier bills due this week and this month, with unpaid balance and approval/payout state. | Clicking either period opens the exact due bills; a paid bill no longer appears as unpaid. |
| Collection card | This month's recorded customer payments against the configured collection target. | Actual and target are labeled separately; actual opens the contributing payments. |
| Profit panels | Profit by project, city, and customer type, plus projects below configured margin threshold. | Group totals reconcile to authorized project revenue and cost lines without exposing margin to other roles. |
| Commission cards | Due and paid amounts from earning, customer-payment, approval, and payout sources. | Due and paid use the approved status definition; each total opens the permitted earning/payout rows. |

Use the shared [Dashboard plan](../dashboards-reports/PLAN.md) for filter, sort, source-list, authorized export, and metric-reconciliation behavior. Phase 6's combined Director gate also includes team scores from the Performance module.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Source reconciliation | Due-milestone invoice, payment/receipt, credit, PO/GRN, Project, stock, Employee links | Finance totals open original authorized records; no duplicate operational invoice or payment. |
| B. Receivables | Partial payments, customer credit, ageing, overdue escalation, collection queue | Payment reduces the correct balance, receipt is sent, and original invoice remains immutable. |
| C. Payables/expenses | PO/GRN/bill match, due windows/alerts, payout approval, staff photo-backed job expense | Unmatched bill cannot receive ordinary payout approval; expense retains staff submission, manager decision, and job link. |
| D. Profit/commission | Material/labor/travel/commission/warranty cost and versioned commission calculation/approval gate | Job margin reconciles by project/city/customer type; commission is not paid before related customer payment and approval. |
| E. Management | Weekly/city actual and expected cash, optional budget alerts, exact Finance dashboard cards | Collection/profit/commission totals drill to source rows; Director sees collection, job profit, and team scores. |

## Dependencies and decisions

Confirm accounting software and whether Phase-2 invoice/payment sync moves earlier, tax/rounding, bill tolerances, approval limits, labor/warranty cost, ageing basis, collection targets, budget launch and actual-spend basis, commission formulas/splits/reversals, and job-profit revenue definition. These decisions set configuration; they do not remove the PDF's feature or key-rule requirements. The phase-6 gate is a Director view of collection, job profit, and team scores without unauthorized access to financial data.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Finance, HR, and performance module plan (draft)

Detailed functional specification: [Finance spec](SPEC.md).

Sources: [Finance requirements](REQUIREMENTS.md) FIN-01–07, [HR requirements](../hr/REQUIREMENTS.md) HR-01–05, [Dashboard requirements](../dashboards-reports/REQUIREMENTS.md) DASH-01–03, [Admin requirements](../admin/REQUIREMENTS.md) SEC-01–02, and the phase-6 completion gate; [Dalta solar Developer Workflow Spec.pdf](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 18–25 and 32–33. Related record ownership is defined in [Quotation Payment plan](../quotation-payment/PLAN.md), [Complaints plan](../complaints/PLAN.md), and [Service plan](../service/PLAN.md). The user confirmed the combined Finance, HR, and Performance scope; exact client configuration remains open.

#### 1. Goal and boundary

Give Finance a reliable view of money due in and out, job profit, expenses, and commissions. Give HR employee, attendance, leave, and workload records. Use the operational records already created by the CRM to calculate fair, drillable role scorecards.

This phase extends earlier modules without creating duplicate invoices, payments, stock movements, or tickets:

| Source/owner | Phase-6 use |
| --- | --- |
| Quotations and Payments | Read numbered invoices, credit notes, customer payments, receipts, milestones, customer credit, and deal/owner links for receivables, collections, cash view, and commissions. Finance officers continue recording payments through the existing payment workflow. |
| Inventory and Procurement | Read purchase orders, inspected goods receipts, supplier returns, city stock movements, and average-cost snapshots for bill matching and job costs. |
| Service and Customer/Project | Read tickets, warranty parts, installation/project stage, engineer work, labor/travel evidence, and customer feedback for costing and performance. |
| Lead and Marketing | Read assignment, response, calls, meetings, stages, wins, campaign cost, and sales-rated lead quality for role KPIs. |
| Messaging and Reminders | Send overdue, payable, budget, review, and leave-backup notifications; keep delivery and action history. |

Full accounting, tax filing, payroll, and recruitment stay in the existing external systems or later phase. Accounting invoice/payment sync, bank feeds, and payment gateways are later integrations unless the client changes that scope. The phase-6 Director view covers collection, job profit, and team scores; the complete role-dashboard suite is hardened in phase 7.

#### 2. Data flow

~~~mermaid
flowchart LR
  A[Invoices and customer payments] --> F[Finance views]
  B[PO, GRN, and supplier bills] --> F
  C[Stock cost, jobs, and expenses] --> F
  F --> G[Receivables, payables, profit, cash, commission]
  D[Employees, attendance, leave] --> H[HR and workload]
  E[Leads, tickets, tasks, marketing results] --> I[KPI engine]
  F --> I
  H --> I
  I --> J[Drillable scorecards and manager review]
~~~

Every metric links to the source invoice, payment, bill, expense, job, lead, ticket, attendance entry, or task used to calculate it. A correction to a source record is audited and the affected derived balance or score is recalculated with a visible basis.

#### 3. Finance workflow

##### Receivables and collection

- Derive customer balance from issued invoices, linked credit notes, and allocated partial/full payments. Show unapplied customer credit separately; reduce an invoice balance only when credit is explicitly allocated to it, so credit is not counted twice. Preserve the immutable invoice number and correction links from the Quotation/Payment module.
- Show receivables by customer and city in 0–30, 31–60, 61–90, and over-90-day ageing buckets. The customer view shows contract total, paid, due, and overdue; authorized Finance users see a collection follow-up list and top overdue accounts.
- Alert the deal owner and Finance when a milestone/invoice becomes overdue. At configurable later intervals, escalate to manager and Director. Messaging owns the delivery and deduplication of customer reminders.
- Compare monthly collection with a configured target and show the underlying payments and overdue invoices for each figure.

##### Payables, expenses, and cash

- Enter a supplier bill against a purchase order and inspected goods receipt. Require a three-way match before payment approval; show quantity/price/amount differences for review rather than hiding them.
- Show supplier payables due in the next 7, 30, and 60 days with advance alerts. Finance head approves payouts within configured limits; Director approves above limits.
- Staff submit expense claims for fuel, travel, and site work with amount/date/type, a photo of the receipt, claimant, and manager approval. Link to a project/job or ticket where possible; Finance records the resulting expense and settlement.
- Show weekly actual cash in from recorded customer payments and actual cash out from paid supplier payouts and expenses. Show expected receipts and forecast outflow separately from unpaid invoices, supplier bills, and known due dates, by city. This is an operational cash view, not a full general ledger.
- Monthly department/city budgets are optional. If enabled, compare actual expenses with budget and alert at 80% and 100%.

##### Job profit and commissions

- Cost each project/job with material at the Inventory issue-time average-cost snapshot, labor, travel/approved expenses, commission, and warranty cost. Keep cost components and their source records visible to authorized managers.
- Calculate profit and margin by project, city, and customer type; flag projects below a configurable margin threshold. Corrected costs or credits recalculate profit without altering original source history.
- Configure sales, dealer, and engineer commission rules. A commission can be calculated from a Won deal or paid milestone. Related customer payment makes it eligible under the configured rule; approval authorizes payout; actual payout records it as paid. It must not be paid before both related payment and approval. **Proposed:** track calculated, eligible, approved, paid, and reversed states separately; the exact meaning of dashboard "due" is open.
- Staff outside Finance/management see only their own commissions and payment status for their own deals. Finance dashboard shows total receivable, overdue amount, top overdue customers, payables due this week and this month, collection this month against target, profit by project/city/customer type, projects below the margin threshold, and commissions due/paid.

#### 6. Records, screens, and controls

| Record | Minimum planned content |
| --- | --- |
| Supplier bill and payable | Supplier, PO/GRN links, line amounts, due date, match result, approval and payment state. |
| Expense claim | Employee, category, amount/date, receipt photo, project/ticket link, manager decision. |
| Job-cost line | Project/job/ticket, cost category, source movement/expense/labor/commission, amount and snapshot date. |
| Commission rule and earning | Role/person/deal/milestone, rule version, calculated amount, payment eligibility, approval, payout/reversal. |
| Cash/budget view | City/department/time window, source payments/bills/expenses, target or optional budget, threshold alerts. |
| Employee/attendance/leave | Role/department/city/manager, documents, backup, check-in/out and field location, balance, request/approval, holiday. |
| KPI target and scorecard | Role/metric/window/weight/target, 0–100 result, overall score/band, source-record links, calculation version, manager comments/actions. |

Screens: Finance ageing and collection list; supplier bill matching and payable calendar; expense approval; job-cost/profit view; commission approval and own-commission view; weekly city cash and optional budgets; HR employee/attendance/leave; workload by person/city/department; individual/team scorecards with drill-down; Director summary for collection, profit, and team scores.

Finance officer records payments, bills, and expenses; Finance head approves payouts, credit notes, and write-offs; Director sees all cities and approves above limits. HR manages employee and leave records. Managers see authorized team/city workload and individual scorecards only for employees they manage. All reads, changes, approvals, and exports use server-side role/city checks and immutable audit entries. Personal HR data and financial cost/margin are restricted by role.

#### 7. Delivery slices and acceptance checks

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Finance source contracts | Invoice/payment, PO/GRN, stock-cost, project, and employee links with reconciled identifiers | A balance, bill, or cost line opens its original record; no duplicate operational invoice or stock ledger is created. |
| B. Receivables and payables | Ageing, overdue alerts, collection list, supplier bill match, due windows, payout approval | Partial payment reduces the right balance; an unmatched bill cannot be approved for payment; due items appear in the right window. |
| C. Expenses and job profit | Photo-backed claims, approvals, job-cost components, profit/margin and low-margin flags | A project profit opens material, labor, travel, commission, and warranty source costs. |
| D. Cash, budgets, and commission | Weekly/city cash, optional budget alerts, versioned commission rules, payout gate | Unpaid customer milestone cannot produce a paid commission; approved paid milestone can. |
| E. HR and workload | Employee import, attendance, leave/holiday/backup, open-workload view | Approved leave routes reminders and configured new leads to backup; city/team workload reflects source work. |
| F. Scorecards and review | Role targets/weights, monthly generation, trends, drill-down, manager comments/tasks, visibility | Each score opens source records; unassigned work is excluded; repeated red creates a review task visible to the manager. |
| G. Director phase gate | Collection, job profit, and team score summary with links to source records | Director can trace collection, project margin, and team scores; other roles cannot see unauthorized city or employee details. |

#### 8. Decisions to settle

| Decision | Why it matters |
| --- | --- |
| Accounting integration | Confirm the existing accounting system and whether invoice/payment sync must move into the initial integration phase. |
| Matching and approvals | Set PO/GRN/bill difference tolerances, payout/expense/write-off limits, and who resolves exceptions. |
| Labor and warranty cost | Decide how labor time/rate and warranty claim costs are captured without building payroll. |
| Commissions | Define sales/dealer/engineer rates, attribution after reassignment, eligible payment event, reversals, and approvers. |
| Collection and budgets | Set collection targets, overdue escalation intervals, margin threshold, and whether optional budgets launch now. |
| Attendance and leave | Confirm field-location policy, check-in rules, holidays, leave balances, backup routing, and approval chain. |
| KPI formulas | Set role targets/weights, source windows, exclusions, score caps, and what counts as repeated red. |
| Scorecard corrections | Define whether closed monthly scores can be recalculated after a late source correction and how the revision is shown. |

All limits, targets, scoring weights, and alert intervals remain configurable. Use PKR and Asia/Karachi throughout.
