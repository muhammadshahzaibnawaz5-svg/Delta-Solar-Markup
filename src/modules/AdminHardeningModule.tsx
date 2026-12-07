import React, { useState } from 'react';
import { CheckCircle2, Shield } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import type { CrmRules } from '../types/crm';
import { Avatar, INPUT_CLS, KpiCard, LABEL_CLS, SegmentedTabs, StatusDot } from '../components/ui/CrmUi';

const ACCEPTANCE_SCENARIOS = [
  { id: 'S1', title: 'Meta & TikTok intake', module: 'Intake' },
  { id: 'S2', title: 'Survey reminders & loss gate', module: 'Pipelines' },
  { id: 'S3', title: 'Price list & advance gate', module: 'Quotes' },
  { id: 'S4', title: 'Won conversion & receipts', module: 'Finance' },
  { id: 'S5', title: 'Ticket SLA & pause', module: 'Tickets' },
  { id: 'S6', title: 'City stock control', module: 'Inventory' },
  { id: 'S7', title: 'BESS & OMN routing', module: 'Service' },
];

export const AdminHardeningModule: React.FC = () => {
  const { users, rules, toggleUserStatus, updateRules } = useCrm();
  const [tab, setTab] = useState<'users' | 'rules' | 'security'>('users');
  const [draft, setDraft] = useState<CrmRules>(rules);
  const [checked, setChecked] = useState<Record<string, boolean>>({
    S1: true,
    S2: true,
    S3: true,
    S4: true,
    S5: true,
    S6: true,
    S7: true,
  });

  const activeUsers = users.filter((u) => u.status === 'Active').length;
  const twoFaCount = users.filter((u) => u.twoFactorEnabled).length;
  const passedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
        Settings
      </h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Users" value={`${activeUsers}/${users.length}`} />
        <KpiCard label="2FA" value={twoFaCount} />
        <KpiCard label="Checks" value={`${passedCount}/${ACCEPTANCE_SCENARIOS.length}`} onClick={() => setTab('security')} />
      </div>

      <SegmentedTabs
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        options={[
          { id: 'users', label: 'Users', count: users.length },
          { id: 'rules', label: 'Rules' },
          { id: 'security', label: 'Security' },
        ]}
      />

      {tab === 'users' && (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-3 py-3 font-medium">Role</th>
                  <th className="px-3 py-3 font-medium">Scope</th>
                  <th className="px-3 py-3 text-right font-medium">Max Disc</th>
                  <th className="px-3 py-3 font-medium">2FA</th>
                  <th className="px-3 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} />
                        <div>
                          <div className="font-semibold text-[#333333]">{u.name}</div>
                          <div className="font-mono text-[10px] text-[#9A9FA8]">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-medium text-[#333333]">{u.role}</td>
                    <td className="px-3 py-3 text-[#595959]">{u.cityScope}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-[#333333]">{u.discountLimitPct}%</td>
                    <td className="px-3 py-3 text-[#595959]">{u.twoFactorEnabled ? 'On' : 'Optional'}</td>
                    <td className="px-3 py-3">
                      <StatusDot
                        label={u.status}
                        tone={u.status === 'Active' ? 'green' : u.status === 'On Leave' ? 'orange' : 'red'}
                      />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleUserStatus(u.id)}
                        className="rounded-lg border border-[#DDE0E6] px-2.5 py-1 text-[11px] font-semibold text-[#595959] hover:bg-[#F5F6F8]"
                      >
                        {u.status === 'Active' ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'rules' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateRules(draft);
          }}
          className="space-y-5 rounded-xl border border-[#E6E8EC] bg-white p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className={LABEL_CLS}>First Response SLA (min)</label>
              <input
                type="number"
                value={draft.firstResponseMinutes}
                onChange={(e) => setDraft({ ...draft, firstResponseMinutes: Number(e.target.value) || 15 })}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Industrial Threshold (kW)</label>
              <input
                type="number"
                value={draft.commercialIndustrialThresholdKw}
                onChange={(e) => setDraft({ ...draft, commercialIndustrialThresholdKw: Number(e.target.value) || 100 })}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Quiet Hours Start (PKT)</label>
              <input
                type="time"
                value={draft.quietHoursStart}
                onChange={(e) => setDraft({ ...draft, quietHoursStart: e.target.value })}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Quiet Hours End (PKT)</label>
              <input
                type="time"
                value={draft.quietHoursEnd}
                onChange={(e) => setDraft({ ...draft, quietHoursEnd: e.target.value })}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Sales Discount Limit (%)</label>
              <input
                type="number"
                value={draft.salesDiscountLimitPct}
                onChange={(e) => setDraft({ ...draft, salesDiscountLimitPct: Number(e.target.value) || 0 })}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Manager Discount Limit (%)</label>
              <input
                type="number"
                value={draft.managerDiscountLimitPct}
                onChange={(e) => setDraft({ ...draft, managerDiscountLimitPct: Number(e.target.value) || 0 })}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Stale Lead Alert (days)</label>
              <input
                type="number"
                value={draft.staleOwnerDays}
                onChange={(e) => setDraft({ ...draft, staleOwnerDays: Number(e.target.value) || 7 })}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
            <div>
              <label className={LABEL_CLS}>Manager Escalation (days)</label>
              <input
                type="number"
                value={draft.staleManagerDays}
                onChange={(e) => setDraft({ ...draft, staleManagerDays: Number(e.target.value) || 14 })}
                className={`${INPUT_CLS} font-mono`}
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-[#F0F1F4] pt-4 text-xs">
            <label className="flex items-center gap-2.5 font-medium text-[#333333]">
              <input
                type="checkbox"
                checked={draft.bessAutoRoutingEnabled}
                onChange={(e) => setDraft({ ...draft, bessAutoRoutingEnabled: e.target.checked })}
              />
              Auto-route BESS enquiries
            </label>
            <label className="flex items-center gap-2.5 font-medium text-[#333333]">
              <input
                type="checkbox"
                checked={draft.requireCustomerConfirmForClose}
                onChange={(e) => setDraft({ ...draft, requireCustomerConfirmForClose: e.target.checked })}
              />
              Require customer confirmation before closing resolved tickets
            </label>
          </div>

          <div className="flex justify-end border-t border-[#F0F1F4] pt-4">
            <button type="submit" className="delta-gradient-brand rounded-lg px-5 py-2 text-xs font-semibold text-white">
              Save Rules
            </button>
          </div>
        </form>
      )}

      {tab === 'security' && (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { label: 'Platform', val: 'Multi-City Cloud CRM', sub: 'Lahore · Karachi · Islamabad' },
              { label: 'Encryption', val: 'TLS 1.3 + AES-256', sub: 'Role Scope · 2FA' },
              { label: 'Backups', val: 'Daily Snapshots', sub: 'Restore verified' },
            ].map((c) => (
              <div key={c.label} className="rounded-xl border border-[#E6E8EC] bg-white p-5 text-xs">
                <div className="flex items-center gap-1.5 text-[#808080]">
                  <Shield className="h-3.5 w-3.5 text-[#F58220]" />
                  {c.label}
                </div>
                <div className="mt-2 font-display text-sm font-bold text-[#333333]">{c.val}</div>
                <div className="mt-0.5 text-[11px] text-[#9A9FA8]">{c.sub}</div>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
            <div className="border-b border-[#F0F1F4] px-5 py-3.5 font-display text-sm font-semibold text-[#333333]">
              System Controls
            </div>
            <div className="divide-y divide-[#F0F1F4]">
              {ACCEPTANCE_SCENARIOS.map((sc) => (
                <label
                  key={sc.id}
                  className="flex cursor-pointer items-center justify-between gap-3 px-5 py-3 text-xs hover:bg-[#F9FAFB]"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={Boolean(checked[sc.id])}
                      onChange={(e) => setChecked((p) => ({ ...p, [sc.id]: e.target.checked }))}
                    />
                    <span className="font-mono font-bold text-[#808080]">{sc.id}</span>
                    <span className="font-medium text-[#333333]">{sc.title}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="hidden text-[11px] text-[#9A9FA8] sm:inline">{sc.module}</span>
                    {checked[sc.id] && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" />}
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
