import React, { useState } from 'react';
import { CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import { maskPhone } from '../data/seed';
import type { City, IntakeChannel, PipelineType } from '../types/crm';
import { Avatar, KpiCard, PopupModal, SegmentedTabs, StatusDot } from '../components/ui/CrmUi';

const SAMPLE_IMPORT_ROWS: Array<{
  row: number;
  name: string;
  phone: string;
  email: string;
  city: string;
  pipeline: PipelineType;
  channel: IntakeChannel;
  systemKw: number;
  status: 'Valid' | 'Unsupported City' | 'Duplicate';
}> = [
  { row: 1, name: 'Tariq Jamil Residence', phone: '0300-8841200', email: 'tariq.j@gmail.com', city: 'Lahore', pipeline: 'Domestic', channel: 'Walk-in', systemKw: 15, status: 'Valid' },
  { row: 2, name: 'Clifton Dental Studio', phone: '0321-5520190', email: 'info@cliftondental.pk', city: 'Karachi', pipeline: 'Commercial', channel: 'Referral', systemKw: 35, status: 'Valid' },
  { row: 3, name: 'Margalla Guest House', phone: '0345-8820114', email: 'stay@margalla.pk', city: 'Islamabad', pipeline: 'Commercial', channel: 'Phone Call', systemKw: 40, status: 'Valid' },
  { row: 4, name: 'Dr. Salman Akram', phone: '0300-4561120', email: 'salman.akram@gmail.com', city: 'Lahore', pipeline: 'Domestic', channel: 'Meta Facebook', systemKw: 15, status: 'Duplicate' },
  { row: 5, name: 'Sialkot Sports Works', phone: '0301-7712009', email: 'ops@sialkotsports.pk', city: 'Sialkot', pipeline: 'Industrial', channel: 'Dealer', systemKw: 200, status: 'Unsupported City' },
];

export const FoundationModule: React.FC = () => {
  const { people, audit, canViewFullContact, effectiveCity, importLeadsBatch, setActiveModule } = useCrm();
  const [tab, setTab] = useState<'people' | 'audit'>('people');
  const [importOpen, setImportOpen] = useState(false);
  const [imported, setImported] = useState(false);

  const scopedPeople = people.filter((p) => effectiveCity === 'All' || p.city === effectiveCity);
  const customerCount = scopedPeople.filter((p) => p.isCustomer).length;
  const validRows = SAMPLE_IMPORT_ROWS.filter((r) => r.status === 'Valid');

  const handleCommitImport = () => {
    importLeadsBatch(
      validRows.map((r) => ({
        name: r.name,
        phone: r.phone,
        email: r.email,
        city: r.city as City,
        pipeline: r.pipeline,
        channel: r.channel,
        systemKw: r.systemKw,
      }))
    );
    setImported(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Data
        </h1>
        <button
          type="button"
          onClick={() => setImportOpen(true)}
          className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Import Excel
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="People" value={scopedPeople.length} />
        <KpiCard label="Customers" value={customerCount} />
        <KpiCard label="Audit" value={audit.length} onClick={() => setTab('audit')} />
      </div>

      <SegmentedTabs
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        options={[
          { id: 'people', label: 'People', count: scopedPeople.length },
          { id: 'audit', label: 'Audit Log', count: audit.length },
        ]}
      />

      {tab === 'people' ? (
        <div className="overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Person</th>
                  <th className="px-3 py-3 font-medium">Phone</th>
                  <th className="px-3 py-3 font-medium">City</th>
                  <th className="px-3 py-3 font-medium">Segment</th>
                  <th className="px-5 py-3 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {scopedPeople.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={p.name} />
                        <div>
                          <div className="font-semibold text-[#333333]">{p.name}</div>
                          <div className="font-mono text-[10px] text-[#9A9FA8]">{p.id} · {p.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-[#333333]">
                      {maskPhone(p.phoneNormalized, canViewFullContact)}
                    </td>
                    <td className="px-3 py-3 text-[#595959]">{p.city}</td>
                    <td className="px-3 py-3 text-[#595959]">{p.defaultType}</td>
                    <td className="px-5 py-3 text-right">
                      <StatusDot label={p.isCustomer ? 'Customer' : 'Lead'} tone={p.isCustomer ? 'green' : 'gray'} />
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
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] text-[#808080]">
                  <th className="px-5 py-3 font-medium">Time</th>
                  <th className="px-3 py-3 font-medium">Actor</th>
                  <th className="px-3 py-3 font-medium">Entity</th>
                  <th className="px-3 py-3 font-medium">Action</th>
                  <th className="px-5 py-3 font-medium">Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {audit.map((a) => (
                  <tr key={a.id} className="hover:bg-[#F9FAFB]">
                    <td className="px-5 py-3 font-mono text-[11px] text-[#808080] whitespace-nowrap">{a.at}</td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-[#333333]">{a.actor}</div>
                      <div className="text-[10px] text-[#9A9FA8]">{a.role}</div>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#333333]">{a.entityId}</td>
                    <td className="px-3 py-3 font-semibold text-[#333333]">{a.action}</td>
                    <td className="px-5 py-3 text-[#595959]">
                      <span className="text-[#9A9FA8]">{a.oldValue}</span>
                      <span className="mx-1.5 text-[#CFD3DA]">→</span>
                      <span className="text-[#333333]">{a.newValue}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Excel Importer Pop-up Modal */}
      <PopupModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Excel Lead Import"
        subtitle="delta_leads_migration_dec2026.xlsx · 3 valid · 1 duplicate · 1 error"
        size="xl"
      >
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-xl border border-[#E6E8EC]">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F0F1F4] bg-[#F9FAFB] text-[#808080]">
                  <th className="px-3 py-2.5 font-medium">#</th>
                  <th className="px-3 py-2.5 font-medium">Name</th>
                  <th className="px-3 py-2.5 font-medium">Phone</th>
                  <th className="px-3 py-2.5 font-medium">City</th>
                  <th className="px-3 py-2.5 font-medium">Pipeline</th>
                  <th className="px-3 py-2.5 text-right font-medium">kW</th>
                  <th className="px-3 py-2.5 text-right font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F1F4]">
                {SAMPLE_IMPORT_ROWS.map((r) => (
                  <tr key={r.row}>
                    <td className="px-3 py-2.5 font-mono text-[#9A9FA8]">{r.row}</td>
                    <td className="px-3 py-2.5 font-semibold text-[#333333]">{r.name}</td>
                    <td className="px-3 py-2.5 font-mono text-[#595959]">{r.phone}</td>
                    <td className="px-3 py-2.5 text-[#595959]">{r.city}</td>
                    <td className="px-3 py-2.5 text-[#595959]">{r.pipeline}</td>
                    <td className="px-3 py-2.5 text-right font-mono">{r.systemKw}</td>
                    <td className="px-3 py-2.5 text-right">
                      <StatusDot
                        label={r.status}
                        tone={r.status === 'Valid' ? 'green' : r.status === 'Duplicate' ? 'orange' : 'red'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end gap-2 border-t border-[#F0F1F4] pt-4">
            <button
              type="button"
              onClick={() => setImportOpen(false)}
              className="rounded-lg border border-[#DDE0E6] px-4 py-2 text-xs font-semibold text-[#595959]"
            >
              Close
            </button>
            {imported ? (
              <button
                type="button"
                onClick={() => {
                  setImportOpen(false);
                  setActiveModule('pipelines');
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803D] px-4 py-2 text-xs font-semibold text-white"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Open Pipelines
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCommitImport}
                className="delta-gradient-brand rounded-lg px-4 py-2 text-xs font-semibold text-white"
              >
                Import {validRows.length} Valid Rows
              </button>
            )}
          </div>
        </div>
      </PopupModal>
    </div>
  );
};
