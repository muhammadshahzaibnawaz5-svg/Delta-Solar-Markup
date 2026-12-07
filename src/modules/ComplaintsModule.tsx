import React, { useMemo, useState } from 'react';
import { PackageCheck, Pause, Play, Plus, ShieldAlert } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatPkr } from '../data/seed';
import type { ComplaintTicket, IntakeChannel, TicketCategory, TicketPriority, TicketStage } from '../types/crm';
import {
  Avatar,
  INPUT_CLS,
  KpiCard,
  LABEL_CLS,
  PopupModal,
  SlideDrawer,
  StatusDot,
} from '../components/ui/CrmUi';

const TICKET_STAGES: TicketStage[] = [
  'New',
  'Assigned',
  'Visit scheduled',
  'Under inspection',
  'Waiting for part',
  'Resolved',
  'Closed',
];

const CATEGORIES: TicketCategory[] = [
  'Inverter',
  'Panels',
  'Battery',
  'Net-metering',
  'Billing',
  'Monitoring',
  'Cleaning',
  'Other',
];

export const ComplaintsModule: React.FC = () => {
  const {
    tickets,
    customers,
    inventory,
    effectiveCity,
    createTicket,
    updateTicketStage,
    toggleTicketSlaPause,
    issuePartToTicket,
  } = useCrm();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  const [custSearch, setCustSearch] = useState('');
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '');
  const [channel, setChannel] = useState<IntakeChannel>('WhatsApp');
  const [category, setCategory] = useState<TicketCategory>('Inverter');
  const [customCategoryLabel, setCustomCategoryLabel] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('High');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const [partSku, setPartSku] = useState(inventory[5]?.sku ?? inventory[0].sku);
  const [partQty, setPartQty] = useState('1');
  const [partError, setPartError] = useState('');

  const scoped = useMemo(
    () => tickets.filter((t) => effectiveCity === 'All' || t.city === effectiveCity),
    [tickets, effectiveCity]
  );

  const activeTicket: ComplaintTicket | null =
    tickets.find((t) => t.id === selectedId) ?? null;

  const matchedCustomers = useMemo(() => {
    const q = custSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
    );
  }, [customers, custSearch]);

  const selectedCustomer = customers.find((c) => c.id === customerId);

  const openCount = scoped.filter((t) => t.stage !== 'Closed').length;
  const breachedCount = scoped.filter(
    (t) => !t.slaPaused && t.slaElapsedHours >= t.slaTargetHours && t.stage !== 'Closed' && t.stage !== 'Resolved'
  ).length;
  const pausedCount = scoped.filter((t) => t.slaPaused).length;
  const partsCount = scoped.reduce((s, t) => s + t.partsIssued.length, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || !description.trim()) {
      setFormError('Customer and description are required.');
      return;
    }
    if (category === 'Other' && !customCategoryLabel.trim()) {
      setFormError('Custom label is required.');
      return;
    }
    const created = createTicket({
      customerId,
      channel,
      category,
      customCategoryLabel,
      priority,
      description,
    });
    setShowNew(false);
    setSelectedId(created.id);
    setDescription('');
    setCustomCategoryLabel('');
    setFormError('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Tickets
        </h1>
        <button
          type="button"
          onClick={() => setShowNew(true)}
          className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          New Ticket
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Open"
          value={openCount}
          spark={{ id: 'cm-op', data: [7, 6, 8, 5, 6, 5, openCount], color: '#C51E27' }}
        />
        <KpiCard label="Breached" value={breachedCount} />
        <KpiCard label="Paused" value={pausedCount} />
        <KpiCard label="Parts" value={partsCount} />
      </div>

      {/* Tickets Table */}
      <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#F0F1F4] text-[#808080]">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-3 py-3 font-medium">Category</th>
                <th className="px-3 py-3 font-medium">Priority</th>
                <th className="px-3 py-3 font-medium">Stage</th>
                <th className="px-3 py-3 font-medium">Engineer</th>
                <th className="px-5 py-3 text-right font-medium">SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F1F4]">
              {scoped.map((t) => {
                const pct = Math.min(100, Math.round((t.slaElapsedHours / t.slaTargetHours) * 100));
                const breached = !t.slaPaused && t.slaElapsedHours >= t.slaTargetHours && t.stage !== 'Closed' && t.stage !== 'Resolved';
                return (
                  <tr
                    key={t.id}
                    onClick={() => {
                      setSelectedId(t.id);
                      setPartError('');
                    }}
                    className="cursor-pointer transition-colors hover:bg-[#F9FAFB]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={t.customerName} tone={breached ? 'brand' : 'neutral'} />
                        <div>
                          <div className="font-semibold text-[#333333]">{t.customerName}</div>
                          <div className="font-mono text-[11px] text-[#808080]">
                            {t.id} · {t.city}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-[#595959]">
                      {t.category}
                      {t.customCategoryLabel ? ` (${t.customCategoryLabel})` : ''}
                    </td>
                    <td className="px-3 py-3.5">
                      <StatusDot
                        label={t.priority}
                        tone={t.priority === 'Critical' ? 'red' : t.priority === 'High' ? 'orange' : 'gray'}
                      />
                    </td>
                    <td className="px-3 py-3.5 font-medium text-[#333333]">{t.stage}</td>
                    <td className="px-3 py-3.5 text-[#595959]">{t.assignedEngineer}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex flex-col items-end gap-1">
                        <span
                          className={`font-mono text-[11px] font-semibold tabular-nums ${
                            t.slaPaused
                              ? 'text-[#808080]'
                              : breached
                              ? 'text-[#C51E27]'
                              : pct >= 75
                              ? 'text-[#B45309]'
                              : 'text-[#15803D]'
                          }`}
                        >
                          {t.slaPaused ? 'Paused' : `${t.slaElapsedHours}h / ${t.slaTargetHours}h`}
                        </span>
                        <div className="h-1 w-20 overflow-hidden rounded-full bg-[#ECEEF2]">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: t.slaPaused
                                ? '#9A9FA8'
                                : breached
                                ? '#C51E27'
                                : pct >= 75
                                ? '#F58220'
                                : '#15803D',
                            }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Detail Slide-Over Pop-up */}
      <SlideDrawer
        open={Boolean(activeTicket)}
        onClose={() => setSelectedId(null)}
        title={activeTicket?.customerName ?? ''}
        subtitle={
          activeTicket
            ? `${activeTicket.id} · ${activeTicket.city} · ${activeTicket.category} · ${activeTicket.warrantyStatus}`
            : undefined
        }
        size="lg"
        headerAction={
          activeTicket && (
            <button
              type="button"
              onClick={() =>
                toggleTicketSlaPause(
                  activeTicket.id,
                  activeTicket.slaPaused ? 'Customer replied / part arrived' : 'Waiting for customer / access'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE0E6] bg-white px-3 py-1.5 text-xs font-semibold text-[#333333] hover:bg-[#F5F6F8]"
            >
              {activeTicket.slaPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 text-[#15803D]" /> Resume
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#B45309]" /> Pause SLA
                </>
              )}
            </button>
          )
        }
      >
        {activeTicket && (
          <div className="space-y-6 text-xs">
            {!activeTicket.slaPaused &&
              activeTicket.slaElapsedHours >= activeTicket.slaTargetHours &&
              activeTicket.stage !== 'Closed' && (
                <div className="flex items-center gap-2 rounded-xl border border-[#C51E27]/25 bg-[#FFF5F5] px-4 py-2.5 font-medium text-[#C51E27]">
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  SLA Breached ({activeTicket.slaElapsedHours}h / {activeTicket.slaTargetHours}h)
                </div>
              )}

            <p className="rounded-xl border border-[#F0F1F4] bg-[#F9FAFB] p-4 text-sm text-[#333333]">
              {activeTicket.description}
            </p>

            <div>
              <div className="mb-2 text-[11px] font-semibold text-[#808080]">Stage</div>
              <div className="flex flex-wrap gap-1.5">
                {TICKET_STAGES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateTicketStage(activeTicket.id, st)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      activeTicket.stage === st
                        ? 'delta-gradient-brand text-white'
                        : 'bg-[#F2F3F6] text-[#595959] hover:bg-[#E6E8EC]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] p-4">
              <div className="flex items-center gap-2 font-semibold text-[#333333]">
                <PackageCheck className="h-4 w-4 text-[#F58220]" />
                Issue Part ({activeTicket.city})
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={partSku}
                  onChange={(e) => {
                    setPartSku(e.target.value);
                    setPartError('');
                  }}
                  className={`${INPUT_CLS} flex-1`}
                >
                  {inventory.map((i) => {
                    const avail = i.stock[activeTicket.city] - i.reserved[activeTicket.city];
                    return (
                      <option key={i.sku} value={i.sku}>
                        {i.sku} · {i.name} ({avail} avail)
                      </option>
                    );
                  })}
                </select>
                <input
                  type="number"
                  min={1}
                  value={partQty}
                  onChange={(e) => {
                    setPartQty(e.target.value);
                    setPartError('');
                  }}
                  className="w-16 rounded-lg border border-[#DDE0E6] bg-white px-2 py-2 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const res = issuePartToTicket(activeTicket.id, partSku, Number(partQty) || 1);
                    setPartError(res.ok ? '' : res.error ?? '');
                  }}
                  className="rounded-lg bg-[#333333] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#F58220]"
                >
                  Issue
                </button>
              </div>
              {partError && <p className="font-medium text-[#C51E27]">{partError}</p>}

              {activeTicket.partsIssued.length > 0 && (
                <ul className="divide-y divide-[#E6E8EC] pt-1">
                  {activeTicket.partsIssued.map((p, idx) => (
                    <li key={idx} className="flex justify-between py-2">
                      <span>
                        <span className="font-mono font-semibold">{p.sku}</span> × {p.qty} · {p.name}
                      </span>
                      <span className="font-mono text-[#333333]">{formatPkr(p.costPkr)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#333333]">SLA Log</h3>
              {activeTicket.slaPauseLog.length === 0 ? (
                <p className="mt-2 text-[#9A9FA8]">No pause events</p>
              ) : (
                <ul className="mt-2 divide-y divide-[#F0F1F4]">
                  {activeTicket.slaPauseLog.map((log, i) => (
                    <li key={i} className="flex justify-between py-2">
                      <span>
                        <strong className={log.action === 'Paused' ? 'text-[#B45309]' : 'text-[#15803D]'}>
                          {log.action}
                        </strong>{' '}
                        · {log.reason}
                      </span>
                      <span className="font-mono text-[11px] text-[#9A9FA8]">{log.at}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </SlideDrawer>

      {/* New Ticket Pop-up Modal */}
      <PopupModal open={showNew} onClose={() => setShowNew(false)} title="New Complaint Ticket" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className={LABEL_CLS}>Customer *</label>
            <input
              value={custSearch}
              onChange={(e) => setCustSearch(e.target.value)}
              placeholder="Filter name or phone..."
              className={`${INPUT_CLS} mb-2`}
            />
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className={INPUT_CLS}>
              {matchedCustomers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone}) · {c.city}
                </option>
              ))}
            </select>
            {selectedCustomer && (
              <div className="mt-2 flex items-center justify-between rounded-lg bg-[#F9FAFB] px-3 py-2 font-mono text-[11px] text-[#595959]">
                <span>{selectedCustomer.systemKw} kW · {selectedCustomer.warrantyStatus}</span>
                <span>{selectedCustomer.pastTickets} past</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={LABEL_CLS}>Channel</label>
              <select value={channel} onChange={(e) => setChannel(e.target.value as IntakeChannel)} className={INPUT_CLS}>
                <option>WhatsApp</option>
                <option>Phone Call</option>
                <option>Walk-in</option>
                <option>Meta Facebook</option>
                <option>TikTok</option>
                <option>Dealer</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Category *</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)} className={INPUT_CLS}>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>Priority *</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)} className={INPUT_CLS}>
                <option>Critical</option>
                <option>High</option>
                <option>Normal</option>
              </select>
            </div>
          </div>

          {category === 'Other' && (
            <div>
              <label className={LABEL_CLS}>Custom Category *</label>
              <input
                value={customCategoryLabel}
                onChange={(e) => setCustomCategoryLabel(e.target.value)}
                placeholder="Specify category"
                className={INPUT_CLS}
              />
            </div>
          )}

          <div>
            <label className={LABEL_CLS}>Description *</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Fault code or symptoms..."
              className={INPUT_CLS}
            />
          </div>

          {formError && <p className="text-xs font-medium text-[#C51E27]">{formError}</p>}

          <div className="flex justify-end gap-2 border-t border-[#F0F1F4] pt-4">
            <button
              type="button"
              onClick={() => setShowNew(false)}
              className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="delta-gradient-brand rounded-lg px-4 py-2 text-xs font-semibold text-white"
            >
              Create Ticket
            </button>
          </div>
        </form>
      </PopupModal>
    </div>
  );
};
