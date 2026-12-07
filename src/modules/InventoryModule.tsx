import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatPkr } from '../data/seed';
import type { City } from '../types/crm';
import { INPUT_CLS, KpiCard, LABEL_CLS, PopupModal, SegmentedTabs, StatusDot } from '../components/ui/CrmUi';

export const InventoryModule: React.FC = () => {
  const {
    inventory,
    movements,
    purchaseOrders,
    effectiveCity,
    canViewMargins,
    createPurchaseOrder,
    receivePurchaseOrder,
  } = useCrm();

  const [tab, setTab] = useState<'stock' | 'movements' | 'pos'>('stock');
  const [poModalOpen, setPoModalOpen] = useState(false);

  const [supplier, setSupplier] = useState('Diwan Solar Imports');
  const [poCity, setPoCity] = useState<City>(effectiveCity === 'All' ? 'Islamabad' : effectiveCity);
  const [poSku, setPoSku] = useState(inventory[0].sku);
  const [poQty, setPoQty] = useState('50');
  const [poDate, setPoDate] = useState('2026-12-18');

  const cities: City[] = effectiveCity === 'All' ? ['Lahore', 'Karachi', 'Islamabad'] : [effectiveCity];

  const lowCount = inventory.reduce(
    (cnt, item) => cnt + cities.filter((c) => item.stock[c] <= item.minStock[c]).length,
    0
  );
  const reservedTotal = inventory.reduce(
    (s, item) => s + cities.reduce((cs, c) => cs + item.reserved[c], 0),
    0
  );
  const openPos = purchaseOrders.filter((p) => p.status === 'Ordered').length;

  const handleCreatePo = (e: React.FormEvent) => {
    e.preventDefault();
    const item = inventory.find((i) => i.sku === poSku);
    if (!item) return;
    createPurchaseOrder({
      supplier,
      city: poCity,
      sku: poSku,
      qty: Math.max(1, Number(poQty) || 1),
      unitCostPkr: item.avgCostPkr,
      expectedDate: poDate,
    });
    setPoModalOpen(false);
    setTab('pos');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Inventory
        </h1>
        <button
          type="button"
          onClick={() => setPoModalOpen(true)}
          className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          New PO
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="SKUs" value={inventory.length} />
        <KpiCard label="Low Stock" value={lowCount} />
        <KpiCard label="Reserved" value={reservedTotal} />
        <KpiCard label="Open POs" value={openPos} onClick={() => setTab('pos')} />
      </div>

      <SegmentedTabs
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        options={[
          { id: 'stock', label: 'Stock', count: inventory.length },
          { id: 'movements', label: 'Ledger', count: movements.length },
          { id: 'pos', label: 'Orders', count: purchaseOrders.length },
        ]}
      />

      {tab === 'stock' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Item</th>
                  <th className="px-3 py-3 font-medium">Category</th>
                  {cities.map((c) => (
                    <th key={c} className="px-3 py-3 text-right font-medium">{c}</th>
                  ))}
                  {canViewMargins && <th className="px-5 py-3 text-right font-medium">Avg Cost</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {inventory.map((item) => (
                  <tr key={item.sku} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#333333]">{item.name}</div>
                      <div className="font-mono text-[10px] text-[#9A9FA8]">{item.sku} · {item.brand}</div>
                    </td>
                    <td className="px-3 py-3 text-[#595959]">{item.category}</td>
                    {cities.map((c) => {
                      const onHand = item.stock[c];
                      const res = item.reserved[c];
                      const avail = onHand - res;
                      const low = onHand <= item.minStock[c];
                      return (
                        <td key={c} className="px-3 py-3 text-right font-mono tabular-nums">
                          <div className={low ? 'font-bold text-[#C51E27]' : 'font-semibold text-[#333333]'}>
                            {avail} <span className="font-normal text-[#9A9FA8]">/ {onHand}</span>
                          </div>
                          {low && <div className="text-[10px] text-[#C51E27]">Min {item.minStock[c]}</div>}
                        </td>
                      );
                    })}
                    {canViewMargins && (
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-[#595959]">
                        {formatPkr(item.avgCostPkr)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'movements' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Time</th>
                  <th className="px-3 py-3 font-medium">City</th>
                  <th className="px-3 py-3 font-medium">Type</th>
                  <th className="px-3 py-3 font-medium">Item</th>
                  <th className="px-3 py-3 text-right font-medium">Qty</th>
                  <th className="px-5 py-3 font-medium">Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {movements
                  .filter((m) => effectiveCity === 'All' || m.city === effectiveCity)
                  .map((m) => (
                    <tr key={m.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-5 py-3 font-mono text-[11px] text-[#808080]">{m.at}</td>
                      <td className="px-3 py-3 text-[#595959]">{m.city}</td>
                      <td className="px-3 py-3 font-medium text-[#333333]">{m.type}</td>
                      <td className="px-3 py-3">
                        <div className="text-[#333333]">{m.itemName}</div>
                        <div className="font-mono text-[10px] text-[#9A9FA8]">{m.sku}</div>
                      </td>
                      <td
                        className={`px-3 py-3 text-right font-mono font-semibold tabular-nums ${
                          m.qtyDelta > 0 ? 'text-[#15803D]' : 'text-[#C51E27]'
                        }`}
                      >
                        {m.qtyDelta > 0 ? `+${m.qtyDelta}` : m.qtyDelta}
                      </td>
                      <td className="px-5 py-3 font-mono text-[11px] text-[#595959]">{m.reference}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'pos' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">PO</th>
                  <th className="px-3 py-3 font-medium">Supplier</th>
                  <th className="px-3 py-3 font-medium">Item · City</th>
                  <th className="px-3 py-3 text-right font-medium">Qty</th>
                  <th className="px-3 py-3 text-right font-medium">Total</th>
                  <th className="px-5 py-3 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3 font-mono">
                      <div className="font-semibold text-[#333333]">{po.id}</div>
                      <div className="text-[10px] text-[#9A9FA8]">{po.expectedDate}</div>
                    </td>
                    <td className="px-3 py-3 font-medium text-[#333333]">{po.supplier}</td>
                    <td className="px-3 py-3 text-[#595959]">
                      <span className="font-mono text-[#333333]">{po.sku}</span> · {po.city}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{po.qty}</td>
                    <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-[#333333]">
                      {formatPkr(po.totalPkr, true)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {po.status === 'Ordered' ? (
                        <button
                          type="button"
                          onClick={() => receivePurchaseOrder(po.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-90"
                        >
                          <Check className="h-3 w-3" /> Receive
                        </button>
                      ) : (
                        <StatusDot label={po.status} tone="green" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New PO Pop-up Modal */}
      <PopupModal open={poModalOpen} onClose={() => setPoModalOpen(false)} title="New Purchase Order" size="sm">
        <form onSubmit={handleCreatePo} className="space-y-4">
          <div>
            <label className={LABEL_CLS}>Supplier</label>
            <input value={supplier} onChange={(e) => setSupplier(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className={LABEL_CLS}>SKU</label>
            <select value={poSku} onChange={(e) => setPoSku(e.target.value)} className={INPUT_CLS}>
              {inventory.map((i) => (
                <option key={i.sku} value={i.sku}>
                  {i.sku} · {i.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Warehouse</label>
              <select value={poCity} onChange={(e) => setPoCity(e.target.value as City)} className={INPUT_CLS}>
                <option value="Lahore">Lahore</option>
                <option value="Karachi">Karachi</option>
                <option value="Islamabad">Islamabad</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Qty</label>
              <input
                type="number"
                min={1}
                value={poQty}
                onChange={(e) => setPoQty(e.target.value)}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Expected ETA</label>
            <input type="date" value={poDate} onChange={(e) => setPoDate(e.target.value)} className={`${INPUT_CLS} font-mono`} />
          </div>
          <div className="flex justify-end gap-2 border-t border-[#F0F1F4] pt-4">
            <button type="button" onClick={() => setPoModalOpen(false)} className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]">
              Cancel
            </button>
            <button type="submit" className="delta-gradient-brand rounded-lg px-4 py-2 text-xs font-semibold text-white">
              Issue PO
            </button>
          </div>
        </form>
      </PopupModal>
    </div>
  );
};
