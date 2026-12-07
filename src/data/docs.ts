export type DocKind = 'PLAN' | 'REQUIREMENTS' | 'SPEC' | 'INDEX';

export interface DocRecord {
  path: string;
  title: string;
  kind: DocKind;
  moduleId: string | null;
  content: string;
  wordCount: number;
  lineCount: number;
}

export interface ModuleMeta {
  id: string;
  name: string;
  deliveryArea: string;
  summary: string;
  phase: number;
  parentId?: string;
}

export interface PhaseMeta {
  number: number;
  title: string;
  gate: string;
  moduleIds: string[];
  status: string;
}

export interface HeadingItem {
  level: 2 | 3;
  text: string;
  id: string;
}

export interface RequirementItem {
  code: string;
  prefix: string;
  title: string;
  body: string;
  moduleId: string;
  moduleName: string;
  phase: number;
  docPath: string;
}

export interface DecisionItem {
  id: string;
  label: string;
  detail: string;
  moduleId: string;
  moduleName: string;
  phase: number;
  docPath: string;
  docKind: DocKind;
}

export interface SearchHit {
  doc: DocRecord;
  moduleName: string;
  matchCount: number;
  snippet: string;
  matchInTitle: boolean;
}

export const PDF_FILENAME = 'Dalta solar Developer Workflow Spec.pdf';
export const PDF_URL = `/${encodeURIComponent(PDF_FILENAME)}`;
export const INDEX_DOC_PATH = '/planning/PHASE_PLAN_INDEX.md';

export const PHASES: PhaseMeta[] = [
  {
    number: 1,
    title: 'Foundation',
    gate: 'Manager imports and filters leads by city.',
    moduleIds: ['foundation', 'admin', 'customer'],
    status: 'Draft plans & specs',
  },
  {
    number: 2,
    title: 'Intake & Pipelines',
    gate: 'Test lead from Meta, TikTok, and offline intake reaches correct pipeline, owner, and stage.',
    moduleIds: ['lead', 'lead/intake', 'lead/pipelines', 'lead/workspace'],
    status: 'Draft plans & specs',
  },
  {
    number: 3,
    title: 'Messaging & Reminders',
    gate: 'Stage message sends once; meeting booking creates reminders; calendar planning/approval/manual publishing is covered.',
    moduleIds: ['messaging', 'reminders', 'feedback', 'marketing-calendar'],
    status: 'Draft plans & specs',
  },
  {
    number: 4,
    title: 'Quotation & Payment Terms',
    gate: 'Won deal creates milestone schedule and records payments.',
    moduleIds: ['quotation-payment', 'project-installation'],
    status: 'Draft plans & specs',
  },
  {
    number: 5,
    title: 'Complaints, Service & Inventory',
    gate: 'Complaint Ticket part issue reduces stock; Ticket SLA pauses and resumes.',
    moduleIds: ['complaints', 'service', 'inventory'],
    status: 'Draft plans & specs',
  },
  {
    number: 6,
    title: 'Finance, HR & Performance',
    gate: 'Director sees collection, job profit, and team scores.',
    moduleIds: ['finance', 'hr', 'performance'],
    status: 'Draft plans & specs',
  },
  {
    number: 7,
    title: 'Dashboards & Hardening',
    gate: 'Client acceptance scenarios pass with role dashboards, reports, performance, security, and training evidence.',
    moduleIds: ['dashboards-reports', 'hardening'],
    status: 'Draft plans & specs',
  },
];

export const MODULES: ModuleMeta[] = [
  {
    id: 'foundation',
    name: 'Foundation',
    deliveryArea: 'Foundation',
    summary: 'Shared Person identity, cities, Excel import, and immutable audit base.',
    phase: 1,
  },
  {
    id: 'admin',
    name: 'Admin',
    deliveryArea: 'Foundation',
    summary: 'Administration, users, roles, city scope, and configurable rules.',
    phase: 1,
  },
  {
    id: 'customer',
    name: 'Customer',
    deliveryArea: 'Foundation & handover',
    summary: 'Customer profile, status activation, and lead conversion.',
    phase: 1,
  },
  {
    id: 'lead',
    name: 'Lead Management',
    deliveryArea: 'Lead Management',
    summary: 'Whole lead journey and cross-module handoffs across channels.',
    phase: 2,
  },
  {
    id: 'lead/intake',
    name: 'Lead Intake',
    deliveryArea: 'Intake & pipelines',
    summary: 'Meta, TikTok, and offline capture, dedupe, attribution, and routing.',
    phase: 2,
    parentId: 'lead',
  },
  {
    id: 'lead/pipelines',
    name: 'Pipelines',
    deliveryArea: 'Intake & pipelines',
    summary: 'Domestic, Commercial, Industrial, Upsell, BESS, and Complaints paths.',
    phase: 2,
    parentId: 'lead',
  },
  {
    id: 'lead/workspace',
    name: 'Lead Workspace',
    deliveryArea: 'Intake & pipelines',
    summary: 'Lead workspace screens, meetings, call outcomes, and tasks.',
    phase: 2,
    parentId: 'lead',
  },
  {
    id: 'messaging',
    name: 'Messaging',
    deliveryArea: 'Messaging & reminders',
    summary: 'Customer messaging templates, stage triggers, and quiet-hours queueing.',
    phase: 3,
  },
  {
    id: 'reminders',
    name: 'Reminders',
    deliveryArea: 'Messaging & reminders',
    summary: 'Reminders, notifications, escalation alerts, and internal calendar.',
    phase: 3,
  },
  {
    id: 'feedback',
    name: 'Feedback',
    deliveryArea: 'Messaging & reminders',
    summary: 'Customer satisfaction surveys, post-service scoring, and follow-up.',
    phase: 3,
  },
  {
    id: 'marketing-calendar',
    name: 'Marketing Calendar',
    deliveryArea: 'Marketing',
    summary: 'Social media calendar, campaigns, approvals, and offline events.',
    phase: 3,
  },
  {
    id: 'quotation-payment',
    name: 'Quotation & Payment',
    deliveryArea: 'Quotation & payments',
    summary: 'Pricing, quotations, payment terms, milestones, and invoices.',
    phase: 4,
  },
  {
    id: 'project-installation',
    name: 'Project Installation',
    deliveryArea: 'Won handover',
    summary: 'Won-to-installation technical handover, site schedule, and sign-off.',
    phase: 4,
  },
  {
    id: 'complaints',
    name: 'Complaints',
    deliveryArea: 'Service & inventory',
    summary: 'Complaints intake, Ticket workflow, SLA pause/resume, and resolution.',
    phase: 5,
  },
  {
    id: 'service',
    name: 'Service / OMN',
    deliveryArea: 'Service & inventory',
    summary: 'Post-warranty Operation & Maintenance workflow and upsell handoff.',
    phase: 5,
  },
  {
    id: 'inventory',
    name: 'Inventory',
    deliveryArea: 'Service & inventory',
    summary: 'Items, procurement, suppliers, POs, stock movements, and part issue.',
    phase: 5,
  },
  {
    id: 'finance',
    name: 'Finance',
    deliveryArea: 'Finance, HR, performance',
    summary: 'Collections, bills, expenses, job profit, and commissions.',
    phase: 6,
  },
  {
    id: 'hr',
    name: 'HR',
    deliveryArea: 'Finance, HR, performance',
    summary: 'Employee records, attendance, leave tracking, and backup coverage.',
    phase: 6,
  },
  {
    id: 'performance',
    name: 'Performance',
    deliveryArea: 'Finance, HR, performance',
    summary: 'KPIs, targets, rule versions, and role scorecards.',
    phase: 6,
  },
  {
    id: 'dashboards-reports',
    name: 'Dashboards & Reports',
    deliveryArea: 'Dashboards & hardening',
    summary: 'Role-scoped operational dashboards, exports, and drill-downs.',
    phase: 7,
  },
  {
    id: 'hardening',
    name: 'Hardening',
    deliveryArea: 'Dashboards & hardening',
    summary: 'Security, performance, resilience, stack rules, and acceptance tests.',
    phase: 7,
  },
];

export const MODULE_MAP: Record<string, ModuleMeta> = Object.fromEntries(
  MODULES.map((m) => [m.id, m])
);

const rawFiles = import.meta.glob('/planning/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function extractTitle(content: string, fallback: string): string {
  const match = content.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : fallback;
}

function parseDocPath(docPath: string): { moduleId: string | null; kind: DocKind } {
  if (docPath === INDEX_DOC_PATH) {
    return { moduleId: null, kind: 'INDEX' };
  }
  const match = docPath.match(/^\/planning\/modules\/(.+)\/(PLAN|REQUIREMENTS|SPEC)\.md$/);
  if (match) {
    return { moduleId: match[1], kind: match[2] as DocKind };
  }
  return { moduleId: null, kind: 'INDEX' };
}

export const ALL_DOCS: Record<string, DocRecord> = Object.fromEntries(
  Object.entries(rawFiles).map(([docPath, content]) => {
    const { moduleId, kind } = parseDocPath(docPath);
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    const lines = content.split('\n').length;
    const fallbackTitle = moduleId ? `${MODULE_MAP[moduleId]?.name ?? moduleId} — ${kind}` : 'CRM Phase Plan Index';
    return [
      docPath,
      {
        path: docPath,
        title: extractTitle(content, fallbackTitle),
        kind,
        moduleId,
        content,
        wordCount: words,
        lineCount: lines,
      },
    ];
  })
);

export const DOC_LIST: DocRecord[] = Object.values(ALL_DOCS);

export function getModuleDocPath(moduleId: string, kind: 'PLAN' | 'REQUIREMENTS' | 'SPEC'): string {
  return `/planning/modules/${moduleId}/${kind}.md`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function extractHeadings(markdown: string): HeadingItem[] {
  const headings: HeadingItem[] = [];
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const seen = new Map<string, number>();

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;
    const match = line.match(/^(#{2,3})\s+(.+)$/);
    if (!match) continue;
    const level = match[1].length as 2 | 3;
    const rawText = match[2].replace(/\s+#*$/, '').trim();
    const cleanText = rawText.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*_]/g, '');
    const base = slugify(cleanText);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count}`;
    headings.push({ level, text: cleanText, id });
  }
  return headings;
}

export type ResolvedLink =
  | { type: 'doc'; path: string; hash?: string }
  | { type: 'pdf' }
  | { type: 'hash'; hash: string }
  | { type: 'external'; href: string };

export function resolveRelativeLink(currentDocPath: string, href: string): ResolvedLink {
  if (!href) return { type: 'external', href };
  if (href.startsWith('#')) {
    return { type: 'hash', hash: href.slice(1) };
  }
  if (/^https?:\/\//i.test(href) || href.startsWith('mailto:')) {
    return { type: 'external', href };
  }

  const [rawTarget, hash] = href.split('#');
  const decodedTarget = decodeURIComponent(rawTarget);

  if (decodedTarget.toLowerCase().endsWith('.pdf')) {
    return { type: 'pdf' };
  }

  const baseDir = currentDocPath.slice(0, currentDocPath.lastIndexOf('/'));
  const parts = [...baseDir.split('/').filter(Boolean), ...decodedTarget.split('/').filter(Boolean)];
  const normalized: string[] = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      normalized.pop();
    } else {
      normalized.push(part);
    }
  }
  const candidate = `/${normalized.join('/')}`;
  if (ALL_DOCS[candidate]) {
    return { type: 'doc', path: candidate, hash };
  }

  return { type: 'external', href };
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();
}

export const ALL_REQUIREMENTS: RequirementItem[] = (() => {
  const items: RequirementItem[] = [];
  for (const mod of MODULES) {
    const docPath = getModuleDocPath(mod.id, 'REQUIREMENTS');
    const doc = ALL_DOCS[docPath];
    if (!doc) continue;
    const lines = doc.content.split('\n');
    for (const line of lines) {
      const m = line.match(
        /^[-*]\s+\*\*([A-Z][A-Z0-9-]*-\d+[A-Za-z]?)\s*[—–-]\s*([^*]+?)\.?\*\*\s*(.*)$/
      );
      if (!m) continue;
      const code = m[1].trim();
      const prefix = code.startsWith('CLIENT-') ? 'CLIENT' : code.split('-')[0];
      items.push({
        code,
        prefix,
        title: m[2].replace(/\.$/, '').trim(),
        body: stripInlineMarkdown(m[3]),
        moduleId: mod.id,
        moduleName: mod.name,
        phase: mod.phase,
        docPath,
      });
    }
  }
  return items;
})();

export const ALL_DECISIONS: DecisionItem[] = (() => {
  const items: DecisionItem[] = [];
  let counter = 0;

  for (const mod of MODULES) {
    const reqPath = getModuleDocPath(mod.id, 'REQUIREMENTS');
    const reqDoc = ALL_DOCS[reqPath];
    if (reqDoc) {
      const lines = reqDoc.content.split('\n');
      let inDecisions = false;
      for (const line of lines) {
        if (/^##\s+/.test(line)) {
          inDecisions = /decision/i.test(line);
          continue;
        }
        if (!inDecisions) continue;
        const bullet = line.match(/^[-*]\s+\*\*([^*]+?):?\*\*:?\s*(.+)$/);
        if (bullet) {
          items.push({
            id: `dec-${++counter}`,
            label: bullet[1].replace(/:$/, '').trim(),
            detail: stripInlineMarkdown(bullet[2]),
            moduleId: mod.id,
            moduleName: mod.name,
            phase: mod.phase,
            docPath: reqPath,
            docKind: 'REQUIREMENTS',
          });
        }
      }
    }

    const planPath = getModuleDocPath(mod.id, 'PLAN');
    const planDoc = ALL_DOCS[planPath];
    if (planDoc) {
      const lines = planDoc.content.split('\n');
      let inDecisions = false;
      for (const line of lines) {
        if (/^##\s+/.test(line)) {
          inDecisions = /decision/i.test(line);
          continue;
        }
        if (!inDecisions) continue;
        if (line.trim().startsWith('|') && !/^\|\s*---/.test(line.trim())) {
          const cells = line
            .split('|')
            .slice(1, -1)
            .map((c) => stripInlineMarkdown(c));
          if (cells.length >= 2 && cells[0].toLowerCase() !== 'decision' && cells[0].toLowerCase() !== 'topic') {
            items.push({
              id: `dec-${++counter}`,
              label: cells[0],
              detail: cells.slice(1).join(' — '),
              moduleId: mod.id,
              moduleName: mod.name,
              phase: mod.phase,
              docPath: planPath,
              docKind: 'PLAN',
            });
          }
        }
      }
    }
  }
  return items;
})();

export function searchDocs(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const hits: SearchHit[] = [];

  for (const doc of DOC_LIST) {
    const titleLower = doc.title.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    const matchInTitle = titleLower.includes(q);
    const firstIdx = contentLower.indexOf(q);

    if (!matchInTitle && firstIdx === -1) continue;

    let matchCount = 0;
    let cursor = 0;
    while (cursor < contentLower.length) {
      const found = contentLower.indexOf(q, cursor);
      if (found === -1) break;
      matchCount++;
      cursor = found + q.length;
    }

    const snippetCenter = firstIdx >= 0 ? firstIdx : 0;
    const start = Math.max(0, snippetCenter - 70);
    const end = Math.min(doc.content.length, snippetCenter + q.length + 120);
    const rawSnippet = doc.content.slice(start, end).replace(/\s+/g, ' ').trim();
    const snippet = `${start > 0 ? '…' : ''}${stripInlineMarkdown(rawSnippet)}${end < doc.content.length ? '…' : ''}`;

    const moduleName = doc.moduleId ? MODULE_MAP[doc.moduleId]?.name ?? doc.moduleId : 'Phase Plan Index';
    hits.push({
      doc,
      moduleName,
      matchCount: matchCount + (matchInTitle ? 10 : 0),
      snippet,
      matchInTitle,
    });
  }

  return hits.sort((a, b) => {
    if (a.matchInTitle !== b.matchInTitle) return a.matchInTitle ? -1 : 1;
    return b.matchCount - a.matchCount;
  });
}
