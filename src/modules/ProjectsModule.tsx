import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatPkr } from '../data/seed';
import type { ProjectStage } from '../types/crm';
import { Avatar, KpiCard, PopupModal, StatusDot } from '../components/ui/CrmUi';

const STAGES: ProjectStage[] = [
  'Technical Handover',
  'Material Reserved',
  'Dispatched to Site',
  'Installation',
  'Commissioning',
  'Net-Metering',
  'Completed',
];

export const ProjectsModule: React.FC = () => {
  const { projects, effectiveCity, advanceProjectStage, recordProjectAdvance } = useCrm();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const scoped = projects.filter((p) => effectiveCity === 'All' || p.city === effectiveCity);
  const activeProj = projects.find((p) => p.id === selectedId) ?? null;

  const totalKw = scoped.reduce((s, p) => s + p.systemKw, 0);
  const blockedCount = scoped.filter((p) => !p.advanceRecorded).length;
  const totalContract = scoped.reduce((s, p) => s + p.contractTotalPkr, 0);
  const totalPaid = scoped.reduce((s, p) => s + p.paidPkr, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Projects
        </h1>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Sites"
          value={scoped.length}
          meta={`${totalKw} kW`}
          spark={{ id: 'pr-kw', data: [80, 95, 110, 125, 140, 150, totalKw], color: '#333333' }}
        />
        <KpiCard label="Contract" value={formatPkr(totalContract, true)} />
        <KpiCard
          label="Collected"
          value={formatPkr(totalPaid, true)}
          meta={totalContract > 0 ? `${Math.round((totalPaid / totalContract) * 100)}%` : '0%'}
        />
        <KpiCard label="On Hold" value={blockedCount} />
      </div>

      {/* Clean Table */}
      <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#F0F1F4] text-[#808080]">
                <th className="px-5 py-3 font-medium">Site</th>
                <th className="px-3 py-3 font-medium">City</th>
                <th className="px-3 py-3 font-medium">Stage</th>
                <th className="w-40 px-3 py-3 font-medium">Progress</th>
                <th className="px-3 py-3 text-right font-medium">Paid</th>
                <th className="px-5 py-3 text-right font-medium">Advance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F1F4]">
              {scoped.map((proj) => {
                const idx = STAGES.indexOf(proj.stage);
                const pct = Math.round(((idx + 1) / STAGES.length) * 100);
                const paidPct = proj.contractTotalPkr > 0 ? Math.round((proj.paidPkr / proj.contractTotalPkr) * 100) : 0;
                return (
                  <tr
                    key={proj.id}
                    onClick={() => {
                      setSelectedId(proj.id);
                      setErrorMsg('');
                    }}
                    className="cursor-pointer transition-colors hover:bg-[#F9FAFB]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={proj.customerName} />
                        <div>
                          <div className="font-semibold text-[#333333]">{proj.customerName}</div>
                          <div className="font-mono text-[11px] text-[#808080]">
                            {proj.id} · {proj.systemKw} kW {proj.segment}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-[#595959]">
                      <div>{proj.city} ({proj.utility})</div>
                      <div className="text-[11px] text-[#9A9FA8]">{proj.crewLead}</div>
                    </td>
                    <td className="px-3 py-3.5 font-medium text-[#333333]">{proj.stage}</td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#ECEEF2]">
                          <div className="h-full rounded-full bg-[#F58220]" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-8 text-right font-mono text-[11px] tabular-nums text-[#808080]">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono tabular-nums">
                      <div className="font-semibold text-[#333333]">{formatPkr(proj.paidPkr, true)}</div>
                      <div className="text-[10px] text-[#808080]">{paidPct}%</div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <StatusDot
                        label={proj.advanceRecorded ? 'Cleared' : 'Pending'}
                        tone={proj.advanceRecorded ? 'green' : 'red'}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Installation Detail Pop-up Modal */}
      <PopupModal
        open={Boolean(activeProj)}
        onClose={() => setSelectedId(null)}
        title={activeProj?.customerName ?? ''}
        subtitle={
          activeProj
            ? `${activeProj.id} · ${activeProj.systemKw} kW · ${activeProj.city} (${activeProj.utility}) · ${activeProj.inverterSerial}`
            : undefined
        }
        size="xl"
      >
        {activeProj && (() => {
          const currentIdx = STAGES.indexOf(activeProj.stage);
          const nextStage = currentIdx < STAGES.length - 1 ? STAGES[currentIdx + 1] : null;
          const pctPaid =
            activeProj.contractTotalPkr > 0
              ? Math.round((activeProj.paidPkr / activeProj.contractTotalPkr) * 100)
              : 0;

          return (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#595959]">
                  {activeProj.siteAddress} · <span className="font-medium text-[#333333]">{activeProj.crewLead}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!activeProj.advanceRecorded && (
                    <button
                      type="button"
                      onClick={() => {
                        recordProjectAdvance(activeProj.id);
                        setErrorMsg('');
                      }}
                      className="rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                    >
                      Record Advance
                    </button>
                  )}
                  {nextStage && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = advanceProjectStage(activeProj.id, nextStage);
                        setErrorMsg(res.ok ? '' : res.error ?? '');
                      }}
                      className="delta-gradient-brand inline-flex items-center gap-1 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      {nextStage} <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {!activeProj.advanceRecorded && (
                <div className="flex items-center gap-2 rounded-xl border border-[#C51E27]/25 bg-[#FFF5F5] px-4 py-2.5 text-xs font-medium text-[#C51E27]">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  Advance deposit required before scheduling.
                </div>
              )}

              {errorMsg && <p className="text-xs font-medium text-[#C51E27]">{errorMsg}</p>}

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                {STAGES.map((st, idx) => {
                  const done = idx < currentIdx;
                  const current = idx === currentIdx;
                  return (
                    <div
                      key={st}
                      className={`rounded-lg border px-2.5 py-2.5 text-[11px] font-medium ${
                        current
                          ? 'border-[#F58220] bg-[#FFF8F2] font-semibold text-[#333333]'
                          : done
                          ? 'border-[#E6E8EC] bg-[#F0FDF4] text-[#15803D]'
                          : 'border-[#F0F1F4] bg-[#F9FAFB] text-[#9A9FA8]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate">{st}</span>
                        {done && <CheckCircle2 className="h-3 w-3 shrink-0" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-[#F0F1F4] pt-4">
                <div className="mb-3 flex items-center justify-between text-xs">
                  <span className="font-display font-semibold text-[#333333]">Milestones</span>
                  <span className="font-mono text-[#595959]">
                    {formatPkr(activeProj.paidPkr, true)} / {formatPkr(activeProj.contractTotalPkr, true)} ({pctPaid}%)
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  {activeProj.milestones.map((m) => (
                    <div
                      key={m.label}
                      className="flex items-center justify-between rounded-xl border border-[#E6E8EC] bg-[#F9FAFB] px-3.5 py-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#333333]">{m.pct}% · {m.label}</div>
                        <div className="font-mono text-[10px] text-[#808080]">{m.invoiceNo ?? m.trigger}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-semibold text-[#333333]">{formatPkr(m.amountPkr, true)}</div>
                        <StatusDot
                          label={m.status}
                          tone={m.status === 'Paid' ? 'green' : m.status === 'Due' ? 'red' : 'gray'}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}
      </PopupModal>
    </div>
  );
};
