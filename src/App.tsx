import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Boxes,
  Briefcase,
  Calculator,
  ChevronDown,
  ChevronRight,
  Database,
  FileSpreadsheet,
  FolderKanban,
  HardHat,
  Inbox,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Star,
  Ticket,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { CrmProvider, useCrm } from './context/CrmContext';
import { DELTA_LOGO_URL } from './data/seed';
import type { CityFilter, ModuleKey } from './types/crm';
import { CommandPalette } from './components/CommandPalette';
import { NewEnquiryModal } from './components/NewEnquiryModal';

import { SignInPage } from './modules/SignInPage';
import { DashboardModule } from './modules/DashboardModule';
import { LeadIntakeModule } from './modules/LeadIntakeModule';
import { PipelinesModule } from './modules/PipelinesModule';
import { LeadWorkspaceModule } from './modules/LeadWorkspaceModule';
import { CustomersModule } from './modules/CustomersModule';
import { QuotationsModule } from './modules/QuotationsModule';
import { ProjectsModule } from './modules/ProjectsModule';
import { ComplaintsModule } from './modules/ComplaintsModule';
import { ServiceOmnModule } from './modules/ServiceOmnModule';
import { InventoryModule } from './modules/InventoryModule';
import { MessagingModule } from './modules/MessagingModule';
import { FeedbackModule, RemindersModule } from './modules/RemindersFeedbackModule';
import { MarketingModule } from './modules/MarketingModule';
import { FinanceModule } from './modules/FinanceModule';
import { HrModule, PerformanceModule } from './modules/HrPerformanceModule';
import { FoundationModule } from './modules/FoundationModule';
import { AdminHardeningModule } from './modules/AdminHardeningModule';
import { SpecsReferenceModule } from './modules/SpecsReferenceModule';

interface NavItem {
  key: ModuleKey;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: '',
    items: [{ key: 'dashboard', label: 'Overview', group: 'Home', icon: BarChart3 }],
  },
  {
    title: 'Sales',
    items: [
      { key: 'intake', label: 'Intake', group: 'Sales', icon: Inbox },
      { key: 'pipelines', label: 'Pipelines', group: 'Sales', icon: FolderKanban },
      { key: 'workspace', label: 'Workspace', group: 'Sales', icon: Briefcase },
      { key: 'customers', label: 'Customers', group: 'Sales', icon: UserCheck },
      { key: 'quotations', label: 'Quotes', group: 'Sales', icon: FileSpreadsheet },
    ],
  },
  {
    title: 'Ops',
    items: [
      { key: 'projects', label: 'Projects', group: 'Ops', icon: HardHat },
      { key: 'complaints', label: 'Tickets', group: 'Ops', icon: Ticket },
      { key: 'service-omn', label: 'Service', group: 'Ops', icon: Wrench },
      { key: 'inventory', label: 'Inventory', group: 'Ops', icon: Boxes },
    ],
  },
  {
    title: 'Engage',
    items: [
      { key: 'messaging', label: 'Messages', group: 'Engage', icon: MessageSquare },
      { key: 'reminders', label: 'Calendar', group: 'Engage', icon: Bell },
      { key: 'feedback', label: 'CSAT', group: 'Engage', icon: Star },
      { key: 'marketing', label: 'Marketing', group: 'Engage', icon: Megaphone },
    ],
  },
  {
    title: 'Admin',
    items: [
      { key: 'finance', label: 'Finance', group: 'Admin', icon: Calculator },
      { key: 'hr', label: 'Team', group: 'Admin', icon: Users },
      { key: 'performance', label: 'KPIs', group: 'Admin', icon: Award },
      { key: 'foundation', label: 'Data', group: 'Admin', icon: Database },
      { key: 'admin', label: 'Settings', group: 'Admin', icon: Settings },
      { key: 'specs', label: 'Docs', group: 'Admin', icon: BookOpen },
    ],
  },
];

const FLAT_NAV = NAV_GROUPS.flatMap((g) => g.items);

function userInitials(name: string): string {
  return name
    .replace(/^(Engr\.|Dr\.)\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .join('');
}

const CrmShell: React.FC = () => {
  const {
    currentUser,
    users,
    signIn,
    signOut,
    activeModule,
    setActiveModule,
    effectiveCity,
    setCityFilter,
    intakeReview,
    tickets,
    quotations,
    toast,
    dismissToast,
  } = useCrm();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [newLeadOpen, setNewLeadOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setCollapsed((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!currentUser) {
    return <SignInPage />;
  }

  const currentMeta = FLAT_NAV.find((i) => i.key === activeModule) ?? FLAT_NAV[0];
  const cityLocked = currentUser.cityScope !== 'All';

  const getCount = (key: ModuleKey): number | null => {
    if (key === 'intake') {
      const n = intakeReview.filter((r) => r.status === 'Waiting').length;
      return n > 0 ? n : null;
    }
    if (key === 'complaints') {
      const n = tickets.filter((t) => !t.slaPaused && t.slaElapsedHours >= t.slaTargetHours && t.stage !== 'Closed').length;
      return n > 0 ? n : null;
    }
    if (key === 'quotations') {
      const n = quotations.filter((q) => q.status === 'Pending Approval').length;
      return n > 0 ? n : null;
    }
    return null;
  };

  const renderSidebar = (isMobile = false) => {
    const narrow = collapsed && !isMobile;
    return (
      <div className="flex h-full flex-col bg-white">
        {/* Logo Header */}
        <div className={`flex h-14 shrink-0 items-center border-b border-[#E6E8EC] ${narrow ? 'justify-center px-2' : 'justify-between px-4'}`}>
          <button
            type="button"
            onClick={() => {
              setActiveModule('dashboard');
              setSidebarOpen(false);
            }}
            className="flex items-center focus:outline-none"
            aria-label="Delta Solar Home"
          >
            <img
              src={DELTA_LOGO_URL}
              alt="Delta Solar"
              className={narrow ? 'h-8 w-8 object-contain' : 'h-10 w-auto object-contain'}
              referrerPolicy="no-referrer"
            />
          </button>
          {isMobile && (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded p-1 text-[#808080] hover:bg-[#F5F6F8]"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 py-3.5" aria-label="Modules">
          {NAV_GROUPS.map((group, gi) => (
            <div key={group.title || `g-${gi}`}>
              {!narrow && group.title && (
                <div className="mb-1 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-[#9A9FA8]">
                  {group.title}
                </div>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.key;
                  const count = getCount(item.key);
                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        title={narrow ? item.label : undefined}
                        onClick={() => {
                          setActiveModule(item.key);
                          setSidebarOpen(false);
                          window.scrollTo({ top: 0, behavior: 'auto' });
                        }}
                        className={`flex w-full items-center rounded-lg py-1.5 text-[13px] transition-colors whitespace-nowrap ${
                          narrow ? 'justify-center px-2' : 'justify-between px-2.5'
                        } ${
                          isActive
                            ? 'bg-[#FFF4EA] font-semibold text-[#333333]'
                            : 'font-medium text-[#595959] hover:bg-[#F5F6F8] hover:text-[#333333]'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              isActive ? 'text-[#F58220]' : 'text-[#808080]'
                            }`}
                          />
                          {!narrow && <span className="truncate">{item.label}</span>}
                        </span>
                        {!narrow && count !== null && (
                          <span
                            className={`ml-2 shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                              item.key === 'complaints' ? 'text-[#C51E27]' : 'text-[#F58220]'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Discreet Account Menu (Role switch hidden inside popover) */}
        <div className="relative shrink-0 border-t border-[#E6E8EC] p-2.5">
          {accountOpen && (
            <div className="absolute bottom-14 left-2.5 right-2.5 z-50 max-h-72 overflow-y-auto rounded-xl border border-[#E6E8EC] bg-white p-1.5 shadow-xl">
              <div className="px-2.5 py-1.5 text-[10px] font-semibold text-[#808080]">
                Switch account
              </div>
              {users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    signIn(u);
                    setAccountOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs ${
                    u.id === currentUser.id
                      ? 'bg-[#FFF4EA] font-semibold text-[#333333]'
                      : 'text-[#595959] hover:bg-[#F5F6F8]'
                  }`}
                >
                  <span className="truncate">{u.role}</span>
                  <span className="ml-2 font-mono text-[10px] text-[#808080]">{u.cityScope}</span>
                </button>
              ))}
              <div className="my-1 border-t border-[#F0F1F4]" />
              <button
                type="button"
                onClick={() => {
                  setAccountOpen(false);
                  signOut();
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#C51E27] hover:bg-[#FFF5F5]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setAccountOpen((v) => !v)}
            className={`flex w-full items-center rounded-lg p-1.5 text-left transition-colors hover:bg-[#F5F6F8] ${
              narrow ? 'justify-center' : 'justify-between gap-2'
            }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="delta-gradient-metal flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display text-[11px] font-bold text-white">
                {userInitials(currentUser.name)}
              </div>
              {!narrow && (
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#333333]">
                    {currentUser.name}
                  </div>
                  <div className="truncate text-[11px] text-[#808080]">{currentUser.role}</div>
                </div>
              )}
            </div>
            {!narrow && <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#808080]" />}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#333333]">
      {/* Desktop Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden border-r border-[#E6E8EC] transition-[width] duration-150 lg:block ${
          collapsed ? 'w-16' : 'w-56'
        }`}
      >
        {renderSidebar(false)}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/35 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside className="h-full w-60 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className={`transition-[padding] duration-150 ${collapsed ? 'lg:pl-16' : 'lg:pl-56'}`}>
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-[#E6E8EC] bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md p-1.5 text-[#595959] hover:bg-[#F5F6F8] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="hidden rounded-md p-1.5 text-[#808080] hover:bg-[#F5F6F8] hover:text-[#333333] lg:inline-flex"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
            <div className="flex min-w-0 items-center gap-1.5 text-xs sm:text-sm">
              <span className="hidden text-[#808080] sm:inline whitespace-nowrap">
                {currentMeta.group}
              </span>
              <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-[#CFD3DA] sm:block" />
              <span className="truncate font-display font-semibold text-[#333333]">
                {currentMeta.label}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E6E8EC] bg-[#F7F8FA] px-3 py-1.5 text-xs text-[#808080] transition-colors hover:border-[#CFD3DA] hover:bg-white hover:text-[#333333]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden rounded border border-[#E0E2E7] bg-white px-1 font-mono text-[10px] md:inline">
                ⌘K
              </kbd>
            </button>

            <select
              value={effectiveCity}
              disabled={cityLocked}
              onChange={(e) => setCityFilter(e.target.value as CityFilter)}
              aria-label="City filter"
              className="rounded-lg border border-[#DDE0E6] bg-white px-2.5 py-1.5 text-xs font-medium text-[#333333] disabled:cursor-not-allowed disabled:bg-[#F5F6F8] disabled:text-[#808080] focus:border-[#F58220] focus:outline-none"
            >
              <option value="All">All Cities</option>
              <option value="Lahore">Lahore</option>
              <option value="Karachi">Karachi</option>
              <option value="Islamabad">Islamabad</option>
            </select>

            <button
              type="button"
              onClick={() => setNewLeadOpen(true)}
              className="delta-gradient-brand delta-gradient-brand-hover inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New Lead</span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="mx-auto max-w-[1340px] px-4 py-6 sm:px-6 lg:px-8">
          {activeModule === 'dashboard' && <DashboardModule />}
          {activeModule === 'intake' && <LeadIntakeModule />}
          {activeModule === 'pipelines' && <PipelinesModule />}
          {activeModule === 'workspace' && <LeadWorkspaceModule />}
          {activeModule === 'customers' && <CustomersModule />}
          {activeModule === 'quotations' && <QuotationsModule />}
          {activeModule === 'projects' && <ProjectsModule />}
          {activeModule === 'complaints' && <ComplaintsModule />}
          {activeModule === 'service-omn' && <ServiceOmnModule />}
          {activeModule === 'inventory' && <InventoryModule />}
          {activeModule === 'messaging' && <MessagingModule />}
          {activeModule === 'reminders' && <RemindersModule />}
          {activeModule === 'feedback' && <FeedbackModule />}
          {activeModule === 'marketing' && <MarketingModule />}
          {activeModule === 'finance' && <FinanceModule />}
          {activeModule === 'hr' && <HrModule />}
          {activeModule === 'performance' && <PerformanceModule />}
          {activeModule === 'foundation' && <FoundationModule />}
          {activeModule === 'admin' && <AdminHardeningModule />}
          {activeModule === 'specs' && <SpecsReferenceModule />}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        navItems={FLAT_NAV.map((i) => ({ key: i.key, label: i.label, group: i.group }))}
      />

      <NewEnquiryModal open={newLeadOpen} onClose={() => setNewLeadOpen(false)} />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-lg bg-[#262626] px-4 py-2.5 text-xs font-medium text-white shadow-xl"
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${
              toast.tone === 'warning'
                ? 'bg-[#F58220]'
                : toast.tone === 'info'
                ? 'bg-[#A0A4AC]'
                : 'bg-[#22C55E]'
            }`}
          />
          <span className="flex-1">{toast.message}</span>
          <button type="button" onClick={dismissToast} className="text-white/50 hover:text-white">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <CrmProvider>
      <CrmShell />
    </CrmProvider>
  );
}

export default App;
