import React, { useMemo, useState } from 'react';
import { Plus, Receipt } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatPkr } from '../data/seed';
import type { City, ExpenseBill, InvoiceRecord } from '../types/crm';
import { Avatar, INPUT_CLS, KpiCard, LABEL_CLS, PopupModal, SegmentedTabs, StatusDot } from '../components/ui/CrmUi';

export const FinanceModule: React.FC = () => {
  const {
    invoices,
    expenses,
    projects,
    effectiveCity,
    canViewMargins,
    recordInvoicePayment,
    creditNoteInvoice,
    addExpenseBill,
  } = useCrm();

  const [tab, setTab] = useState<'invoices' | 'expenses' | 'profit'>('invoices');
  const [billOpen, setBillOpen] = useState(false);
  const [payTarget, setPayTarget] = useState<InvoiceRecord | null>(null);
  const [payAmount, setPayAmount] = useState('');

  const [vendor, setVendor] = useState('');
  const [cat, setCat] = useState<ExpenseBill['category']>('Installation Labor');
  const [billCity, setBillCity] = useState<City>('Lahore');
  const [billAmount, setBillAmount] = useState('125000');
  const [billRef, setBillRef] = useState('PRJ-701');

  const scopedInvoices = useMemo(
    () => invoices.filter((i) => effectiveCity === 'All' || i.city === effectiveCity),
    [invoices, effectiveCity]
  );
  const scopedExpenses = useMemo(
    () => expenses.filter((e) => effectiveCity === 'All' || e.city === effectiveCity),
    [expenses, effectiveCity]
  );

  const totalBilled = scopedInvoices.filter((i) => i.status !== 'Credited').reduce((s, i) => s + i.amountPkr, 0);
  const totalCollected = scopedInvoices.reduce((s, i) => s + i.paidPkr, 0);
  const totalOverdue = scopedInvoices
    .filter((i) => i.status === 'Overdue')
    .reduce((s, i) => s + (i.amountPkr - i.paidPkr), 0);
  const totalOutflow = scopedExpenses.reduce((s, e) => s + e.amountPkr, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Finance
        </h1>
        <button
          type="button"
          onClick={() => setBillOpen(true)}
          className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          Log Bill
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Billed"
          value={formatPkr(totalBilled, true)}
          spark={{ id: 'fn-bl', data: [24, 29, 35, 38, 44, 49, 54], color: '#333333' }}
        />
        <KpiCard
          label="Collected"
          value={formatPkr(totalCollected, true)}
          meta={totalBilled > 0 ? `${Math.round((totalCollected / totalBilled) * 100)}%` : '0%'}
          spark={{ id: 'fn-cl', data: [18, 22, 27, 30, 35, 39, 44], color: '#15803D' }}
        />
        <KpiCard label="Overdue" value={formatPkr(totalOverdue, true)} />
        <KpiCard label="Expenses" value={formatPkr(totalOutflow, true)} onClick={() => setTab('expenses')} />
      </div>

      <SegmentedTabs
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        options={[
          { id: 'invoices', label: 'Invoices', count: scopedInvoices.length },
          { id: 'expenses', label: 'Expenses', count: scopedExpenses.length },
          { id: 'profit', label: 'Job Profit' },
        ]}
      />

      {tab === 'invoices' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Invoice</th>
                  <th className="px-3 py-3 font-medium">Customer</th>
                  <th className="px-3 py-3 font-medium">Due</th>
                  <th className="px-3 py-3 text-right font-medium">Amount</th>
                  <th className="px-3 py-3 text-right font-medium">Balance</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {scopedInvoices.map((inv) => {
                  const balance = Math.max(0, inv.amountPkr - inv.paidPkr);
                  return (
                    <tr key={inv.invoiceNo} className="hover:bg-[#F9FAFB]">
                      <td className="px-5 py-3 font-mono">
                        <div className="font-semibold text-[#333333]">{inv.invoiceNo}</div>
                        {inv.receiptNo && <div className="text-[10px] text-[#15803D]">{inv.receiptNo}</div>}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={inv.customerName} />
                          <div>
                            <div className="font-semibold text-[#333333]">{inv.customerName}</div>
                            <div className="text-[11px] text-[#808080]">{inv.milestone} · {inv.city}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 font-mono text-[#595959]">{inv.dueDate}</td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums text-[#333333]">
                        {formatPkr(inv.amountPkr, true)}
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-[#333333]">
                        {inv.status === 'Credited' ? '—' : formatPkr(balance, true)}
                      </td>
                      <td className="px-3 py-3">
                        <StatusDot
                          label={inv.status}
                          tone={
                            inv.status === 'Paid'
                              ? 'green'
                              : inv.status === 'Overdue'
                              ? 'red'
                              : inv.status === 'Partial'
                              ? 'orange'
                              : 'gray'
                          }
                        />
                      </td>
                      <td className="px-5 py-3 text-right">
                        {balance > 0 && inv.status !== 'Credited' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setPayTarget(inv);
                                setPayAmount(String(balance));
                              }}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-90"
                            >
                              <Receipt className="h-3 w-3" /> Pay
                            </button>
                            <button
                              type="button"
                              onClick={() => creditNoteInvoice(inv.invoiceNo, 'Customer revision')}
                              className="rounded-lg border border-[#DDE0E6] px-2 py-1 text-[11px] text-[#595959] hover:text-[#C51E27]"
                              title="Credit Note"
                            >
                              CN
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#9A9FA8]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'expenses' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Bill</th>
                  <th className="px-3 py-3 font-medium">Vendor</th>
                  <th className="px-3 py-3 font-medium">City · Ref</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {scopedExpenses.map((e) => (
                  <tr key={e.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3 font-mono font-semibold text-[#333333]">{e.id}</td>
                    <td className="px-3 py-3">
                      <div className="font-semibold text-[#333333]">{e.vendor}</div>
                      <div className="text-[11px] text-[#808080]">{e.category}</div>
                    </td>
                    <td className="px-3 py-3 text-[#595959]">{e.city} · <span className="font-mono">{e.reference}</span></td>
                    <td className="px-3 py-3">
                      <StatusDot label={e.status} tone={e.status === 'Paid' ? 'green' : 'orange'} />
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-semibold tabular-nums text-[#333333]">
                      {formatPkr(e.amountPkr, true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'profit' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          {!canViewMargins ? (
            <div className="p-12 text-center text-xs text-[#9A9FA8]">
              Restricted to Director, Regional Manager, Finance, and Admin.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#F0F1F4] text-[#808080]">
                    <th className="px-5 py-3 font-medium">Project</th>
                    <th className="px-3 py-3 text-right font-medium">Revenue</th>
                    <th className="px-3 py-3 text-right font-medium">Stock</th>
                    <th className="px-3 py-3 text-right font-medium">Labor</th>
                    <th className="px-3 py-3 text-right font-medium">Comm</th>
                    <th className="px-5 py-3 text-right font-medium">Net Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F1F4]">
                  {projects.map((p) => {
                    const stockCost = Math.round(p.contractTotalPkr * 0.76);
                    const labor = Math.round(p.contractTotalPkr * 0.06);
                    const comm = Math.round(p.contractTotalPkr * 0.015);
                    const net = p.contractTotalPkr - stockCost - labor - comm;
                    const pct = ((net / p.contractTotalPkr) * 100).toFixed(1);
                    return (
                      <tr key={p.id} className="hover:bg-[#F9FAFB]">
                        <td className="px-5 py-3">
                          <div className="font-semibold text-[#333333]">{p.customerName}</div>
                          <div className="font-mono text-[10px] text-[#9A9FA8]">{p.id} · {p.city} · {p.systemKw} kW</div>
                        </td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums">{formatPkr(p.contractTotalPkr, true)}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#595959]">{formatPkr(stockCost, true)}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#595959]">{formatPkr(labor, true)}</td>
                        <td className="px-3 py-3 text-right font-mono tabular-nums text-[#595959]">{formatPkr(comm, true)}</td>
                        <td className="px-5 py-3 text-right font-mono font-bold tabular-nums text-[#15803D]">
                          {formatPkr(net, true)} <span className="text-[10px] font-medium">({pct}%)</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Record Payment Pop-up Modal */}
      <PopupModal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        title="Record Payment"
        subtitle={payTarget ? `${payTarget.invoiceNo} · ${payTarget.customerName}` : undefined}
        size="sm"
      >
        {payTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              recordInvoicePayment(payTarget.invoiceNo, Number(payAmount) || 0);
              setPayTarget(null);
            }}
            className="space-y-4"
          >
            <div className="rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] p-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#808080]">Invoice Total</span>
                <span className="font-mono font-semibold text-[#333333]">{formatPkr(payTarget.amountPkr)}</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-[#808080]">Balance Due</span>
                <span className="font-mono font-semibold text-[#C51E27]">
                  {formatPkr(Math.max(0, payTarget.amountPkr - payTarget.paidPkr))}
                </span>
              </div>
            </div>
            <div>
              <label className={LABEL_CLS}>Amount (PKR) *</label>
              <input
                type="number"
                required
                min={1}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-[#F0F1F4] pt-4">
              <button type="button" onClick={() => setPayTarget(null)} className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-white">Save Receipt</button>
            </div>
          </form>
        )}
      </PopupModal>

      {/* Log Expense Bill Pop-up Modal */}
      <PopupModal open={billOpen} onClose={() => setBillOpen(false)} title="Log Expense Bill" size="sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!vendor.trim()) return;
            addExpenseBill({
              vendor,
              category: cat,
              city: billCity,
              amountPkr: Number(billAmount) || 0,
              reference: billRef,
            });
            setVendor('');
            setBillOpen(false);
            setTab('expenses');
          }}
          className="space-y-4"
        >
          <div>
            <label className={LABEL_CLS}>Vendor *</label>
            <input required value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Supplier name" className={INPUT_CLS} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Category</label>
              <select value={cat} onChange={(e) => setCat(e.target.value as ExpenseBill['category'])} className={INPUT_CLS}>
                <option>Equipment Purchase</option>
                <option>Installation Labor</option>
                <option>Logistics</option>
                <option>Net-Metering Fee</option>
                <option>Marketing</option>
                <option>Office</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>City</label>
              <select value={billCity} onChange={(e) => setBillCity(e.target.value as City)} className={INPUT_CLS}>
                <option>Lahore</option>
                <option>Karachi</option>
                <option>Islamabad</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Amount (PKR)</label>
              <input type="number" value={billAmount} onChange={(e) => setBillAmount(e.target.value)} className={`${INPUT_CLS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLS}>Reference</label>
              <input value={billRef} onChange={(e) => setBillRef(e.target.value)} className={`${INPUT_CLS} font-mono`} />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-[#F0F1F4] pt-4">
            <button type="button" onClick={() => setBillOpen(false)} className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]">Cancel</button>
            <button type="submit" className="delta-gradient-brand rounded-lg px-4 py-2 text-xs font-semibold text-white">Save Bill</button>
          </div>
        </form>
      </PopupModal>
    </div>
  );
};
