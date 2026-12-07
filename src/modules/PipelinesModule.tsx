import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, Columns3, List, Plus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { PIPELINE_STAGES, formatPkr } from '../data/seed';
import type { Lead, PipelineType, Temperature } from '../types/crm';
import { Avatar, INPUT_CLS, KpiCard, LABEL_CLS, PopupModal, StatusDot } from '../components/ui/CrmUi';
import { NewEnquiryModal } from '../components/NewEnquiryModal';

const PIPELINES: PipelineType[] = ['Domestic', 'Commercial', 'Industrial', 'Upsell', 'BESS'];

export const PipelinesModule: React.FC = () => {
  const { leads, effectiveCity, openLeadWorkspace, moveLeadStage, canApproveDiscounts, rules } = useCrm();
  const [selectedPipeline, setSelectedPipeline] = useState<PipelineType>('Domestic');
  const [tempFilter, setTempFilter] = useState<Temperature | 'All'>('All');
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [newOpen, setNewOpen] = useState(false);

  const [transitionModal, setTransitionModal] = useState<{
    lead: Lead;
    targetStage: string;
    lossReason: string;
    note: string;
    exceptionApproved: boolean;
    error?: string;
  } | null>(null);

  const stages = PIPELINE_STAGES[selectedPipeline];

  const scopedLeads = useMemo(() => {
    return leads.filter((l) => {
      if (l.pipeline !== selectedPipeline) return false;
      if (effectiveCity !== 'All' && l.city !== effectiveCity) return false;
      if (tempFilter !== 'All' && l.temperature !== tempFilter) return false;
      return true;
    });
  }, [leads, selectedPipeline, effectiveCity, tempFilter]);

  const countsByPipeline = useMemo(() => {
    const map: Record<PipelineType, number> = { Domestic: 0, Commercial: 0, Industrial: 0, Upsell: 0, BESS: 0 };
    for (const l of leads) {
      if (effectiveCity === 'All' || l.city === effectiveCity) map[l.pipeline] += 1;
    }
    return map;
  }, [leads, effectiveCity]);

  const openDeals = scopedLeads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost');
  const totalVal = openDeals.reduce((s, l) => s + l.estimatedValuePkr, 0);
  const totalKw = openDeals.reduce((s, l) => s + l.systemKw, 0);
  const hotCount = openDeals.filter((l) => l.temperature === 'Hot').length;
  const staleCount = openDeals.filter((l) => l.lastActivityDaysAgo >= rules.staleOwnerDays).length;

  const handleConfirmMove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transitionModal) return;
    const res = moveLeadStage(transitionModal.lead.id, transitionModal.targetStage, {
      lossReason: transitionModal.lossReason,
      note: transitionModal.note,
      exceptionApproved: transitionModal.exceptionApproved,
    });
    if (!res.ok) {
      setTransitionModal((prev) => (prev ? { ...prev, error: res.error } : null));
      return;
    }
    setTransitionModal(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Pipelines
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={tempFilter}
            onChange={(e) => setTempFilter(e.target.value as Temperature | 'All')}
            aria-label="Filter by temperature"
            className="rounded-lg border border-[#DDE0E6] bg-white px-3 py-1.5 text-xs font-medium text-[#333333] focus:border-[#F58220] focus:outline-none"
          >
            <option value="All">All temps</option>
            <option value="Hot">Hot</option>
            <option value="Warm">Warm</option>
            <option value="Cold">Cold</option>
          </select>

          <div className="inline-flex rounded-lg border border-[#DDE0E6] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`rounded-md p-1.5 ${viewMode === 'board' ? 'bg-[#333333] text-white' : 'text-[#808080] hover:text-[#333333]'}`}
              aria-label="Board view"
            >
              <Columns3 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`rounded-md p-1.5 ${viewMode === 'table' ? 'bg-[#333333] text-white' : 'text-[#808080] hover:text-[#333333]'}`}
              aria-label="Table view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            New Deal
          </button>
        </div>
      </div>

      {/* Pipeline Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E6E8EC]">
        {PIPELINES.map((p) => {
          const active = p === selectedPipeline;
          return (
            <button
              key={p}
              type="button"
              onClick={() => setSelectedPipeline(p)}
              className={`relative px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active ? 'text-[#333333]' : 'text-[#808080] hover:text-[#333333]'
              }`}
            >
              <span>{p}</span>
              <span className={`ml-1.5 font-mono text-xs tabular-nums ${active ? 'text-[#F58220]' : 'text-[#9A9FA8]'}`}>
                {countsByPipeline[p]}
              </span>
              {active && <span className="absolute inset-x-0 bottom-0 h-0.5 delta-gradient-brand" />}
            </button>
          );
        })}
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Value" value={formatPkr(totalVal, true)} meta={`${openDeals.length} open`} />
        <KpiCard label="Capacity" value={<>{totalKw} <span className="text-sm font-medium text-[#808080]">kW</span></>} />
        <KpiCard label="Hot" value={hotCount} />
        <KpiCard label="Stale" value={staleCount} />
      </div>

      {viewMode === 'board' ? (
        <div className="flex gap-3.5 overflow-x-auto pb-3">
          {stages.map((stage) => {
            const items = scopedLeads.filter((l) => l.stage === stage);
            const colTotal = items.reduce((s, l) => s + l.estimatedValuePkr, 0);
            const stageIndex = stages.indexOf(stage);
            const nextStage =
              stage !== 'Won' && stage !== 'Lost' && stageIndex < stages.length - 1
                ? stages[stageIndex + 1]
                : null;

            return (
              <div
                key={stage}
                className="flex w-68 shrink-0 flex-col rounded-xl border border-[#E6E8EC] bg-[#F2F3F6]/60"
              >
                <div className="rounded-t-xl border-b border-[#E6E8EC] bg-white px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-[#333333]">{stage}</span>
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-[#808080]">
                      {items.length}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] tabular-nums text-[#9A9FA8]">
                    {colTotal > 0 ? formatPkr(colTotal, true) : '—'}
                  </div>
                </div>

                <div className="flex-1 space-y-2.5 p-2.5">
                  {items.length === 0 ? (
                    <div className="py-8 text-center text-[11px] text-[#9A9FA8]">Empty</div>
                  ) : (
                    items.map((lead) => {
                      const isStale =
                        lead.stage !== 'Won' &&
                        lead.stage !== 'Lost' &&
                        lead.lastActivityDaysAgo >= rules.staleOwnerDays;
                      return (
                        <div
                          key={lead.id}
                          className="rounded-xl border border-[#E6E8EC] bg-white p-3.5 transition-colors hover:border-[#CFD3DA]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => openLeadWorkspace(lead.id)}
                              className="truncate text-left text-xs font-semibold text-[#333333] hover:text-[#F58220]"
                            >
                              {lead.name}
                            </button>
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${
                                lead.temperature === 'Hot'
                                  ? 'bg-[#C51E27]'
                                  : lead.temperature === 'Warm'
                                  ? 'bg-[#F58220]'
                                  : 'bg-[#CFD3DA]'
                              }`}
                              title={lead.temperature}
                            />
                          </div>

                          <div className="mt-1.5 flex items-baseline justify-between font-mono text-xs tabular-nums">
                            <span className="font-semibold text-[#333333]">
                              {formatPkr(lead.estimatedValuePkr, true)}
                            </span>
                            <span className="text-[11px] text-[#808080]">{lead.systemKw} kW</span>
                          </div>

                          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#808080]">
                            <span className="truncate">{lead.city} · {lead.owner.split(' ')[0]}</span>
                            {isStale && (
                              <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold text-[#C51E27]">
                                <AlertTriangle className="h-3 w-3" /> {lead.lastActivityDaysAgo}d
                              </span>
                            )}
                          </div>

                          {nextStage && (
                            <div className="mt-2.5 flex items-center justify-between border-t border-[#F0F1F4] pt-2 text-[11px]">
                              <button
                                type="button"
                                onClick={() => openLeadWorkspace(lead.id)}
                                className="text-[#808080] hover:text-[#333333]"
                              >
                                Open
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setTransitionModal({
                                    lead,
                                    targetStage: nextStage,
                                    lossReason: '',
                                    note: '',
                                    exceptionApproved: false,
                                  })
                                }
                                className="inline-flex items-center gap-1 font-semibold text-[#F58220] hover:text-[#C51E27]"
                              >
                                Move <ArrowRight className="h-3 w-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Deal</th>
                  <th className="px-3 py-3 font-medium">City</th>
                  <th className="px-3 py-3 font-medium">Stage</th>
                  <th className="px-3 py-3 font-medium">Temp</th>
                  <th className="px-3 py-3 font-medium">Owner</th>
                  <th className="px-3 py-3 text-right font-medium">Value</th>
                  <th className="px-5 py-3 text-right font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {scopedLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => openLeadWorkspace(lead.id)}
                        className="flex items-center gap-3 text-left"
                      >
                        <Avatar name={lead.name} />
                        <div>
                          <div className="font-semibold text-[#333333] hover:text-[#F58220]">{lead.name}</div>
                          <div className="font-mono text-[11px] text-[#808080]">
                            {lead.id} · {lead.systemKw} kW
                          </div>
                        </div>
                      </button>
                    </td>
                    <td className="px-3 py-3 text-[#595959]">{lead.city}</td>
                    <td className="px-3 py-3 font-medium text-[#333333]">{lead.stage}</td>
                    <td className="px-3 py-3">
                      <StatusDot
                        label={lead.temperature}
                        tone={lead.temperature === 'Hot' ? 'red' : lead.temperature === 'Warm' ? 'orange' : 'gray'}
                      />
                    </td>
                    <td className="px-3 py-3 text-[#595959]">{lead.owner}</td>
                    <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-[#333333]">
                      {formatPkr(lead.estimatedValuePkr, true)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setTransitionModal({
                            lead,
                            targetStage: lead.stage,
                            lossReason: '',
                            note: '',
                            exceptionApproved: false,
                          })
                        }
                        className="font-semibold text-[#F58220] hover:text-[#C51E27]"
                      >
                        Move
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stage Transition Pop-up Modal */}
      <PopupModal
        open={Boolean(transitionModal)}
        onClose={() => setTransitionModal(null)}
        title={transitionModal ? transitionModal.lead.name : ''}
        subtitle={transitionModal ? `${transitionModal.lead.id} · ${transitionModal.lead.stage}` : undefined}
        size="sm"
      >
        {transitionModal && (
          <form onSubmit={handleConfirmMove} className="space-y-4">
            <div>
              <label className={LABEL_CLS}>Target Stage</label>
              <select
                value={transitionModal.targetStage}
                onChange={(e) =>
                  setTransitionModal((prev) =>
                    prev ? { ...prev, targetStage: e.target.value, error: undefined } : null
                  )
                }
                className={INPUT_CLS}
              >
                {stages.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {transitionModal.targetStage === 'Lost' && (
              <div>
                <label className={LABEL_CLS}>Loss Reason *</label>
                <select
                  value={transitionModal.lossReason}
                  onChange={(e) =>
                    setTransitionModal((prev) =>
                      prev ? { ...prev, lossReason: e.target.value, error: undefined } : null
                    )
                  }
                  className={INPUT_CLS}
                >
                  <option value="">Select reason...</option>
                  <option value="Price higher than competitor">Price higher than competitor</option>
                  <option value="Budget postponed">Budget postponed</option>
                  <option value="Financing rejected">Financing rejected</option>
                  <option value="Roof shading / technical constraint">Roof shading / technical constraint</option>
                  <option value="Unresponsive after follow-ups">Unresponsive after follow-ups</option>
                </select>
              </div>
            )}

            {transitionModal.targetStage === 'Won' && transitionModal.lead.advancePaidPkr <= 0 && (
              <div className="rounded-xl border border-[#F58220]/35 bg-[#FFF8F2] p-3.5 text-xs text-[#333333]">
                <p className="font-semibold">Advance payment required</p>
                {canApproveDiscounts && (
                  <label className="mt-2 flex items-center gap-2 text-[#595959]">
                    <input
                      type="checkbox"
                      checked={transitionModal.exceptionApproved}
                      onChange={(e) =>
                        setTransitionModal((prev) =>
                          prev ? { ...prev, exceptionApproved: e.target.checked, error: undefined } : null
                        )
                      }
                    />
                    Approve manager exception
                  </label>
                )}
              </div>
            )}

            <div>
              <label className={LABEL_CLS}>Note</label>
              <input
                value={transitionModal.note}
                onChange={(e) =>
                  setTransitionModal((prev) => (prev ? { ...prev, note: e.target.value } : null))
                }
                placeholder="Optional note..."
                className={INPUT_CLS}
              />
            </div>

            {transitionModal.error && (
              <p className="text-xs font-medium text-[#C51E27]">{transitionModal.error}</p>
            )}

            <div className="flex justify-end gap-2 border-t border-[#F0F1F4] pt-4">
              <button
                type="button"
                onClick={() => setTransitionModal(null)}
                className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959] hover:bg-[#F5F6F8]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="delta-gradient-brand rounded-lg px-4 py-2 text-xs font-semibold text-white"
              >
                Confirm
              </button>
            </div>
          </form>
        )}
      </PopupModal>

      <NewEnquiryModal open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  );
};
