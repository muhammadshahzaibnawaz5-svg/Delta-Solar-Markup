import React from 'react';
import { Check, Star } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { Avatar, KpiCard, StatusDot } from '../components/ui/CrmUi';

export const RemindersModule: React.FC = () => {
  const { reminders, effectiveCity, updateReminderStatus } = useCrm();
  const scoped = reminders.filter((r) => effectiveCity === 'All' || r.city === effectiveCity);

  const days = [
    { date: '2026-12-07', label: 'Mon 07' },
    { date: '2026-12-08', label: 'Tue 08' },
    { date: '2026-12-09', label: 'Wed 09' },
    { date: '2026-12-10', label: 'Thu 10' },
    { date: '2026-12-11', label: 'Fri 11' },
  ];

  const open = scoped.filter((r) => r.status !== 'Done').length;
  const overdue = scoped.filter((r) => r.status === 'Overdue').length;
  const done = scoped.filter((r) => r.status === 'Done').length;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
        Calendar
      </h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Open" value={open} />
        <KpiCard label="Overdue" value={overdue} />
        <KpiCard label="Done" value={done} />
      </div>

      {/* Weekly Calendar Strip */}
      <div className="grid gap-3 md:grid-cols-5">
        {days.map((d) => {
          const dayItems = scoped.filter((r) => r.dueDate === d.date);
          return (
            <div key={d.date} className="flex min-h-[140px] flex-col rounded-xl border border-[#E6E8EC] bg-white p-3.5">
              <div className="flex items-center justify-between border-b border-[#F0F1F4] pb-2">
                <span className="font-display text-xs font-semibold text-[#333333]">{d.label}</span>
                <span className="font-mono text-[10px] text-[#9A9FA8]">{dayItems.length}</span>
              </div>
              <div className="mt-2.5 flex flex-1 flex-col gap-2">
                {dayItems.length === 0 ? (
                  <p className="flex flex-1 items-center justify-center text-[11px] text-[#9A9FA8]">Free</p>
                ) : (
                  dayItems.map((item) => (
                    <div key={item.id} className="rounded-lg bg-[#F7F8FA] p-2.5 text-[11px]">
                      <div className="font-mono font-semibold text-[#F58220]">{item.dueTime}</div>
                      <div className="mt-0.5 line-clamp-1 font-medium text-[#333333]">{item.title}</div>
                      <div className="mt-1 text-[10px] text-[#808080]">{item.owner.split(' ')[0]} · {item.city}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Unified Queue */}
      <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
        <div className="flex items-center justify-between border-b border-[#F0F1F4] px-5 py-3.5">
          <h2 className="font-display text-sm font-semibold text-[#333333]">Reminders</h2>
          <span className="font-mono text-xs text-[#808080]">{open} open</span>
        </div>
        <div className="divide-y divide-[#F0F1F4]">
          {scoped.map((r) => (
            <div
              key={r.id}
              className={`flex items-center justify-between gap-4 px-5 py-3.5 ${
                r.status === 'Done' ? 'opacity-50' : 'hover:bg-[#F9FAFB]'
              }`}
            >
              <div className="min-w-0 text-xs">
                <div className="truncate font-semibold text-[#333333]">{r.title}</div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#808080]">
                  <StatusDot
                    label={r.type}
                    tone={r.status === 'Overdue' ? 'red' : r.status === 'Done' ? 'green' : 'orange'}
                  />
                  <span>·</span>
                  <span className="font-mono">{r.dueDate} {r.dueTime}</span>
                  <span>·</span>
                  <span>{r.owner.split(' ')[0]}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => updateReminderStatus(r.id, r.status === 'Done' ? 'Upcoming' : 'Done')}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  r.status === 'Done'
                    ? 'border border-[#DDE0E6] text-[#595959]'
                    : 'bg-[#333333] text-white hover:bg-[#15803D]'
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                {r.status === 'Done' ? 'Done' : 'Complete'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const FeedbackModule: React.FC = () => {
  const { feedback, effectiveCity, resolveFeedbackFollowUp } = useCrm();
  const scoped = feedback.filter((f) => effectiveCity === 'All' || f.city === effectiveCity);
  const avg = scoped.length > 0 ? (scoped.reduce((s, f) => s + f.score, 0) / scoped.length).toFixed(1) : '—';
  const lowCount = scoped.filter((f) => f.score <= 2 && f.followUpStatus === 'Pending Call').length;
  const fiveStar = scoped.filter((f) => f.score === 5).length;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
        CSAT
      </h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Score"
          value={
            <span className="inline-flex items-baseline gap-2">
              <span>{avg}</span>
              <span className="inline-flex items-center gap-0.5 align-middle">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`h-3.5 w-3.5 ${
                      n <= Math.round(Number(avg) || 0)
                        ? 'fill-[#F58220] text-[#F58220]'
                        : 'text-[#DDE0E6]'
                    }`}
                  />
                ))}
              </span>
            </span>
          }
          meta={`${scoped.length} total`}
          spark={{ id: 'fb-avg', data: [4.1, 4.3, 4.2, 4.5, 4.4, 4.6, Number(avg) || 4.5], color: '#F58220' }}
        />
        <KpiCard label="5-Star" value={fiveStar} />
        <KpiCard label="Recovery" value={lowCount} />
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
        <div className="divide-y divide-[#F0F1F4]">
          {scoped.map((f) => (
            <div key={f.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Avatar name={f.customerName} />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#333333]">{f.customerName}</span>
                    <span className="inline-flex items-center gap-0.5 font-mono font-bold text-[#F58220]">
                      <Star className="h-3.5 w-3.5 fill-[#F58220]" />
                      {f.score}.0
                    </span>
                    <span className="text-[11px] text-[#808080]">{f.city} · {f.trigger}</span>
                  </div>
                  <p className="text-xs text-[#595959]">&ldquo;{f.comment}&rdquo;</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="font-mono text-[11px] text-[#9A9FA8]">{f.at}</span>
                {f.followUpStatus === 'Pending Call' ? (
                  <button
                    type="button"
                    onClick={() => resolveFeedbackFollowUp(f.id)}
                    className="rounded-lg bg-[#C51E27] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                  >
                    Log Call
                  </button>
                ) : (
                  <StatusDot label={f.followUpStatus} tone="green" />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
