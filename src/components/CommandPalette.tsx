import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useCrm } from '../context/CrmContext';
import type { ModuleKey } from '../types/crm';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  navItems: Array<{ key: ModuleKey; label: string; group: string }>;
}

interface PaletteResult {
  id: string;
  label: string;
  meta: string;
  onSelect: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ open, onClose, navItems }) => {
  const { leads, customers, tickets, setActiveModule, openLeadWorkspace } = useCrm();
  const [query, setQuery] = useState('');
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setIdx(0);
      setTimeout(() => inputRef.current?.focus(), 15);
    } else {
      setQuery('');
    }
  }, [open]);

  const results = useMemo<PaletteResult[]>(() => {
    const q = query.trim().toLowerCase();
    const out: PaletteResult[] = [];

    for (const item of navItems) {
      if (!q || item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)) {
        out.push({
          id: `mod-${item.key}`,
          label: item.label,
          meta: item.group,
          onSelect: () => setActiveModule(item.key),
        });
      }
    }

    if (q) {
      for (const l of leads) {
        if (l.name.toLowerCase().includes(q) || l.id.toLowerCase().includes(q) || l.city.toLowerCase().includes(q)) {
          out.push({
            id: `lead-${l.id}`,
            label: l.name,
            meta: `${l.id} · ${l.pipeline} · ${l.city}`,
            onSelect: () => openLeadWorkspace(l.id),
          });
        }
      }
      for (const c of customers) {
        if (c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)) {
          out.push({
            id: `cust-${c.id}`,
            label: c.name,
            meta: `${c.id} · ${c.systemKw} kW · ${c.city}`,
            onSelect: () => setActiveModule('customers'),
          });
        }
      }
      for (const t of tickets) {
        if (t.customerName.toLowerCase().includes(q) || t.id.toLowerCase().includes(q)) {
          out.push({
            id: `tkt-${t.id}`,
            label: `${t.id} — ${t.customerName}`,
            meta: `${t.priority} · ${t.stage}`,
            onSelect: () => setActiveModule('complaints'),
          });
        }
      }
    }

    return out.slice(0, 12);
  }, [query, navItems, leads, customers, tickets, setActiveModule, openLeadWorkspace]);

  useEffect(() => setIdx(0), [query]);

  if (!open) return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIdx((p) => (results.length ? (p + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIdx((p) => (results.length ? (p - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter' && results[idx]) {
      e.preventDefault();
      results[idx].onSelect();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-[14vh] backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-[#E6E8EC] bg-white shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-[#F0F1F4] px-4 py-3">
          <Search className="h-4 w-4 text-[#808080]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to module, lead, customer, or ticket..."
            className="w-full bg-transparent text-sm text-[#333333] placeholder:text-[#A0A4AC] focus:outline-none"
          />
          <button type="button" onClick={onClose} className="text-[#808080] hover:text-[#333333]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#808080]">No results</div>
          ) : (
            results.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onMouseEnter={() => setIdx(i)}
                onClick={() => {
                  r.onSelect();
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                  i === idx ? 'bg-[#FFF5EC] text-[#333333]' : 'text-[#595959] hover:bg-[#F7F8FA]'
                }`}
              >
                <span className="truncate font-medium text-[#333333]">{r.label}</span>
                <span className="ml-3 flex shrink-0 items-center gap-1.5 text-[11px] text-[#808080]">
                  <span>{r.meta}</span>
                  {i === idx && <ArrowRight className="h-3 w-3 text-[#F58220]" />}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
