import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Download,
  PackageMinus,
  ShieldAlert,
} from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { CHANNEL_INTAKE_SERIES, MONTHLY_REVENUE_SERIES, formatPkr } from '../data/seed';
import type { City } from '../types/crm';

const Sparkline: React.FC<{ data: number[]; color: string; id: string }> = ({ data, color, id }) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 96;
  const h = 30;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 6) - 3;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const areaPts = `0,${h} ${pts} ${w},${h}`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.22} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={areaPts} fill={`url(#${id})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

function initials(name: string): string {
  return name
    .replace(/^(Dr\.|Brig\.|Mrs\.|Maj\.|Engr\.)\s*(\(R\)\s*)?/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export const DashboardModule: React.FC = () => {
  const {
    effectiveCity,
    leads,
    invoices,
    tickets,
    projects,
    quotations,
    inventory,
    setActiveModule,
    openLeadWorkspace,
    notify,
  } = useCrm();

  const matchesCity = (city: City) => effectiveCity === 'All' || city === effectiveCity;

  const scopedLeads = useMemo(() => leads.filter((l) => matchesCity(l.city)), [leads, effectiveCity]);
  const scopedInvoices = useMemo(() => invoices.filter((i) => matchesCity(i.city)), [invoices, effectiveCity]);
  const scopedTickets = useMemo(() => tickets.filter((t) => matchesCity(t.city)), [tickets, effectiveCity]);
  const scopedProjects = useMemo(() => projects.filter((p) => matchesCity(p.city)), [projects, effectiveCity]);
  const scopedQuotes = useMemo(() => quotations.filter((q) => matchesCity(q.city)), [quotations, effectiveCity]);

  const openLeads = scopedLeads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost');
  const openPipelineValue = openLeads.reduce((s, l) => s + l.estimatedValuePkr, 0);
  const totalCollected = scopedInvoices.reduce((s, i) => s + i.paidPkr, 0);
  const totalOverdue = scopedInvoices
    .filter((i) => i.status === 'Overdue')
    .reduce((s, i) => s + (i.amountPkr - i.paidPkr), 0);
  const openTickets = scopedTickets.filter((t) => t.stage !== 'Closed');
  const breachedTickets = openTickets.filter((t) => !t.slaPaused && t.slaElapsedHours >= t.slaTargetHours);
  const activeProjectsKw = scopedProjects.reduce((s, p) => s + p.systemKw, 0);
  const pendingApprovals = scopedQuotes.filter((q) => q.status === 'Pending Approval');

  const segmentMix = useMemo(() => {
    const sums: Record<string, number> = {
      Industrial: 0,
      Commercial: 0,
      Domestic: 0,
      BESS: 0,
      Upsell: 0,
    };
    for (const l of openLeads) {
      sums[l.pipeline] = (sums[l.pipeline] ?? 0) + l.estimatedValuePkr;
    }
    const colors: Record<string, string> = {
      Industrial: '#333333',
      Commercial: '#808080',
      Domestic: '#F58220',
      BESS: '#C51E27',
      Upsell: '#D4D7DD',
    };
    return Object.entries(sums)
      .filter(([, val]) => val > 0)
      .map(([name, value]) => ({ name, value, color: colors[name] }));
  }, [openLeads]);

  const lowStockAlerts = useMemo(() => {
    const alerts: Array<{ sku: string; city: City; qty: number; min: number }> = [];
    const cities: City[] = effectiveCity === 'All' ? ['Lahore', 'Karachi', 'Islamabad'] : [effectiveCity];
    for (const item of inventory) {
      for (const c of cities) {
        if (item.stock[c] <= item.minStock[c]) {
          alerts.push({ sku: item.sku, city: c, qty: item.stock[c], min: item.minStock[c] });
        }
      }
    }
    return alerts;
  }, [inventory, effectiveCity]);

  const handleExportCsv = () => {
    const header = 'Lead ID,Name,City,Pipeline,Stage,Owner,kW,Value PKR,Channel\n';
    const rows = scopedLeads
      .map((l) => `${l.id},"${l.name}",${l.city},${l.pipeline},${l.stage},"${l.owner}",${l.systemKw},${l.estimatedValuePkr},"${l.channel}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `delta-solar-${effectiveCity.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${scopedLeads.length} records to CSV.`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Crisp Minimal Header */}
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Overview
        </h1>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE0E6] bg-white px-3.5 py-2 text-xs font-semibold text-[#333333] transition-colors hover:bg-[#F5F6F8] whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5 text-[#808080]" />
          Export
        </button>
      </div>

      {/* 4 KPI Cards with Micro-Trends & Sparklines */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveModule('pipelines')}
          className="group flex flex-col justify-between rounded-xl border border-[#E6E8EC] bg-white p-5 text-left transition-colors hover:border-[#CFD3DA]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#808080]">
            <span>Pipeline Value</span>
            <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold text-[#15803D]">
              <ArrowUpRight className="h-3 w-3" /> 14.2%
            </span>
          </div>
          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <div className="font-display text-2xl font-bold tabular-nums tracking-tight text-[#333333]">
                {formatPkr(openPipelineValue, true)}
              </div>
              <div className="mt-1 text-xs text-[#808080]">{openLeads.length} active deals</div>
            </div>
            <Sparkline id="sp-pipe" data={[42, 48, 51, 59, 66, 74, 82]} color="#F58220" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('finance')}
          className="group flex flex-col justify-between rounded-xl border border-[#E6E8EC] bg-white p-5 text-left transition-colors hover:border-[#CFD3DA]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#808080]">
            <span>Collections</span>
            <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold text-[#15803D]">
              <ArrowUpRight className="h-3 w-3" /> 8.6%
            </span>
          </div>
          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <div className="font-display text-2xl font-bold tabular-nums tracking-tight text-[#333333]">
                {formatPkr(totalCollected, true)}
              </div>
              <div className={`mt-1 text-xs ${totalOverdue > 0 ? 'font-medium text-[#C51E27]' : 'text-[#808080]'}`}>
                {totalOverdue > 0 ? `${formatPkr(totalOverdue, true)} overdue` : 'All current'}
              </div>
            </div>
            <Sparkline id="sp-col" data={[28, 32, 36, 41, 46, 39, 44]} color="#15803D" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('complaints')}
          className="group flex flex-col justify-between rounded-xl border border-[#E6E8EC] bg-white p-5 text-left transition-colors hover:border-[#CFD3DA]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#808080]">
            <span>Open Tickets</span>
            <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold text-[#C51E27]">
              <ArrowDownRight className="h-3 w-3" /> {breachedTickets.length} SLA
            </span>
          </div>
          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <div className="font-display text-2xl font-bold tabular-nums tracking-tight text-[#333333]">
                {openTickets.length}
              </div>
              <div className="mt-1 text-xs text-[#808080]">
                {openTickets.filter((t) => t.slaPaused).length} paused
              </div>
            </div>
            <Sparkline id="sp-tkt" data={[7, 6, 8, 5, 6, 5, 4]} color="#C51E27" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('projects')}
          className="group flex flex-col justify-between rounded-xl border border-[#E6E8EC] bg-white p-5 text-left transition-colors hover:border-[#CFD3DA]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#808080]">
            <span>Active Capacity</span>
            <span className="inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold text-[#15803D]">
              <ArrowUpRight className="h-3 w-3" /> 19.4%
            </span>
          </div>
          <div className="mt-3 flex items-end justify-between gap-2">
            <div>
              <div className="font-display text-2xl font-bold tabular-nums tracking-tight text-[#333333]">
                {activeProjectsKw} <span className="text-sm font-medium text-[#808080]">kW</span>
              </div>
              <div className="mt-1 text-xs text-[#808080]">{scopedProjects.length} active sites</div>
            </div>
            <Sparkline id="sp-kw" data={[95, 110, 125, 118, 140, 152, 160]} color="#333333" />
          </div>
        </button>
      </div>

      {/* Primary Charts Row: Area Revenue Trend + Segment Donut */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-[#E6E8EC] bg-white p-5 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#333333]">
              Revenue Trend <span className="font-normal text-[#808080]">(PKR M)</span>
            </h2>
            <div className="flex items-center gap-4 text-[11px] text-[#808080]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#F58220]" /> Collected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-3 bg-[#333333]" /> Target
              </span>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MONTHLY_REVENUE_SERIES} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="deltaRevFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F58220" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#F58220" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F1F4" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#808080' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#808080' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E6E8EC',
                    fontSize: 12,
                    boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="collections"
                  name="Collected"
                  stroke="#F58220"
                  strokeWidth={2.2}
                  fill="url(#deltaRevFill)"
                />
                <Area
                  type="monotone"
                  dataKey="target"
                  name="Target"
                  stroke="#333333"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fill="none"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E6E8EC] bg-white p-5 lg:col-span-4">
          <h2 className="font-display text-sm font-semibold text-[#333333]">Pipeline Mix</h2>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segmentMix}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={2}
                >
                  {segmentMix.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => formatPkr(Number(v), true)}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E6E8EC',
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 border-t border-[#F0F1F4] pt-3 text-xs">
            {segmentMix.map((seg) => (
              <div key={seg.name} className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[#595959]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: seg.color }} />
                  {seg.name}
                </span>
                <span className="font-mono font-medium tabular-nums text-[#333333]">
                  {formatPkr(seg.value, true)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Operational Row: Top Deals (8) + Alerts (4) — aligned with primary 8/4 grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Priority Deals Table */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-[#E6E8EC] bg-white lg:col-span-8">
          <div className="flex items-center justify-between border-b border-[#F0F1F4] px-5 py-3.5">
            <h2 className="font-display text-sm font-semibold text-[#333333]">Top Deals</h2>
            <button
              type="button"
              onClick={() => setActiveModule('pipelines')}
              className="text-xs font-medium text-[#F58220] hover:text-[#C51E27]"
            >
              All
            </button>
          </div>
          <div className="divide-y divide-[#F0F1F4]">
            {openLeads
              .slice()
              .sort((a, b) => b.estimatedValuePkr - a.estimatedValuePkr)
              .slice(0, 5)
              .map((lead) => (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => openLeadWorkspace(lead.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left transition-colors hover:bg-[#F9FAFB]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F2F3F6] font-display text-[11px] font-bold text-[#333333]">
                      {initials(lead.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[#333333]">{lead.name}</div>
                      <div className="truncate text-[11px] text-[#808080]">
                        {lead.city} · {lead.pipeline} · {lead.stage}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-6 text-right">
                    <span className="hidden font-mono text-[11px] tabular-nums text-[#808080] sm:inline">
                      {lead.systemKw} kW
                    </span>
                    <div className="min-w-[84px] font-mono text-xs font-semibold tabular-nums text-[#333333]">
                      {formatPkr(lead.estimatedValuePkr, true)}
                    </div>
                  </div>
                </button>
              ))}
          </div>
        </div>

        {/* Quiet Action Alerts */}
        <div className="flex flex-col overflow-hidden rounded-xl border border-[#E6E8EC] bg-white lg:col-span-4">
          <div className="flex items-center justify-between border-b border-[#F0F1F4] px-5 py-3.5">
            <h2 className="font-display text-sm font-semibold text-[#333333]">Alerts</h2>
            <span className="font-mono text-xs text-[#808080]">
              {breachedTickets.length + pendingApprovals.length + lowStockAlerts.length}
            </span>
          </div>
          <div className="divide-y divide-[#F0F1F4]">
            {breachedTickets.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveModule('complaints')}
                className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-[#FFF5F5]"
              >
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#C51E27]" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#C51E27]">{t.id} · SLA</div>
                  <div className="truncate text-[11px] text-[#595959]">{t.customerName}</div>
                </div>
              </button>
            ))}
            {pendingApprovals.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setActiveModule('quotations')}
                className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-[#F9FAFB]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F58220]" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#333333]">{q.id} · {q.discountPct}%</div>
                  <div className="truncate text-[11px] text-[#808080]">{q.leadName}</div>
                </div>
              </button>
            ))}
            {lowStockAlerts.slice(0, 3).map((a) => (
              <button
                key={`${a.sku}-${a.city}`}
                type="button"
                onClick={() => setActiveModule('inventory')}
                className="flex w-full items-center gap-3 px-5 py-3 text-left hover:bg-[#F9FAFB]"
              >
                <PackageMinus className="h-4 w-4 shrink-0 text-[#808080]" />
                <div className="min-w-0">
                  <div className="truncate font-mono text-xs font-semibold text-[#333333]">{a.sku}</div>
                  <div className="truncate text-[11px] text-[#808080]">{a.city} · {a.qty} left</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lead Sources — full-width balanced card matching the 8/4 column rhythm */}
      <div className="rounded-xl border border-[#E6E8EC] bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-[#333333]">Lead Sources</h2>
          <div className="flex items-center gap-4 text-[11px] text-[#808080]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#333333]" /> Leads
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F58220]" /> Won
            </span>
            <button
              type="button"
              onClick={() => setActiveModule('intake')}
              className="text-xs font-medium text-[#F58220] hover:text-[#C51E27]"
            >
              Intake
            </button>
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
    </div>
  );
};
