export type City = 'Lahore' | 'Karachi' | 'Islamabad';
export type CityFilter = City | 'All';

export type RoleName =
  | 'Director'
  | 'Regional Manager'
  | 'Sales'
  | 'Marketing'
  | 'Support'
  | 'Engineer'
  | 'Store'
  | 'Finance Officer'
  | 'HR'
  | 'Admin';

export type ModuleKey =
  | 'dashboard'
  | 'intake'
  | 'pipelines'
  | 'workspace'
  | 'customers'
  | 'quotations'
  | 'projects'
  | 'complaints'
  | 'service-omn'
  | 'inventory'
  | 'messaging'
  | 'reminders'
  | 'feedback'
  | 'marketing'
  | 'finance'
  | 'hr'
  | 'performance'
  | 'foundation'
  | 'admin'
  | 'specs';

export type PipelineType = 'Domestic' | 'Commercial' | 'Industrial' | 'Upsell' | 'BESS';
export type EnquiryType = PipelineType | 'OMN' | 'Complaint';
export type IntakeChannel =
  | 'Meta Facebook'
  | 'Meta Instagram'
  | 'TikTok'
  | 'Walk-in'
  | 'Phone Call'
  | 'Dealer'
  | 'Referral'
  | 'Exhibition'
  | 'WhatsApp';

export type Temperature = 'Hot' | 'Warm' | 'Cold';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: RoleName;
  cityScope: City | 'All';
  status: 'Active' | 'On Leave' | 'Disabled';
  twoFactorEnabled: boolean;
  discountLimitPct: number;
  title: string;
  phone: string;
  managerName: string;
  activeLoad: number;
  capacityLimit: number;
}

export interface Person {
  id: string;
  name: string;
  phoneNormalized: string;
  phoneRaw: string;
  email: string;
  city: City;
  defaultType: PipelineType;
  language: 'English' | 'Urdu';
  whatsappOptIn: boolean;
  isCustomer: boolean;
  createdAt: string;
}

export interface LeadActivity {
  id: string;
  at: string;
  actor: string;
  type: 'stage' | 'call' | 'meeting' | 'message' | 'quote' | 'intake' | 'note';
  summary: string;
}

export interface Lead {
  id: string;
  personId: string;
  name: string;
  phone: string;
  email: string;
  businessName?: string;
  city: City;
  pipeline: PipelineType;
  stage: string;
  typeToConfirm?: boolean;
  temperature: Temperature;
  channel: IntakeChannel;
  campaign: string;
  owner: string;
  ownerId: string;
  systemKw: number;
  estimatedValuePkr: number;
  monthlyBillPkr: number;
  roofType: string;
  address: string;
  nextFollowUp: string;
  lastActivityDaysAgo: number;
  firstResponseMinutes: number | null;
  advancePaidPkr: number;
  agreementSigned: boolean;
  lossReason?: string;
  automationPaused: boolean;
  createdAt: string;
  sourceOmanId?: string;
  attributions: Array<{ channel: IntakeChannel; campaign: string; at: string }>;
  activities: LeadActivity[];
}

export interface IntakeReviewItem {
  id: string;
  receiptId: string;
  receivedAt: string;
  channel: IntakeChannel;
  campaign: string;
  submittedName: string;
  submittedPhone: string;
  submittedCity: string;
  requestedType: EnquiryType | 'Unspecified';
  reason: 'Unknown city' | 'Missing phone' | 'BESS pipeline review' | 'Suspected spam' | 'Incomplete complaint';
  status: 'Waiting' | 'Resolved' | 'Spam';
}

export interface CustomerRecord {
  id: string;
  personId: string;
  name: string;
  phone: string;
  email: string;
  city: City;
  segment: PipelineType;
  address: string;
  systemKw: number;
  utility: 'LESCO' | 'K-Electric' | 'IESCO';
  installDate: string;
  warrantyEnd: string;
  warrantyStatus: 'In Warranty' | 'Expiring Soon' | 'Post-Warranty';
  inverterSerial: string;
  panelBatch: string;
  contractTotalPkr: number;
  paidPkr: number;
  overduePkr: number;
  pastTickets: number;
}

export interface PriceListItem {
  code: string;
  name: string;
  category: 'Panel' | 'Inverter' | 'Battery (BESS)' | 'Structure' | 'Protection & Cable' | 'Bundle' | 'Service';
  unit: string;
  avgCostPkr: number;
  prices: {
    Domestic: number;
    Commercial: number;
    Industrial: number;
    Dealer: number;
  };
  minPricePkr: number;
  validUntil: string;
}

export interface QuotationLine {
  itemCode: string;
  itemName: string;
  qty: number;
  unitPricePkr: number;
  avgCostPkr: number;
}

export type QuoteStatus = 'Draft' | 'Pending Approval' | 'Sent' | 'Viewed' | 'Accepted' | 'Rejected' | 'Expired';

export interface Quotation {
  id: string;
  version: number;
  leadId: string;
  leadName: string;
  city: City;
  customerType: PipelineType;
  owner: string;
  status: QuoteStatus;
  termTemplate: string;
  lines: QuotationLine[];
  discountPct: number;
  taxPct: number;
  subtotalPkr: number;
  totalPkr: number;
  marginPct: number;
  validUntil: string;
  viewsCount: number;
  approvalReason?: string;
  approver?: string;
  createdAt: string;
}

export type ProjectStage =
  | 'Technical Handover'
  | 'Material Reserved'
  | 'Dispatched to Site'
  | 'Installation'
  | 'Commissioning'
  | 'Net-Metering'
  | 'Completed';

export interface ProjectInstallation {
  id: string;
  quoteId: string;
  customerName: string;
  city: City;
  segment: PipelineType;
  systemKw: number;
  stage: ProjectStage;
  advanceRecorded: boolean;
  advanceAmountPkr: number;
  contractTotalPkr: number;
  paidPkr: number;
  crewLead: string;
  siteAddress: string;
  scheduledDate: string;
  utility: 'LESCO' | 'K-Electric' | 'IESCO';
  inverterSerial: string;
  warrantyEnd: string;
  milestones: Array<{
    label: string;
    pct: number;
    amountPkr: number;
    trigger: string;
    status: 'Paid' | 'Due' | 'Upcoming';
    invoiceNo?: string;
  }>;
}

export type TicketStage =
  | 'New'
  | 'Assigned'
  | 'Visit scheduled'
  | 'Under inspection'
  | 'Waiting for part'
  | 'Resolved'
  | 'Closed';

export type TicketPriority = 'Critical' | 'High' | 'Normal';
export type TicketCategory =
  | 'Inverter'
  | 'Panels'
  | 'Battery'
  | 'Net-metering'
  | 'Billing'
  | 'Monitoring'
  | 'Cleaning'
  | 'Other';

export interface ComplaintTicket {
  id: string;
  receiptId: string;
  customerId: string;
  customerName: string;
  phone: string;
  city: City;
  segment: PipelineType;
  channel: IntakeChannel;
  category: TicketCategory;
  customCategoryLabel?: string;
  priority: TicketPriority;
  stage: TicketStage;
  warrantyStatus: 'In Warranty' | 'Expiring Soon' | 'Post-Warranty';
  description: string;
  assignedEngineer: string;
  slaTargetHours: number;
  slaElapsedHours: number;
  slaPaused: boolean;
  slaPauseLog: Array<{ action: 'Paused' | 'Resumed'; at: string; reason: string }>;
  partsIssued: Array<{ sku: string; name: string; qty: number; costPkr: number }>;
  rootCause?: string;
  resolutionNotes?: string;
  createdAt: string;
  visitDate?: string;
}

export type OmnStage = 'Inspection Scheduled' | 'On-Site Inspection' | 'Maintenance' | 'Performance Verified' | 'Closed';

export interface OmnWorkOrder {
  id: string;
  customerId: string;
  customerName: string;
  city: City;
  systemKw: number;
  installDate: string;
  stage: OmnStage;
  engineer: string;
  scheduledDate: string;
  preYieldKwh: number;
  postYieldKwh: number | null;
  findings: string;
  expansionOpportunityKw: number | null;
  linkedUpsellLeadId?: string;
  feePkr: number;
}

export interface InventoryItem {
  sku: string;
  name: string;
  brand: string;
  category: 'Panel' | 'Inverter' | 'Battery (BESS)' | 'Structure' | 'Protection & Cable';
  unit: string;
  avgCostPkr: number;
  stock: Record<City, number>;
  reserved: Record<City, number>;
  minStock: Record<City, number>;
}

export interface StockMovement {
  id: string;
  at: string;
  city: City;
  sku: string;
  itemName: string;
  type: 'GRN Receipt' | 'Project Issue' | 'Ticket Part Issue' | 'Transfer';
  qtyDelta: number;
  reference: string;
  actor: string;
}

export interface PurchaseOrder {
  id: string;
  supplier: string;
  city: City;
  sku: string;
  itemName: string;
  qty: number;
  unitCostPkr: number;
  totalPkr: number;
  status: 'Draft' | 'Ordered' | 'Received';
  expectedDate: string;
}

export interface MessageLog {
  id: string;
  at: string;
  recipient: string;
  phone: string;
  city: City;
  channel: 'WhatsApp' | 'SMS' | 'Email';
  event: string;
  templateName: string;
  status: 'Queued (Quiet Hours)' | 'Sent' | 'Delivered' | 'Read' | 'Failed';
  preview: string;
  recordRef: string;
}

export interface MessageTemplate {
  id: string;
  name: string;
  event: string;
  channel: 'WhatsApp' | 'SMS' | 'Email';
  language: 'English' | 'Urdu';
  active: boolean;
  body: string;
}

export interface ReminderItem {
  id: string;
  title: string;
  type: 'Site Survey' | 'Technical Visit' | 'Follow-up' | 'SLA Escalation' | 'Payment Due' | 'Complaint Visit';
  dueDate: string;
  dueTime: string;
  city: City;
  owner: string;
  recordRef: string;
  leadOffset: string;
  status: 'Upcoming' | 'Overdue' | 'Done';
}

export interface FeedbackEntry {
  id: string;
  at: string;
  customerName: string;
  city: City;
  trigger: 'Post-Survey' | 'Post-Installation' | 'Post-Ticket';
  ownerName: string;
  score: 1 | 2 | 3 | 4 | 5;
  comment: string;
  followUpStatus: 'Not Required' | 'Pending Call' | 'Resolved';
}

export type PostStatus = 'Draft' | 'Manager Review' | 'Approved' | 'Scheduled' | 'Published';

export interface MarketingPost {
  id: string;
  title: string;
  platform: 'Facebook' | 'Instagram' | 'TikTok' | 'LinkedIn' | 'YouTube';
  cityFocus: City | 'All';
  campaign: string;
  scheduledDate: string;
  owner: string;
  status: PostStatus;
  leadsAttributed: number;
  wonRevenuePkr: number;
}

export interface OfflineEvent {
  id: string;
  name: string;
  type: 'Exhibition' | 'Dealer Meet' | 'Society Activation' | 'Industrial Seminar';
  city: City;
  date: string;
  budgetPkr: number;
  leadsCaptured: number;
  status: 'Planned' | 'Active' | 'Completed';
}

export interface InvoiceRecord {
  invoiceNo: string;
  customerName: string;
  projectId: string;
  city: City;
  milestone: string;
  issueDate: string;
  dueDate: string;
  amountPkr: number;
  paidPkr: number;
  status: 'Paid' | 'Partial' | 'Due' | 'Overdue' | 'Credited';
  receiptNo?: string;
}

export interface ExpenseBill {
  id: string;
  vendor: string;
  category: 'Equipment Purchase' | 'Installation Labor' | 'Logistics' | 'Net-Metering Fee' | 'Marketing' | 'Office';
  city: City;
  date: string;
  amountPkr: number;
  status: 'Paid' | 'Approved' | 'Pending';
  reference: string;
}

export interface LeaveRequest {
  id: string;
  employeeName: string;
  role: RoleName;
  city: City;
  type: 'Annual' | 'Sick' | 'Casual';
  dates: string;
  days: number;
  backupOwner: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  role: RoleName;
  city: City | 'All';
  entity: string;
  entityId: string;
  action: string;
  oldValue: string;
  newValue: string;
}

export interface CrmRules {
  firstResponseMinutes: number;
  quietHoursStart: string;
  quietHoursEnd: string;
  staleOwnerDays: number;
  staleManagerDays: number;
  salesDiscountLimitPct: number;
  managerDiscountLimitPct: number;
  commercialIndustrialThresholdKw: number;
  bessAutoRoutingEnabled: boolean;
  requireCustomerConfirmForClose: boolean;
}
