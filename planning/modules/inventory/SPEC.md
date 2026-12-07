# Inventory, procurement, and stock module specification (draft)

**Sources:** [module requirements](REQUIREMENTS.md) INV-01–06, QUOTE-04, SERV-04 and acceptance scenario 4; [source PDF](../../../Dalta%20solar%20Developer%20Workflow%20Spec.pdf) pages 14–16; [Complaints/Inventory phase specification](../complaints/SPEC.md) sections 7–10. Controlled selling prices are specified with quotation terms in [Quotation Payment specification](../quotation-payment/SPEC.md).

**Status:** Functional draft. Stock, cost, and serial controls are required; reorder and approval thresholds are configurable/open.

## Item and city stock contract

Item master stores unique code, name, brand/model, category, unit, serial-tracking flag, supplier/customer warranty months, minimum stock by city, preferred suppliers, latest/average cost, and active/discontinued status. Categories include panels, inverters, batteries, structure, cables, protection, meters, accessories, and services; units include piece, set, roll, kit, kW, and visit. Track serials for panels, inverters, and batteries. Stock is scoped to Lahore, Karachi, or Islamabad and distinguishes on-hand, reserved, available, and in-transit.

Every movement records date/time, actor, city, item, signed quantity/effect, serials where required, reason, and source reference. Never overwrite or delete a posted movement; corrections are linked compensating movements. Purchase receipt/GRN against an approved PO adds inspected quantity and scans serials; job/Ticket issue requires reference and cannot exceed available stock; job return adds stock with reason. A transfer remains in transit until receiving city confirms quantity/serials, with differences flagged. Adjustments need reason and manager approval; damage/write-off needs reason/photo and approval above threshold; supplier return links to credit note.

## Reservation, replenishment, and suppliers

Won quotation/Project sends a stable reservation request for city/items/quantities; Inventory returns reserved, partial/shortage, or rejected. A reservation does not post issue. Issue rechecks available stock and the relevant paid-milestone or reasoned manager override. Cancellation/release/return/substitution retain links to Project and accepted quote. Alert Store below city minimum and create procurement/Director reorder task. Suggest quantity from recent consumption and open quotations; weekly city stock counts reconcile differences through approved adjustments.

Supplier stores contacts, terms, lead time, price history, and quality/delivery rating. Purchase orders store item, quantity, price, expected delivery, terms, approver, and status; approval above configured value. GRN references PO and condition. Finance matches supplier bill to PO and GRN. Cost updates inform authorized margin/thin-price warnings but do not rewrite sent customer quotes.

## Screens, access, and acceptance

React supplies item/serial master, city balance and movement ledger, reservation/shortage queue, issue/return, transfer dispatch/receipt, weekly count/adjustment, suppliers/PO/GRN, and reorder view. FastAPI enforces Store/city/approval roles, stock concurrency, serial uniqueness, and transaction references. Exports mask cost where role disallows it and enter audit.

Acceptance: two simultaneous issues cannot reduce stock below zero; a transfer is absent from receiving on-hand until confirmation; Won reservation is linked once; Ticket issue reduces the correct city stock and job cost; mismatched GRN and count differences stay visible. **Open:** costing/valuation policy, bundle-to-component mapping, serial exceptions, cross-city reservations, shortage behavior, reorder formula, count cadence, approval thresholds, and supplier-return/credit process.

## Detailed integrated phase context

The following material retains the detailed workflow, contracts, acceptance checks, and open decisions from the earlier combined phase draft.

### Source context: Service and inventory phase specification (draft)

#### 7. Item and serial master

One item master serves both Quotation and Inventory. It stores unique code, name, brand/model, category, unit, serial-tracking flag, supplier and customer warranty months, minimum stock by city, preferred suppliers, latest cost, average cost, and active/discontinued state. Categories include panels, inverters, batteries, structure, cables, protection, meters, accessories, and services. Units include piece, set, roll, kit, kW, and visit. Track serials for panels, inverters, and batteries. **Proposed:** service-category items that represent labor/visits are non-stock and cannot be physically issued; this requires confirmation.

Serial history links receipt, transfer, reservation/issue, return, installation, and later warranty ticket. **Proposed:** reject a duplicate active serial for the same item and route uncertain imported serials for review. If a reservation binds a specific serial, another job/ticket cannot issue that serial even if aggregate item quantity is sufficient. Do not infer installed serials from a quote or reservation; Customer/Project confirms actual as-built Installation while Inventory supplies the movement evidence. Selling prices and their approvals remain in the Quotation module. Inventory publishes cost changes so authorized quotation managers can see thin-margin warnings without rewriting sent offers.

#### 8. City stock and append-only ledger

Every stock movement records timestamp, actor, city, item, quantity, movement type, source reference, and reason/serial/approval where relevant. Keep the ledger append-only; a correction is a new reasoned movement, not deletion of history. Show on-hand, active reservations, in-transit, and **unreserved available** by item and city. **Proposed balance rule:** unreserved available = on-hand minus active reservations; dispatch reduces source on-hand, while destination on-hand increases only after receiving-city confirmation. A job/ticket issue may consume that same reference's active reservation: validate `unreserved available + this job/ticket's reservation` against the requested quantity, then reduce on-hand and the consumed reservation together. An unrelated job/ticket cannot take another reference's reserved stock. A transfer dispatch, negative adjustment, write-off, or supplier return must use unreserved quantity or explicitly release/reallocate affected reservations with reason and approval; never silently leave reservations greater than physical on-hand. No reservation or issue may oversell physical city stock. Concurrency-safe validation is required so two simultaneous requests cannot both consume the same last item.

| Movement | Required control and effect |
| --- | --- |
| Purchase receipt / GRN | Link to PO, inspect quantity/condition, scan tracked serials, then add accepted stock to the receiving city. Differences/damage remain visible rather than becoming unexplained stock. |
| Job or ticket issue | Require job/ticket reference, city, item, quantity, tracked serials, actor/time, and applicable payment or service-quote gate. Consume the same job/ticket's reservation when present; otherwise use unreserved available. Reduce on-hand once and block any quantity beyond that reference's issuable/physical stock. |
| Job/ticket return | Link original issue, add accepted returned quantity/serial with a reason and condition; keep both movements. |
| Intercity transfer | Record source dispatch and in-transit quantity, checking other reservations before stock leaves. Add to destination only after the receiving city confirms quantity/serials. Flag differences for review. |
| Adjustment | Require count/correction reference, reason, and manager approval before posting. |
| Damage/write-off | Require reason and photo; approval above a configurable value. Keep the affected item/serial and cost evidence. |
| Supplier return | Remove accepted returned stock and link the supplier credit note; ownership/approval of that credit note is **open**. |

**Proposed:** record average stock cost at each job/ticket issue as a cost snapshot for later Finance job-profit/warranty-cost calculations. The average-cost calculation method, valuation of returns/transit/damage, and opening-stock treatment are **open**. Inventory cannot use selling-list price as an item cost.

#### 9. Reservations, transfers, counts, and replenishment

At Won, accept a stable reservation request from the accepted quotation/project with city and item/component quantities. An active reservation reduces **unreserved available** quantity but does not remove on-hand stock; actual job issue posts a separate movement and consumes its own reservation. **Proposed:** changing/cancelling a project revises or releases its remaining reservation with history. Package-to-component expansion, shortage response, city substitution/transfer, and reservation expiry are **open**. A quote that is merely Sent does not automatically reserve stock.

For a project milestone, Inventory checks the Quotation/Payment module's payment status at material issue. If the milestone is unpaid, manager override with a recorded reason is required; a reservation alone cannot bypass this gate. For a ticket, out-of-warranty chargeable work requires the approved service quotation/customer approval. All job/ticket issues must still satisfy available-stock and reference rules.

When stock falls below the configured city minimum, alert the store keeper and create a reorder task for procurement/Director. Suggest a quantity from recent consumption and open quotations; the formula and time window are **open**. Schedule weekly city stock counts. Differences become reasoned adjustments requiring manager approval; never silently replace ledger balances with a count. A transfer remains in transit until receiving-city confirmation, and quantity/serial differences go to a review path before final posting (**proposed review handling**).

#### 10. Suppliers, purchase orders, and GRNs

Supplier records hold contacts, terms, expected delivery time, price history, and delivery/quality rating. A purchase order includes supplier, city, items/quantities, agreed prices, expected delivery, terms, requester/approver, and status. Orders above a configured value need approval. A GRN records inspected received quantities, condition, serial scans, purchase-order reference, and receiver/time; only accepted quantity adds to stock. **Proposed:** partial receipts keep the PO open for remaining quantity and show discrepancies for authorized review. Approval values, supplier rating scale, partial-delivery policy, and PO cancellation rules are **open**.

Inventory supplies PO and GRN references to Finance for later supplier-bill matching and payment approval. It does not mark a supplier bill paid or create a second payable ledger. Supplier returns link to credit notes under the agreed Inventory/Finance ownership rule.

Inventory operational reports show quantity and value by city, movement history, low-stock and reorder items, reservations, transfers in transit and discrepancies, write-offs, count differences, ticket/job parts consumption, and supplier delivery/quality history. Authorized users can drill into the source movement, PO, GRN, transfer, or ticket. Full job-profit and payable reports remain with Finance.
