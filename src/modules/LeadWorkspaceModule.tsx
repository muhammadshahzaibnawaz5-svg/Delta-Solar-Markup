import React, { useState } from 'react';
import { CalendarPlus, MessageSquare, PauseCircle, PhoneCall, PlayCircle } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { PIPELINE_STAGES, formatPkr, maskPhone } from '../data/seed';
import type { Temperature } from '../types/crm';
import { Avatar, INPUT_CLS, KpiCard, LABEL_CLS, PopupModal } from '../components/ui/CrmUi';

export const LeadWorkspaceModule: React.FC = () => {
  const {
    leads,
    selectedLeadId,
    openLeadWorkspace,
    quotations,
    canViewFullContact,
    updateLeadTemperature,
    toggleLeadAutomation,
    logLeadCall,
    scheduleLeadMeeting,
    sendQuickMessage,
    moveLeadStage,
    setActiveModule,
  } = useCrm();

  const lead = leads.find((l) => l.id === selectedLeadId) ?? leads[0];
  const linkedQuotes = quotations.filter((q) => q.leadId === lead?.id);

  const [actionModal, setActionModal] = useState<'call' | 'wa' | 'meeting' | null>(null);
  const [callNote, setCallNote] = useState('');
  const [meetingType, setMeetingType] = useState<'Site Survey' | 'Technical Visit' | 'Office Visit'>('Site Survey');
  const [meetingDate, setMeetingDate] = useState('2026-12-10');
  const [meetingTime, setMeetingTime] = useState('11:00');
  const [engineer, setEngineer] = useState('Engr. Kamran Bhatti');
  const [waText, setWaText] = useState('');
  const [stageError, setStageError] = useState('');

  if (!lead) return null;

  const stages = PIPELINE_STAGES[lead.pipeline];
  const currentIdx = stages.indexOf(lead.stage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={lead.name} size="md" tone="dark" />
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
              {lead.name}
            </h1>
            <div className="font-mono text-[11px] text-[#808080]">
              {lead.id} · {lead.pipeline} · {lead.city}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={lead.id}
            onChange={(e) => {
              openLeadWorkspace(e.target.value);
              setStageError('');
            }}
            aria-label="Switch lead"
            className="rounded-lg border border-[#DDE0E6] bg-white px-3 py-2 text-xs font-medium text-[#333333] focus:border-[#F58220] focus:outline-none"
          >
            {leads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.id} · {l.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => toggleLeadAutomation(lead.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE0E6] bg-white px-3 py-2 text-xs font-semibold text-[#333333] hover:bg-[#F5F6F8] whitespace-nowrap"
          >
            {lead.automationPaused ? (
              <>
                <PlayCircle className="h-3.5 w-3.5 text-[#15803D]" /> Resume
              </>
            ) : (
              <>
                <PauseCircle className="h-3.5 w-3.5 text-[#808080]" /> Pause Auto
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActionModal('call')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE0E6] bg-white px-3 py-2 text-xs font-semibold text-[#333333] hover:bg-[#F5F6F8]"
          >
            <PhoneCall className="h-3.5 w-3.5 text-[#F58220]" /> Call
          </button>
          <button
            type="button"
            onClick={() => setActionModal('wa')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE0E6] bg-white px-3 py-2 text-xs font-semibold text-[#333333] hover:bg-[#F5F6F8]"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#15803D]" /> WhatsApp
          </button>
          <button
            type="button"
            onClick={() => setActionModal('meeting')}
            className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white"
          >
            <CalendarPlus className="h-3.5 w-3.5" /> Book Visit
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Value" value={formatPkr(lead.estimatedValuePkr, true)} meta={lead.owner.split(' ')[0]} />
        <KpiCard
          label="System"
          value={<>{lead.systemKw} <span className="text-sm font-medium text-[#808080]">kW</span></>}
        />
        <KpiCard
          label="Advance"
          value={formatPkr(lead.advancePaidPkr, true)}
        />
        <KpiCard
          label="Response"
          value={lead.firstResponseMinutes !== null ? `${lead.firstResponseMinutes}m` : '—'}
        />
      </div>

      {/* Stage Stepper */}
      <div className="rounded-xl border border-[#E6E8EC] bg-white p-4">
        {stageError && <div className="mb-2 text-xs font-medium text-[#C51E27]">{stageError}</div>}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {stages.map((s, i) => {
            const isCurrent = s === lead.stage;
            const isPast = i < currentIdx && lead.stage !== 'Lost';
            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  const res = moveLeadStage(lead.id, s);
                  setStageError(res.ok ? '' : res.error ?? '');
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isCurrent
                    ? 'delta-gradient-brand text-white'
                    : isPast
                    ? 'bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]'
                    : 'bg-[#F2F3F6] text-[#595959] hover:bg-[#E6E8EC] hover:text-[#333333]'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Split: Profile (4) + Activity (8) — matched row height */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-[#E6E8EC] bg-white p-5 lg:col-span-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#333333]">Profile</h2>
            <dl className="mt-3 divide-y divide-[#F0F1F4] text-xs">
              <div className="flex justify-between py-2">
                <dt className="text-[#808080]">Phone</dt>
                <dd className="font-mono text-[#333333]">{maskPhone(lead.phone, canViewFullContact)}</dd>
              </div>
              <div className="flex justify-between gap-2 py-2">
                <dt className="text-[#808080]">Email</dt>
                <dd className="truncate text-[#333333]">{lead.email}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[#808080]">Bill / mo</dt>
                <dd className="font-mono tabular-nums text-[#333333]">{formatPkr(lead.monthlyBillPkr, true)}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-[#808080]">Roof</dt>
                <dd className="truncate text-[#333333]">{lead.roofType}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-4 border-t border-[#F0F1F4] pt-3.5">
            <div className="mb-2 text-[11px] font-semibold text-[#808080]">Temperature</div>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#F2F3F6] p-1">
              {(['Hot', 'Warm', 'Cold'] as Temperature[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updateLeadTemperature(lead.id, t)}
                  className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                    lead.temperature === t
                      ? t === 'Hot'
                        ? 'bg-[#C51E27] text-white'
                        : t === 'Warm'
                        ? 'bg-[#F58220] text-white'
                        : 'bg-[#333333] text-white'
                      : 'text-[#595959] hover:text-[#333333]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Clean Timeline */}
        <div className="flex flex-col rounded-xl border border-[#E6E8EC] bg-white p-5 lg:col-span-8">
          <div className="flex items-center justify-between border-b border-[#F0F1F4] pb-3">
            <h2 className="font-display text-sm font-semibold text-[#333333]">Activity</h2>
            <span className="font-mono text-[11px] text-[#808080]">{lead.activities.length}</span>
          </div>
          <div className="mt-2 divide-y divide-[#F0F1F4]">
            {lead.activities.map((act) => (
              <div
                key={act.id}
                className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3 text-xs text-[#333333]">
                  <span className="w-16 shrink-0 font-mono text-[10px] font-semibold uppercase text-[#808080]">
                    {act.type}
                  </span>
                  <span>{act.summary}</span>
                </div>
                <div className="shrink-0 font-mono text-[11px] text-[#9A9FA8] sm:text-right">
                  {act.actor.split(' ')[0]} · {act.at}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Row: Attribution (6) + Quotations (6) */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-[#E6E8EC] bg-white p-5">
          <h2 className="font-display text-sm font-semibold text-[#333333]">Attribution</h2>
          <ul className="mt-3 divide-y divide-[#F0F1F4] text-xs">
            {lead.attributions.map((attr, idx) => (
              <li key={idx} className="flex items-start justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <div className="font-semibold text-[#333333]">{attr.channel}</div>
                  <div className="truncate text-[11px] text-[#808080]">{attr.campaign}</div>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-[#9A9FA8]">{attr.at}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[#E6E8EC] bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#333333]">Quotes</h2>
            <button
              type="button"
              onClick={() => setActiveModule('quotations')}
              className="text-xs font-semibold text-[#F58220] hover:text-[#C51E27]"
            >
              All
            </button>
          </div>
          {linkedQuotes.length === 0 ? (
            <p className="mt-3 text-xs text-[#9A9FA8]">None yet</p>
          ) : (
            <ul className="mt-3 divide-y divide-[#F0F1F4] text-xs">
              {linkedQuotes.map((q) => (
                <li key={q.id} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                  <div>
                    <div className="font-mono font-semibold text-[#333333]">{q.id} v{q.version}</div>
                    <div className="text-[11px] text-[#808080]">{q.status}</div>
                  </div>
                  <span className="font-mono font-semibold tabular-nums text-[#333333]">
                    {formatPkr(q.totalPkr, true)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Pop-up Action Modals */}
      <PopupModal
        open={actionModal === 'call'}
        onClose={() => setActionModal(null)}
        title="Log Call"
        subtitle={lead.name}
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!callNote.trim()) return;
            logLeadCall(lead.id, callNote);
            setCallNote('');
            setActionModal(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className={LABEL_CLS}>Outcome *</label>
            <textarea
              required
              rows={3}
              value={callNote}
              onChange={(e) => setCallNote(e.target.value)}
              placeholder="Summary of call..."
              className={INPUT_CLS}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setActionModal(null)} className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]">
              Cancel
            </button>
            <button type="submit" className="delta-gradient-brand rounded-lg px-4 py-2 text-xs font-semibold text-white">
              Save
            </button>
          </div>
        </form>
      </PopupModal>

      <PopupModal
        open={actionModal === 'wa'}
        onClose={() => setActionModal(null)}
        title="Send WhatsApp"
        subtitle={lead.name}
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!waText.trim()) return;
            sendQuickMessage({
              recipient: lead.name,
              phone: lead.phone,
              city: lead.city,
              channel: 'WhatsApp',
              body: waText.trim(),
              recordRef: lead.id,
            });
            setWaText('');
            setActionModal(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className={LABEL_CLS}>Message *</label>
            <textarea
              required
              rows={3}
              value={waText}
              onChange={(e) => setWaText(e.target.value)}
              placeholder="Write message..."
              className={INPUT_CLS}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setActionModal(null)} className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]">
              Cancel
            </button>
            <button type="submit" className="delta-gradient-brand rounded-lg px-4 py-2 text-xs font-semibold text-white">
              Send
            </button>
          </div>
        </form>
      </PopupModal>

      <PopupModal
        open={actionModal === 'meeting'}
        onClose={() => setActionModal(null)}
        title="Book Site Visit"
        subtitle={lead.name}
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            scheduleLeadMeeting(lead.id, meetingType, meetingDate, meetingTime, engineer);
            setActionModal(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className={LABEL_CLS}>Type</label>
            <select
              value={meetingType}
              onChange={(e) => setMeetingType(e.target.value as typeof meetingType)}
              className={INPUT_CLS}
            >
              <option value="Site Survey">Site Survey</option>
              <option value="Technical Visit">Technical Visit</option>
              <option value="Office Visit">Office Visit</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Date</label>
              <input type="date" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} className={`${INPUT_CLS} font-mono`} />
            </div>
            <div>
              <label className={LABEL_CLS}>Time</label>
              <input type="time" value={meetingTime} onChange={(e) => setMeetingTime(e.target.value)} className={`${INPUT_CLS} font-mono`} />
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Engineer</label>
            <select value={engineer} onChange={(e) => setEngineer(e.target.value)} className={INPUT_CLS}>
              <option>Engr. Kamran Bhatti</option>
              <option>Engr. Waqas Ali</option>
              <option>Engr. Danish Malik</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setActionModal(null)} className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]">
              Cancel
            </button>
            <button type="submit" className="delta-gradient-brand rounded-lg px-4 py-2 text-xs font-semibold text-white">
              Confirm
            </button>
          </div>
        </form>
      </PopupModal>
    </div>
  );
};
