import React, { useState } from 'react';
import { Clock, Send } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { maskPhone } from '../data/seed';
import type { City } from '../types/crm';
import { Avatar, INPUT_CLS, KpiCard, LABEL_CLS, PopupModal, SegmentedTabs, StatusDot } from '../components/ui/CrmUi';

export const MessagingModule: React.FC = () => {
  const {
    messages,
    templates,
    people,
    effectiveCity,
    canViewFullContact,
    rules,
    sendQuickMessage,
    updateTemplate,
    togglePersonConsent,
  } = useCrm();

  const [tab, setTab] = useState<'log' | 'templates' | 'consent'>('log');
  const [composeOpen, setComposeOpen] = useState(false);

  const [recipient, setRecipient] = useState('Dr. Salman Akram');
  const [phone, setPhone] = useState('+923004561120');
  const [city, setCity] = useState<City>('Lahore');
  const [channel, setChannel] = useState<'WhatsApp' | 'SMS' | 'Email'>('WhatsApp');
  const [body, setBody] = useState('');

  const scopedMessages = messages.filter((m) => effectiveCity === 'All' || m.city === effectiveCity);
  const delivered = scopedMessages.filter((m) => m.status === 'Delivered' || m.status === 'Read').length;
  const queued = scopedMessages.filter((m) => m.status.startsWith('Queued')).length;
  const optedIn = people.filter((p) => p.whatsappOptIn).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Messages
        </h1>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 text-xs text-[#808080] sm:inline-flex">
            <Clock className="h-3.5 w-3.5 text-[#F58220]" />
            <span className="font-mono text-[#333333]">{rules.quietHoursStart}–{rules.quietHoursEnd}</span>
          </span>
          <button
            type="button"
            onClick={() => setComposeOpen(true)}
            className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" />
            Compose
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Sent" value={scopedMessages.length} />
        <KpiCard label="Delivered" value={delivered} meta={scopedMessages.length ? `${Math.round((delivered / scopedMessages.length) * 100)}%` : undefined} />
        <KpiCard label="Queued" value={queued} />
        <KpiCard label="Opt-In" value={`${optedIn}/${people.length}`} onClick={() => setTab('consent')} />
      </div>

      <SegmentedTabs
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        options={[
          { id: 'log', label: 'Log', count: scopedMessages.length },
          { id: 'templates', label: 'Templates', count: templates.length },
          { id: 'consent', label: 'Consent', count: people.length },
        ]}
      />

      {tab === 'log' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Recipient</th>
                  <th className="px-3 py-3 font-medium">Channel</th>
                  <th className="px-3 py-3 font-medium">Message</th>
                  <th className="px-3 py-3 font-medium">Time</th>
                  <th className="px-5 py-3 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {scopedMessages.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={m.recipient} />
                        <div>
                          <div className="font-semibold text-[#333333]">{m.recipient}</div>
                          <div className="font-mono text-[10px] text-[#9A9FA8]">
                            {maskPhone(m.phone, canViewFullContact)} · {m.city}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-[#333333]">{m.channel}</div>
                      <div className="text-[10px] text-[#9A9FA8]">{m.event}</div>
                    </td>
                    <td className="max-w-xs truncate px-3 py-3 text-[#595959]">{m.preview}</td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#808080]">{m.at}</td>
                    <td className="px-5 py-3 text-right">
                      <StatusDot
                        label={m.status}
                        tone={
                          m.status === 'Read' || m.status === 'Delivered'
                            ? 'green'
                            : m.status.startsWith('Queued')
                            ? 'orange'
                            : m.status === 'Failed'
                            ? 'red'
                            : 'gray'
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'templates' && (
        <div className="grid gap-4 md:grid-cols-2">
          {templates.map((tpl) => (
            <div key={tpl.id} className="flex flex-col justify-between gap-3 rounded-xl border border-[#E6E8EC] bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-mono text-xs font-bold text-[#333333]">{tpl.name}</div>
                  <div className="text-[11px] text-[#808080]">
                    {tpl.event} · {tpl.channel} · {tpl.language}
                  </div>
                </div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#333333]">
                  <input
                    type="checkbox"
                    checked={tpl.active}
                    onChange={(e) => updateTemplate(tpl.id, tpl.body, e.target.checked)}
                  />
                  Active
                </label>
              </div>
              <textarea
                rows={3}
                defaultValue={tpl.body}
                onBlur={(e) => updateTemplate(tpl.id, e.target.value, tpl.active)}
                className={`${INPUT_CLS} leading-5`}
              />
            </div>
          ))}
        </div>
      )}

      {tab === 'consent' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#F0F1F4] text-[#808080]">
                <th className="px-5 py-3 font-medium">Person</th>
                <th className="px-3 py-3 font-medium">Phone</th>
                <th className="px-3 py-3 font-medium">Language</th>
                <th className="px-3 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F1F4]">
              {people.map((p) => (
                <tr key={p.id} className="hover:bg-[#F9FAFB]">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={p.name} />
                      <span className="font-semibold text-[#333333]">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-[#595959]">{maskPhone(p.phoneNormalized, canViewFullContact)}</td>
                  <td className="px-3 py-3 text-[#595959]">{p.language}</td>
                  <td className="px-3 py-3">
                    <StatusDot label={p.whatsappOptIn ? 'Opted In' : 'Opted Out'} tone={p.whatsappOptIn ? 'green' : 'red'} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => togglePersonConsent(p.id)}
                      className="rounded-lg border border-[#DDE0E6] px-2.5 py-1 text-[11px] font-semibold text-[#595959] hover:bg-[#F5F6F8]"
                    >
                      {p.whatsappOptIn ? 'STOP' : 'Opt In'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Compose Message Pop-up Modal */}
      <PopupModal open={composeOpen} onClose={() => setComposeOpen(false)} title="Compose Message" size="sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!body.trim()) return;
            sendQuickMessage({ recipient, phone, city, channel, body: body.trim(), recordRef: 'MANUAL' });
            setBody('');
            setComposeOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className={LABEL_CLS}>Recipient</label>
            <input value={recipient} onChange={(e) => setRecipient(e.target.value)} className={INPUT_CLS} />
          </div>
          <div>
            <label className={LABEL_CLS}>Phone</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className={`${INPUT_CLS} font-mono`} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL_CLS}>Channel</label>
              <select value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)} className={INPUT_CLS}>
                <option>WhatsApp</option>
                <option>SMS</option>
                <option>Email</option>
              </select>
            </div>
            <div>
              <label className={LABEL_CLS}>City</label>
              <select value={city} onChange={(e) => setCity(e.target.value as City)} className={INPUT_CLS}>
                <option>Lahore</option>
                <option>Karachi</option>
                <option>Islamabad</option>
              </select>
            </div>
          </div>
          <div>
            <label className={LABEL_CLS}>Message *</label>
            <textarea
              required
              rows={3}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write message..."
              className={INPUT_CLS}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-[#F0F1F4] pt-4">
            <button type="button" onClick={() => setComposeOpen(false)} className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]">
              Cancel
            </button>
            <button type="submit" className="delta-gradient-brand inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white">
              <Send className="h-3.5 w-3.5" /> Send
            </button>
          </div>
        </form>
      </PopupModal>
    </div>
  );
};
