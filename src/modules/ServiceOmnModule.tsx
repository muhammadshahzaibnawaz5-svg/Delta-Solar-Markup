import React, { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatPkr } from '../data/seed';
import type { OmnStage } from '../types/crm';
import { Avatar, KpiCard, PopupModal } from '../components/ui/CrmUi';

const OMN_STAGES: OmnStage[] = [
  'Inspection Scheduled',
  'On-Site Inspection',
  'Maintenance',
  'Performance Verified',
  'Closed',
];

export const ServiceOmnModule: React.FC = () => {
  const {
    omnOrders,
    effectiveCity,
    advanceOmnStage,
    createUpsellLeadFromCustomer,
    openLeadWorkspace,
  } = useCrm();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const scoped = omnOrders.filter((o) => effectiveCity === 'All' || o.city === effectiveCity);
  const active = omnOrders.find((o) => o.id === selectedId) ?? null;

  const totalFees = scoped.reduce((s, o) => s + o.feePkr, 0);
  const verified = scoped.filter((o) => o.postYieldKwh !== null).length;
  const upsells = scoped.filter((o) => o.linkedUpsellLeadId).length;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
        Service
      </h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Orders" value={scoped.length} />
        <KpiCard label="Verified" value={`${verified}/${scoped.length}`} />
        <KpiCard label="Fees" value={formatPkr(totalFees, true)} />
        <KpiCard label="Upsells" value={upsells} />
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#F0F1F4] text-[#808080]">
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-3 py-3 font-medium">Engineer</th>
                <th className="px-3 py-3 font-medium">Stage</th>
                <th className="px-3 py-3 text-right font-medium">Yield</th>
                <th className="px-5 py-3 text-right font-medium">Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F1F4]">
              {scoped.map((order) => {
                const gain =
                  order.postYieldKwh && order.preYieldKwh > 0
                    ? Math.round(((order.postYieldKwh - order.preYieldKwh) / order.preYieldKwh) * 100)
                    : null;
                return (
                  <tr
                    key={order.id}
                    onClick={() => setSelectedId(order.id)}
                    className="cursor-pointer transition-colors hover:bg-[#F9FAFB]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={order.customerName} />
                        <div>
                          <div className="font-semibold text-[#333333]">{order.customerName}</div>
                          <div className="font-mono text-[11px] text-[#808080]">
                            {order.id} · {order.city} · {order.systemKw} kW
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-[#595959]">
                      <div>{order.engineer}</div>
                      <div className="font-mono text-[11px] text-[#9A9FA8]">{order.scheduledDate}</div>
                    </td>
                    <td className="px-3 py-3.5 font-medium text-[#333333]">{order.stage}</td>
                    <td className="px-3 py-3.5 text-right font-mono tabular-nums">
                      <span className="text-[#808080]">{order.preYieldKwh}</span>
                      <span className="mx-1 text-[#CFD3DA]">→</span>
                      <span className="font-semibold text-[#333333]">
                        {order.postYieldKwh ? `${order.postYieldKwh} kWh` : '—'}
                      </span>
                      {gain !== null && (
                        <span className="ml-1.5 text-[10px] font-semibold text-[#15803D]">+{gain}%</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold tabular-nums text-[#333333]">
                      {formatPkr(order.feePkr)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* OMN Detail Pop-up Modal */}
      <PopupModal
        open={Boolean(active)}
        onClose={() => setSelectedId(null)}
        title={active?.customerName ?? ''}
        subtitle={active ? `${active.id} · ${active.city} · ${active.systemKw} kW` : undefined}
        size="lg"
      >
        {active && (() => {
          const idx = OMN_STAGES.indexOf(active.stage);
          const next = idx < OMN_STAGES.length - 1 ? OMN_STAGES[idx + 1] : null;
          const gain =
            active.postYieldKwh && active.preYieldKwh > 0
              ? Math.round(((active.postYieldKwh - active.preYieldKwh) / active.preYieldKwh) * 100)
              : null;

          return (
            <div className="space-y-5 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] p-3.5">
                  <div className="text-[11px] text-[#808080]">Pre Yield</div>
                  <div className="mt-1 font-mono text-base font-bold text-[#333333]">{active.preYieldKwh} kWh</div>
                </div>
                <div className="rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] p-3.5">
                  <div className="text-[11px] text-[#808080]">Post Yield</div>
                  <div className="mt-1 font-mono text-base font-bold text-[#15803D]">
                    {active.postYieldKwh ? `${active.postYieldKwh} kWh` : 'Pending'}
                    {gain !== null && <span className="ml-1 text-xs">(+{gain}%)</span>}
                  </div>
                </div>
                <div className="rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] p-3.5">
                  <div className="text-[11px] text-[#808080]">Fee</div>
                  <div className="mt-1 font-mono text-base font-bold text-[#333333]">{formatPkr(active.feePkr)}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
                {OMN_STAGES.map((st, sIdx) => (
                  <div
                    key={st}
                    className={`rounded-lg border px-2.5 py-2 text-[11px] font-medium ${
                      sIdx === idx
                        ? 'border-[#F58220] bg-[#FFF8F2] font-semibold text-[#333333]'
                        : sIdx < idx
                        ? 'border-[#E6E8EC] bg-[#F0FDF4] text-[#15803D]'
                        : 'border-[#F0F1F4] bg-[#F9FAFB] text-[#9A9FA8]'
                    }`}
                  >
                    {st}
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-[#F0F1F4] bg-[#F9FAFB] p-4">
                <div className="mb-1 text-[11px] font-semibold text-[#808080]">Findings</div>
                <p className="text-sm text-[#333333]">{active.findings}</p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#F0F1F4] pt-4">
                {active.linkedUpsellLeadId ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(null);
                      openLeadWorkspace(active.linkedUpsellLeadId!);
                    }}
                    className="rounded-lg border border-[#F58220] px-3.5 py-2 font-semibold text-[#F58220] hover:bg-[#FFF8F2]"
                  >
                    Open {active.linkedUpsellLeadId}
                  </button>
                ) : (
                  active.expansionOpportunityKw && (
                    <button
                      type="button"
                      onClick={() => {
                        const id = createUpsellLeadFromCustomer(
                          active.customerId,
                          `${active.expansionOpportunityKw} kW Capacity Expansion`,
                          active.expansionOpportunityKw!,
                          active.id
                        );
                        setSelectedId(null);
                        openLeadWorkspace(id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#333333] px-3.5 py-2 font-semibold text-[#333333] hover:bg-[#333333] hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Upsell ({active.expansionOpportunityKw} kW)
                    </button>
                  )
                )}

                {next && (
                  <button
                    type="button"
                    onClick={() =>
                      advanceOmnStage(
                        active.id,
                        next,
                        next === 'Performance Verified'
                          ? Math.round(active.preYieldKwh * 1.24 * 10) / 10
                          : undefined
                      )
                    }
                    className="delta-gradient-brand inline-flex items-center gap-1 rounded-lg px-4 py-2 font-semibold text-white"
                  >
                    {next} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </PopupModal>
    </div>
  );
};
