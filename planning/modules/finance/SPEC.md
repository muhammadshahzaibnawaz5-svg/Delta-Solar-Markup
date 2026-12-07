# Finance module specification (draft)

**Sources:** [Finance requirements](REQUIREMENTS.md) FIN-01–07 and their ten-row PDF feature contract, [Quotation/Payment requirements](../quotation-payment/REQUIREMENTS.md) QUOTE-03–04, and build phase 6; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 18–20 and 32. Detailed phase context appears below. Invoice/milestone creation is specified in [Quotation Payment specification](../quotation-payment/SPEC.md).

**Status:** Functional draft. **Required** below means stated by the PDF or its [Finance requirements](REQUIREMENTS.md); **Proposed** is an implementation choice, and **Open** needs a client decision. Full accounting and tax filing stay in existing accounting software. The PDF schedules accounting invoice/payment sync for Phase 2, subject to its open question about earlier invoice sync.

## Finance feature specification

### 1. Invoices — FIN-02

**What it does:** When a payment milestone becomes due from a completed project stage, Quotation/Payments creates one operational invoice. Finance reads it for receivables, collections, profit, and cash forecasts. The invoice has its number, customer/project, milestone, tax lines, total, issue/due dates, and original-record links. Quotation/Payments sends the invoice and payment details to the customer; Finance shows its status and balance.

**Key rules:** The issued invoice sequence and original invoice stay immutable. A change uses an approved credit note linked to that invoice; a credit must not silently overwrite invoice lines or create a new number for the old invoice. Repeated milestone events must not create duplicate invoices. A correction updates Finance projections with an auditable source link. **Open:** tax calculation, rounding, invoice format, and approval limits.

**Acceptance:** A due milestone produces one numbered invoice with customer/tax details; the customer notice is sent; an approved correction retains the original invoice and number.

### 2. Payments and receipts — FIN-02

**What it does:** A Finance officer records each customer payment through Quotation/Payments with amount in PKR, date, method, reference, proof, payer, actor/time, and invoice/milestone allocation. The payment updates due/paid amounts; Quotation/Payments issues the receipt and Messaging **sends it to the customer**, with delivery status linked back to the payment. A fully paid milestone closes; a partial payment leaves its remaining amount due.

**Key rules:** Partial payments are allowed. An overpayment becomes customer credit and remains linked to the source payment; it must not silently increase invoice value or be counted twice. Payment correction/refund uses approved linked records and preserves original history. A recorded payment and a delivered receipt are distinct statuses. **Open:** accepted methods, proof standard, settlement timing, allocation/refund policy, and rounding.

**Acceptance:** Two partial payments reduce one invoice by their allocated amounts, close the milestone only when fully paid, and each has a linked customer receipt; excess is visible as customer credit.

### 3. Receivables and collection — FIN-03

**What it does:** Derive outstanding amount per invoice and customer from issued invoices, approved linked credit notes, and allocated payments. The customer profile shows total contract value, paid, due, and overdue. Finance shows 0–30, 31–60, 61–90, and over-90-day ageing plus a collection follow-up list with customer, owner, source invoice/milestone, due amount, and next action.

**Key rules:** An overdue milestone/invoice alerts its owner and Finance; at configured later days it escalates to manager and Director. Collection totals and ageing rows open the underlying authorized invoices, allocations, credits, and contact history. Unapplied customer credit is shown separately until allocated, to avoid double counting. **Open:** ageing start date, not-yet-due display, disputed-invoice treatment, target, and escalation intervals.

**Acceptance:** An overdue partial balance enters the correct ageing bucket, appears on the collection list, and alerts the required roles without changing the original invoice.

### 4. Supplier bills — FIN-04

**What it does:** Finance enters a supplier bill with supplier, bill number/date, lines, taxes/total, due date, purchase-order link, and inspected goods-receipt link. Show ordered, received, and billed quantity/price/amount side by side, with match result and any variance. The bill's approval, payable, and payout states are separate.

**Key rules:** Ordinary payment approval requires a three-way purchase order–goods receipt–bill match. A received bill alone is not an approved payout. Differences remain visible for review; any exception route must record an authorized decision and reason. The original PO/receipt/bill remain linked, including supplier corrections. **Open:** matching tolerances, tax/partial-delivery exceptions, supplier credits, and exception approver.

**Acceptance:** A mismatched bill shows the variance and cannot receive ordinary payout approval; a matched bill can advance to the applicable Finance approval step.

### 5. Payables — FIN-04

**What it does:** Show unpaid supplier-bill balances and their due dates in next-7-, next-30-, and next-60-day views. Each row opens the bill, PO/receipt match, approval, and payment history. Finance sees upcoming payout work and receives an alert before due date.

**Key rules:** Finance head approves payouts within configured limits; Director approves above limits. Approval records actor, amount, reason, and time; actual payout records date, method/reference, and evidence separately. An approved but unpaid bill stays payable and is not counted as actual cash out. **Open:** whether due windows are cumulative or disjoint, alert lead time, payout limits, and payment evidence.

**Acceptance:** Bills due in 7, 30, and 60 days appear in the configured views; an advance alert fires; only a paid bill enters actual cash out.

### 6. Staff expenses — FIN-04

**What it does:** Staff submit fuel, travel, and site expense claims with claimant, type, amount/date, receipt photo, and job/project or ticket link where possible. The employee and manager can see submission and decision status; Finance records the expense and later settlement. A manager approves or rejects the claim before payout processing.

**Key rules:** A photo is required for the PDF's expense types. A claim without manager approval cannot be settled. Finance officer's recording role does not replace the staff submission or manager decision. Claim approval and paid-out cash are distinct events, with actor/time and original-record history. **Open:** policy for a claim with no suitable job/ticket, expense/payout limits, and any exception process.

**Acceptance:** Staff can submit a photo-backed claim; a missing photo or approval blocks settlement; a paid claim keeps its manager decision, job/ticket link, and payout evidence.

### 7. Job costing and margin — FIN-05

**What it does:** For every project/job, combine material from stock at average cost, labor, travel, commission, and warranty cost. Show the revenue basis and each cost component with its originating stock movement, time/expense, commission, or warranty record. Report profit and margin by project, city, and customer type, and list projects below a configurable margin threshold.

**Key rules:** Inventory remains the cost/stock source; Finance must not create another stock ledger. A correction or return adjusts the derived cost with history and must not count the same expense twice. Cost and margin are restricted to authorized roles. **Proposed:** capture the Inventory average cost at issue time for reproducibility. **Open:** labor and warranty valuation, revenue-recognition basis, margin threshold, and treatment of zero revenue/credits.

**Acceptance:** A project profit figure opens all five cost categories and source records; the same project appears correctly in its city and customer-type report.

### 8. Commissions — FIN-05

**What it does:** Configure sales, dealer, and engineer-bonus rules based on Won deals or paid milestones. Calculate an earning with person/role, deal/milestone, rule version, basis, amount, and related customer-payment link. Show the employee's own commission and the Finance dashboard's commission due/paid totals.

**Key rules:** A commission may be **calculated** from a Won deal before payment. It becomes eligible under the agreed rule after the **related customer payment is received**; an authorized approval is required **before payout**; mark it Paid only when disbursement is recorded. Neither payment nor approval alone may produce a paid commission. Preserve reversal/adjustment links after refunds or corrections. **Open:** rates, splits, partial-payment eligibility, attribution, reversals, approvers, and whether dashboard "due" means eligible or approved-but-unpaid.

**Acceptance:** An unpaid Won deal can show a calculated earning but no paid commission. Related customer payment and payout approval both precede the recorded commission payout.

### 9. Weekly and city cash view — FIN-06

**What it does:** Show cash in, cash out, and expected receipts by week and city. Actual cash in comes from recorded customer payments; actual cash out comes from paid supplier/expense payouts. Expected receipts come from due invoices/milestones and forecast outflow from unpaid bills and known due dates. Each figure drills into its authorized source records.

**Key rules:** This is an operational view derived from payments and bills, **not a full ledger**. Do not label an approved-but-unpaid payout as cash out or an expected invoice as received cash. Keep actual and forecast columns separate. **Open:** bank/cash settlement confirmation, cheque timing, and forecast conventions.

**Acceptance:** A bill approved today but paid next week remains forecast outflow this week and enters actual cash out only in its paid week and city.

### 10. Optional monthly budgets — FIN-06

**What it does:** If enabled, record a monthly budget for each selected department and city and compare it with actual spend. Show budget, actual, percentage used, and source expenses/payouts to authorized Finance and management roles.

**Key rules:** Alert at 80% and 100% of the budget; each threshold event retains period, department/city, budget version, actual basis, recipient, and delivery history. Do not send duplicate threshold alerts for the same crossing. **Open:** whether budgets launch in Phase 6, which costs count as actual, budget approver/revisions, and whether alerts repeat after a revised budget.

**Acceptance:** An enabled budget crossing 80% then 100% produces the appropriate two traceable alerts, using the approved actual-spend definition.

## Finance roles, dashboard, and phase gate

### Roles and permission boundaries

| Role | Read scope | Allowed Finance action | Approval boundary |
| --- | --- | --- | --- |
| Finance officer | Invoices, customer payments, bills, expenses, and operational Finance lists needed for the role, within configured city/assignment scope. | Record customer payments in Quotation/Payments; record supplier bills and expenses in Finance. | Cannot obtain Finance-head or Director approval authority merely through record-entry access. |
| Finance head | Finance figures and pending decisions within authorized scope. | Approve payouts, credit notes, and write-offs. | Approve within configured limit; route above-limit cases to Director. |
| Director | All Finance figures across cities, including original source drill-down. | Approve above-limit Finance actions. | Every decision retains the applied limit, subject, amount, actor/time, and reason. |
| Other users | Own commission entries and payment status for own deals only. | No Finance approval follows from read access. | Unrelated invoice/customer balance, supplier bill, cost/margin, and another person's commission are excluded. |
| Claimant and manager | Claimant sees own expense claim; manager sees claims they are authorized to review. | Staff submit fuel/travel/site claims; manager approves/rejects them. | Claim approval does not by itself record a Finance payout. |

FastAPI checks role, city, ownership, field, action, and export permissions on every list, detail, mutation, dashboard count, drill-down, and export; React displays the authorized controls. An aggregate cannot reveal restricted rows through a direct request or its drill-down. Approval, correction, payout, export, and sensitive financial access retain audit evidence under the shared policy. **Open:** exact city assignments, approval amounts, separation-of-duties exceptions, and export grants.

### Finance dashboard metric contract

The following groups reproduce the PDF's Finance dashboard. Every number shows its period/city scope and refresh time, opens the exact authorized contributing list, and reconciles with the same source records used by Finance reports. Filtering, sorting, and role-limited exporting follow [Dashboard requirements](../dashboards-reports/REQUIREMENTS.md) DASH-02.

| PDF dashboard figure | Source and calculation contract | Drill-down and decision still open |
| --- | --- | --- |
| Total receivable | Sum open customer-invoice balances after linked approved credits and allocated payments; keep unapplied customer credit separate. | Open customer/invoice/credit/payment rows. **Open:** disputed and not-yet-due treatment. |
| Overdue amount and top overdue customers | Sum positive open balances whose agreed due date has passed, then rank authorized customers by overdue balance. | Open the overdue invoices/milestones and collection worklist. **Open:** ageing date basis and disputed items. |
| Payables due this week and this month | Sum unpaid supplier-bill balances by due date for each displayed period; display approval and payout state distinctly. | Open the exact bills and PO/GRN match. **Open:** week boundary, cumulative/disjoint presentation, and exception treatment. |
| Collection this month against target | Show recorded customer-payment collection for the displayed month beside the configured target, with variance or attainment. | Open payments counted as actual. **Open:** refund/credit netting, date basis, and target ownership. |
| Profit by project, city, and customer type | Aggregate the approved project revenue basis minus linked material, labor, travel, commission, and warranty costs. | Open authorized project revenue and each cost component. **Open:** revenue recognition, cost timing, and zero-revenue handling. |
| Projects below the margin threshold | Compare each authorized project's calculated margin with the configured threshold. | Open the project profit calculation and source rows. **Open:** threshold value and treatment of projects without recognized revenue. |
| Commission due and paid | Paid uses recorded commission disbursements; due uses the approved definition of an eligible or approved-but-unpaid earning. | Open authorized rule, Won deal/paid milestone, customer payment, approval, and payout links. **Open:** exact "due" definition, partial payment, and reversal treatment. |

The Phase-6 Director view joins Finance collection and job profit with team scores owned by Performance. The wider role-dashboard suite is completed in Phase 7.

### Role and dashboard acceptance checks

| Check | Expected result |
| --- | --- |
| Finance officer submits a bill, then calls the payout-approval endpoint directly. | Bill entry succeeds within scope; unauthorized approval is denied. |
| Finance head attempts a payout above the configured limit. | Request remains pending for Director; head action cannot finalize it. |
| A salesperson requests another person's commission, unrelated deal payment status, or job margin through a card, list, API, or export. | Server excludes or denies the data in every route. |
| Director opens receivable, overdue, payable, collection, profit, and commission cards across cities. | Each card matches its filtered source list and the Director can open authorized original records. |
| A supplier bill is approved but unpaid, or a commission is calculated before customer payment. | The bill stays in payables rather than actual cash out; commission is not counted as paid. |

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Finance, HR, and performance phase specification (draft)

**Document role:** Phase-level integration reference. The standalone module files are [Finance](SPEC.md), [HR](../hr/SPEC.md), and [Performance](../performance/SPEC.md).

**Status:** Functional specification for discussion. It expands the connected [phase plan](PLAN.md); values labelled **proposed** and decisions labelled **open** are not approved production policy.

**Sources:** [Finance requirements](REQUIREMENTS.md) FIN-01–07, [HR requirements](../hr/REQUIREMENTS.md) HR-01–05, [Dashboard requirements](../dashboards-reports/REQUIREMENTS.md) DASH-01–03, [Admin requirements](../admin/REQUIREMENTS.md) SEC-01–02, [Foundation requirements](../foundation/REQUIREMENTS.md) DATA-01–04, [Hardening requirements](../hardening/REQUIREMENTS.md) NFR-01–07, and the phase-6 completion gate; [Developer Workflow Spec PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf), especially pages 18–25 and 32–33. The [Quotation/Payment specification](../quotation-payment/SPEC.md), [Complaints specification](../complaints/SPEC.md), [Service specification](../service/SPEC.md), [Inventory specification](../inventory/SPEC.md), [Lead specification](../lead/intake/SPEC.md), and [Messaging specification](../messaging/SPEC.md) own earlier source records and delivery rules.

**Confirmed stack:** React frontend, FastAPI backend, PostgreSQL primary database, and Contabo virtual machine hosting ([TECH-01–04](../hardening/REQUIREMENTS.md)). Versions, deployment layout, and background processing are open implementation decisions.

**Decision labels:** **Required** means stated in the source requirements or confirmed by the user. **Proposed** is a design choice for review. **Open** needs a client decision before production configuration.

#### 1. Goal and ownership

Finance shows money due in and out, collection, job cost/profit, expenses, commissions, and a weekly cash view. HR manages employees, attendance, leave, backup routing, and workload. Performance turns role-owned CRM work into configurable, drillable scorecards. These workstreams share identity, city, role, audit, and source-record links, but they do not duplicate invoices, payments, stock movements, tickets, or Lead activity.

| Existing owner/source | Phase-6 use and boundary |
| --- | --- |
| Quotations and Payments | Numbered invoices, credit notes, customer payments/receipts, allocations, milestones, customer credit, and deal links remain owned there. Finance derives receivables, collection, cash, and commission eligibility. Finance officers continue payment entry through that workflow. |
| Inventory and Procurement | PO, inspected GRN, supplier returns, city stock movements, and issue-time average-cost evidence feed payables, job costs, and stock-related KPIs. Inventory remains the stock ledger owner. |
| Customer/Project and Service | Project/installation stages, jobs, tickets, engineer work, warranty parts, and feedback feed cost and role KPIs. |
| Lead and Marketing | Assignments, response/calls/meetings, stage history, wins, campaign spend, and sales-rated quality feed role KPIs. |
| Messaging/Reminders | Sends overdue, payable, budget, review, and leave-backup notifications from Phase-6 source dates/events; it returns delivery status. |

Full accounting and tax filing remain in the existing accounting system. Payroll and recruitment are later features. Accounting invoice/payment sync, bank feeds, and payment gateways are later integrations unless the client changes their timing. Phase 6 provides the Director's collection, job-profit, and team-score view; Phase 7 completes and hardens the wider role-dashboard suite.

#### 2. Shared records, time, and traceability

Every derived balance, cost, workload count, or score must identify its source records and rule version. Correcting a source record changes the derived result through an auditable recalculation; it does not rewrite the original invoice, payment, stock movement, ticket, attendance entry, or scorecard history silently. Use stable Person/Customer, Project/Job, Employee/User, city, and actor links where relevant. Business dates and 08:30/1st-of-month jobs use Asia/Karachi; monetary values use PKR. Restrict individual HR data, customer financial details, and cost/margin by role and city.

**Proposed derived-result contract:** retain calculation time, input record IDs/versions, policy version, output, and any excluded source rows with reason. This makes finance and scorecard drill-down reproducible after late corrections. Exact refresh cadence, revision/lock policy, and retention are **open**.

#### 3. Receivables and collection

Compute each customer invoice's outstanding balance from its immutable issued amount, linked approved credit notes, and explicitly allocated full/partial payments. **Proposed reconciliation rule:** keep unapplied customer credit separate until allocated; do not subtract it from an invoice and again from the customer total. Show contract total, paid, due, and overdue on the customer profile using the Quotation/Payment source records. A correction or allocation reversal recalculates the balance without renumbering the invoice.

| View or event | Required behavior |
| --- | --- |
| Ageing | Show customer/city receivables in 0–30, 31–60, 61–90, and over-90-day buckets. **Open:** whether the bucket age starts at invoice issue date or due date, and how not-yet-due invoices are displayed. |
| Overdue | Alert deal owner and Finance when a milestone/invoice becomes overdue; escalate to manager and Director after configurable intervals. Messaging owns delivery and customer consent/quiet hours. |
| Collection worklist | Show customer, invoice/project, amount, due/overdue age, owner, last contact, next action, and authorized drill-down. Collection target comparison uses recorded customer payments. **Proposed worklist fields** |
| Customer credit | Show overpayments/unallocated credit distinctly and link allocation/refund actions to the existing payment workflow. |

Monthly collection against a configurable target and top overdue accounts appear on the Finance view. Counts and amounts must drill into the underlying authorized invoices, credit notes, allocations, and payments. The exact target ownership, ageing basis, escalation schedule, and treatment of disputed invoices are **open**.

#### 4. Payables, supplier bills, and expenses

Enter a supplier bill linked to its Supplier, purchase order, and inspected GRN. Before approval for payment, match billed item/quantity/price/amount against ordered and accepted goods. Show shortages, overbilling, unmatched items, and price differences as reviewable exceptions rather than treating a received bill as approved. **Proposed:** store a match result per line and require an approved exception reason for any tolerated variance. Tolerances, tax treatment, partial-delivery billing, supplier credit handling, and approver are **open**.

| Payable/expense action | Required behavior |
| --- | --- |
| Supplier bill | Record supplier, PO/GRN links, invoice number/date, lines/tax/total, due date, match result, approval, and payment state. Do not create a second stock receipt. |
| Payables due | Show amounts due in the next 7, 30, and 60 days with advance alerts. **Open:** whether these are cumulative windows or disjoint buckets and the alert lead times. |
| Payout approval | Finance head approves within configured limits; Director approves above limits. Record decision, amount, reason, actor/time, and actual payment evidence. An unmatched bill cannot receive ordinary payout approval without the agreed exception process. |
| Staff expense | Staff submit fuel, travel, and site-work claims with amount/date/type, claimant, receipt photo, manager approval, and project/job or ticket link where applicable. Finance officer records the financial entry; settlement posts only after the required payout approval. Actual payout is distinct from claim approval. |

Supplier returns and credit notes keep the original PO/GRN/bill links. Expense, payout, and supplier-bill corrections retain the original transaction and audit history. The Finance view must distinguish an approved but unpaid bill/claim from an actual cash payment.

#### 5. Job cost, profit, and commission

Cost each project/job from material at average stock cost, labor, approved travel/site expense, commission, and warranty cost. **Proposed:** capture the Inventory average cost at issue time as a reproducible cost snapshot. Link each cost line to its stock movement, labor/time evidence, expense, commission earning, or warranty ticket. A material return/correction must reverse or adjust the related cost visibly. **Proposed:** avoid double counting a travel claim both as an Expense and a separate Job cost; keep one source line with references. Labor time/rate and warranty claim valuation are **open** because payroll and full accounting are outside this phase.

Report profit and margin by project, city, and customer type, with an authorized low-margin flag at a configurable threshold. **Proposed calculation model:** recognized project revenue minus linked project costs equals profit; margin is profit divided by recognized revenue when positive. The revenue recognition basis (contract, invoiced, collected, or completed-stage value), cost posting timing, and handling of zero revenue or credits are **open**. Show the source revenue and cost components so managers can audit the figure; only authorized management/Finance roles see cost and margin.

Configure separate sales, dealer, and engineer commission rules with role/person, basis, rate, effective version, approver, and eligible deal/payment link. Commission may be calculated on a Won deal or paid milestone. Related customer payment makes it eligible under the configured rule; approval authorizes payout; only recorded disbursement marks it **Paid**. A commission cannot be paid before both payment and approval. **Proposed states:** Calculated → Eligible → Approved → Paid, with Reversed/Adjusted linked to the original earning. The meaning of dashboard "due," partial payments, multiple sellers, reassignment, refunds, dealer attribution, approval limits, and reversal method are **open**. Staff outside Finance/management see only their own commissions and payment status for their own deals.

#### 6. Cash view, budgets, and Finance management view

Show weekly and city-level actual cash in from recorded customer payments and actual cash out from paid supplier payouts/expenses. Show expected receipts from outstanding customer invoices/milestones and forecast outflow from approved/unpaid bills and known due dates separately; a forecast is not labelled as received or paid cash. This is an operational cash view, not a general ledger. The source of bank/cash settlement confirmation and treatment of cheque/credit timing are **open**.

Optional monthly budgets by department and city compare approved actual spend against a configured limit and alert at 80% and 100%. A budget alert has source period, budget version, amount, threshold, recipient, and audit/history; retries do not duplicate it. Whether budgets launch in Phase 6, what costs count, and who can revise a budget are **open**.

The Finance dashboard shows total receivable, overdue amount, top overdue customers, payables due this week and this month, collection this month against target, profit by project/city/customer type, projects below the margin threshold, and commissions due/paid. Each figure opens the filtered source records. Director sees the cross-city collection/profit summary needed for the phase gate; detailed dashboard polish and other role dashboards continue in Phase 7.

#### 11. Data and source contracts

| Record | Minimum content and relationships |
| --- | --- |
| Receivable projection | Customer/invoice/project/city, issued amount, linked credit/allocations, outstanding/overdue balance, ageing bucket, source versions/calculation time. Does not replace the original invoice/payment. |
| Supplier bill/payable/payout | Supplier, bill lines/tax/due date, PO/GRN links and match result, exception/approval, paid amount/date/reference and audit. |
| Expense claim | Employee, category, amount/date, receipt photo, job/project/ticket, manager approval, payment state and source link. |
| Job-cost line/profit result | Project/job/customer/city, component type, original stock/expense/labor/commission/warranty evidence, cost snapshot, revenue basis, calculation version. |
| Commission rule/earning/payout | Role/person/deal/milestone, effective rule, calculated amount, customer-payment evidence, eligibility/approval/payment/reversal links. |
| Cash/budget view | City/department/period, actual payment/payout sources, expected invoice/bill sources, target/budget version, threshold event. |
| Employee/User | Personal and emergency contact, role/department/city/manager, joining/status, documents, leave balance/backup, system User link and change history. |
| Attendance/leave/holiday | Employee and date/time/source/location where approved; check-in/out/correction; leave type/dates/balance/request/manager decision; holiday calendar. |
| Workload projection | Employee/city/department, open Lead/task/ticket/job IDs, assignment dates, status/due/priority, calculation time. |
| KPI definition/target | Role/metric/window, formula/filter/attribution rule, target/weight/band and effective version. |
| Scorecard/metric evidence/review | Employee/manager/period, measured value, 0–100 score, weight/overall/band, source IDs and exclusions, formula version, published/revision time, manager comment/action/review task. |
| Audit entry (shared) | Immutable actor/time/entity/old/new for bills, claims, approvals, payouts, commission, employee/attendance/leave, KPI rules, score revisions, and exports. |

Store a source ID and city on operational records where applicable, not on generic KPI templates. Reconcile derived tables/views with their source of truth, especially after payment allocation, credit note, stock adjustment, or late attendance correction. Financial, personal, and location data follow the shared encryption, backup, retention, and server-side access policy.

#### 12. React screens and role controls

| Screen | Required behavior |
| --- | --- |
| Receivables/collection | Customer and city ageing, due/overdue, collection target, follow-up list, source invoice/payment/credit drill-down. |
| Supplier bills/payables | PO–GRN–bill line match, variance review, approval/payout state, due-in-7/30/60-day view and alerts. |
| Expense claims | Staff submission/receipt photo and job/ticket link; manager review; Finance settlement status. |
| Job cost/profit | Revenue basis, material/labor/travel/commission/warranty components, city/type margin and low-margin alert with restricted source drill-down. |
| Commissions | Rule/version, calculated/eligible/approved/paid state, payment proof and reversal; staff own-commission view. |
| Cash and budgets | Weekly actual in/out versus expected receipts/outflow, city/department filters, optional 80%/100% budget alerts. |
| Employee/attendance/leave | Restricted profile/documents, web/mobile check-in/out, leave request/approval, balances, holidays, backup. |
| Workload and scorecards | Open work by person/city/department, monthly and weekly trend, team comparison, exact metric evidence, manager comments/review task. |
| Director phase view | Cross-city collection, job profit, and team score summary with authorized drill-down. |

Finance officer records bills/expenses and customer payments through the existing workflow; Finance head approves payouts, credit notes, and write-offs within configured limits; Director sees all cities and approves above limits. HR manages employee/leave records; managers approve their staff's leave/expenses and see authorized team workload/scorecards. Staff see their own attendance/leave/scorecard and own commission where applicable. Sales sees payment status for its own deals, not unrelated finance or employee records. Every FastAPI list/detail/action/export applies role, city, ownership, and field-level checks; React only reflects those rights. Log approvals, corrections, exports, and sensitive-record access as configured; exact audit-access policy is **open**.

#### 14. Acceptance scenarios

| ID | Given / when | Expected result |
| --- | --- | --- |
| FHP-01 | A customer invoice has a partial payment and an approved credit note. | Receivable balance reflects each allocated amount once, keeps unapplied credit separate, and opens original invoice/payment/credit records. |
| FHP-02 | An invoice becomes overdue. | It enters the approved ageing bucket, alerts owner and Finance, then manager/Director at configured intervals; customer profile shows due/overdue correctly. |
| FHP-03 | A supplier bill is entered against a PO and inspected GRN. | Line quantity/price/amount differences are visible; an unmatched bill cannot receive ordinary payout approval. |
| FHP-04 | Supplier payables have due dates in 7, 30, and 60 days. | Each appears in the correct configured view and advance alert, without being counted twice in a disjoint report. |
| FHP-05 | Staff submits fuel/travel/site expense without a receipt photo, then with one. | Incomplete claim cannot be approved; manager decision and project/ticket link are recorded before Finance settlement. |
| FHP-06 | A supplier payout is approved but not paid. | It appears in payables/expected outflow, not actual cash out; paid evidence moves it into the weekly actual cash view. |
| FHP-07 | A job uses stock material, labor, travel, commission, and warranty parts. | Authorized profit view shows each component with source evidence and excludes double-counted expense; correction recalculates profit with history. |
| FHP-08 | A customer has not paid the related deal/milestone. | A calculated commission cannot be paid. Related customer payment establishes eligibility under the configured rule; approval authorizes payout; only recorded disbursement marks it paid once. |
| FHP-09 | A partial customer payment or refund changes commission eligibility. | The configured partial/reversal policy recalculates earning with original payment and adjustment links; no silent payout occurs. |
| FHP-10 | Optional city/department budget reaches 80% then 100%. | Each threshold creates one alert tied to the correct budget version and actual spend, if budgets are enabled. |
| FHP-11 | An Employee with a User account changes city or manager. | Employee/User remain linked; role and history are auditable, and historical work attribution is not silently reassigned. |
| FHP-12 | Field staff check in/out on mobile and HR corrects an entry. | Times and approved location policy are applied; correction retains actor/reason/history and restricted visibility. |
| FHP-13 | Leave is requested and approved. | Balance/holiday calculation is visible; reminders route to backup, and configured new Leads route through Lead assignment without changing existing ownership silently. |
| FHP-14 | A manager opens workload for a city/team. | Open Leads, tasks, tickets, jobs, and headcount link to authorized source records and reflect current leave/availability. |
| FHP-15 | Role KPI targets and weights are configured. | Each 0–100 metric and overall weighted score retains formula/target/window/source IDs and handles missing data under the approved policy. |
| FHP-16 | Sales work is reassigned mid-month. | Only work controlled during each employee's assignment period affects their score; neither person is scored for unassigned work. |
| FHP-17 | The monthly job runs on the 1st Asia/Karachi. | One scorecard per eligible employee/period is generated, with weekly/monthly trend and team/city comparison under access controls. |
| FHP-18 | A manager opens a metric and a source record later changes. | Drill-down shows exact contributing rows; a recalculation/revision preserves the earlier published result under approved policy. |
| FHP-19 | An employee has repeated red scores. | A manager review task is created once under the configured repetition rule; manager comments/actions remain attached. |
| FHP-20 | A user requests another person's scorecard, emergency contact, field location, or unrelated deal margin, including through team/city drill-down. | Server denies unauthorized fields/records and exports; aggregate views do not reveal an out-of-scope individual's score. Employee, their manager, and Director alone see that employee's scorecard. |
| FHP-21 | Director opens the Phase-6 summary. | Collection, job profit, and team scores are visible across permitted cities, each with source drill-down; non-authorized roles cannot see the same private detail. |

#### 15. Delivery slices and phase gate

| Slice | Deliverable | Completion gate |
| --- | --- | --- |
| A. Source contracts | Existing invoice/payment, PO/GRN, stock-cost, project/ticket, Employee/User links and audited calculations. | Derived figure opens its original record; no duplicate invoice/payment/stock ledger is created. |
| B. Receivables/payables | Ageing, overdue/collection list, supplier bill match, due windows and payout approval. | Partial payment changes correct balance; unmatched bill is held for review. |
| C. Expenses/profit | Photo-backed claims, manager approvals, job-cost components, margin and low-margin view. | Job profit drills into material, labor, travel, commission, and warranty evidence. |
| D. Cash/budgets/commission | Actual versus expected weekly/city cash, optional budget alerts, versioned commission rules and payout gate. | Unpaid customer deal cannot produce a paid commission. |
| E. HR/workload | Employee import, attendance, leave/holiday/backup, open-workload view. | Approved leave routes reminders and configured new Leads to backup; workload reflects source work. |
| F. Scorecards/review | Role KPI targets/weights, monthly generation, trends, drill-down, restricted visibility, manager comments/tasks. | Each score opens its source rows; unassigned work is excluded; repeated red makes a review task. |
| G. Director phase gate | Collection, job-profit, and team-score summary with authorized drill-down. | Director can trace all three from original records; other roles cannot see unauthorized details. |

The source's Phase-6 gate is the Director seeing collection, profit, and team scores. The preceding slices make those figures reliable and reviewable; Phase 7 completes the full dashboard/reporting suite.

#### 16. Open decisions before production configuration

1. Which existing accounting system is used, and is invoice/payment sync required earlier than the planned later integration phase?
2. What is the receivables ageing basis, collection target, disputed-invoice handling, overdue escalation interval, and customer-credit allocation policy?
3. What PO–GRN–bill matching tolerances, tax/partial-delivery exceptions, payout/expense/write-off approval limits, and supplier-credit ownership apply?
4. How are labor time/rate and warranty claim cost captured without payroll, and what recognized-revenue basis defines job profit and margin?
5. What are sales/dealer/engineer commission formulas, attribution after reassignment, partial-payment rule, approval path, refund/reversal handling, and payout evidence?
6. Are monthly city/department budgets included at launch, what counts as actual spend, and who may change a budget?
7. What web/mobile attendance rules, field-location collection/precision/retention, holidays, leave types/balances, and correction approvals apply?
8. When is an employee/backup eligible, how are reminders and new Leads routed if both are absent, and what workload threshold affects assignment?
9. What exact KPI targets, weights, windows, attribution/exclusions, minimum sample size, score caps, and definition of repeated red are approved by role?
10. Are published monthly scorecards locked or recalculated after late corrections, and how are revisions shown to employee and manager?
11. What are the role/field/export limits for financial evidence, HR documents, field location, scorecards, and audit access?
12. What React/FastAPI/PostgreSQL versions, Contabo VM size/OS, background-worker schedule, environment layout, backup destination, retention, and performance targets will be used?

All limits, targets, score weights, and alert intervals remain configurable. The confirmed stack and source-record ownership do not decide the open business policies.
