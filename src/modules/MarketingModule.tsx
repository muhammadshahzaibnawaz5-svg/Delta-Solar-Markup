import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { formatPkr } from '../data/seed';
import type { City, MarketingPost, OfflineEvent, PostStatus } from '../types/crm';
import { INPUT_CLS, KpiCard, LABEL_CLS, PopupModal, SegmentedTabs, StatusDot } from '../components/ui/CrmUi';

const NEXT_STATUS: Partial<Record<PostStatus, PostStatus>> = {
  Draft: 'Manager Review',
  'Manager Review': 'Approved',
  Approved: 'Scheduled',
  Scheduled: 'Published',
};

export const MarketingModule: React.FC = () => {
  const { posts, events, updatePostStatus, addMarketingPost, addOfflineEvent } = useCrm();
  const [tab, setTab] = useState<'posts' | 'events'>('posts');
  const [postOpen, setPostOpen] = useState(false);
  const [eventOpen, setEventOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<MarketingPost['platform']>('Instagram');
  const [cityFocus, setCityFocus] = useState<City | 'All'>('Lahore');
  const campaign = 'LHR-Winter-NetMetering-15kW';
  const [scheduledDate, setScheduledDate] = useState('2026-12-14');

  const [evtName, setEvtName] = useState('');
  const [evtType, setEvtType] = useState<OfflineEvent['type']>('Exhibition');
  const [evtCity, setEvtCity] = useState<City>('Lahore');
  const evtDate = '2026-12-20';
  const [evtBudget, setEvtBudget] = useState('150000');

  const totalLeads = posts.reduce((s, p) => s + p.leadsAttributed, 0) + events.reduce((s, e) => s + e.leadsCaptured, 0);
  const totalRev = posts.reduce((s, p) => s + p.wonRevenuePkr, 0);
  const published = posts.filter((p) => p.status === 'Published').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Marketing
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEventOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE0E6] bg-white px-3 py-2 text-xs font-semibold text-[#333333] hover:bg-[#F5F6F8]"
          >
            <Plus className="h-3.5 w-3.5 text-[#808080]" />
            Event
          </button>
          <button
            type="button"
            onClick={() => setPostOpen(true)}
            className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            New Post
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Leads" value={totalLeads} spark={{ id: 'mk-ld', data: [14, 19, 22, 28, 31, 36, totalLeads], color: '#F58220' }} />
        <KpiCard label="Revenue" value={formatPkr(totalRev, true)} />
        <KpiCard label="Published" value={`${published}/${posts.length}`} />
        <KpiCard label="Events" value={events.length} onClick={() => setTab('events')} />
      </div>

      <SegmentedTabs
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        options={[
          { id: 'posts', label: 'Social', count: posts.length },
          { id: 'events', label: 'Events', count: events.length },
        ]}
      />

      {tab === 'posts' ? (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Post</th>
                  <th className="px-3 py-3 font-medium">Channel</th>
                  <th className="px-3 py-3 font-medium">Date</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-3 py-3 text-right font-medium">Leads</th>
                  <th className="px-3 py-3 text-right font-medium">Revenue</th>
                  <th className="px-5 py-3 text-right font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {posts.map((p) => {
                  const next = NEXT_STATUS[p.status];
                  return (
                    <tr key={p.id} className="hover:bg-[#F9FAFB]">
                      <td className="px-5 py-3">
                        <div className="font-semibold text-[#333333]">{p.title}</div>
                        <div className="font-mono text-[10px] text-[#9A9FA8]">{p.campaign}</div>
                      </td>
                      <td className="px-3 py-3 text-[#595959]">{p.platform} · {p.cityFocus}</td>
                      <td className="px-3 py-3 font-mono text-[#595959]">{p.scheduledDate}</td>
                      <td className="px-3 py-3">
                        <StatusDot
                          label={p.status}
                          tone={p.status === 'Published' ? 'green' : p.status === 'Manager Review' ? 'orange' : 'gray'}
                        />
                      </td>
                      <td className="px-3 py-3 text-right font-mono tabular-nums">{p.leadsAttributed}</td>
                      <td className="px-3 py-3 text-right font-mono font-semibold tabular-nums text-[#333333]">
                        {p.wonRevenuePkr > 0 ? formatPkr(p.wonRevenuePkr, true) : '—'}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {next ? (
                          <button
                            type="button"
                            onClick={() => updatePostStatus(p.id, next)}
                            className="rounded-lg bg-[#333333] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#F58220]"
                          >
                            {next}
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#9A9FA8]">Live</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {events.map((e) => (
            <div key={e.id} className="flex flex-col justify-between rounded-xl border border-[#E6E8EC] bg-white p-5 text-xs">
              <div>
                <div className="font-mono text-[11px] text-[#808080]">{e.date} · {e.city}</div>
                <div className="mt-1 font-display text-sm font-bold text-[#333333]">{e.name}</div>
                <div className="mt-0.5 text-[#808080]">{e.type}</div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#F0F1F4] pt-3 font-mono">
                <span className="text-[#595959]">{formatPkr(e.budgetPkr, true)}</span>
                <span className="font-semibold text-[#F58220]">{e.leadsCaptured} leads</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Post Pop-up Modal */}
      <PopupModal open={postOpen} onClose={() => setPostOpen(false)} title="New Social Post" size="sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            addMarketingPost({ title, platform, cityFocus, campaign, scheduledDate });
            setTitle('');
            setPostOpen(false);
            setTab('posts');
          }}
          className="space-y-4"
        >
          <div>
            <label className={LABEL_CLS}>Title *</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="20kW Case Study" className={INPUT_CLS} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Platform</label>
              <select value={platform} onChange={(e) => setPlatform(e.target.value as MarketingPost['platform'])} className={INPUT_CLS}>
                <option>Facebook</option>
                <option>Instagram</option>
                <option>TikTok</option>
                <option>LinkedIn</option>
                <option>YouTube</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>City</label>
              <select value={cityFocus} onChange={(e) => setCityFocus(e.target.value as City | 'All')} className={INPUT_CLS}>
                <option value="All">All Cities</option>
                <option value="Lahore">Lahore</option>
                <option value="Karachi">Karachi</option>
                <option value="Islamabad">Islamabad</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Publish Date</label>
            <input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} className={`${INPUT_CLS} font-mono`} />
          </div>
          <div className="flex justify-end gap-2 border-t border-[#F0F1F4] pt-4">
            <button type="button" onClick={() => setPostOpen(false)} className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]">Cancel</button>
            <button type="submit" className="delta-gradient-brand rounded-lg px-4 py-2 text-xs font-semibold text-white">Add Draft</button>
          </div>
        </form>
      </PopupModal>

      {/* New Event Pop-up Modal */}
      <PopupModal open={eventOpen} onClose={() => setEventOpen(false)} title="Schedule Event" size="sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!evtName.trim()) return;
            addOfflineEvent({
              name: evtName,
              type: evtType,
              city: evtCity,
              date: evtDate,
              budgetPkr: Number(evtBudget) || 100000,
            });
            setEvtName('');
            setEventOpen(false);
            setTab('events');
          }}
          className="space-y-4"
        >
          <div>
            <label className={LABEL_CLS}>Event Name *</label>
            <input required value={evtName} onChange={(e) => setEvtName(e.target.value)} placeholder="Expo Booth Lahore" className={INPUT_CLS} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Type</label>
              <select value={evtType} onChange={(e) => setEvtType(e.target.value as OfflineEvent['type'])} className={INPUT_CLS}>
                <option>Exhibition</option>
                <option>Dealer Meet</option>
                <option>Society Activation</option>
                <option>Industrial Seminar</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>City</label>
              <select value={evtCity} onChange={(e) => setEvtCity(e.target.value as City)} className={INPUT_CLS}>
                <option>Lahore</option>
                <option>Karachi</option>
                <option>Islamabad</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Budget (PKR)</label>
            <input type="number" value={evtBudget} onChange={(e) => setEvtBudget(e.target.value)} className={`${INPUT_CLS} font-mono`} />
          </div>
          <div className="flex justify-end gap-2 border-t border-[#F0F1F4] pt-4">
            <button type="button" onClick={() => setEventOpen(false)} className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]">Cancel</button>
            <button type="submit" className="delta-gradient-brand rounded-lg px-4 py-2 text-xs font-semibold text-white">Schedule</button>
          </div>
        </form>
      </PopupModal>
    </div>
  );
};
