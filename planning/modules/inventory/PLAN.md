# Inventory and procurement module plan (draft)

**Sources:** [module requirements](REQUIREMENTS.md) INV-01–06 and build phase 5; [Complaints/Inventory phase plan](../complaints/PLAN.md). Detailed behavior: [SPEC.md](SPEC.md).

## Goal and boundary

Maintain item/serial master, city stock ledger, reservations, job/Ticket issue and return, transfers, counts, reorder, suppliers, PO, and GRN. The module supplies costs/availability to Quotation, Service, Project, and Finance; it does not create customer invoices.

## Delivery slices

| Slice | Deliverable | Completion check |
| --- | --- | --- |
| A. Master/opening stock | Item/category/unit/serial/warranty fields and Excel preview/import | Imported quantities and serials reconcile by city with errors visible. |
| B. Ledger | GRN, issue, return, adjustment, damage/write-off, supplier return | Every movement has actor/time/city/item/reference; simultaneous overissue fails. |
| C. Transfers/reservations | In-transit dispatch/receipt, Won reservation, job issue payment gate | Receiving stock appears only on confirmation; one Won event makes one reservation. |
| D. Procurement/counts | City minimum, reorder task, weekly count, supplier/PO/GRN | Shortage creates task; count difference needs reason/approval. |
| E. Cost integration | Average/latest cost, authorized margin warning, bill match evidence | Finance cost and Quotation warning trace to source movement without rewriting sent quote. |

## Dependencies and decisions

Foundation provides city/audit/import; Project and Service provide referenced demand; Quotation supplies price and paid-milestone gate; Finance matches bills. Confirm opening-stock Excel/serials, cost method, bundle mapping, reservation release/shortage, cross-city supply, reorder formula, count/approval limits, and supplier return credit ownership. The gate is Ticket issue reducing correct available stock and transfer remaining in transit until receipt.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Service and inventory module plan (draft)

#### 4. Inventory and procurement workflow

##### Item master and available stock

Store unique item code, name, brand/model, category, unit, serial-tracking flag, supplier/customer warranty months, minimum stock by city, preferred suppliers, latest and average cost, and active/discontinued state. Categories include panels, inverters, batteries, structure, cables, protection, meters, accessories, and services. Track serials for panels, inverters, and batteries. **Proposed:** service-category entries are non-stock items and cannot be physically issued.

Every stock movement records date/time, actor, city, item, quantity, movement type, reason where needed, serials, and a job/ticket/PO/transfer/credit-note reference. Keep the ledger append-only; show current on-hand, reserved, in-transit, and available quantities by city. **Proposed availability rule:** available = on-hand minus active reservations; transfer-out stock leaves source availability immediately, and transfer-in stock becomes destination availability only after receipt confirmation. Validate issue and reservation atomically so simultaneous requests cannot oversell.

| Movement | Required control |
| --- | --- |
| Purchase receipt / GRN | Match a purchase order, inspect quantity and condition, scan tracked serials, then add to the receiving city's stock. |
| Issue to job or ticket | Require job/ticket reference, city and item, quantity/serial, and payment approval where applicable; block quantity above available. |
| Return from job | Add returned material with reason and original job/ticket reference. |
| Intercity transfer | Remove from source, mark in transit, add at destination only after receiving-city confirmation; flag quantity or serial differences. |
| Adjustment | Require reason and manager approval; keep the count or correction reference. |
| Damage/write-off | Require reason and photo, and approval above a configured value. |
| Supplier return | Remove stock and link to supplier credit note. |

Keep serial movement history from receipt through issue/return so installations and warranty tickets can identify item, brand, batch, and warranty. Snapshot average stock cost at job/ticket issue for later job-profit and warranty-cost reporting.

Provide authorized operational stock reports for quantity/value by city, movements, shortages, transfers in transit, write-offs, parts consumption, and stock-count differences. Detailed profit and payable reports remain with Finance.

##### Reservation, replenishment, and suppliers

When a lead/deal becomes Won, receive a reservation request for required items by city and project. Reserving reduces available quantity but does not itself remove on-hand stock. Release or revise reservations when the order changes or cancels. The shortage policy and how packages map to component items need confirmation. Do not issue milestone material before related payment unless a manager approves an override with a reason.

When city stock falls below its configured minimum, alert the store keeper and create a procurement/Director reorder task. Suggest reorder quantity from recent consumption and open quotations. Schedule a weekly stock-count task per city; differences become reasoned, approved adjustments.

Store supplier contacts, terms, expected delivery time, past prices, and delivery/quality rating. A purchase order has items, price, expected delivery, terms, and approval above a configured value. GRN posts inspected stock against that order. Supplier bill matching and payment approval are handed to Finance.
