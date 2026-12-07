import React, { useState } from 'react';
import { Check, Lock, X } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { maskPhone } from '../data/seed';
import { Avatar, KpiCard, SegmentedTabs, StatusDot } from '../components/ui/CrmUi';

export const HrModule: React.FC = () => {
  const { users, leaves, effectiveCity, canViewHrPrivate, decideLeaveRequest } = useCrm();
  const [tab, setTab] = useState<'directory' | 'leaves'>('directory');

  const scopedUsers = users.filter(
    (u) => effectiveCity === 'All' || u.cityScope === 'All' || u.cityScope === effectiveCity
  );
  const scopedLeaves = leaves.filter((l) => effectiveCity === 'All' || l.city === effectiveCity);
  const activeToday = scopedUsers.filter((u) => u.status === 'Active').length;
  const onLeave = scopedUsers.filter((u) => u.status === 'On Leave').length;
  const pendingLeaves = scopedLeaves.filter((l) => l.status === 'Pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Team
        </h1>
        {!canViewHrPrivate && (
          <span className="inline-flex items-center gap-1.5 text-xs text-[#808080]">
            <Lock className="h-3.5 w-3.5" /> Contacts masked
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Staff" value={scopedUsers.length} />
        <KpiCard label="Active" value={activeToday} />
        <KpiCard label="On Leave" value={onLeave} />
        <KpiCard label="Requests" value={pendingLeaves} onClick={() => setTab('leaves')} />
      </div>

      <SegmentedTabs
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        options={[
          { id: 'directory', label: 'Directory', count: scopedUsers.length },
          { id: 'leaves', label: 'Leaves', count: pendingLeaves },
        ]}
      />

      {tab === 'directory' ? (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Employee</th>
                  <th className="px-3 py-3 font-medium">Role</th>
                  <th className="px-3 py-3 font-medium">Manager</th>
                  <th className="px-3 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {scopedUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} />
                        <div>
                          <div className="font-semibold text-[#333333]">{u.name}</div>
                          <div className="text-[11px] text-[#808080]">{u.title}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[#595959]">{u.role} · {u.cityScope}</td>
                    <td className="px-3 py-3 text-[#595959]">{u.managerName}</td>
                    <td className="px-3 py-3 font-mono text-[#595959]">{maskPhone(u.phone, canViewHrPrivate)}</td>
                    <td className="px-5 py-3 text-right">
                      <StatusDot
                        label={u.status === 'Active' && u.role === 'Engineer' ? 'Field Visit' : u.status}
                        tone={u.status === 'Active' ? 'green' : u.status === 'On Leave' ? 'orange' : 'gray'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="divide-y divide-[#F0F1F4]">
            {scopedLeaves.map((lv) => (
              <div key={lv.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 text-xs">
                  <Avatar name={lv.employeeName} tone="brand" />
                  <div>
                    <div className="font-semibold text-[#333333]">
                      {lv.employeeName} <span className="font-normal text-[#808080]">· {lv.role} · {lv.city}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#595959]">
                      {lv.type} · <span className="font-mono">{lv.dates}</span> ({lv.days}d) · Backup: {lv.backupOwner}
                    </div>
                  </div>
                </div>
                {lv.status === 'Pending' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => decideLeaveRequest(lv.id, 'Approved')}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#15803D] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                    >
                      <Check className="h-3 w-3" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => decideLeaveRequest(lv.id, 'Rejected')}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#C51E27] px-3 py-1.5 text-xs font-semibold text-[#C51E27] hover:bg-[#FFF5F5]"
                    >
                      <X className="h-3 w-3" /> Reject
                    </button>
                  </div>
                ) : (
                  <StatusDot label={lv.status} tone={lv.status === 'Approved' ? 'green' : 'red'} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface ScorecardRow {
  name: string;
  role: string;
  city: string;
  metrics: Array<{ label: string; target: string; actual: string; weight: number; score: number }>;
  totalScore: number;
  workload: string;
}

const SCORECARDS: ScorecardRow[] = [
  {
    name: 'Hamza Raza',
    role: 'Sales',
    city: 'Lahore',
    workload: '12 / 18 leads',
    totalScore: 88,
    metrics: [
      { label: 'First response ≤15m', target: '90%', actual: '94%', weight: 30, score: 94 },
      { label: 'Surveys booked', target: '12', actual: '11', weight: 25, score: 88 },
      { label: 'Conversion rate', target: '22%', actual: '19%', weight: 30, score: 82 },
      { label: 'Active hygiene', target: '100%', actual: '88%', weight: 15, score: 88 },
    ],
  },
  {
    name: 'Ayesha Siddiqui',
    role: 'Sales',
    city: 'Karachi',
    workload: '14 / 20 leads',
    totalScore: 84,
    metrics: [
      { label: 'First response ≤15m', target: '90%', actual: '86%', weight: 30, score: 84 },
      { label: 'Surveys booked', target: '12', actual: '13', weight: 25, score: 95 },
      { label: 'Conversion rate', target: '22%', actual: '20%', weight: 30, score: 86 },
      { label: 'Active hygiene', target: '100%', actual: '65%', weight: 15, score: 65 },
    ],
  },
  {
    name: 'Engr. Kamran Bhatti',
    role: 'Engineer',
    city: 'Lahore',
    workload: '6 / 8 jobs',
    totalScore: 93,
    metrics: [
      { label: 'On-time surveys', target: '95%', actual: '98%', weight: 30, score: 98 },
      { label: 'Ticket SLA', target: '90%', actual: '92%', weight: 35, score: 92 },
      { label: 'Post-visit CSAT', target: '4.5', actual: '4.7', weight: 25, score: 94 },
      { label: 'Low repeat fault', target: '<5%', actual: '4%', weight: 10, score: 85 },
    ],
  },
  {
    name: 'Nadia Farooq',
    role: 'Finance Officer',
    city: 'All',
    workload: '8 / 20 invoices',
    totalScore: 91,
    metrics: [
      { label: 'Same-day receipts', target: '98%', actual: '100%', weight: 35, score: 100 },
      { label: 'Overdue collection', target: '85%', actual: '81%', weight: 40, score: 84 },
      { label: 'Allocated payments', target: '100%', actual: '94%', weight: 25, score: 91 },
    ],
  },
];

export const PerformanceModule: React.FC = () => {
  const { effectiveCity } = useCrm();
  const scoped = SCORECARDS.filter(
    (s) => effectiveCity === 'All' || s.city === 'All' || s.city === effectiveCity
  );
  const avgScore = scoped.length ? Math.round(scoped.reduce((s, c) => s + c.totalScore, 0) / scoped.length) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          KPIs
        </h1>
        <span className="font-mono text-xs text-[#808080]">Dec 2026</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Average"
          value={<>{avgScore} <span className="text-sm font-medium text-[#808080]">/ 100</span></>}
          spark={{ id: 'sc-av', data: [81, 83, 85, 84, 87, 88, avgScore], color: '#15803D' }}
        />
        <KpiCard label="Top" value={scoped.slice().sort((a, b) => b.totalScore - a.totalScore)[0]?.name.split(' ')[0] ?? '—'} />
        <KpiCard label="Cycle" value="Monthly" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {scoped.map((card) => (
          <div key={card.name} className="flex flex-col space-y-4 rounded-xl border border-[#E6E8EC] bg-white p-5">
            <div className="flex items-center justify-between border-b border-[#F0F1F4] pb-3.5">
              <div className="flex items-center gap-3">
                <Avatar name={card.name} size="md" tone="dark" />
                <div>
                  <h2 className="font-display text-sm font-bold text-[#333333]">{card.name}</h2>
                  <p className="text-[11px] text-[#808080]">
                    {card.role} · {card.city} · {card.workload}
                  </p>
                </div>
              </div>
              <div className="text-right font-mono">
                <span className="text-2xl font-bold tabular-nums text-[#333333]">{card.totalScore}</span>
                <span className="text-xs text-[#9A9FA8]">/100</span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {card.metrics.map((m) => (
                <div key={m.label}>
                  <div className="flex justify-between">
                    <span className="font-medium text-[#333333]">
                      {m.label} <span className="text-[#9A9FA8]">({m.weight}%)</span>
                    </span>
                    <span className="font-mono tabular-nums text-[#595959]">
                      {m.actual} <span className="text-[#9A9FA8]">/ {m.target}</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEEF2]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${m.score}%`,
                        backgroundColor: m.score >= 90 ? '#15803D' : m.score >= 75 ? '#F58220' : '#C51E27',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
