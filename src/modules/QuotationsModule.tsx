import React, { useMemo, useState } from 'react';
import { Check, Eye, Lock, Plus, Printer, Send, Trash2 } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { DELTA_LOGO_URL, PAYMENT_TERM_TEMPLATES, PRICE_LIST, formatPkr } from '../data/seed';
import type { Quotation, QuotationLine } from '../types/crm';
import {
  Avatar,
  INPUT_CLS,
  KpiCard,
  LABEL_CLS,
  PopupModal,
  SegmentedTabs,
  StatusDot,
} from '../components/ui/CrmUi';

export const QuotationsModule: React.FC = () => {
  const {
    quotations,
    leads,
    effectiveCity,
    currentUser,
    canViewMargins,
    canApproveDiscounts,
    createQuotation,
    decideQuotationApproval,
    sendQuotation,
    acceptQuotation,
    rules,
  } = useCrm();

  const [tab, setTab] = useState<'quotes' | 'approvals' | 'pricelists'>('quotes');
  const [builderOpen, setBuilderOpen] = useState(false);
  const [previewQuote, setPreviewQuote] = useState<Quotation | null>(null);

  const openLeads = useMemo(
    () => leads.filter((l) => l.stage !== 'Lost' && (effectiveCity === 'All' || l.city === effectiveCity)),
    [leads, effectiveCity]
  );
  const [leadId, setLeadId] = useState<string>(openLeads[0]?.id ?? leads[0]?.id ?? '');
  const activeLead = leads.find((l) => l.id === leadId) ?? leads[0];
  const listKey =
    activeLead?.pipeline === 'Commercial'
      ? 'Commercial'
      : activeLead?.pipeline === 'Industrial'
      ? 'Industrial'
      : 'Domestic';

  const [lines, setLines] = useState<QuotationLine[]>([
    {
      itemCode: PRICE_LIST[0].code,
      itemName: PRICE_LIST[0].name,
      qty: 20,
      unitPricePkr: PRICE_LIST[0].prices.Domestic,
      avgCostPkr: PRICE_LIST[0].avgCostPkr,
    },
    {
      itemCode: PRICE_LIST[1].code,
      itemName: PRICE_LIST[1].name,
      qty: 1,
      unitPricePkr: PRICE_LIST[1].prices.Domestic,
      avgCostPkr: PRICE_LIST[1].avgCostPkr,
    },
  ]);
  const [selectedSku, setSelectedSku] = useState(PRICE_LIST[3].code);
  const [discountPct, setDiscountPct] = useState('2');
  const [termTemplate, setTermTemplate] = useState(PAYMENT_TERM_TEMPLATES[0].name);
  const [approvalNote, setApprovalNote] = useState('');

  const scopedQuotes = useMemo(
    () => quotations.filter((q) => effectiveCity === 'All' || q.city === effectiveCity),
    [quotations, effectiveCity]
  );
  const pendingApprovals = scopedQuotes.filter((q) => q.status === 'Pending Approval');
  const acceptedCount = scopedQuotes.filter((q) => q.status === 'Accepted').length;
  const totalQuoted = scopedQuotes.reduce((s, q) => s + q.totalPkr, 0);

  const subtotal = lines.reduce((s, l) => s + l.qty * l.unitPricePkr, 0);
  const totalCost = lines.reduce((s, l) => s + l.qty * l.avgCostPkr, 0);
  const discNum = Math.max(0, Math.min(25, Number(discountPct) || 0));
  const total = Math.round(subtotal * (1 - discNum / 100));
  const marginPct = total > 0 ? (((total - totalCost) / total) * 100).toFixed(1) : '0.0';
  const userLimit = currentUser?.discountLimitPct ?? rules.salesDiscountLimitPct;
  const exceedsLimit = discNum > userLimit;

  const handleAddLine = () => {
    const item = PRICE_LIST.find((p) => p.code === selectedSku);
    if (!item) return;
    setLines((prev) => {
      const existing = prev.find((l) => l.itemCode === item.code);
      if (existing) {
        return prev.map((l) => (l.itemCode === item.code ? { ...l, qty: l.qty + 1 } : l));
      }
      return [
        ...prev,
        {
          itemCode: item.code,
          itemName: item.name,
          qty: 1,
          unitPricePkr: item.prices[listKey],
          avgCostPkr: item.avgCostPkr,
        },
      ];
    });
  };

  const handleCreateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLead || lines.length === 0) return;
    createQuotation({ leadId: activeLead.id, lines, discountPct: discNum, termTemplate });
    setBuilderOpen(false);
    setTab(exceedsLimit ? 'approvals' : 'quotes');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Quotes
        </h1>
        <button
          type="button"
          onClick={() => setBuilderOpen(true)}
          className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          New Quote
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Quoted"
          value={formatPkr(totalQuoted, true)}
          spark={{ id: 'qt-val', data: [18, 22, 26, 25, 34, 38, 42], color: '#F58220' }}
        />
        <KpiCard label="Accepted" value={acceptedCount} />
        <KpiCard label="Approvals" value={pendingApprovals.length} onClick={() => setTab('approvals')} />
        <KpiCard label="SKUs" value={PRICE_LIST.length} onClick={() => setTab('pricelists')} />
      </div>

      <SegmentedTabs
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        options={[
          { id: 'quotes', label: 'Quotes', count: scopedQuotes.length },
          { id: 'approvals', label: 'Approvals', count: pendingApprovals.length },
          { id: 'pricelists', label: 'Prices', count: PRICE_LIST.length },
        ]}
      />

      {tab === 'quotes' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Quote</th>
                  <th className="px-3 py-3 font-medium">Account</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 text-right font-medium">Discount</th>
                  {canViewMargins && <th className="px-3 py-3 text-right font-medium">Margin</th>}
                  <th className="px-3 py-3 text-right font-medium">Total</th>
                  <th className="px-5 py-3 text-right font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {scopedQuotes.map((q) => (
                  <tr key={q.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3">
                      <div className="font-mono font-semibold text-[#333333]">
                        {q.id} <span className="text-[#9A9FA8]">v{q.version}</span>
                      </div>
                      <div className="font-mono text-[10px] text-[#9A9FA8]">{q.validUntil}</div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={q.leadName} />
                        <div>
                          <div className="font-semibold text-[#333333]">{q.leadName}</div>
                          <div className="text-[11px] text-[#808080]">{q.city} · {q.customerType}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <StatusDot
                        label={q.status}
                        tone={
                          q.status === 'Accepted'
                            ? 'green'
                            : q.status === 'Pending Approval'
                            ? 'orange'
                            : q.status === 'Rejected'
                            ? 'red'
                            : 'gray'
                        }
                      />
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#595959]">
                      {q.discountPct}%
                    </td>
                    {canViewMargins && (
                      <td
                        className={`px-3 py-3 text-right font-mono font-semibold tabular-nums ${
                          q.marginPct < 9 ? 'text-[#C51E27]' : 'text-[#15803D]'
                        }`}
                      >
                        {q.marginPct}%
                      </td>
                    )}
                    <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-[#333333]">
                      {formatPkr(q.totalPkr, true)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewQuote(q)}
                          className="rounded-lg p-1.5 text-[#808080] hover:bg-[#F2F3F6] hover:text-[#333333]"
                          title="Preview PDF"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        {q.status === 'Draft' && (
                          <button
                            type="button"
                            onClick={() => sendQuotation(q.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#333333] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#F58220]"
                          >
                            <Send className="h-3 w-3" /> Send
                          </button>
                        )}
                        {(q.status === 'Sent' || q.status === 'Viewed') && (
                          <button
                            type="button"
                            onClick={() => acceptQuotation(q.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-90"
                          >
                            <Check className="h-3 w-3" /> Accept
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'approvals' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          {pendingApprovals.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#9A9FA8]">No pending approvals</div>
          ) : (
            <div className="divide-y divide-[#F0F1F4]">
              {pendingApprovals.map((q) => (
                <div key={q.id} className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-center gap-3 text-xs">
                    <Avatar name={q.leadName} tone="brand" />
                    <div>
                      <div className="font-semibold text-[#333333]">
                        {q.leadName} <span className="ml-1 font-mono text-[#808080]">{q.id} v{q.version}</span>
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#595959]">
                        {formatPkr(q.totalPkr, true)} · {q.discountPct}% discount
                        {canViewMargins && ` · ${q.marginPct}% margin`}
                      </div>
                    </div>
                  </div>
                  {canApproveDiscounts ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        value={approvalNote}
                        onChange={(e) => setApprovalNote(e.target.value)}
                        placeholder="Note..."
                        className="rounded-lg border border-[#DDE0E6] px-2.5 py-1.5 text-xs focus:border-[#F58220] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          decideQuotationApproval(q.id, 'Approve', approvalNote);
                          setApprovalNote('');
                        }}
                        className="rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          decideQuotationApproval(q.id, 'Reject', approvalNote);
                          setApprovalNote('');
                        }}
                        className="rounded-lg border border-[#C51E27] px-3 py-1.5 text-xs font-semibold text-[#C51E27] hover:bg-[#FFF5F5]"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-[#9A9FA8]">Manager required</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'pricelists' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Item</th>
                  <th className="px-3 py-3 font-medium">Category</th>
                  <th className="px-3 py-3 text-right font-medium">Domestic</th>
                  <th className="px-3 py-3 text-right font-medium">Commercial</th>
                  <th className="px-3 py-3 text-right font-medium">Industrial</th>
                  <th className="px-3 py-3 text-right font-medium">Floor</th>
                  {canViewMargins && <th className="px-5 py-3 text-right font-medium">Cost</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {PRICE_LIST.map((p) => (
                  <tr key={p.code} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3">
                      <div className="font-semibold text-[#333333]">{p.name}</div>
                      <div className="font-mono text-[10px] text-[#9A9FA8]">{p.code}</div>
                    </td>
                    <td className="px-3 py-3 text-[#595959]">{p.category}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#333333]">{formatPkr(p.prices.Domestic)}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#333333]">{formatPkr(p.prices.Commercial)}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#333333]">{formatPkr(p.prices.Industrial)}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#B45309]">{formatPkr(p.minPricePkr)}</td>
                    {canViewMargins && (
                      <td className="px-5 py-3 text-right font-mono tabular-nums text-[#808080]">{formatPkr(p.avgCostPkr)}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quote Builder Pop-up Modal */}
      <PopupModal
        open={builderOpen}
        onClose={() => setBuilderOpen(false)}
        title="New Quotation"
        subtitle={`${listKey} price list`}
        size="xl"
      >
        <form onSubmit={handleCreateQuote} className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLS}>Lead</label>
                <select value={leadId} onChange={(e) => setLeadId(e.target.value)} className={INPUT_CLS}>
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.id} · {l.name} ({l.city})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={LABEL_CLS}>Payment Terms</label>
                <select value={termTemplate} onChange={(e) => setTermTemplate(e.target.value)} className={INPUT_CLS}>
                  {PAYMENT_TERM_TEMPLATES.map((t) => (
                    <option key={t.name} value={t.name}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2">
              <select value={selectedSku} onChange={(e) => setSelectedSku(e.target.value)} className={`${INPUT_CLS} flex-1`}>
                {PRICE_LIST.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} · {p.name} ({formatPkr(p.prices[listKey])})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddLine}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#333333] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#F58220]"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[#E6E8EC]">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#F0F1F4] bg-[#F9FAFB] text-[#808080]">
                    <th className="px-3 py-2.5 font-medium">Item</th>
                    <th className="w-20 px-2 py-2.5 font-medium">Qty</th>
                    <th className="px-3 py-2.5 text-right font-medium">Unit</th>
                    <th className="px-3 py-2.5 text-right font-medium">Total</th>
                    <th className="w-8 px-2 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F1F4]">
                  {lines.map((line) => (
                    <tr key={line.itemCode}>
                      <td className="px-3 py-2.5">
                        <div className="font-medium text-[#333333]">{line.itemName}</div>
                        <div className="font-mono text-[10px] text-[#9A9FA8]">{line.itemCode}</div>
                      </td>
                      <td className="px-2 py-2.5">
                        <input
                          type="number"
                          min={1}
                          value={line.qty}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((l) =>
                                l.itemCode === line.itemCode
                                  ? { ...l, qty: Math.max(1, Number(e.target.value) || 1) }
                                  : l
                              )
                            )
                          }
                          className="w-16 rounded-lg border border-[#DDE0E6] px-2 py-1 font-mono text-xs"
                        />
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[#595959]">
                        <span className="inline-flex items-center gap-1">
                          <Lock className="h-2.5 w-2.5 text-[#9A9FA8]" />
                          {formatPkr(line.unitPricePkr)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-semibold tabular-nums text-[#333333]">
                        {formatPkr(line.qty * line.unitPricePkr)}
                      </td>
                      <td className="px-2 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setLines((prev) => prev.filter((l) => l.itemCode !== line.itemCode))}
                          className="text-[#9A9FA8] hover:text-[#C51E27]"
                          aria-label="Remove"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 self-start rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] p-4 lg:col-span-4">
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#808080]">Subtotal</dt>
                <dd className="font-mono tabular-nums text-[#333333]">{formatPkr(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#808080]">Discount % (max {userLimit}%)</dt>
                <dd>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="25"
                    value={discountPct}
                    onChange={(e) => setDiscountPct(e.target.value)}
                    className="w-16 rounded-lg border border-[#DDE0E6] bg-white px-2 py-1 text-right font-mono text-xs"
                  />
                </dd>
              </div>
              {canViewMargins && (
                <div className="flex justify-between border-t border-[#E6E8EC] pt-2.5">
                  <dt className="text-[#808080]">Margin</dt>
                  <dd className={`font-mono font-semibold ${Number(marginPct) < 9 ? 'text-[#C51E27]' : 'text-[#15803D]'}`}>
                    {marginPct}%
                  </dd>
                </div>
              )}
              <div className="flex justify-between border-t border-[#E6E8EC] pt-3 text-sm font-bold text-[#333333]">
                <dt>Total</dt>
                <dd className="font-mono tabular-nums">{formatPkr(total)}</dd>
              </div>
            </dl>

            {exceedsLimit && (
              <div className="rounded-lg border border-[#F58220]/35 bg-[#FFF8F2] p-2.5 text-[11px] font-medium text-[#B45309]">
                Routes to approval queue ({discNum}% &gt; {userLimit}%)
              </div>
            )}

            <button
              type="submit"
              className="delta-gradient-brand w-full rounded-lg px-4 py-2.5 text-xs font-semibold text-white"
            >
              {exceedsLimit ? 'Submit for Approval' : 'Save Draft'}
            </button>
          </div>
        </form>
      </PopupModal>

      {/* Branded PDF Preview Pop-up Modal */}
      <PopupModal
        open={Boolean(previewQuote)}
        onClose={() => setPreviewQuote(null)}
        title={previewQuote ? `${previewQuote.id} · v${previewQuote.version}` : ''}
        subtitle={previewQuote?.leadName}
        size="lg"
        headerAction={
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE0E6] px-3 py-1.5 text-xs font-semibold text-[#333333] hover:bg-[#F5F6F8]"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
        }
      >
        {previewQuote && (
          <div className="space-y-5">
            <div className="flex items-start justify-between border-b-2 border-[#F58220] pb-4">
              <img src={DELTA_LOGO_URL} alt="Delta Solar" className="h-14 w-auto object-contain" referrerPolicy="no-referrer" />
              <div className="text-right text-xs">
                <div className="font-display text-base font-bold text-[#333333]">QUOTATION</div>
                <div className="font-mono font-semibold text-[#C51E27]">
                  {previewQuote.id} · v{previewQuote.version}
                </div>
                <div className="text-[#808080]">Valid {previewQuote.validUntil}</div>
              </div>
            </div>

            <div className="flex justify-between text-xs">
              <div>
                <div className="text-[#808080]">Client</div>
                <div className="mt-0.5 text-sm font-bold text-[#333333]">{previewQuote.leadName}</div>
                <div className="text-[#595959]">{previewQuote.city} · {previewQuote.customerType}</div>
              </div>
              <div className="text-right">
                <div className="text-[#808080]">Advisor</div>
                <div className="mt-0.5 font-semibold text-[#333333]">{previewQuote.owner}</div>
              </div>
            </div>

            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-[#333333] bg-[#F9FAFB]">
                  <th className="px-3 py-2 font-semibold">Item</th>
                  <th className="px-2 py-2 text-right font-semibold">Qty</th>
                  <th className="px-3 py-2 text-right font-semibold">Unit</th>
                  <th className="px-3 py-2 text-right font-semibold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {previewQuote.lines.map((l) => (
                  <tr key={l.itemCode}>
                    <td className="px-3 py-2.5 text-[#333333]">{l.itemName}</td>
                    <td className="px-2 py-2.5 text-right font-mono">{l.qty}</td>
                    <td className="px-3 py-2.5 text-right font-mono">{formatPkr(l.unitPricePkr)}</td>
                    <td className="px-3 py-2.5 text-right font-mono font-semibold">{formatPkr(l.qty * l.unitPricePkr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end">
              <dl className="w-60 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#808080]">Subtotal</dt>
                  <dd className="font-mono">{formatPkr(previewQuote.subtotalPkr)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#808080]">Discount ({previewQuote.discountPct}%)</dt>
                  <dd className="font-mono text-[#15803D]">-{formatPkr(previewQuote.subtotalPkr - previewQuote.totalPkr)}</dd>
                </div>
                <div className="flex justify-between border-t border-[#333333] pt-2 text-sm font-bold text-[#333333]">
                  <dt>Total</dt>
                  <dd className="font-mono">{formatPkr(previewQuote.totalPkr)}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg border border-[#E6E8EC] bg-[#F9FAFB] px-3.5 py-2.5 text-xs text-[#595959]">
              <strong className="text-[#333333]">Terms:</strong> {previewQuote.termTemplate}
            </div>
          </div>
        )}
      </PopupModal>
    </div>
  );
};
