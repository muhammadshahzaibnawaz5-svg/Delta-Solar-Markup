# Delta Solar CRM Dashboard

Delta Solar CRM is an interactive dashboard prototype for managing the complete solar sales and service journey in one place. It brings together lead collection, sales pipelines, quotations, installation projects, customer support, inventory, communication, finance, employees, reports, and system settings.

The project is designed for Delta Solar teams working in Lahore, Karachi, and Islamabad. It demonstrates how different departments can share the same customer record and move work smoothly from a new enquiry to installation and after-sales service.

> **Important:** This is currently a front-end demonstration. It uses sample data stored in React memory. Changes work while the page is open, but they are reset when the browser is refreshed. There is no connected production database, authentication server, payment gateway, WhatsApp provider, or email service yet.

## Main purpose

The dashboard helps a solar company answer questions such as:

- Where did a new lead come from?
- Who is responsible for following up with the customer?
- What stage is each sale or installation in?
- Which quotation needs approval?
- Has the customer paid the advance or invoice?
- Is enough equipment available in stock?
- Which complaint is close to missing its service deadline?
- How are marketing campaigns, employees, and branches performing?

## Dashboard sections

The left sidebar groups the dashboard into **Home**, **Sales**, **Ops**, **Engage**, and **Admin**. Each section is explained below.

### Home

#### 1. Overview

The Overview page is the main management dashboard. It gives a quick picture of the business without opening every module.

- **Pipeline Value:** Total expected value of active sales opportunities.
- **Collections:** Money received from customers and the amount currently overdue.
- **Open Tickets:** Active customer complaints, including tickets that have crossed their service deadline.
- **Active Capacity:** Total solar-system capacity currently being installed.
- **Revenue Trend:** A chart showing revenue changes over time.
- **Pipeline Mix:** Shows how leads are divided between Residential, Commercial, Industrial, BESS, and other pipelines.
- **Top Deals:** Highlights the largest active sales opportunities.
- **Alerts:** Collects important problems such as overdue complaints, pending approvals, and low stock.
- **Lead Sources:** Compares where enquiries came from and how many became successful leads.
- **Export:** Downloads the currently visible lead data as a CSV file.

### Sales

#### 2. Intake

Intake is the starting point for new customer enquiries.

- Shows total enquiries, items waiting for review, average response time, and BESS enquiries.
- Lists recent leads with source, pipeline, owner, value, and response deadline.
- Keeps incomplete, unsupported, or uncertain submissions in a **Review Queue**.
- Lets staff release a reviewed enquiry into the correct sales pipeline or mark it as spam.
- Shows lead sources so the team can see which channels are bringing enquiries.
- Automatically checks duplicate phone numbers to avoid creating the same person twice.
- Routes service complaints and maintenance requests to the correct operations workflow instead of treating them as new sales.

#### 3. Pipelines

Pipelines show every sales opportunity and its current stage.

- Switch between Residential, Commercial, Industrial, BESS, and Other pipelines.
- View deals as a visual board or a table.
- Filter leads by temperature, such as hot, warm, or cold.
- See total opportunity value, system capacity, hot deals, and stale deals.
- Move a lead to the next stage while recording important information.
- Require a reason when a deal is marked as lost.
- Require advance payment before a deal is marked as won, unless an authorized manager approves an exception.
- Automatically creates a customer profile and installation handover when a deal is won.

#### 4. Workspace

Workspace is the detailed page for one selected lead.

- Shows customer contact details, city, address, required system size, estimated value, owner, and response time.
- Displays the complete activity history for calls, messages, meetings, site visits, and stage changes.
- Records where the lead came from, including source and campaign information.
- Lists quotations connected to the lead.
- Provides quick actions to log a call, send a WhatsApp message, or book a meeting/site visit.
- Creates follow-up reminders when a meeting or site visit is booked.
- Protects contact information when the signed-in role is not allowed to see full details.

#### 5. Customers

Customers contains the long-term record for people who have purchased a system.

- Shows installed sites, total capacity, warranty coverage, customer value, and overdue balance.
- Searches customers by name or equipment serial number.
- Opens a customer drawer with system, warranty, contact, ticket, and invoice details.
- Displays all support tickets and invoices connected to the customer.
- Creates an upsell lead for battery storage, more panels, or other system expansion without duplicating the customer.

#### 6. Quotes

Quotes manages prices and formal proposals sent to customers.

- Shows quotation value, accepted quotations, approval requests, and available price-list items.
- Creates a new quotation for the selected lead and customer type.
- Adds products, quantities, unit prices, discounts, and tax to a quote.
- Uses different price lists for domestic, commercial, and industrial customers.
- Sends high-discount quotations for manager approval.
- Lets an authorized user approve or reject a quotation request.
- Shows cost and margin only to roles that have permission.
- Previews a printable quotation before it is sent.
- Records when a quotation is sent or accepted.
- Keeps each quotation version as a fixed price snapshot for a clear history.

### Operations

#### 7. Projects

Projects follows installation work after a sale is won.

- Shows active sites, total contract value, money collected, and projects on hold.
- Tracks every installation from handover through survey, design, procurement, installation, testing, and completion.
- Displays overall progress, paid amount, and advance-payment status.
- Opens a project detail drawer with dates, crew, stage, and milestone information.
- Prevents installation scheduling until the required advance has been recorded.
- Moves the project forward one controlled stage at a time.

#### 8. Tickets

Tickets manages complaints and customer-support cases.

- Shows open, breached, paused, and parts-related tickets.
- Creates a complaint by selecting a customer, category, priority, and description.
- Tracks the assigned engineer and current complaint stage.
- Uses an SLA clock to show how much service time is left.
- Pauses or resumes the SLA when work is waiting on the customer or another valid reason.
- Records activities and the complete SLA history.
- Issues spare parts from inventory and checks that enough stock exists in the correct city.
- Keeps ticket, customer, engineer, and inventory records connected.

#### 9. Service

Service manages preventive maintenance and operation-and-maintenance work orders.

- Shows total service orders, verified jobs, service fees, and upsell opportunities.
- Tracks inspection, on-site work, maintenance, cleaning/tuning, yield verification, and completion.
- Records system output before and after service to show the improvement.
- Stores the engineer, service fee, city, and system capacity.
- Marks a completed job as verified.
- Sends battery or system-expansion interest back to Sales as an upsell opportunity.

#### 10. Inventory

Inventory controls solar equipment and warehouse movement.

- Shows the number of SKUs, low-stock items, reserved stock, and open purchase orders.
- **Stock tab:** Displays each item, category, stock by city, reserved quantity, reorder level, and permitted cost information.
- **Ledger tab:** Records every receipt, issue, reservation, and stock adjustment with its reference.
- **Orders tab:** Lists supplier purchase orders, quantities, totals, delivery dates, and status.
- Creates a purchase order for a supplier and city warehouse.
- Receives a purchase order and automatically adds the delivered quantity to stock.
- Protects cost information from roles that are not allowed to see margins.

### Engage

#### 11. Messages

Messages keeps customer communication in one shared place.

- Shows sent, delivered, queued, and opted-in message totals.
- **Log tab:** Lists WhatsApp, SMS, and email messages with recipient, time, content preview, and delivery status.
- **Templates tab:** Stores reusable message templates for common updates.
- **Consent tab:** Records whether a person has agreed to receive WhatsApp communication and their language preference.
- Composes a new message and connects it to the relevant business record.
- Helps staff avoid sending automated messages to people who have not opted in.

#### 12. Calendar

Calendar is a reminder and follow-up center.

- Shows open, overdue, and completed reminders.
- Displays reminders by date in a simple calendar view.
- Lists calls, meetings, site visits, survey follow-ups, and other tasks.
- Marks reminders as complete.
- Receives automatic reminders from actions such as booking a site visit.

#### 13. CSAT

CSAT tracks customer satisfaction after important events.

- Shows the average satisfaction score, number of five-star ratings, and customers needing recovery contact.
- Lists ratings, comments, related staff members, and follow-up status.
- Highlights low scores so a manager can contact the customer.
- Lets the team record that the recovery call was completed.
- Supports service-quality reporting without losing the link to the original customer event.

#### 14. Marketing

Marketing connects campaigns and events to business results.

- Shows marketing leads, related revenue, published posts, and offline events.
- **Social tab:** Lists posts, channels, planned dates, status, generated leads, and revenue.
- Moves posts through Draft, Manager Review, Approved, Scheduled, and Published stages.
- Creates a social post for a platform, city, campaign, and publish date.
- **Events tab:** Tracks expos, seminars, dealer meets, and other offline activities.
- Schedules an event with city, date, type, and budget.
- Helps compare campaign activity with leads and revenue.

### Admin

#### 15. Finance

Finance tracks customer billing, collections, expenses, and project profit.

- Shows total billed, collected, overdue, and expense amounts.
- **Invoices tab:** Lists invoice number, customer, due date, amount, balance, and status.
- Records full or partial customer payments and creates a receipt.
- Issues a linked credit note while keeping the original invoice history.
- **Expenses tab:** Lists supplier bills and operating expenses.
- Logs a new expense bill with vendor, category, city, amount, and reference.
- **Job Profit tab:** Compares project revenue with stock, labor, commission, and net profit.

#### 16. Team

Team is the employee and leave-management area.

- Shows staff count, active staff, people on leave, and pending requests.
- **Directory tab:** Lists employee name, role, manager, phone, city, and account status.
- **Leaves tab:** Shows leave dates, reason, status, and approval actions.
- Lets an authorized manager approve or reject leave requests.
- Applies city scope so managers see the staff relevant to their branch.

#### 17. KPIs

KPIs shows monthly employee performance scorecards.

- Displays the team average, top performer, and score period.
- Gives each employee a combined score based on sales, follow-up work, service quality, or other role-related measures.
- Shows the different score components so a manager can understand how the total was calculated.
- Keeps performance reporting linked to actual operational activity.

#### 18. Data

Data is the shared foundation used by all dashboard modules.

- **People tab:** Stores one main person record with contact details, city, customer status, and communication consent.
- Avoids creating duplicate people when the same phone number appears again.
- **Audit Log tab:** Records who changed a record, when it changed, what action happened, and the old/new values.
- Provides an Excel lead-import preview with valid, duplicate, and error rows.
- Imports only valid rows and keeps an audit trail of the import.

#### 19. Settings

Settings controls users, rules, permissions, and security checks.

- **Users tab:** Shows every user, role, city scope, maximum discount, two-factor setting, and account status.
- Enables or disables user accounts and records the change in the audit log.
- **Rules tab:** Configures workflow choices such as auto-routing and commercial limits without changing old records.
- **Security tab:** Shows acceptance checks for permissions, contact privacy, financial information, session rules, and other hardening requirements.
- Applies role-based access for sensitive contacts, margins, discounts, cities, and management actions.

#### 20. Docs

Docs is the built-in help and specification library.

- Searches user guides for every major dashboard module.
- Filters guides by Sales, Ops, Engage, or Admin department.
- Explains each module's purpose, main capabilities, normal workflow, and responsible roles.
- Opens the Delta Solar CRM handbook PDF inside the dashboard.
- Gives product planners and developers quick access to the detailed requirements stored in the `planning` folder.

## Shared dashboard controls

- **Sidebar:** Opens any module and can be collapsed on larger screens.
- **Search / Command Palette:** Quickly finds and opens a dashboard module. Use the displayed keyboard shortcut or click Search.
- **City Filter:** Filters supported records by All Cities, Lahore, Karachi, or Islamabad. A user assigned to one city cannot switch outside that city.
- **New Lead:** Opens the enquiry form from anywhere in the dashboard.
- **Account Menu:** Allows switching between demo users to test different roles and permissions, or signing out.
- **Toast Messages:** Small notifications confirm successful actions or explain why an action cannot continue.
- **Responsive Layout:** The interface adapts to desktop, tablet, and mobile screen sizes.

## Demo sign-in

The sign-in screen is already filled with demonstration credentials:

```text
Email: tariq.mahmood@deltasolar.pk
Password: Delta@2026!
```

For this prototype, the password and optional two-step code are interface demonstrations rather than real server-side authentication. If the entered email does not match a demo user, the application falls back to the first demo account. Do not use this behavior in production.

After signing in, use the account menu to switch roles and observe how city access, contact details, discounts, costs, and approval controls change.

## Example business flow

One connected journey through the dashboard looks like this:

1. A customer submits an enquiry, which appears in **Intake**.
2. The enquiry is checked, assigned to an owner, and placed in a **Pipeline**.
3. Sales staff use **Workspace** to call the customer and book a site visit.
4. A proposal is prepared in **Quotes** and approved when required.
5. After acceptance and advance payment, the sale is marked won.
6. The system creates a **Customer** record and an installation **Project**.
7. Equipment is reserved or purchased through **Inventory**.
8. **Finance** records payments and project expenses.
9. **Messages** and **Calendar** keep the customer and staff informed.
10. After installation, future complaints go to **Tickets**, maintenance goes to **Service**, and satisfaction is recorded in **CSAT**.

## Technology used

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- Recharts for dashboard charts
- Lucide React for icons
- React Markdown and Remark GFM for documentation

## Run the project locally

### Requirements

- Node.js 18 or newer
- npm, or Bun if preferred

No API key is required for the current prototype.

### Installation

```bash
git clone https://github.com/muhammadshahzaibnawaz5-svg/Delta-Solar-Markup.git
cd Delta-Solar-Markup
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available commands

```bash
npm run dev      # Start the development server on port 3000
npm run build    # Create an optimized production build
npm run preview  # Preview the production build on port 3000
npm run lint     # Run the TypeScript type checker
```

## Project structure

```text
delta-project-markup/
├── public/                 # Public images and other static files
├── planning/               # Requirements, plans, and detailed module specifications
├── src/
│   ├── components/         # Shared interface components and pop-up windows
│   ├── context/            # Shared CRM state, actions, permissions, and workflows
│   ├── data/               # Sample records and documentation content
│   ├── modules/            # Every dashboard page described above
│   ├── types/              # TypeScript business-data definitions
│   ├── App.tsx             # Main layout, navigation, search, and module routing
│   ├── index.css           # Global styles
│   └── main.tsx            # Application entry point
├── Dalta solar Developer Workflow Spec.pdf
├── package.json
└── vite.config.ts
```

## Current limitations

- Data is sample data and is not saved after a browser refresh.
- Authentication and two-factor verification are simulated in the browser.
- WhatsApp, SMS, and email actions create local log entries but do not contact a real provider.
- Payments and receipts are simulated; no bank or payment gateway is connected.
- File import uses a prepared demonstration preview rather than uploading and processing a real spreadsheet.
- The dashboard has no back-end API or database connection yet.
- Production deployment still requires secure authentication, server-side permissions, validation, database storage, backups, monitoring, and integration credentials.

## Detailed planning documents

The `planning/modules` folder contains a `PLAN.md`, `REQUIREMENTS.md`, and `SPEC.md` for most business areas. These files explain the intended production behavior in more detail than the dashboard prototype.

---

Built as an interactive workflow and interface prototype for Delta Solar Private Limited.
