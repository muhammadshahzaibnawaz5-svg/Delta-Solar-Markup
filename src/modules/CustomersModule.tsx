import React, { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatPkr, maskPhone } from '../data/seed';
import type { CustomerRecord } from '../types/crm';
import { Avatar, INPUT_CLS, KpiCard, SlideDrawer, StatusDot } from '../components/ui/CrmUi';

export const CustomersModule: React.FC = () => {
  const {
    customers,
    effectiveCity,
    canViewFullContact,
    tickets,
    invoices,
    createUpsellLeadFromCustomer,
    openLeadWorkspace,
  } = useCrm();

  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<CustomerRecord | null>(null);
  const [upsellKw, setUpsellKw] = useState('10');
  const [upsellTitle, setUpsellTitle] = useState('Battery / Panel Expansion');

  const scoped = useMemo(
    () => customers.filter((c) => effectiveCity === 'All' || c.city === effectiveCity),
    [customers, effectiveCity]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return scoped;
    return scoped.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.inverterSerial.toLowerCase().includes(q)
    );
  }, [scoped, query]);

  const totalKw = scoped.reduce((s, c) => s + c.systemKw, 0);
  const inWarranty = scoped.filter((c) => c.warrantyStatus === 'In Warranty').length;
  const totalOverdue = scoped.reduce((s, c) => s + c.overduePkr, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Customers
        </h1>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A9FA8]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer or serial..."
            className="w-full rounded-lg border border-[#DDE0E6] bg-white py-2 pl-9 pr-3 text-xs text-[#333333] placeholder:text-[#9A9FA8] focus:border-[#F58220] focus:outline-none"
          />
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Sites"
          value={scoped.length}
          spark={{ id: 'cu-cnt', data: [4, 5, 5, 6, 7, 7, scoped.length], color: '#F58220' }}
        />
        <KpiCard
          label="Capacity"
          value={<>{totalKw} <span className="text-sm font-medium text-[#808080]">kW</span></>}
        />
        <KpiCard label="Warranty" value={`${inWarranty}/${scoped.length}`} />
        <KpiCard label="Overdue" value={formatPkr(totalOverdue, true)} />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#F0F1F4] text-[#808080]">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-3 py-3 font-medium">City</th>
                <th className="px-3 py-3 font-medium">System</th>
                <th className="px-3 py-3 font-medium">Warranty</th>
                <th className="px-3 py-3 text-right font-medium">Value</th>
                <th className="px-5 py-3 text-right font-medium">Overdue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F1F4]">
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => setSelected(c)}
                  className="cursor-pointer transition-colors hover:bg-[#F9FAFB]"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={c.name} />
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[#333333]">{c.name}</div>
                        <div className="font-mono text-[11px] text-[#808080]">
                          {c.id} · {maskPhone(c.phone, canViewFullContact)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-[#595959]">
                    {c.city} · {c.utility}
                  </td>
                  <td className="px-3 py-3">
                    <div className="font-mono font-semibold text-[#333333]">{c.systemKw} kW</div>
                    <div className="text-[11px] text-[#808080]">{c.segment}</div>
                  </td>
                  <td className="px-3 py-3">
                    <StatusDot
                      label={c.warrantyStatus}
                      tone={
                        c.warrantyStatus === 'In Warranty'
                          ? 'green'
                          : c.warrantyStatus === 'Expiring Soon'
                          ? 'orange'
                          : 'gray'
                      }
                    />
                  </td>
                  <td className="px-3 py-3 text-right font-mono tabular-nums">
                    <div className="font-semibold text-[#333333]">{formatPkr(c.contractTotalPkr, true)}</div>
                    <div className="text-[10px] text-[#15803D]">Paid {formatPkr(c.paidPkr, true)}</div>
                  </td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums">
                    {c.overduePkr > 0 ? (
                      <span className="font-semibold text-[#C51E27]">{formatPkr(c.overduePkr, true)}</span>
                    ) : (
                      <span className="text-[#9A9FA8]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer 360 Pop-up Drawer */}
      <SlideDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ''}
        subtitle={selected ? `${selected.id} · ${selected.city} · ${selected.utility}` : undefined}
        size="md"
      >
        {selected && (
          <div className="space-y-6 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] p-3.5">
                <div className="text-[11px] text-[#808080]">Capacity</div>
                <div className="mt-1 font-display text-lg font-bold tabular-nums text-[#333333]">
                  {selected.systemKw} kW
                </div>
              </div>
              <div className="rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] p-3.5">
                <div className="text-[11px] text-[#808080]">Warranty Ends</div>
                <div className="mt-1 font-mono text-sm font-semibold text-[#333333]">
                  {selected.warrantyEnd}
                </div>
              </div>
            </div>

            <dl className="divide-y divide-[#F0F1F4]">
              <div className="flex justify-between py-2.5">
                <dt className="text-[#808080]">Phone</dt>
                <dd className="font-mono text-[#333333]">{maskPhone(selected.phone, canViewFullContact)}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[#808080]">Address</dt>
                <dd className="text-right text-[#333333]">{selected.address}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#808080]">Inverter Serial</dt>
                <dd className="font-mono text-[#333333]">{selected.inverterSerial}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#808080]">Panel Batch</dt>
                <dd className="font-mono text-[#333333]">{selected.panelBatch}</dd>
              </div>
            </dl>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#333333]">Tickets</h3>
              <div className="mt-2 divide-y divide-[#F0F1F4]">
                {tickets.filter((t) => t.customerId === selected.id).length === 0 ? (
                  <p className="py-2 text-[#9A9FA8]">None</p>
                ) : (
                  tickets
                    .filter((t) => t.customerId === selected.id)
                    .map((t) => (
                      <div key={t.id} className="flex justify-between py-2.5">
                        <span>
                          <span className="font-mono font-semibold text-[#333333]">{t.id}</span> · {t.category}
                        </span>
                        <span className="text-[#595959]">{t.stage}</span>
                      </div>
                    ))
                )}
              </div>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#333333]">Invoices</h3>
              <div className="mt-2 divide-y divide-[#F0F1F4]">
                {invoices.filter((i) => i.customerName.includes(selected.name.split(' ')[0])).length === 0 ? (
                  <p className="py-2 text-[#9A9FA8]">All settled</p>
                ) : (
                  invoices
                    .filter((i) => i.customerName.includes(selected.name.split(' ')[0]))
                    .map((i) => (
                      <div key={i.invoiceNo} className="flex justify-between py-2.5">
                        <span>
                          <span className="font-mono font-semibold text-[#333333]">{i.invoiceNo}</span> · {i.milestone}
                        </span>
                        <StatusDot
                          label={i.status}
                          tone={i.status === 'Overdue' ? 'red' : i.status === 'Paid' ? 'green' : 'orange'}
                        />
                      </div>
                    ))
                )}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] p-4">
              <h3 className="font-display text-sm font-semibold text-[#333333]">New Upsell Lead</h3>
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={upsellTitle}
                  onChange={(e) => setUpsellTitle(e.target.value)}
                  className={`${INPUT_CLS} col-span-2`}
                />
                <input
                  type="number"
                  value={upsellKw}
                  onChange={(e) => setUpsellKw(e.target.value)}
                  className={`${INPUT_CLS} font-mono`}
                  placeholder="kW"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const id = createUpsellLeadFromCustomer(selected.id, upsellTitle, Number(upsellKw) || 10);
                  setSelected(null);
                  openLeadWorkspace(id);
                }}
                className="delta-gradient-brand inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Upsell
              </button>
            </div>
          </div>
        )}
      </SlideDrawer>
    </div>
  );
};
