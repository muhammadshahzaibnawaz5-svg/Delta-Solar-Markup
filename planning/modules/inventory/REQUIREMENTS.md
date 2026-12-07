# Inventory, procurement, and stock requirements

**Origin:** Module requirements derived from the [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf). Original requirement IDs and proposed-default labels are preserved for traceability.

**Companion documents:** [Plan](PLAN.md) · [Specification](SPEC.md). Shared security, technology, and non-functional clauses in [Hardening requirements](../hardening/REQUIREMENTS.md) also apply.

## Module scope

Item/serial master, city stock ledger, reservations, movements, transfers, reorder, suppliers, purchase orders, and pricing inputs.

## Functional requirements

- **SERV-04 — Parts and warranty.** Request/issue parts against a ticket from city stock, block issue above available quantity, and include parts in ticket/job cost. Show warranty status. Out-of-warranty work requires a quotation and customer approval.

### 7. Inventory, procurement, and pricing

- **INV-01 — Item master.** Store unique code, name, brand/model, category, unit, serial-tracking flag, supplier/customer warranty months, minimum stock by city, preferred suppliers, latest and average cost, and active/discontinued status. Categories include panels, inverters, batteries, structure, cables, protection, meters, accessories, and services. Units include piece, set, roll, kit, kW, and visit. Track serials for panels, inverters, and batteries.
- **INV-02 — Stock ledger.** Every movement has date, actor, city, item, quantity, and reference. Purchase receipt/GRN adds inspected stock against a purchase order and scans serials. Job/ticket issue removes available stock and requires a reference. Returns add stock with reason. Intercity transfers remain in transit until receiving city confirms; flag differences. Adjustments need reason and manager approval. Damage/write-off needs reason and photo, plus approval above a threshold. Supplier returns link to credit notes. Never permit an issue above available stock.
- **INV-03 — Replenishment.** Alert store keeper below city minimum and create a reorder task for procurement/Director. Suggest quantity from recent consumption and open quotations. Reserve stock on a won quotation. Schedule weekly city stock counts; differences become reasoned adjustments.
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
- **INV-06 — Suppliers and purchase orders.** Store supplier contacts, terms, delivery time, price history, and delivery/quality rating. Purchase orders include items, prices, expected delivery, terms, and approval above a configured value.

## Acceptance requirements

- **Scenario 4:** Stock issue above availability is blocked. A transfer remains in transit until the receiving city confirms it.

**Module completion gate:** Overissue is blocked and an intercity transfer remains in transit until receiving confirmation.

## Client decisions still open

- **Decision 3:** What are the discount and price-change approval limits per role, including below-minimum prices?

The source's proposed timings, thresholds, payment percentages, and SLA values remain configurable defaults until the relevant client decisions are recorded.
