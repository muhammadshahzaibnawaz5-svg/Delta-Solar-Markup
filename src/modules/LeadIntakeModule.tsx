import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Plus, Radio, Trash2 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useCrm } from '../context/CrmContext';
import { CHANNEL_INTAKE_SERIES, formatPkr } from '../data/seed';
import type { City } from '../types/crm';
import { Avatar, KpiCard, SegmentedTabs, StatusDot } from '../components/ui/CrmUi';
import { NewEnquiryModal } from '../components/NewEnquiryModal';

export const LeadIntakeModule: React.FC = () => {
  const {
    leads,
    effectiveCity,
    intakeReview,
    simulateWebhook,
    resolveReviewItem,
    openLeadWorkspace,
    setActiveModule,
    rules,
  } = useCrm();

  const [tab, setTab] = useState<'recent' | 'review'>('recent');
  const [modalOpen, setModalOpen] = useState(false);
  const [lastOutcome, setLastOutcome] = useState<{ outcome: string; recordId?: string } | null>(null);
  const [assignCityMap, setAssignCityMap] = useState<Record<string, City>>({});

  const scopedLeads = useMemo(
    () => leads.filter((l) => effectiveCity === 'All' || l.city === effectiveCity),
    [leads, effectiveCity]
  );
  const waitingReview = intakeReview.filter((r) => r.status === 'Waiting');
  const avgResp = useMemo(() => {
    const responded = scopedLeads.filter((l) => l.firstResponseMinutes !== null);
    if (responded.length === 0) return '—';
    const avg = responded.reduce((s, l) => s + (l.firstResponseMinutes ?? 0), 0) / responded.length;
    return `${Math.round(avg)} min`;
  }, [scopedLeads]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Intake
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => simulateWebhook('Meta Facebook')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE0E6] bg-white px-3 py-2 text-xs font-semibold text-[#333333] transition-colors hover:bg-[#F5F6F8] whitespace-nowrap"
          >
            <Radio className="h-3.5 w-3.5 text-[#F58220]" />
            Meta Sync
          </button>
          <button
            type="button"
            onClick={() => simulateWebhook('TikTok')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE0E6] bg-white px-3 py-2 text-xs font-semibold text-[#333333] transition-colors hover:bg-[#F5F6F8] whitespace-nowrap"
          >
            <Radio className="h-3.5 w-3.5 text-[#C51E27]" />
            TikTok Sync
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            New Enquiry
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Enquiries"
          value={scopedLeads.length}
          spark={{ id: 'in-tot', data: [12, 16, 15, 21, 24, 28, 31], color: '#F58220' }}
        />
        <KpiCard
          label="Review"
          value={waitingReview.length}
          onClick={() => setTab('review')}
        />
        <KpiCard
          label="Avg SLA"
          value={avgResp}
          meta={`${rules.firstResponseMinutes}m goal`}
          spark={{ id: 'in-sla', data: [18, 16, 14, 15, 12, 11, 10], color: '#15803D' }}
        />
        <KpiCard
          label="BESS"
          value={rules.bessAutoRoutingEnabled ? 'Auto' : 'Manual'}
          onClick={() => setActiveModule('admin')}
        />
      </div>

      {lastOutcome && (
        <div className="flex items-center justify-between rounded-xl border border-[#15803D]/25 bg-[#F0FDF4] px-4 py-3 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[#15803D]">
            <CheckCircle2 className="h-4 w-4" />
            Processed {lastOutcome.recordId}
          </div>
          <button
            type="button"
            onClick={() => {
              if (lastOutcome.outcome === 'lead' || lastOutcome.outcome === 'deduped') {
                if (lastOutcome.recordId) openLeadWorkspace(lastOutcome.recordId);
              } else if (lastOutcome.outcome === 'ticket') {
                setActiveModule('complaints');
              } else if (lastOutcome.outcome === 'omn') {
                setActiveModule('service-omn');
              } else {
                setTab('review');
              }
            }}
            className="inline-flex items-center gap-1 font-semibold text-[#333333] hover:text-[#F58220]"
          >
            View <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Leads / Review Table */}
      <div className="space-y-4">
          <SegmentedTabs
            value={tab}
            onChange={(v) => setTab(v as typeof tab)}
            options={[
              { id: 'recent', label: 'Leads', count: scopedLeads.length },
              { id: 'review', label: 'Queue', count: waitingReview.length },
            ]}
          />

          {tab === 'recent' ? (
            <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#F0F1F4] text-[#808080]">
                      <th className="px-5 py-3 font-medium">Lead</th>
                      <th className="px-3 py-3 font-medium">Source</th>
                      <th className="px-3 py-3 font-medium">Pipeline</th>
                      <th className="px-3 py-3 font-medium">Owner</th>
                      <th className="px-3 py-3 text-right font-medium">Value</th>
                      <th className="px-5 py-3 text-right font-medium">SLA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F1F4]">
                    {scopedLeads.slice(0, 10).map((lead) => (
                      <tr
                        key={lead.id}
                        onClick={() => openLeadWorkspace(lead.id)}
                        className="cursor-pointer transition-colors hover:bg-[#F9FAFB]"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={lead.name} />
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-[#333333]">{lead.name}</div>
                              <div className="font-mono text-[11px] text-[#808080]">
                                {lead.id} · {lead.city}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-[#595959]">{lead.channel}</td>
                        <td className="px-3 py-3">
                          <StatusDot
                            label={lead.pipeline}
                            tone={
                              lead.pipeline === 'Industrial'
                                ? 'dark'
                                : lead.pipeline === 'BESS'
                                ? 'red'
                                : lead.pipeline === 'Domestic'
                                ? 'orange'
                                : 'gray'
                            }
                          />
                        </td>
                        <td className="px-3 py-3 text-[#595959]">{lead.owner}</td>
                        <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-[#333333]">
                          {formatPkr(lead.estimatedValuePkr, true)}
                        </td>
                        <td className="px-5 py-3 text-right font-mono tabular-nums text-[#808080]">
                          {lead.firstResponseMinutes !== null ? `${lead.firstResponseMinutes}m` : 'Pending'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#F0F1F4] text-[#808080]">
                      <th className="px-5 py-3 font-medium">Contact</th>
                      <th className="px-3 py-3 font-medium">Source</th>
                      <th className="px-3 py-3 font-medium">Reason</th>
                      <th className="px-3 py-3 font-medium">City</th>
                      <th className="px-5 py-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F1F4]">
                    {intakeReview.map((item) => (
                      <tr key={item.id} className={item.status !== 'Waiting' ? 'opacity-50' : 'hover:bg-[#F9FAFB]'}>
                        <td className="px-5 py-3">
                          <div className="font-semibold text-[#333333]">{item.submittedName}</div>
                          <div className="font-mono text-[11px] text-[#808080]">
                            {item.submittedPhone} · {item.receivedAt}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-[#595959]">
                          <div>{item.channel}</div>
                          <div className="text-[11px] text-[#808080]">{item.requestedType}</div>
                        </td>
                        <td className="px-3 py-3">
                          <StatusDot label={item.reason} tone="orange" />
                        </td>
                        <td className="px-3 py-3">
                          {item.status === 'Waiting' ? (
                            <select
                              value={
                                assignCityMap[item.id] ??
                                (['Lahore', 'Karachi', 'Islamabad'].includes(item.submittedCity)
                                  ? (item.submittedCity as City)
                                  : 'Lahore')
                              }
                              onChange={(e) =>
                                setAssignCityMap((prev) => ({ ...prev, [item.id]: e.target.value as City }))
                              }
                              className="rounded-lg border border-[#DDE0E6] bg-white px-2 py-1 text-xs"
                            >
                              <option value="Lahore">Lahore</option>
                              <option value="Karachi">Karachi</option>
                              <option value="Islamabad">Islamabad</option>
                            </select>
                          ) : (
                            <span className="text-[#808080]">{item.status}</span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-right">
                          {item.status === 'Waiting' ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  resolveReviewItem(item.id, 'ApproveToLead', assignCityMap[item.id])
                                }
                                className="rounded-lg bg-[#333333] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#F58220]"
                              >
                                Release
                              </button>
                              <button
                                type="button"
                                onClick={() => resolveReviewItem(item.id, 'Spam')}
                                className="rounded-lg border border-[#DDE0E6] p-1 text-[#C51E27] hover:bg-[#FFF5F5]"
                                aria-label="Mark spam"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="font-mono text-[11px] text-[#808080]">{item.status}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
      </div>

      {/* Bottom: Channel Sources Card */}
      <div className="rounded-xl border border-[#E6E8EC] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-[#333333]">Sources</h2>
          <div className="flex items-center gap-4 text-[11px] text-[#808080]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#333333]" /> Leads
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F58220]" /> Won
            </span>
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="h-52 w-full lg:col-span-8">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CHANNEL_INTAKE_SERIES} margin={{ top: 6, right: 12, left: -18, bottom: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F1F4" vertical={false} />
                <XAxis
                  dataKey="channel"
                  tick={{ fontSize: 12, fill: '#595959' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#808080' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F7F8FA' }}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E6E8EC',
                    fontSize: 12,
                    boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
                  }}
                />
                <Bar dataKey="leads" name="Leads" fill="#333333" radius={[4, 4, 0, 0]} barSize={22} />
                <Bar dataKey="won" name="Won" fill="#F58220" radius={[4, 4, 0, 0]} barSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2.5 border-t border-[#F0F1F4] pt-4 text-xs lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            {CHANNEL_INTAKE_SERIES.map((ch) => {
              const rate = ch.leads > 0 ? Math.round((ch.won / ch.leads) * 100) : 0;
              return (
                <div key={ch.channel} className="flex items-center justify-between gap-2">
                  <span className="text-[#595959]">{ch.channel}</span>
                  <div className="flex items-center gap-3 font-mono tabular-nums">
                    <span className="text-[#808080]">{ch.won}/{ch.leads}</span>
                    <span className="w-9 text-right font-semibold text-[#333333]">{rate}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <NewEnquiryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmitted={(res) => setLastOutcome(res)}
      />
    </div>
  );
};
