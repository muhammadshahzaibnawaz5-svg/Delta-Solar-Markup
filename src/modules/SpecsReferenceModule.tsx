import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, FileText, Search } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import type { ModuleKey } from '../types/crm';
import { PdfView } from '../components/PdfView';
import { KpiCard, PopupModal, SegmentedTabs } from '../components/ui/CrmUi';

type GuideCategory = 'Sales' | 'Ops' | 'Engage' | 'Admin';

interface ModuleGuide {
  id: ModuleKey;
  name: string;
  category: GuideCategory;
  summary: string;
  overview: string;
  capabilities: string[];
  workflow: string[];
  roles: string[];
}

const MODULE_GUIDES: ModuleGuide[] = [
  {
    id: 'dashboard',
    name: 'Overview',
    category: 'Sales',
    summary: 'Executive KPIs, revenue trends, top deals, and live alerts.',
    overview:
      'Central command center summarizing active pipeline value, collections, open support tickets, and commissioned solar capacity across Lahore, Karachi, and Islamabad.',
    capabilities: [
      'Real-time city filtering and one-click CSV export',
      'Revenue collections trend against monthly targets',
      'Pipeline value mix by customer segment',
      'Channel conversion breakdown and active SLA alerts',
    ],
    workflow: ['Select city scope', 'Review KPIs', 'Check alerts', 'Drill into deal or module'],
    roles: ['Director', 'Regional Manager', 'Finance', 'Admin'],
  },
  {
    id: 'intake',
    name: 'Intake',
    category: 'Sales',
    summary: 'Multi-channel lead capture, deduplication, and routing.',
    overview:
      'Captures incoming enquiries from Meta, TikTok, Instagram, walk-ins, dealers, and phone calls with automatic phone normalization, duplicate checks, and city-based routing.',
    capabilities: [
      'Unified enquiry entry for digital and offline channels',
      'Automatic phone matching to prevent duplicate contacts',
      'Review queue for incomplete or outside-area enquiries',
      'Direct routing for BESS, service, and complaint requests',
    ],
    workflow: ['Enquiry received', 'Phone normalized', 'City validated', 'Assigned to owner'],
    roles: ['Sales', 'Marketing', 'Support', 'Regional Manager'],
  },
  {
    id: 'pipelines',
    name: 'Pipelines',
    category: 'Sales',
    summary: 'Visual boards across Domestic, Commercial, Industrial, and BESS.',
    overview:
      'Tracks every deal from initial enquiry through site survey, proposal, negotiation, and closing with tailored stages for each solar segment.',
    capabilities: [
      'Kanban board and sortable table view toggle',
      'Separate stage flows for Domestic, Commercial, Industrial, Upsell, and BESS',
      'Temperature filtering (Hot, Warm, Cold) and stale-deal tracking',
      'Mandatory loss reasons and advance payment verification before closing',
    ],
    workflow: ['New lead', 'Survey', 'Proposal', 'Negotiation', 'Won / Lost'],
    roles: ['Sales', 'Regional Manager', 'Director'],
  },
  {
    id: 'workspace',
    name: 'Workspace',
    category: 'Sales',
    summary: 'Complete deal view with profile, timeline, and linked quotes.',
    overview:
      'Gives sales representatives a single workspace to advance stages, update deal temperature, log calls and meetings, review source attribution, and track quotations.',
    capabilities: [
      'Interactive stage progression bar with validation',
      'Call outcome logging, meeting booking, and follow-up notes',
      'Full multi-touch campaign attribution history',
      'Role-based contact masking and quick WhatsApp actions',
    ],
    workflow: ['Open lead', 'Log activity', 'Schedule survey', 'Send quote', 'Close deal'],
    roles: ['Sales', 'Regional Manager', 'Director'],
  },
  {
    id: 'customers',
    name: 'Customers',
    category: 'Sales',
    summary: 'Installed solar sites, inverter serials, and warranty tracking.',
    overview:
      'Maintains a complete directory of converted customers including commissioned capacity, inverter and panel serial numbers, utility connections, and payment balances.',
    capabilities: [
      'Instant search by customer name, city, or serial number',
      'Warranty status tracking for in-warranty and post-warranty sites',
      'One-click slide drawer with full site and billing summary',
      'Seamless handoff from Won deal without re-entering customer details',
    ],
    workflow: ['Deal won', 'Profile activated', 'Site commissioned', 'Ongoing support'],
    roles: ['Sales', 'Support', 'Engineer', 'Finance'],
  },
  {
    id: 'quotations',
    name: 'Quotes',
    category: 'Sales',
    summary: 'Standardized pricing, discount approvals, and payment terms.',
    overview:
      'Generates versioned solar quotations using approved segment price lists, enforces discount authorization thresholds, and attaches milestone payment schedules.',
    capabilities: [
      'Locked price list for panels, inverters, batteries, and BOS items',
      'Role-based discount limits with manager and director approval queue',
      'Configurable milestone templates (advance, delivery, commissioning)',
      'Automatic conversion to project schedule upon acceptance',
    ],
    workflow: ['Build quote', 'Approval check', 'Send to client', 'Accepted', 'Invoice created'],
    roles: ['Sales', 'Regional Manager', 'Director', 'Finance'],
  },
  {
    id: 'projects',
    name: 'Projects',
    category: 'Ops',
    summary: 'Installation milestones, net-metering, and site commissioning.',
    overview:
      'Coordinates post-sale engineering handover from advance verification through structure mounting, wiring, utility net-metering, and final customer sign-off.',
    capabilities: [
      'Clear percentage progress tracking across installation stages',
      'Advance payment clearance gate before dispatch',
      'City utility tracking (LESCO, KE, IESCO) and crew assignments',
      'Milestone payment linkage and commissioning checklist',
    ],
    workflow: ['Handover', 'Material dispatch', 'Installation', 'Net-metering', 'Commissioned'],
    roles: ['Engineer', 'Regional Manager', 'Store', 'Director'],
  },
  {
    id: 'complaints',
    name: 'Tickets',
    category: 'Ops',
    summary: 'After-sales support tickets, SLA timers, and parts dispatch.',
    overview:
      'Manages inverter faults, generation drops, and warranty claims with live SLA tracking, automatic clock pause while awaiting replacement parts, and direct stock issue.',
    capabilities: [
      'Live SLA countdown with breach alerts and escalations',
      'Automatic SLA pause when a ticket waits on warehouse stock',
      'Direct spare-part issuance deducted from city warehouse inventory',
      'Customer confirmation safeguard before closing resolved tickets',
    ],
    workflow: ['Ticket logged', 'Assigned', 'Inspection', 'Parts / Repair', 'Resolved'],
    roles: ['Support', 'Engineer', 'Store', 'Regional Manager'],
  },
  {
    id: 'service-omn',
    name: 'Service',
    category: 'Ops',
    summary: 'Preventive maintenance, panel cleaning, and yield verification.',
    overview:
      'Schedules post-warranty Operation & Maintenance visits, records pre- and post-service energy yield improvements, and routes battery or expansion interest back to Sales.',
    capabilities: [
      'Pre- and post-visit kWh yield tracking with automatic gain calculation',
      'Engineer visit scheduling and service fee billing',
      'One-click upsell lead creation for battery or capacity upgrades',
      'Verified completion history per customer site',
    ],
    workflow: ['Scheduled', 'Pre-check', 'Cleaning / Tuning', 'Yield verified', 'Completed'],
    roles: ['Engineer', 'Support', 'Regional Manager'],
  },
  {
    id: 'inventory',
    name: 'Inventory',
    category: 'Ops',
    summary: 'Multi-city warehouse stock, reservations, and purchase orders.',
    overview:
      'Tracks on-hand, reserved, and available stock separately across Lahore, Karachi, and Islamabad warehouses with low-stock alerts, stock ledger history, and supplier POs.',
    capabilities: [
      'City-level visibility for panels, inverters, batteries, and breakers',
      'Low-stock threshold highlights to prevent installation delays',
      'Full movement ledger for receipts, allocations, and ticket issues',
      'Supplier purchase order creation and goods-received tracking',
    ],
    workflow: ['Create PO', 'Receive stock', 'Reserve for site', 'Dispatch / Issue'],
    roles: ['Store', 'Finance', 'Regional Manager', 'Director'],
  },
  {
    id: 'messaging',
    name: 'Messages',
    category: 'Engage',
    summary: 'WhatsApp, SMS, and email logs with quiet-hours protection.',
    overview:
      'Automates customer notifications across deal and service stages while honoring Pakistan Standard Time quiet hours and individual opt-in preferences.',
    capabilities: [
      'Delivery and read-status tracking across WhatsApp, SMS, and Email',
      'Automatic quiet-hours queue for after-hours outbound messages',
      'Editable message templates with active/inactive toggles',
      'Per-contact consent management with instant opt-out controls',
    ],
    workflow: ['Trigger or compose', 'Consent check', 'Quiet-hours check', 'Delivered'],
    roles: ['Sales', 'Support', 'Marketing', 'Admin'],
  },
  {
    id: 'reminders',
    name: 'Calendar',
    category: 'Engage',
    summary: 'Weekly team schedule and unified follow-up reminder queue.',
    overview:
      'Combines site surveys, installation handovers, payment follow-ups, and service calls into a shared weekly strip and actionable checklist.',
    capabilities: [
      'Five-day weekly schedule strip filtered by city',
      'Overdue, upcoming, and completed status counts at a glance',
      'One-click completion toggle from the unified queue',
      'Automatic reminder creation from booked meetings and surveys',
    ],
    workflow: ['Scheduled', 'Reminder due', 'Action taken', 'Marked complete'],
    roles: ['All Staff'],
  },
  {
    id: 'feedback',
    name: 'CSAT',
    category: 'Engage',
    summary: 'Post-installation and post-service customer satisfaction.',
    overview:
      'Collects 1-to-5 star customer ratings after commissioning and resolved support tickets, automatically flagging low scores for recovery calls.',
    capabilities: [
      'Average CSAT score with visual star indicator and trend sparkline',
      'Automatic recovery-call flagging for 1- and 2-star responses',
      'One-click follow-up call logging for support managers',
      'Filterable by city and linked service trigger',
    ],
    workflow: ['Survey sent', 'Rating received', 'Low-score alert', 'Recovery logged'],
    roles: ['Support', 'Regional Manager', 'Director'],
  },
  {
    id: 'marketing',
    name: 'Marketing',
    category: 'Engage',
    summary: 'Social content calendar, approvals, and offline activations.',
    overview:
      'Plans social media campaigns and offline exhibitions with a structured review workflow and direct attribution to captured leads and won revenue.',
    capabilities: [
      'Stage workflow from Draft through Review, Approved, and Published',
      'Attributed lead counts and won revenue per campaign post',
      'Offline event tracker for expos, dealer meets, and society desks',
      'Quick pop-up forms to schedule new posts and events',
    ],
    workflow: ['Draft', 'Manager review', 'Approved', 'Scheduled', 'Published'],
    roles: ['Marketing', 'Regional Manager', 'Director'],
  },
  {
    id: 'finance',
    name: 'Finance',
    category: 'Admin',
    summary: 'Milestone invoicing, receipts, expenses, and job profitability.',
    overview:
      'Manages customer billing, partial and full payment receipts, credit notes, vendor expense bills, and per-project net margin analysis.',
    capabilities: [
      'Sequential invoice and receipt numbering with overdue tracking',
      'Quick payment recording and credit note issuance',
      'Vendor bill logging linked to city and project reference',
      'Restricted job profitability view showing stock, labor, and net margin',
    ],
    workflow: ['Invoice issued', 'Payment received', 'Receipt generated', 'Margin calculated'],
    roles: ['Finance', 'Director', 'Regional Manager', 'Admin'],
  },
  {
    id: 'hr',
    name: 'Team',
    category: 'Admin',
    summary: 'Staff directory, city assignments, and leave approvals.',
    overview:
      'Centralizes employee profiles, reporting lines, field availability, and leave requests with designated backup owners to keep lead response times steady.',
    capabilities: [
      'City-scoped employee directory with privacy-masked phone numbers',
      'Live status indicators for office, field visits, and on-leave staff',
      'Backup owner assignment during approved leave periods',
      'One-click approve or reject actions on pending requests',
    ],
    workflow: ['Leave requested', 'Backup assigned', 'Manager decision', 'Rotation updated'],
    roles: ['HR', 'Regional Manager', 'Director', 'Admin'],
  },
  {
    id: 'performance',
    name: 'KPIs',
    category: 'Admin',
    summary: 'Weighted monthly scorecards for sales, engineering, and finance.',
    overview:
      'Evaluates team performance against role-specific targets including first-response speed, booked surveys, ticket SLA compliance, and same-day receipts.',
    capabilities: [
      'Weighted 100-point monthly scorecards per team member',
      'Color-coded progress bars comparing actuals against targets',
      'Workload visibility alongside quality and speed metrics',
      'City-scoped comparisons for regional management',
    ],
    workflow: ['Targets set', 'Activity tracked', 'Weighted score', 'Monthly review'],
    roles: ['Director', 'Regional Manager', 'HR'],
  },
  {
    id: 'foundation',
    name: 'Data',
    category: 'Admin',
    summary: 'Unified contact registry, Excel import, and audit trail.',
    overview:
      'Provides a single contact record across leads and customers, safe Excel batch importing with validation previews, and a tamper-proof activity audit log.',
    capabilities: [
      'Unified person directory linking leads, customers, and history',
      'Excel import preview flagging duplicates and unsupported cities',
      'Append-only audit trail capturing actor, entity, and before/after values',
      'Privacy-aware contact masking based on user role',
    ],
    workflow: ['Upload sheet', 'Preview rows', 'Skip invalid', 'Import & audit'],
    roles: ['Admin', 'Director', 'Regional Manager'],
  },
  {
    id: 'admin',
    name: 'Settings',
    category: 'Admin',
    summary: 'User accounts, roles, business rules, and security controls.',
    overview:
      'Configures role-based permissions, two-factor authentication, SLA response thresholds, quiet hours, discount limits, and core system security policies.',
    capabilities: [
      'Account enable/disable controls with role and city-scope assignment',
      'Configurable SLA timers, quiet hours, and Industrial kW threshold',
      'Sales and manager discount authorization ceilings',
      'Encryption, daily backup, and system control verification',
    ],
    workflow: ['Select rule', 'Update value', 'Save changes', 'Logged to audit'],
    roles: ['Admin', 'Director'],
  },
];

export const SpecsReferenceModule: React.FC = () => {
  const { setActiveModule } = useCrm();
  const [category, setCategory] = useState<'All' | GuideCategory>('All');
  const [query, setQuery] = useState('');
  const [selectedGuide, setSelectedGuide] = useState<ModuleGuide | null>(null);
  const [pdfOpen, setPdfOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MODULE_GUIDES.filter((g) => {
      const catOk = category === 'All' || g.category === category;
      const qOk =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [category, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold tracking-tight text-[#333333] sm:text-2xl">
          Docs
        </h1>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9A9FA8]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides..."
              className="w-full rounded-lg border border-[#DDE0E6] bg-white py-2 pl-9 pr-3 text-xs text-[#333333] placeholder:text-[#9A9FA8] focus:border-[#F58220] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setPdfOpen(true)}
            className="delta-gradient-brand delta-gradient-brand-hover inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
          >
            <FileText className="h-3.5 w-3.5" />
            PDF Guide
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard label="Guides" value={MODULE_GUIDES.length} />
        <KpiCard label="Departments" value={4} />
        <KpiCard label="Handbook" value="1 PDF" onClick={() => setPdfOpen(true)} />
      </div>

      <SegmentedTabs
        value={category}
        onChange={(v) => setCategory(v as typeof category)}
        options={[
          { id: 'All', label: 'All', count: MODULE_GUIDES.length },
          { id: 'Sales', label: 'Sales', count: MODULE_GUIDES.filter((g) => g.category === 'Sales').length },
          { id: 'Ops', label: 'Ops', count: MODULE_GUIDES.filter((g) => g.category === 'Ops').length },
          { id: 'Engage', label: 'Engage', count: MODULE_GUIDES.filter((g) => g.category === 'Engage').length },
          { id: 'Admin', label: 'Admin', count: MODULE_GUIDES.filter((g) => g.category === 'Admin').length },
        ]}
      />

      {/* Module Guide Card Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((guide) => (
          <button
            key={guide.id}
            type="button"
            onClick={() => setSelectedGuide(guide)}
            className="group flex flex-col justify-between rounded-xl border border-[#E6E8EC] bg-white p-5 text-left transition-colors hover:border-[#F58220]/60"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#808080]">
                  {guide.category}
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#CFD3DA] transition-colors group-hover:text-[#F58220]" />
              </div>
              <div className="mt-1.5 font-display text-sm font-semibold text-[#333333] group-hover:text-[#F58220]">
                {guide.name}
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#6B7280]">
                {guide.summary}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Module Guide Pop-up Modal */}
      <PopupModal
        open={Boolean(selectedGuide)}
        onClose={() => setSelectedGuide(null)}
        title={selectedGuide?.name ?? 'Guide'}
        subtitle={selectedGuide ? `${selectedGuide.category} · User Guide` : undefined}
        size="lg"
        headerAction={
          selectedGuide ? (
            <button
              type="button"
              onClick={() => {
                setActiveModule(selectedGuide.id);
                setSelectedGuide(null);
              }}
              className="delta-gradient-brand inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
            >
              Open <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          ) : undefined
        }
      >
        {selectedGuide && (
          <div className="space-y-6 text-xs">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#808080]">
                Overview
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#333333]">{selectedGuide.overview}</p>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#808080]">
                Key Capabilities
              </h3>
              <ul className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                {selectedGuide.capabilities.map((cap) => (
                  <li
                    key={cap}
                    className="flex items-start gap-2.5 rounded-lg border border-[#F0F1F4] bg-[#F9FAFB] p-3 text-[#333333]"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F58220]" />
                    <span className="leading-5">{cap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-4 border-t border-[#F0F1F4] pt-5 sm:grid-cols-12">
              <div className="sm:col-span-8">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#808080]">
                  Standard Flow
                </h3>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {selectedGuide.workflow.map((step, i) => (
                    <React.Fragment key={step}>
                      <span className="rounded-md border border-[#E6E8EC] bg-white px-2.5 py-1 font-medium text-[#333333]">
                        {step}
                      </span>
                      {i < selectedGuide.workflow.length - 1 && (
                        <span className="text-[#9A9FA8]">→</span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-4">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#808080]">
                  Access Roles
                </h3>
                <p className="mt-2.5 leading-5 text-[#595959]">
                  {selectedGuide.roles.join(' · ')}
                </p>
              </div>
            </div>
          </div>
        )}
      </PopupModal>

      {/* Workflow Handbook PDF Pop-up */}
      <PopupModal
        open={pdfOpen}
        onClose={() => setPdfOpen(false)}
        title="Delta Solar CRM Handbook"
        subtitle="Operations & Workflow Reference"
        size="2xl"
      >
        <PdfView />
      </PopupModal>
    </div>
  );
};
