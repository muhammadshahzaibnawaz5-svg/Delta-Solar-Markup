import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  INITIAL_AUDIT,
  INITIAL_CUSTOMERS,
  INITIAL_EVENTS,
  INITIAL_EXPENSES,
  INITIAL_FEEDBACK,
  INITIAL_INTAKE_REVIEW,
  INITIAL_INVENTORY,
  INITIAL_INVOICES,
  INITIAL_LEADS,
  INITIAL_LEAVES,
  INITIAL_MESSAGES,
  INITIAL_MOVEMENTS,
  INITIAL_OMN,
  INITIAL_PEOPLE,
  INITIAL_POS,
  INITIAL_POSTS,
  INITIAL_PROJECTS,
  INITIAL_QUOTATIONS,
  INITIAL_REMINDERS,
  INITIAL_RULES,
  INITIAL_TEMPLATES,
  INITIAL_TICKETS,
  INITIAL_USERS,
  PAYMENT_TERM_TEMPLATES,
  PIPELINE_STAGES,
} from '../data/seed';
import type {
  AuditEntry,
  City,
  CityFilter,
  ComplaintTicket,
  CrmRules,
  CustomerRecord,
  EnquiryType,
  ExpenseBill,
  FeedbackEntry,
  IntakeChannel,
  IntakeReviewItem,
  InventoryItem,
  InvoiceRecord,
  Lead,
  LeaveRequest,
  MarketingPost,
  MessageLog,
  MessageTemplate,
  ModuleKey,
  OfflineEvent,
  OmnStage,
  OmnWorkOrder,
  Person,
  PipelineType,
  PostStatus,
  ProjectInstallation,
  ProjectStage,
  PurchaseOrder,
  Quotation,
  QuotationLine,
  ReminderItem,
  StockMovement,
  TicketCategory,
  TicketPriority,
  TicketStage,
  UserAccount,
} from '../types/crm';

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

interface CrmContextValue {
  currentUser: UserAccount | null;
  signIn: (user: UserAccount) => void;
  signOut: () => void;
  activeModule: ModuleKey;
  setActiveModule: (module: ModuleKey) => void;
  selectedLeadId: string;
  openLeadWorkspace: (leadId: string) => void;
  cityFilter: CityFilter;
  setCityFilter: (city: CityFilter) => void;
  effectiveCity: CityFilter;
  canViewMargins: boolean;
  canViewFullContact: boolean;
  canApproveDiscounts: boolean;
  canViewHrPrivate: boolean;
  toast: ToastNotice | null;
  notify: (message: string, tone?: ToastNotice['tone']) => void;
  dismissToast: () => void;

  // Collections
  users: UserAccount[];
  people: Person[];
  leads: Lead[];
  intakeReview: IntakeReviewItem[];
  customers: CustomerRecord[];
  quotations: Quotation[];
  projects: ProjectInstallation[];
  tickets: ComplaintTicket[];
  omnOrders: OmnWorkOrder[];
  inventory: InventoryItem[];
  movements: StockMovement[];
  purchaseOrders: PurchaseOrder[];
  messages: MessageLog[];
  templates: MessageTemplate[];
  reminders: ReminderItem[];
  feedback: FeedbackEntry[];
  posts: MarketingPost[];
  events: OfflineEvent[];
  invoices: InvoiceRecord[];
  expenses: ExpenseBill[];
  leaves: LeaveRequest[];
  audit: AuditEntry[];
  rules: CrmRules;

  // Actions
  submitIntakeEnquiry: (payload: {
    name: string;
    phone: string;
    email: string;
    city: string;
    channel: IntakeChannel;
    campaign: string;
    requestedType: EnquiryType | 'Unspecified';
    monthlyBillPkr: number;
    roofType: string;
    notes: string;
    complaintCategory?: TicketCategory;
    customCategoryLabel?: string;
  }) => { outcome: string; recordId?: string };
  simulateWebhook: (channel: 'Meta Facebook' | 'TikTok') => void;
  resolveReviewItem: (id: string, action: 'ApproveToLead' | 'Spam', assignCity?: City) => void;
  moveLeadStage: (leadId: string, nextStage: string, meta?: { lossReason?: string; note?: string; exceptionApproved?: boolean }) => { ok: boolean; error?: string };
  updateLeadTemperature: (leadId: string, temp: 'Hot' | 'Warm' | 'Cold') => void;
  toggleLeadAutomation: (leadId: string) => void;
  logLeadCall: (leadId: string, outcome: string) => void;
  scheduleLeadMeeting: (leadId: string, type: 'Site Survey' | 'Technical Visit' | 'Office Visit', date: string, time: string, engineer: string) => void;
  createUpsellLeadFromCustomer: (customerId: string, titleSuffix: string, systemKw: number, sourceOmanId?: string) => string;
  importLeadsBatch: (rows: Array<{ name: string; phone: string; email: string; city: City; pipeline: PipelineType; channel: IntakeChannel; systemKw: number }>) => number;

  createQuotation: (payload: {
    leadId: string;
    lines: QuotationLine[];
    discountPct: number;
    termTemplate: string;
  }) => Quotation;
  decideQuotationApproval: (quoteId: string, decision: 'Approve' | 'Reject', reason: string) => void;
  sendQuotation: (quoteId: string) => void;
  acceptQuotation: (quoteId: string) => void;

  advanceProjectStage: (projectId: string, nextStage: ProjectStage) => { ok: boolean; error?: string };
  recordProjectAdvance: (projectId: string) => void;

  createTicket: (payload: {
    customerId: string;
    channel: IntakeChannel;
    category: TicketCategory;
    customCategoryLabel?: string;
    priority: TicketPriority;
    description: string;
  }) => ComplaintTicket;
  updateTicketStage: (ticketId: string, nextStage: TicketStage, meta?: { rootCause?: string; resolutionNotes?: string }) => void;
  toggleTicketSlaPause: (ticketId: string, reason: string) => void;
  issuePartToTicket: (ticketId: string, sku: string, qty: number) => { ok: boolean; error?: string };

  advanceOmnStage: (omnId: string, nextStage: OmnStage, postYield?: number) => void;

  createPurchaseOrder: (payload: { supplier: string; city: City; sku: string; qty: number; unitCostPkr: number; expectedDate: string }) => void;
  receivePurchaseOrder: (poId: string) => void;

  sendQuickMessage: (payload: { recipient: string; phone: string; city: City; channel: 'WhatsApp' | 'SMS' | 'Email'; body: string; recordRef: string }) => void;
  updateTemplate: (id: string, body: string, active: boolean) => void;
  togglePersonConsent: (personId: string) => void;

  updateReminderStatus: (id: string, status: 'Done' | 'Upcoming') => void;
  resolveFeedbackFollowUp: (id: string) => void;

  updatePostStatus: (id: string, status: PostStatus) => void;
  addMarketingPost: (payload: { title: string; platform: MarketingPost['platform']; cityFocus: City | 'All'; campaign: string; scheduledDate: string }) => void;
  addOfflineEvent: (payload: { name: string; type: OfflineEvent['type']; city: City; date: string; budgetPkr: number }) => void;

  recordInvoicePayment: (invoiceNo: string, amountPkr: number) => void;
  creditNoteInvoice: (invoiceNo: string, reason: string) => void;
  addExpenseBill: (payload: { vendor: string; category: ExpenseBill['category']; city: City; amountPkr: number; reference: string }) => void;

  decideLeaveRequest: (id: string, decision: 'Approved' | 'Rejected') => void;
  toggleUserStatus: (userId: string) => void;
  updateRules: (next: CrmRules) => void;
}

const CrmContext = createContext<CrmContextValue | null>(null);

function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function normalizePkPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length >= 12) return `+${digits}`;
  if (digits.startsWith('03') && digits.length === 11) return `+92${digits.slice(1)}`;
  if (digits.startsWith('3') && digits.length === 10) return `+92${digits}`;
  return raw.trim();
}

export const CrmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [activeModule, setActiveModule] = useState<ModuleKey>('dashboard');
  const [selectedLeadId, setSelectedLeadId] = useState<string>(INITIAL_LEADS[0].id);
  const [cityFilter, setCityFilter] = useState<CityFilter>('All');
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [people, setPeople] = useState<Person[]>(INITIAL_PEOPLE);
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [intakeReview, setIntakeReview] = useState<IntakeReviewItem[]>(INITIAL_INTAKE_REVIEW);
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [quotations, setQuotations] = useState<Quotation[]>(INITIAL_QUOTATIONS);
  const [projects, setProjects] = useState<ProjectInstallation[]>(INITIAL_PROJECTS);
  const [tickets, setTickets] = useState<ComplaintTicket[]>(INITIAL_TICKETS);
  const [omnOrders, setOmnOrders] = useState<OmnWorkOrder[]>(INITIAL_OMN);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [movements, setMovements] = useState<StockMovement[]>(INITIAL_MOVEMENTS);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(INITIAL_POS);
  const [messages, setMessages] = useState<MessageLog[]>(INITIAL_MESSAGES);
  const [templates, setTemplates] = useState<MessageTemplate[]>(INITIAL_TEMPLATES);
  const [reminders, setReminders] = useState<ReminderItem[]>(INITIAL_REMINDERS);
  const [feedback, setFeedback] = useState<FeedbackEntry[]>(INITIAL_FEEDBACK);
  const [posts, setPosts] = useState<MarketingPost[]>(INITIAL_POSTS);
  const [events, setEvents] = useState<OfflineEvent[]>(INITIAL_EVENTS);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>(INITIAL_INVOICES);
  const [expenses, setExpenses] = useState<ExpenseBill[]>(INITIAL_EXPENSES);
  const [leaves, setLeaves] = useState<LeaveRequest[]>(INITIAL_LEAVES);
  const [audit, setAudit] = useState<AuditEntry[]>(INITIAL_AUDIT);
  const [rules, setRules] = useState<CrmRules>(INITIAL_RULES);

  const notify = useCallback((message: string, tone: ToastNotice['tone'] = 'success') => {
    const id = String(Date.now());
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3800);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const appendAudit = useCallback(
    (entry: Omit<AuditEntry, 'id' | 'at' | 'actor' | 'role'>) => {
      const next: AuditEntry = {
        ...entry,
        id: `AUD-${9013 + Math.floor(Math.random() * 8900)}`,
        at: nowStamp(),
        actor: currentUser?.name ?? 'System',
        role: currentUser?.role ?? 'Admin',
      };
      setAudit((prev) => [next, ...prev]);
    },
    [currentUser]
  );

  const signIn = useCallback((user: UserAccount) => {
    setCurrentUser(user);
    setCityFilter(user.cityScope === 'All' ? 'All' : user.cityScope);
    setActiveModule('dashboard');
    setAudit((prev) => [
      {
        id: `AUD-${9013 + Math.floor(Math.random() * 8900)}`,
        at: nowStamp(),
        actor: user.name,
        role: user.role,
        city: user.cityScope,
        entity: 'Session',
        entityId: user.id,
        action: 'Signed In',
        oldValue: '—',
        newValue: `Role: ${user.role} · Scope: ${user.cityScope}`,
      },
      ...prev,
    ]);
  }, []);

  const signOut = useCallback(() => {
    setCurrentUser(null);
    setActiveModule('dashboard');
  }, []);

  const effectiveCity: CityFilter = useMemo(() => {
    if (!currentUser) return 'All';
    if (currentUser.cityScope !== 'All') return currentUser.cityScope;
    return cityFilter;
  }, [currentUser, cityFilter]);

  const canViewMargins = useMemo(() => {
    if (!currentUser) return false;
    return ['Director', 'Regional Manager', 'Finance Officer', 'Admin'].includes(currentUser.role);
  }, [currentUser]);

  const canViewFullContact = useMemo(() => {
    if (!currentUser) return false;
    return !['Marketing', 'Store'].includes(currentUser.role);
  }, [currentUser]);

  const canApproveDiscounts = useMemo(() => {
    if (!currentUser) return false;
    return ['Director', 'Regional Manager', 'Admin'].includes(currentUser.role);
  }, [currentUser]);

  const canViewHrPrivate = useMemo(() => {
    if (!currentUser) return false;
    return ['Director', 'HR', 'Admin'].includes(currentUser.role);
  }, [currentUser]);

  const openLeadWorkspace = useCallback((leadId: string) => {
    setSelectedLeadId(leadId);
    setActiveModule('workspace');
  }, []);

  const submitIntakeEnquiry: CrmContextValue['submitIntakeEnquiry'] = useCallback(
    (payload) => {
      const normalizedPhone = normalizePkPhone(payload.phone);
      const validCities: City[] = ['Lahore', 'Karachi', 'Islamabad'];
      const isSupportedCity = validCities.includes(payload.city as City);

      if (!normalizedPhone || normalizedPhone.replace(/\D/g, '').length < 10) {
        const rev: IntakeReviewItem = {
          id: `REV-${105 + intakeReview.length}`,
          receiptId: `OFF-${Math.floor(100000 + Math.random() * 899999)}`,
          receivedAt: nowStamp(),
          channel: payload.channel,
          campaign: payload.campaign || 'Direct Entry',
          submittedName: payload.name,
          submittedPhone: payload.phone || '(missing)',
          submittedCity: payload.city,
          requestedType: payload.requestedType,
          reason: 'Missing phone',
          status: 'Waiting',
        };
        setIntakeReview((prev) => [rev, ...prev]);
        notify('Missing valid phone — routed to Intake Review Queue.', 'warning');
        return { outcome: 'review', recordId: rev.id };
      }

      if (!isSupportedCity) {
        const rev: IntakeReviewItem = {
          id: `REV-${105 + intakeReview.length}`,
          receiptId: `OFF-${Math.floor(100000 + Math.random() * 899999)}`,
          receivedAt: nowStamp(),
          channel: payload.channel,
          campaign: payload.campaign || 'Direct Entry',
          submittedName: payload.name,
          submittedPhone: normalizedPhone,
          submittedCity: payload.city,
          requestedType: payload.requestedType,
          reason: 'Unknown city',
          status: 'Waiting',
        };
        setIntakeReview((prev) => [rev, ...prev]);
        appendAudit({
          city: 'All',
          entity: 'IntakeReview',
          entityId: rev.id,
          action: 'Held for Review',
          oldValue: '—',
          newValue: `Unsupported city: ${payload.city}`,
        });
        notify(`City "${payload.city}" held in Review Queue (supported: Lahore, Karachi, Islamabad).`, 'warning');
        return { outcome: 'review', recordId: rev.id };
      }

      const city = payload.city as City;

      // Match or create Person
      let person = people.find((p) => p.phoneNormalized === normalizedPhone);
      if (!person) {
        person = {
          id: `PER-${1011 + people.length}`,
          name: payload.name.trim(),
          phoneNormalized: normalizedPhone,
          phoneRaw: payload.phone.trim(),
          email: payload.email.trim() || 'pending@example.pk',
          city,
          defaultType:
            payload.requestedType === 'Complaint' ||
            payload.requestedType === 'OMN' ||
            payload.requestedType === 'Unspecified'
              ? 'Domestic'
              : payload.requestedType,
          language: 'English',
          whatsappOptIn: true,
          isCustomer: payload.requestedType === 'Complaint' || payload.requestedType === 'OMN',
          createdAt: nowStamp().slice(0, 10),
        };
        setPeople((prev) => [person!, ...prev]);
      }

      // Route Complaint intent to Complaints module (CLIENT-SERV-03: NO sales lead!)
      if (payload.requestedType === 'Complaint') {
        let cust = customers.find((c) => c.personId === person!.id);
        if (!cust) {
          cust = {
            id: `CUST-${506 + customers.length}`,
            personId: person.id,
            name: person.name,
            phone: person.phoneNormalized,
            email: person.email,
            city,
            segment: 'Domestic',
            address: `${city}, Pakistan`,
            systemKw: 10,
            utility: city === 'Lahore' ? 'LESCO' : city === 'Karachi' ? 'K-Electric' : 'IESCO',
            installDate: 'Unverified',
            warrantyEnd: 'Pending Check',
            warrantyStatus: 'In Warranty',
            inverterSerial: 'Pending Lookup',
            panelBatch: 'Pending Lookup',
            contractTotalPkr: 0,
            paidPkr: 0,
            overduePkr: 0,
            pastTickets: 0,
          };
          setCustomers((prev) => [cust!, ...prev]);
        }
        const tktId = `TKT-${905 + tickets.length}`;
        const newTkt: ComplaintTicket = {
          id: tktId,
          receiptId: `INT-${Math.floor(100000 + Math.random() * 899999)}`,
          customerId: cust.id,
          customerName: cust.name,
          phone: cust.phone,
          city,
          segment: cust.segment,
          channel: payload.channel,
          category: payload.complaintCategory ?? 'Inverter',
          customCategoryLabel: payload.customCategoryLabel,
          priority: 'High',
          stage: 'New',
          warrantyStatus: cust.warrantyStatus,
          description: payload.notes || 'Complaint logged via shared intake.',
          assignedEngineer: city === 'Karachi' ? 'Engr. Waqas Ali' : city === 'Islamabad' ? 'Engr. Danish Malik' : 'Engr. Kamran Bhatti',
          slaTargetHours: 72,
          slaElapsedHours: 0,
          slaPaused: false,
          slaPauseLog: [],
          partsIssued: [],
          createdAt: nowStamp(),
        };
        setTickets((prev) => [newTkt, ...prev]);
        appendAudit({
          city,
          entity: 'Ticket',
          entityId: tktId,
          action: 'Shared-Intake Handoff',
          oldValue: payload.channel,
          newValue: `Routed to Complaints (${newTkt.category}) — No sales lead created`,
        });
        notify(`Complaint routed directly to Complaints module as ${tktId} (no sales lead created).`, 'info');
        return { outcome: 'ticket', recordId: tktId };
      }

      // Route OMN intent to Service / OMN workflow (CLIENT-INT-02)
      if (payload.requestedType === 'OMN') {
        const omnId = `OMN-${303 + omnOrders.length}`;
        const existingCust = customers.find((c) => c.personId === person!.id);
        const order: OmnWorkOrder = {
          id: omnId,
          customerId: existingCust?.id ?? 'PENDING-LINK',
          customerName: person.name,
          city,
          systemKw: existingCust?.systemKw ?? 15,
          installDate: existingCust?.installDate ?? '2022-01-01',
          stage: 'Inspection Scheduled',
          engineer: city === 'Karachi' ? 'Engr. Waqas Ali' : 'Engr. Kamran Bhatti',
          scheduledDate: '2026-12-12',
          preYieldKwh: 32,
          postYieldKwh: null,
          findings: payload.notes || 'Post-warranty OMN request captured via shared intake.',
          expansionOpportunityKw: null,
          feePkr: 32000,
        };
        setOmnOrders((prev) => [order, ...prev]);
        appendAudit({
          city,
          entity: 'OMN',
          entityId: omnId,
          action: 'Service Handoff',
          oldValue: payload.channel,
          newValue: 'Routed to Post-Warranty OMN Workflow',
        });
        notify(`OMN request routed to Service workflow as ${omnId}.`, 'info');
        return { outcome: 'omn', recordId: omnId };
      }

      // BESS activation gate check (CLIENT-PIPE-02)
      if (payload.requestedType === 'BESS' && !rules.bessAutoRoutingEnabled) {
        const rev: IntakeReviewItem = {
          id: `REV-${105 + intakeReview.length}`,
          receiptId: `BESS-${Math.floor(100000 + Math.random() * 899999)}`,
          receivedAt: nowStamp(),
          channel: payload.channel,
          campaign: payload.campaign || 'BESS Enquiry',
          submittedName: payload.name,
          submittedPhone: normalizedPhone,
          submittedCity: city,
          requestedType: 'BESS',
          reason: 'BESS pipeline review',
          status: 'Waiting',
        };
        setIntakeReview((prev) => [rev, ...prev]);
        notify(`BESS auto-routing is off — held in Review Queue (${rev.id}). Enable in Admin → Rules to auto-route.`, 'warning');
        return { outcome: 'review', recordId: rev.id };
      }

      // Check existing open Lead for same Person (INT-03)
      const openLead = leads.find(
        (l) => l.personId === person!.id && l.stage !== 'Won' && l.stage !== 'Lost'
      );
      if (openLead) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === openLead.id
              ? {
                  ...l,
                  lastActivityDaysAgo: 0,
                  attributions: [
                    ...l.attributions,
                    { channel: payload.channel, campaign: payload.campaign || 'Repeat Enquiry', at: nowStamp() },
                  ],
                  activities: [
                    {
                      id: `ACT-${Date.now()}`,
                      at: nowStamp(),
                      actor: currentUser?.name ?? 'System',
                      type: 'intake',
                      summary: `Repeat enquiry matched existing Person (${person!.id}). Added ${payload.channel} attribution; original source preserved.`,
                    },
                    ...l.activities,
                  ],
                }
              : l
          )
        );
        notify(`Duplicate phone matched ${openLead.id} — added attribution & activity without creating a duplicate lead.`, 'info');
        return { outcome: 'deduped', recordId: openLead.id };
      }

      const pipeline: PipelineType =
        payload.requestedType === 'Unspecified' ? 'Domestic' : payload.requestedType;
      const entryStage = pipeline === 'Upsell' ? 'Identified' : PIPELINE_STAGES[pipeline][0];
      const ownerObj =
        pipeline === 'Industrial'
          ? users.find((u) => u.role === 'Regional Manager') ?? users[0]
          : users.find((u) => u.role === 'Sales' && u.cityScope === city && u.status === 'Active') ??
            users.find((u) => u.role === 'Sales') ??
            users[0];

      const leadId = `LD-${2410 + leads.length}`;
      const kw = Math.max(5, Math.round((payload.monthlyBillPkr || 60000) / 5500));
      const newLead: Lead = {
        id: leadId,
        personId: person.id,
        name: person.name,
        phone: person.phoneNormalized,
        email: person.email,
        city,
        pipeline,
        stage: entryStage,
        typeToConfirm: payload.requestedType === 'Unspecified',
        temperature: 'Warm',
        channel: payload.channel,
        campaign: payload.campaign || `${city} Direct Intake`,
        owner: ownerObj.name,
        ownerId: ownerObj.id,
        systemKw: kw,
        estimatedValuePkr: kw * 128000,
        monthlyBillPkr: payload.monthlyBillPkr || 60000,
        roofType: payload.roofType || 'Flat Concrete',
        address: `${city}, Pakistan`,
        nextFollowUp: nowStamp().slice(0, 10),
        lastActivityDaysAgo: 0,
        firstResponseMinutes: null,
        advancePaidPkr: 0,
        agreementSigned: false,
        automationPaused: false,
        createdAt: nowStamp(),
        attributions: [{ channel: payload.channel, campaign: payload.campaign || 'Direct', at: nowStamp() }],
        activities: [
          {
            id: `ACT-${Date.now()}`,
            at: nowStamp(),
            actor: currentUser?.name ?? 'System',
            type: 'intake',
            summary: `Created via ${payload.channel}. Assigned to ${ownerObj.name} (${city}). Welcome WhatsApp triggered.`,
          },
        ],
      };

      setLeads((prev) => [newLead, ...prev]);
      setMessages((prev) => [
        {
          id: `MSG-${805 + prev.length}`,
          at: nowStamp(),
          recipient: newLead.name,
          phone: newLead.phone,
          city,
          channel: 'WhatsApp',
          event: 'Lead Created',
          templateName: 'welcome_en',
          status: 'Sent',
          preview: `Assalam-o-Alaikum ${newLead.name}, thank you for contacting Delta Solar Private Limited. ${ownerObj.name} will call you within ${rules.firstResponseMinutes} minutes.`,
          recordRef: leadId,
        },
        ...prev,
      ]);
      setReminders((prev) => [
        {
          id: `REM-${prev.length + 10}`,
          title: `First call (${rules.firstResponseMinutes}m SLA) — ${newLead.name}`,
          type: 'Follow-up',
          dueDate: nowStamp().slice(0, 10),
          dueTime: 'In 15 min',
          city,
          owner: ownerObj.name,
          recordRef: leadId,
          leadOffset: `${rules.firstResponseMinutes} min SLA`,
          status: 'Upcoming',
        },
        ...prev,
      ]);
      appendAudit({
        city,
        entity: 'Lead',
        entityId: leadId,
        action: 'Lead Created',
        oldValue: '—',
        newValue: `${pipeline} / ${entryStage} · Owner: ${ownerObj.name}`,
      });
      notify(`Lead ${leadId} created in ${pipeline} (${city}) and assigned to ${ownerObj.name}.`);
      return { outcome: 'lead', recordId: leadId };
    },
    [appendAudit, currentUser, customers, intakeReview.length, leads, notify, omnOrders.length, people, rules, tickets.length, users]
  );

  const simulateWebhook = useCallback(
    (channel: 'Meta Facebook' | 'TikTok') => {
      const samples =
        channel === 'Meta Facebook'
          ? {
              name: 'Imran Qadir',
              phone: `+92300${Math.floor(1000000 + Math.random() * 8999999)}`,
              email: 'imran.qadir@gmail.com',
              city: 'Lahore',
              campaign: 'LHR-Winter-NetMetering-15kW',
              requestedType: 'Domestic' as EnquiryType,
              monthlyBillPkr: 92000,
              roofType: '1 Kanal Flat Concrete',
              notes: 'Webhook payload received from Meta Lead Ads form #88412.',
            }
          : {
              name: 'Oceanic Pharma Pvt Ltd',
              phone: `+92321${Math.floor(1000000 + Math.random() * 8999999)}`,
              email: 'energy@oceanicpharma.pk',
              city: 'Karachi',
              campaign: 'KHI-Commercial-Solar-TikTok',
              requestedType: 'Commercial' as EnquiryType,
              monthlyBillPkr: 480000,
              roofType: 'Commercial RCC Roof',
              notes: 'Webhook payload received from TikTok Instant Form #4419.',
            };
      submitIntakeEnquiry({ ...samples, channel });
    },
    [submitIntakeEnquiry]
  );

  const resolveReviewItem = useCallback(
    (id: string, action: 'ApproveToLead' | 'Spam', assignCity?: City) => {
      const item = intakeReview.find((r) => r.id === id);
      if (!item) return;
      setIntakeReview((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: action === 'Spam' ? 'Spam' : 'Resolved' } : r))
      );
      if (action === 'Spam') {
        appendAudit({
          city: 'All',
          entity: 'IntakeReview',
          entityId: id,
          action: 'Marked Spam',
          oldValue: 'Waiting',
          newValue: 'Spam (excluded from reports, kept auditable)',
        });
        notify(`${item.receiptId} marked as spam and excluded from business reports.`, 'info');
        return;
      }
      const targetCity: City = assignCity ?? (['Lahore', 'Karachi', 'Islamabad'].includes(item.submittedCity) ? (item.submittedCity as City) : 'Lahore');
      const targetType: EnquiryType = item.requestedType === 'Unspecified' ? 'Domestic' : item.requestedType;
      const leadId = `LD-${2410 + leads.length}`;
      const newLead: Lead = {
        id: leadId,
        personId: `PER-${1011 + people.length}`,
        name: item.submittedName,
        phone: normalizePkPhone(item.submittedPhone),
        email: 'verified@deltasolar.pk',
        city: targetCity,
        pipeline: targetType === 'Complaint' || targetType === 'OMN' ? 'Domestic' : targetType,
        stage: PIPELINE_STAGES[targetType === 'Complaint' || targetType === 'OMN' ? 'Domestic' : targetType][0],
        temperature: 'Warm',
        channel: item.channel,
        campaign: item.campaign,
        owner: targetCity === 'Karachi' ? 'Ayesha Siddiqui' : 'Hamza Raza',
        ownerId: targetCity === 'Karachi' ? 'USR-03' : 'USR-04',
        systemKw: targetType === 'BESS' ? 20 : 15,
        estimatedValuePkr: targetType === 'BESS' ? 2450000 : 1920000,
        monthlyBillPkr: 85000,
        roofType: 'To confirm',
        address: `${targetCity}, Pakistan`,
        nextFollowUp: nowStamp().slice(0, 10),
        lastActivityDaysAgo: 0,
        firstResponseMinutes: null,
        advancePaidPkr: 0,
        agreementSigned: false,
        automationPaused: false,
        createdAt: nowStamp(),
        attributions: [{ channel: item.channel, campaign: item.campaign, at: item.receivedAt }],
        activities: [
          {
            id: `ACT-${Date.now()}`,
            at: nowStamp(),
            actor: currentUser?.name ?? 'Manager',
            type: 'intake',
            summary: `Released from review queue (${item.receiptId}) into ${targetCity}.`,
          },
        ],
      };
      setLeads((prev) => [newLead, ...prev]);
      appendAudit({
        city: targetCity,
        entity: 'Lead',
        entityId: leadId,
        action: 'Released from Review',
        oldValue: item.reason,
        newValue: `Assigned to ${newLead.pipeline} (${targetCity})`,
      });
      notify(`Released ${item.submittedName} to ${newLead.pipeline} pipeline (${leadId}).`);
    },
    [appendAudit, currentUser, intakeReview, leads.length, notify, people.length]
  );

  const moveLeadStage: CrmContextValue['moveLeadStage'] = useCallback(
    (leadId, nextStage, meta) => {
      const lead = leads.find((l) => l.id === leadId);
      if (!lead) return { ok: false, error: 'Lead not found.' };

      if (nextStage === 'Lost' && !meta?.lossReason?.trim()) {
        return { ok: false, error: 'A loss reason is required before moving a lead to Lost.' };
      }

      if (nextStage === 'Won' && lead.advancePaidPkr <= 0 && !meta?.exceptionApproved) {
        return {
          ok: false,
          error: 'Advance payment must be recorded before Won, unless a manager approves an exception.',
        };
      }

      const prevStage = lead.stage;
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                stage: nextStage,
                lastActivityDaysAgo: 0,
                firstResponseMinutes: l.firstResponseMinutes ?? 10,
                lossReason: nextStage === 'Lost' ? meta?.lossReason : l.lossReason,
                activities: [
                  {
                    id: `ACT-${Date.now()}`,
                    at: nowStamp(),
                    actor: currentUser?.name ?? 'User',
                    type: 'stage',
                    summary: `Stage changed: ${prevStage} → ${nextStage}${meta?.lossReason ? ` (Reason: ${meta.lossReason})` : ''}${meta?.exceptionApproved ? ' (Manager advance exception)' : ''}${meta?.note ? ` · ${meta.note}` : ''}`,
                  },
                  ...l.activities,
                ],
              }
            : l
        )
      );

      // Won handover -> create/activate Customer & Project Installation
      if (nextStage === 'Won') {
        setPeople((prev) => prev.map((p) => (p.id === lead.personId ? { ...p, isCustomer: true } : p)));
        const existsCust = customers.some((c) => c.personId === lead.personId);
        if (!existsCust) {
          const newCust: CustomerRecord = {
            id: `CUST-${506 + customers.length}`,
            personId: lead.personId,
            name: lead.businessName || lead.name,
            phone: lead.phone,
            email: lead.email,
            city: lead.city,
            segment: lead.pipeline,
            address: lead.address,
            systemKw: lead.systemKw,
            utility: lead.city === 'Lahore' ? 'LESCO' : lead.city === 'Karachi' ? 'K-Electric' : 'IESCO',
            installDate: 'Pending',
            warrantyEnd: 'Pending Commissioning',
            warrantyStatus: 'In Warranty',
            inverterSerial: 'Pending Issue',
            panelBatch: 'Pending Issue',
            contractTotalPkr: lead.estimatedValuePkr,
            paidPkr: lead.advancePaidPkr,
            overduePkr: 0,
            pastTickets: 0,
          };
          setCustomers((prev) => [newCust, ...prev]);
        }
        const tpl = PAYMENT_TERM_TEMPLATES.find((t) => t.type === lead.pipeline) ?? PAYMENT_TERM_TEMPLATES[0];
        const newProj: ProjectInstallation = {
          id: `PRJ-${704 + projects.length}`,
          quoteId: quotations.find((q) => q.leadId === lead.id)?.id ?? 'QT-AUTO',
          customerName: lead.businessName || lead.name,
          city: lead.city,
          segment: lead.pipeline,
          systemKw: lead.systemKw,
          stage: 'Technical Handover',
          advanceRecorded: lead.advancePaidPkr > 0,
          advanceAmountPkr: lead.advancePaidPkr,
          contractTotalPkr: lead.estimatedValuePkr,
          paidPkr: lead.advancePaidPkr,
          crewLead: lead.advancePaidPkr > 0 ? 'Engr. Kamran Bhatti' : 'Blocked — Advance Pending',
          siteAddress: lead.address,
          scheduledDate: lead.advancePaidPkr > 0 ? '2026-12-15' : 'Blocked until advance recorded',
          utility: lead.city === 'Lahore' ? 'LESCO' : lead.city === 'Karachi' ? 'K-Electric' : 'IESCO',
          inverterSerial: 'Pending Reservation',
          warrantyEnd: 'Pending',
          milestones: tpl.schedule.map((s, idx) => ({
            label: s.label,
            pct: s.pct,
            amountPkr: Math.round((lead.estimatedValuePkr * s.pct) / 100),
            trigger: s.trigger,
            status: idx === 0 && lead.advancePaidPkr > 0 ? 'Paid' : idx === 0 ? 'Due' : 'Upcoming',
          })),
        };
        setProjects((prev) => [newProj, ...prev]);
        notify(`Deal Won! Activated Customer profile and created handover project ${newProj.id}.`);
      } else {
        notify(`${lead.name} moved to "${nextStage}". Stage message logged.`);
      }

      appendAudit({
        city: lead.city,
        entity: 'Lead',
        entityId: lead.id,
        action: 'Stage Transition',
        oldValue: prevStage,
        newValue: nextStage,
      });

      return { ok: true };
    },
    [appendAudit, currentUser, customers, leads, notify, projects.length, quotations]
  );

  const updateLeadTemperature = useCallback((leadId: string, temp: 'Hot' | 'Warm' | 'Cold') => {
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, temperature: temp } : l)));
  }, []);

  const toggleLeadAutomation = useCallback(
    (leadId: string) => {
      setLeads((prev) =>
        prev.map((l) => (l.id === leadId ? { ...l, automationPaused: !l.automationPaused } : l))
      );
      notify('Lead automated messaging preference updated.', 'info');
    },
    [notify]
  );

  const logLeadCall = useCallback(
    (leadId: string, outcome: string) => {
      const lead = leads.find((l) => l.id === leadId);
      if (!lead || !outcome.trim()) return;
      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                lastActivityDaysAgo: 0,
                firstResponseMinutes: l.firstResponseMinutes ?? 7,
                activities: [
                  {
                    id: `ACT-${Date.now()}`,
                    at: nowStamp(),
                    actor: currentUser?.name ?? 'User',
                    type: 'call',
                    summary: outcome.trim(),
                  },
                  ...l.activities,
                ],
              }
            : l
        )
      );
      notify('Call outcome logged on timeline.');
    },
    [currentUser, leads, notify]
  );

  const scheduleLeadMeeting: CrmContextValue['scheduleLeadMeeting'] = useCallback(
    (leadId, type, date, time, engineer) => {
      const lead = leads.find((l) => l.id === leadId);
      if (!lead) return;
      const targetStage =
        lead.pipeline === 'Domestic' && type === 'Site Survey'
          ? 'Survey scheduled'
          : lead.pipeline === 'Commercial' && type === 'Site Survey'
          ? 'Site survey'
          : lead.pipeline === 'Industrial' && type === 'Technical Visit'
          ? 'Technical visit'
          : lead.stage;

      setLeads((prev) =>
        prev.map((l) =>
          l.id === leadId
            ? {
                ...l,
                stage: targetStage,
                lastActivityDaysAgo: 0,
                activities: [
                  {
                    id: `ACT-${Date.now()}`,
                    at: nowStamp(),
                    actor: currentUser?.name ?? 'User',
                    type: 'meeting',
                    summary: `Scheduled ${type} for ${date} at ${time} with ${engineer}. Auto-created 1-day & 2-hour reminders.`,
                  },
                  ...l.activities,
                ],
              }
            : l
        )
      );

      setReminders((prev) => [
        {
          id: `REM-${Date.now()}-1`,
          title: `${type} — ${lead.name} (${lead.systemKw} kW)`,
          type: type === 'Office Visit' ? 'Follow-up' : type,
          dueDate: date,
          dueTime: time,
          city: lead.city,
          owner: engineer,
          recordRef: lead.id,
          leadOffset: '1 day before',
          status: 'Upcoming',
        },
        {
          id: `REM-${Date.now()}-2`,
          title: `${type} confirmation — ${lead.name}`,
          type: type === 'Office Visit' ? 'Follow-up' : type,
          dueDate: date,
          dueTime: time,
          city: lead.city,
          owner: lead.owner,
          recordRef: lead.id,
          leadOffset: '2 hours before',
          status: 'Upcoming',
        },
        ...prev,
      ]);

      setMessages((prev) => [
        {
          id: `MSG-${805 + prev.length}`,
          at: nowStamp(),
          recipient: lead.name,
          phone: lead.phone,
          city: lead.city,
          channel: 'WhatsApp',
          event: `${type} Scheduled`,
          templateName: 'survey_confirm',
          status: 'Delivered',
          preview: `Dear ${lead.name}, your ${type} in ${lead.city} is confirmed for ${date} at ${time} with ${engineer}.`,
          recordRef: lead.id,
        },
        ...prev,
      ]);

      appendAudit({
        city: lead.city,
        entity: 'Meeting',
        entityId: lead.id,
        action: 'Meeting Booked',
        oldValue: lead.stage,
        newValue: `${type} on ${date} ${time} (${engineer})`,
      });
      notify(`${type} booked — customer confirmation sent and 1-day & 2-hour reminders created.`);
    },
    [appendAudit, currentUser, leads, notify]
  );

  const createUpsellLeadFromCustomer: CrmContextValue['createUpsellLeadFromCustomer'] = useCallback(
    (customerId, titleSuffix, systemKw, sourceOmanId) => {
      const cust = customers.find((c) => c.id === customerId);
      const leadId = `LD-${2410 + leads.length}`;
      if (!cust) return leadId;
      const newLead: Lead = {
        id: leadId,
        personId: cust.personId,
        name: `${cust.name} — ${titleSuffix}`,
        phone: cust.phone,
        email: cust.email,
        city: cust.city,
        pipeline: 'Upsell',
        stage: 'Identified',
        temperature: 'Hot',
        channel: 'Phone Call',
        campaign: sourceOmanId ? `Linked from ${sourceOmanId}` : 'Customer Upsell',
        owner: cust.city === 'Karachi' ? 'Ayesha Siddiqui' : 'Hamza Raza',
        ownerId: cust.city === 'Karachi' ? 'USR-03' : 'USR-04',
        systemKw,
        estimatedValuePkr: systemKw * 128000,
        monthlyBillPkr: 0,
        roofType: 'Existing Solar Site',
        address: cust.address,
        nextFollowUp: nowStamp().slice(0, 10),
        lastActivityDaysAgo: 0,
        firstResponseMinutes: 5,
        advancePaidPkr: 0,
        agreementSigned: false,
        automationPaused: false,
        createdAt: nowStamp(),
        sourceOmanId,
        attributions: [{ channel: 'Phone Call', campaign: sourceOmanId ? `OMN ${sourceOmanId}` : 'Customer Expansion', at: nowStamp() }],
        activities: [
          {
            id: `ACT-${Date.now()}`,
            at: nowStamp(),
            actor: currentUser?.name ?? 'User',
            type: 'intake',
            summary: `Created linked Upsell Lead for existing Person ${cust.personId}${sourceOmanId ? ` from Service order ${sourceOmanId}` : ''}.`,
          },
        ],
      };
      setLeads((prev) => [newLead, ...prev]);
      if (sourceOmanId) {
        setOmnOrders((prev) =>
          prev.map((o) => (o.id === sourceOmanId ? { ...o, linkedUpsellLeadId: leadId } : o))
        );
      }
      appendAudit({
        city: cust.city,
        entity: 'Lead',
        entityId: leadId,
        action: 'Upsell Created',
        oldValue: sourceOmanId ?? cust.id,
        newValue: `Upsell / Identified · ${systemKw} kW`,
      });
      notify(`Created linked Upsell Lead ${leadId} without duplicating Person record.`);
      return leadId;
    },
    [appendAudit, currentUser, customers, leads.length, notify]
  );

  const importLeadsBatch: CrmContextValue['importLeadsBatch'] = useCallback(
    (rows) => {
      const created: Lead[] = rows.map((r, i) => ({
        id: `LD-${2420 + leads.length + i}`,
        personId: `PER-${1020 + people.length + i}`,
        name: r.name,
        phone: normalizePkPhone(r.phone),
        email: r.email,
        city: r.city,
        pipeline: r.pipeline,
        stage: PIPELINE_STAGES[r.pipeline][0],
        temperature: 'Warm',
        channel: r.channel,
        campaign: 'Excel Migration Batch #1',
        owner: r.city === 'Karachi' ? 'Ayesha Siddiqui' : 'Hamza Raza',
        ownerId: r.city === 'Karachi' ? 'USR-03' : 'USR-04',
        systemKw: r.systemKw,
        estimatedValuePkr: r.systemKw * 128000,
        monthlyBillPkr: r.systemKw * 5500,
        roofType: 'Imported via Excel',
        address: `${r.city}, Pakistan`,
        nextFollowUp: nowStamp().slice(0, 10),
        lastActivityDaysAgo: 0,
        firstResponseMinutes: null,
        advancePaidPkr: 0,
        agreementSigned: false,
        automationPaused: false,
        createdAt: nowStamp(),
        attributions: [{ channel: r.channel, campaign: 'Excel Migration Batch #1', at: nowStamp() }],
        activities: [
          {
            id: `ACT-IMP-${Date.now()}-${i}`,
            at: nowStamp(),
            actor: currentUser?.name ?? 'Manager',
            type: 'intake',
            summary: 'Imported via Phase-1 Excel Importer (delta_leads_import.xlsx).',
          },
        ],
      }));
      setLeads((prev) => [...created, ...prev]);
      appendAudit({
        city: 'All',
        entity: 'ExcelImport',
        entityId: `IMP-${Date.now().toString().slice(-4)}`,
        action: 'Batch Committed',
        oldValue: '0 rows',
        newValue: `${created.length} leads imported across cities`,
      });
      notify(`Imported ${created.length} leads successfully. Filter by city in Pipelines.`);
      return created.length;
    },
    [appendAudit, currentUser, leads.length, notify, people.length]
  );

  const createQuotation: CrmContextValue['createQuotation'] = useCallback(
    (payload) => {
      const lead = leads.find((l) => l.id === payload.leadId) ?? leads[0];
      const subtotal = payload.lines.reduce((s, l) => s + l.qty * l.unitPricePkr, 0);
      const totalCost = payload.lines.reduce((s, l) => s + l.qty * l.avgCostPkr, 0);
      const total = Math.round(subtotal * (1 - payload.discountPct / 100));
      const marginPct = total > 0 ? Number((((total - totalCost) / total) * 100).toFixed(1)) : 0;

      const userLimit = currentUser?.discountLimitPct ?? rules.salesDiscountLimitPct;
      const needsApproval = payload.discountPct > userLimit;

      const qt: Quotation = {
        id: `QT-2026-0${85 + quotations.length}`,
        version: 1,
        leadId: lead.id,
        leadName: lead.businessName || lead.name,
        city: lead.city,
        customerType: lead.pipeline,
        owner: currentUser?.name ?? lead.owner,
        status: needsApproval ? 'Pending Approval' : 'Draft',
        termTemplate: payload.termTemplate,
        lines: payload.lines,
        discountPct: payload.discountPct,
        taxPct: 0,
        subtotalPkr: subtotal,
        totalPkr: total,
        marginPct,
        validUntil: '2026-12-28',
        viewsCount: 0,
        approvalReason: needsApproval
          ? `Discount ${payload.discountPct}% exceeds ${currentUser?.role ?? 'Sales'} limit (${userLimit}%). Requires ${payload.discountPct > rules.managerDiscountLimitPct ? 'Director' : 'Regional Manager'} approval.`
          : undefined,
        createdAt: nowStamp().slice(0, 10),
      };

      setQuotations((prev) => [qt, ...prev]);
      appendAudit({
        city: lead.city,
        entity: 'Quotation',
        entityId: qt.id,
        action: needsApproval ? 'Queued for Approval' : 'Draft Created',
        oldValue: '—',
        newValue: `v1 · PKR ${total.toLocaleString()} · Disc ${payload.discountPct}%`,
      });
      notify(
        needsApproval
          ? `${qt.id} routed to Approval Queue (discount ${payload.discountPct}% > ${userLimit}% limit).`
          : `Quotation ${qt.id} created from active ${lead.pipeline} price list.`,
        needsApproval ? 'warning' : 'success'
      );
      return qt;
    },
    [appendAudit, currentUser, leads, notify, quotations.length, rules]
  );

  const decideQuotationApproval = useCallback(
    (quoteId: string, decision: 'Approve' | 'Reject', reason: string) => {
      setQuotations((prev) =>
        prev.map((q) =>
          q.id === quoteId
            ? {
                ...q,
                status: decision === 'Approve' ? 'Draft' : 'Rejected',
                approver: currentUser?.name ?? 'Director',
                approvalReason: `${decision}d by ${currentUser?.name ?? 'Director'}: ${reason || 'Within policy'}`,
              }
            : q
        )
      );
      appendAudit({
        city: 'All',
        entity: 'Quotation',
        entityId: quoteId,
        action: `Discount ${decision}d`,
        oldValue: 'Pending Approval',
        newValue: decision === 'Approve' ? 'Ready to Send' : 'Rejected',
      });
      notify(`Quotation ${quoteId} ${decision.toLowerCase()}d.`);
    },
    [appendAudit, currentUser, notify]
  );

  const sendQuotation = useCallback(
    (quoteId: string) => {
      const qt = quotations.find((q) => q.id === quoteId);
      if (!qt) return;
      setQuotations((prev) => prev.map((q) => (q.id === quoteId ? { ...q, status: 'Sent' } : q)));
      setMessages((prev) => [
        {
          id: `MSG-${805 + prev.length}`,
          at: nowStamp(),
          recipient: qt.leadName,
          phone: leads.find((l) => l.id === qt.leadId)?.phone ?? '+923000000000',
          city: qt.city,
          channel: 'WhatsApp',
          event: 'Quotation Sent',
          templateName: 'quote_sent_v1',
          status: 'Delivered',
          preview: `Official Delta Solar quote ${qt.id} v${qt.version} (PKR ${qt.totalPkr.toLocaleString()}) sent. Snapshot frozen.`,
          recordRef: qt.id,
        },
        ...prev,
      ]);
      notify(`${qt.id} sent via WhatsApp with frozen price snapshot.`);
    },
    [leads, notify, quotations]
  );

  const acceptQuotation = useCallback(
    (quoteId: string) => {
      const qt = quotations.find((q) => q.id === quoteId);
      if (!qt) return;
      setQuotations((prev) =>
        prev.map((q) => (q.id === quoteId ? { ...q, status: 'Accepted', viewsCount: q.viewsCount + 1 } : q))
      );
      setLeads((prev) =>
        prev.map((l) =>
          l.id === qt.leadId
            ? {
                ...l,
                estimatedValuePkr: qt.totalPkr,
                agreementSigned: true,
              }
            : l
        )
      );
      appendAudit({
        city: qt.city,
        entity: 'Quotation',
        entityId: qt.id,
        action: 'Customer Accepted',
        oldValue: qt.status,
        newValue: `Accepted v${qt.version} · PKR ${qt.totalPkr.toLocaleString()}`,
      });
      notify(`${qt.id} marked Accepted. Record advance payment to move lead to Won.`);
    },
    [appendAudit, notify, quotations]
  );

  const recordProjectAdvance = useCallback(
    (projectId: string) => {
      const proj = projects.find((p) => p.id === projectId);
      if (!proj) return;
      const adv = proj.milestones[0]?.amountPkr ?? Math.round(proj.contractTotalPkr * 0.4);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                advanceRecorded: true,
                advanceAmountPkr: adv,
                paidPkr: p.paidPkr + adv,
                crewLead: p.city === 'Karachi' ? 'Engr. Waqas Ali' : 'Engr. Kamran Bhatti',
                scheduledDate: '2026-12-13',
                milestones: p.milestones.map((m, i) => (i === 0 ? { ...m, status: 'Paid' } : m)),
              }
            : p
        )
      );
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.projectId === projectId && inv.milestone.toLowerCase().includes('advance')
            ? { ...inv, paidPkr: inv.amountPkr, status: 'Paid', receiptNo: `RCP-2026-${326 + prev.length}` }
            : inv
        )
      );
      appendAudit({
        city: proj.city,
        entity: 'Project',
        entityId: projectId,
        action: 'Advance Recorded',
        oldValue: 'Installation Blocked',
        newValue: `PKR ${adv.toLocaleString()} paid · Scheduling unlocked`,
      });
      notify(`Advance recorded for ${projectId}. Installation scheduling is now unlocked.`);
    },
    [appendAudit, notify, projects]
  );

  const advanceProjectStage: CrmContextValue['advanceProjectStage'] = useCallback(
    (projectId, nextStage) => {
      const proj = projects.find((p) => p.id === projectId);
      if (!proj) return { ok: false, error: 'Project not found.' };
      if (!proj.advanceRecorded && nextStage !== 'Technical Handover') {
        return {
          ok: false,
          error: 'Installation scheduling and material reservation require an advance payment first.',
        };
      }
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                stage: nextStage,
                milestones: p.milestones.map((m) => {
                  if (nextStage === 'Dispatched to Site' && m.label.toLowerCase().includes('delivery') && m.status === 'Upcoming') {
                    return { ...m, status: 'Due', invoiceNo: `INV-2026-${446 + invoices.length}` };
                  }
                  if (nextStage === 'Commissioning' && m.label.toLowerCase().includes('commissioning') && m.status === 'Upcoming') {
                    return { ...m, status: 'Due', invoiceNo: `INV-2026-${446 + invoices.length}` };
                  }
                  return m;
                }),
              }
            : p
        )
      );
      appendAudit({
        city: proj.city,
        entity: 'Project',
        entityId: projectId,
        action: 'Stage Advanced',
        oldValue: proj.stage,
        newValue: nextStage,
      });
      notify(`${projectId} advanced to "${nextStage}".`);
      return { ok: true };
    },
    [appendAudit, invoices.length, notify, projects]
  );

  const createTicket: CrmContextValue['createTicket'] = useCallback(
    (payload) => {
      const cust = customers.find((c) => c.id === payload.customerId) ?? customers[0];
      const slaMap: Record<TicketPriority, number> = {
        Critical: 24,
        High: cust.segment === 'Industrial' ? 48 : 72,
        Normal: 120,
      };
      const tkt: ComplaintTicket = {
        id: `TKT-${905 + tickets.length}`,
        receiptId: `DIR-${Math.floor(10000 + Math.random() * 89999)}`,
        customerId: cust.id,
        customerName: cust.name,
        phone: cust.phone,
        city: cust.city,
        segment: cust.segment,
        channel: payload.channel,
        category: payload.category,
        customCategoryLabel: payload.category === 'Other' ? payload.customCategoryLabel : undefined,
        priority: payload.priority,
        stage: 'New',
        warrantyStatus: cust.warrantyStatus,
        description: payload.description,
        assignedEngineer: cust.city === 'Karachi' ? 'Engr. Waqas Ali' : cust.city === 'Islamabad' ? 'Engr. Danish Malik' : 'Engr. Kamran Bhatti',
        slaTargetHours: slaMap[payload.priority],
        slaElapsedHours: 0,
        slaPaused: false,
        slaPauseLog: [],
        partsIssued: [],
        createdAt: nowStamp(),
      };
      setTickets((prev) => [tkt, ...prev]);
      appendAudit({
        city: cust.city,
        entity: 'Ticket',
        entityId: tkt.id,
        action: 'Ticket Created',
        oldValue: '—',
        newValue: `${tkt.priority} · ${tkt.category}${tkt.customCategoryLabel ? ` (${tkt.customCategoryLabel})` : ''} · SLA ${tkt.slaTargetHours}h`,
      });
      notify(`Ticket ${tkt.id} opened (${tkt.slaTargetHours}h SLA clock started).`);
      return tkt;
    },
    [appendAudit, customers, notify, tickets.length]
  );

  const updateTicketStage: CrmContextValue['updateTicketStage'] = useCallback(
    (ticketId, nextStage, meta) => {
      const tkt = tickets.find((t) => t.id === ticketId);
      if (!tkt) return;
      const shouldPause = nextStage === 'Waiting for part';
      const shouldResume = tkt.slaPaused && nextStage !== 'Waiting for part';

      setTickets((prev) =>
        prev.map((t) => {
          if (t.id !== ticketId) return t;
          const nextLog = [...t.slaPauseLog];
          if (shouldPause && !t.slaPaused) {
            nextLog.unshift({ action: 'Paused', at: nowStamp(), reason: 'Moved to Waiting for part' });
          } else if (shouldResume) {
            nextLog.unshift({ action: 'Resumed', at: nowStamp(), reason: `Stage moved to ${nextStage}` });
          }
          return {
            ...t,
            stage: nextStage,
            slaPaused: shouldPause ? true : shouldResume ? false : t.slaPaused,
            slaPauseLog: nextLog,
            rootCause: meta?.rootCause ?? t.rootCause,
            resolutionNotes: meta?.resolutionNotes ?? t.resolutionNotes,
          };
        })
      );

      appendAudit({
        city: tkt.city,
        entity: 'Ticket',
        entityId: ticketId,
        action: shouldPause ? 'SLA Paused' : shouldResume ? 'SLA Resumed' : 'Stage Updated',
        oldValue: tkt.stage,
        newValue: nextStage,
      });
      notify(
        shouldPause
          ? `${ticketId} moved to Waiting for part — SLA clock paused.`
          : shouldResume
          ? `${ticketId} moved to ${nextStage} — SLA clock resumed.`
          : `${ticketId} moved to ${nextStage}.`
      );
    },
    [appendAudit, notify, tickets]
  );

  const toggleTicketSlaPause = useCallback(
    (ticketId: string, reason: string) => {
      const tkt = tickets.find((t) => t.id === ticketId);
      if (!tkt) return;
      const nextPaused = !tkt.slaPaused;
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                slaPaused: nextPaused,
                slaPauseLog: [
                  { action: nextPaused ? 'Paused' : 'Resumed', at: nowStamp(), reason },
                  ...t.slaPauseLog,
                ],
              }
            : t
        )
      );
      appendAudit({
        city: tkt.city,
        entity: 'Ticket',
        entityId: ticketId,
        action: nextPaused ? 'SLA Paused' : 'SLA Resumed',
        oldValue: tkt.slaPaused ? 'Paused' : 'Running',
        newValue: `${nextPaused ? 'Paused' : 'Running'} (${reason})`,
      });
      notify(`${ticketId} SLA clock ${nextPaused ? 'paused' : 'resumed'}.`, 'info');
    },
    [appendAudit, notify, tickets]
  );

  const issuePartToTicket: CrmContextValue['issuePartToTicket'] = useCallback(
    (ticketId, sku, qty) => {
      const tkt = tickets.find((t) => t.id === ticketId);
      const item = inventory.find((i) => i.sku === sku);
      if (!tkt || !item) return { ok: false, error: 'Ticket or SKU not found.' };
      const available = item.stock[tkt.city] - item.reserved[tkt.city];
      if (qty <= 0 || qty > available) {
        return {
          ok: false,
          error: `Only ${available} ${item.unit}(s) available in ${tkt.city} stock.`,
        };
      }
      setInventory((prev) =>
        prev.map((i) =>
          i.sku === sku ? { ...i, stock: { ...i.stock, [tkt.city]: i.stock[tkt.city] - qty } } : i
        )
      );
      setMovements((prev) => [
        {
          id: `MOV-${404 + prev.length}`,
          at: nowStamp(),
          city: tkt.city,
          sku,
          itemName: item.name,
          type: 'Ticket Part Issue',
          qtyDelta: -qty,
          reference: ticketId,
          actor: currentUser?.name ?? 'Store Keeper',
        },
        ...prev,
      ]);
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                partsIssued: [
                  ...t.partsIssued,
                  { sku, name: item.name, qty, costPkr: item.avgCostPkr * qty },
                ],
              }
            : t
        )
      );
      appendAudit({
        city: tkt.city,
        entity: 'Inventory',
        entityId: sku,
        action: 'Ticket Part Issued',
        oldValue: `Stock: ${item.stock[tkt.city]}`,
        newValue: `Stock: ${item.stock[tkt.city] - qty} (Issued ${qty} to ${ticketId})`,
      });
      notify(`Issued ${qty} × ${item.sku} from ${tkt.city} stock to ${ticketId}.`);
      return { ok: true };
    },
    [appendAudit, currentUser, inventory, notify, tickets]
  );

  const advanceOmnStage = useCallback(
    (omnId: string, nextStage: OmnStage, postYield?: number) => {
      setOmnOrders((prev) =>
        prev.map((o) =>
          o.id === omnId
            ? { ...o, stage: nextStage, postYieldKwh: postYield ?? o.postYieldKwh }
            : o
        )
      );
      appendAudit({
        city: 'All',
        entity: 'OMN',
        entityId: omnId,
        action: 'Stage Updated',
        oldValue: '—',
        newValue: nextStage,
      });
      notify(`${omnId} moved to "${nextStage}".`);
    },
    [appendAudit, notify]
  );

  const createPurchaseOrder: CrmContextValue['createPurchaseOrder'] = useCallback(
    (payload) => {
      const item = inventory.find((i) => i.sku === payload.sku);
      if (!item) return;
      const po: PurchaseOrder = {
        id: `PO-2026-${120 + purchaseOrders.length}`,
        supplier: payload.supplier,
        city: payload.city,
        sku: payload.sku,
        itemName: item.name,
        qty: payload.qty,
        unitCostPkr: payload.unitCostPkr,
        totalPkr: payload.qty * payload.unitCostPkr,
        status: 'Ordered',
        expectedDate: payload.expectedDate,
      };
      setPurchaseOrders((prev) => [po, ...prev]);
      notify(`Purchase Order ${po.id} issued to ${payload.supplier}.`);
    },
    [inventory, notify, purchaseOrders.length]
  );

  const receivePurchaseOrder = useCallback(
    (poId: string) => {
      const po = purchaseOrders.find((p) => p.id === poId);
      if (!po || po.status === 'Received') return;
      setPurchaseOrders((prev) =>
        prev.map((p) => (p.id === poId ? { ...p, status: 'Received' } : p))
      );
      setInventory((prev) =>
        prev.map((i) =>
          i.sku === po.sku
            ? { ...i, stock: { ...i.stock, [po.city]: i.stock[po.city] + po.qty } }
            : i
        )
      );
      setMovements((prev) => [
        {
          id: `MOV-${404 + prev.length}`,
          at: nowStamp(),
          city: po.city,
          sku: po.sku,
          itemName: po.itemName,
          type: 'GRN Receipt',
          qtyDelta: po.qty,
          reference: poId,
          actor: currentUser?.name ?? 'Store Keeper',
        },
        ...prev,
      ]);
      appendAudit({
        city: po.city,
        entity: 'Inventory',
        entityId: po.sku,
        action: 'GRN Posted',
        oldValue: poId,
        newValue: `+${po.qty} units added to ${po.city} warehouse`,
      });
      notify(`GRN posted: +${po.qty} × ${po.sku} received in ${po.city}.`);
    },
    [appendAudit, currentUser, notify, purchaseOrders]
  );

  const sendQuickMessage: CrmContextValue['sendQuickMessage'] = useCallback(
    (payload) => {
      const msg: MessageLog = {
        id: `MSG-${805 + messages.length}`,
        at: nowStamp(),
        recipient: payload.recipient,
        phone: payload.phone,
        city: payload.city,
        channel: payload.channel,
        event: 'Manual Staff Send',
        templateName: 'custom_message',
        status: 'Sent',
        preview: payload.body,
        recordRef: payload.recordRef,
      };
      setMessages((prev) => [msg, ...prev]);
      notify(`${payload.channel} message sent to ${payload.recipient}.`);
    },
    [messages.length, notify]
  );

  const updateTemplate = useCallback(
    (id: string, body: string, active: boolean) => {
      setTemplates((prev) => prev.map((t) => (t.id === id ? { ...t, body, active } : t)));
      notify('Message template updated.');
    },
    [notify]
  );

  const togglePersonConsent = useCallback(
    (personId: string) => {
      setPeople((prev) =>
        prev.map((p) => (p.id === personId ? { ...p, whatsappOptIn: !p.whatsappOptIn } : p))
      );
      notify('WhatsApp consent status updated.', 'info');
    },
    [notify]
  );

  const updateReminderStatus = useCallback((id: string, status: 'Done' | 'Upcoming') => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  }, []);

  const resolveFeedbackFollowUp = useCallback(
    (id: string) => {
      setFeedback((prev) =>
        prev.map((f) => (f.id === id ? { ...f, followUpStatus: 'Resolved' } : f))
      );
      notify('Feedback follow-up marked resolved.');
    },
    [notify]
  );

  const updatePostStatus = useCallback(
    (id: string, status: PostStatus) => {
      setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      notify(`Social post updated to "${status}".`);
    },
    [notify]
  );

  const addMarketingPost: CrmContextValue['addMarketingPost'] = useCallback(
    (payload) => {
      const post: MarketingPost = {
        id: `POST-${posts.length + 1}`,
        ...payload,
        owner: currentUser?.name ?? 'Umar Farooq',
        status: 'Draft',
        leadsAttributed: 0,
        wonRevenuePkr: 0,
      };
      setPosts((prev) => [post, ...prev]);
      notify(`Draft post "${post.title}" added to Marketing Calendar.`);
    },
    [currentUser, notify, posts.length]
  );

  const addOfflineEvent: CrmContextValue['addOfflineEvent'] = useCallback(
    (payload) => {
      const evt: OfflineEvent = {
        id: `EVT-${events.length + 1}`,
        ...payload,
        leadsCaptured: 0,
        status: 'Planned',
      };
      setEvents((prev) => [evt, ...prev]);
      notify(`Offline event "${evt.name}" scheduled.`);
    },
    [events.length, notify]
  );

  const recordInvoicePayment = useCallback(
    (invoiceNo: string, amountPkr: number) => {
      const inv = invoices.find((i) => i.invoiceNo === invoiceNo);
      if (!inv || amountPkr <= 0) return;
      const newPaid = Math.min(inv.amountPkr, inv.paidPkr + amountPkr);
      const nextStatus: InvoiceRecord['status'] = newPaid >= inv.amountPkr ? 'Paid' : 'Partial';
      const receiptNo = `RCP-2026-${326 + invoices.length}`;
      setInvoices((prev) =>
        prev.map((i) =>
          i.invoiceNo === invoiceNo ? { ...i, paidPkr: newPaid, status: nextStatus, receiptNo } : i
        )
      );
      appendAudit({
        city: inv.city,
        entity: 'Invoice',
        entityId: invoiceNo,
        action: 'Payment Allocated',
        oldValue: `Paid: ${inv.paidPkr.toLocaleString()}`,
        newValue: `Paid: ${newPaid.toLocaleString()} · ${receiptNo}`,
      });
      notify(`Receipt ${receiptNo} issued for PKR ${amountPkr.toLocaleString()} (${nextStatus}).`);
    },
    [appendAudit, invoices, notify]
  );

  const creditNoteInvoice = useCallback(
    (invoiceNo: string, reason: string) => {
      setInvoices((prev) =>
        prev.map((i) => (i.invoiceNo === invoiceNo ? { ...i, status: 'Credited' } : i))
      );
      appendAudit({
        city: 'All',
        entity: 'Invoice',
        entityId: invoiceNo,
        action: 'Credit Note Issued',
        oldValue: 'Issued',
        newValue: `Credited — ${reason} (original number immutable)`,
      });
      notify(`Linked credit note issued for ${invoiceNo} (original invoice retained).`, 'info');
    },
    [appendAudit, notify]
  );

  const addExpenseBill: CrmContextValue['addExpenseBill'] = useCallback(
    (payload) => {
      const bill: ExpenseBill = {
        id: `BILL-${105 + expenses.length}`,
        ...payload,
        date: nowStamp().slice(0, 10),
        status: 'Pending',
      };
      setExpenses((prev) => [bill, ...prev]);
      notify(`Supplier bill ${bill.id} logged for approval.`);
    },
    [expenses.length, notify]
  );

  const decideLeaveRequest = useCallback(
    (id: string, decision: 'Approved' | 'Rejected') => {
      const lv = leaves.find((l) => l.id === id);
      if (!lv) return;
      setLeaves((prev) => prev.map((l) => (l.id === id ? { ...l, status: decision } : l)));
      if (decision === 'Approved') {
        setUsers((prev) =>
          prev.map((u) => (u.name === lv.employeeName ? { ...u, status: 'On Leave' } : u))
        );
      }
      notify(
        decision === 'Approved'
          ? `Leave approved for ${lv.employeeName}. Round-robin routed to backup (${lv.backupOwner}).`
          : `Leave request for ${lv.employeeName} rejected.`
      );
    },
    [leaves, notify]
  );

  const toggleUserStatus = useCallback(
    (userId: string) => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, status: u.status === 'Active' ? 'Disabled' : 'Active' } : u
        )
      );
      notify('User account status updated and audited.');
    },
    [notify]
  );

  const updateRules = useCallback(
    (next: CrmRules) => {
      setRules(next);
      appendAudit({
        city: 'All',
        entity: 'Settings',
        entityId: 'RULES-VER',
        action: 'Config Updated',
        oldValue: `SLA ${rules.firstResponseMinutes}m · BESS ${rules.bessAutoRoutingEnabled ? 'On' : 'Off'}`,
        newValue: `SLA ${next.firstResponseMinutes}m · BESS ${next.bessAutoRoutingEnabled ? 'On' : 'Off'}`,
      });
      notify('Configurable workflow rules saved (historical records unaffected).');
    },
    [appendAudit, notify, rules]
  );

  return (
    <CrmContext.Provider
      value={{
        currentUser,
        signIn,
        signOut,
        activeModule,
        setActiveModule,
        selectedLeadId,
        openLeadWorkspace,
        cityFilter,
        setCityFilter,
        effectiveCity,
        canViewMargins,
        canViewFullContact,
        canApproveDiscounts,
        canViewHrPrivate,
        toast,
        notify,
        dismissToast,
        users,
        people,
        leads,
        intakeReview,
        customers,
        quotations,
        projects,
        tickets,
        omnOrders,
        inventory,
        movements,
        purchaseOrders,
        messages,
        templates,
        reminders,
        feedback,
        posts,
        events,
        invoices,
        expenses,
        leaves,
        audit,
        rules,
        submitIntakeEnquiry,
        simulateWebhook,
        resolveReviewItem,
        moveLeadStage,
        updateLeadTemperature,
        toggleLeadAutomation,
        logLeadCall,
        scheduleLeadMeeting,
        createUpsellLeadFromCustomer,
        importLeadsBatch,
        createQuotation,
        decideQuotationApproval,
        sendQuotation,
        acceptQuotation,
        advanceProjectStage,
        recordProjectAdvance,
        createTicket,
        updateTicketStage,
        toggleTicketSlaPause,
        issuePartToTicket,
        advanceOmnStage,
        createPurchaseOrder,
        receivePurchaseOrder,
        sendQuickMessage,
        updateTemplate,
        togglePersonConsent,
        updateReminderStatus,
        resolveFeedbackFollowUp,
        updatePostStatus,
        addMarketingPost,
        addOfflineEvent,
        recordInvoicePayment,
        creditNoteInvoice,
        addExpenseBill,
        decideLeaveRequest,
        toggleUserStatus,
        updateRules,
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

export function useCrm(): CrmContextValue {
  const ctx = useContext(CrmContext);
  if (!ctx) throw new Error('useCrm must be used inside CrmProvider');
  return ctx;
}
