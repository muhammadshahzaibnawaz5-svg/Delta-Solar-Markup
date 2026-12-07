import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function getInitials(name: string): string {
  return name
    .replace(/^(Dr\.|Brig\.|Mrs\.|Mr\.|Maj\.|Engr\.)\s*(\(R\)\s*)?/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export const Avatar: React.FC<{ name: string; size?: 'sm' | 'md'; tone?: 'neutral' | 'brand' | 'dark' }> = ({
  name,
  size = 'sm',
  tone = 'neutral',
}) => {
  const dims = size === 'md' ? 'h-10 w-10 text-xs' : 'h-8 w-8 text-[11px]';
  const bg =
    tone === 'brand'
      ? 'bg-[#FFF4EA] text-[#F58220]'
      : tone === 'dark'
      ? 'bg-[#333333] text-white'
      : 'bg-[#F2F3F6] text-[#333333]';
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-display font-bold ${dims} ${bg}`}
    >
      {getInitials(name)}
    </div>
  );
};

export const MiniSparkline: React.FC<{ data: number[]; color: string; id: string }> = ({
  data,
  color,
  id,
}) => {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 72;
  const h = 24;
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((v - min) / range) * (h - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const areaPts = `0,${h} ${pts} ${w},${h}`;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.22} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon points={areaPts} fill={`url(#${id})`} />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const KpiCard: React.FC<{
  label: string;
  value: React.ReactNode;
  meta?: React.ReactNode;
  accent?: string;
  spark?: { id: string; data: number[]; color: string };
  onClick?: () => void;
}> = ({ label, value, meta, accent, spark, onClick }) => {
  const inner = (
    <>
      <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#808080]">
        <span>{label}</span>
        {accent && <span className="font-mono text-[11px] font-semibold">{accent}</span>}
      </div>
      <div className="mt-2.5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-display text-2xl font-bold tabular-nums tracking-tight text-[#333333]">
            {value}
          </div>
          {meta && <div className="mt-1 truncate text-xs text-[#808080]">{meta}</div>}
        </div>
        {spark && <MiniSparkline id={spark.id} data={spark.data} color={spark.color} />}
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex flex-col justify-between rounded-xl border border-[#E6E8EC] bg-white p-5 text-left transition-colors hover:border-[#CFD3DA]"
      >
        {inner}
      </button>
    );
  }
  return (
    <div className="flex flex-col justify-between rounded-xl border border-[#E6E8EC] bg-white p-5">
      {inner}
    </div>
  );
};

export const StatusDot: React.FC<{
  label: string;
  tone?: 'green' | 'orange' | 'red' | 'gray' | 'dark';
}> = ({ label, tone = 'gray' }) => {
  const dotColor =
    tone === 'green'
      ? 'bg-[#15803D]'
      : tone === 'orange'
      ? 'bg-[#F58220]'
      : tone === 'red'
      ? 'bg-[#C51E27]'
      : tone === 'dark'
      ? 'bg-[#333333]'
      : 'bg-[#9A9FA8]';
  const textColor =
    tone === 'green'
      ? 'text-[#15803D]'
      : tone === 'orange'
      ? 'text-[#B45309]'
      : tone === 'red'
      ? 'text-[#C51E27]'
      : tone === 'dark'
      ? 'text-[#333333]'
      : 'text-[#595959]';
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${textColor}`}>
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`} />
      {label}
    </span>
  );
};

export const SegmentedTabs: React.FC<{
  value: string;
  onChange: (val: string) => void;
  options: Array<{ id: string; label: string; count?: number }>;
}> = ({ value, onChange, options }) => (
  <div className="inline-flex flex-wrap items-center gap-0.5 rounded-lg border border-[#E6E8EC] bg-[#F2F3F6] p-1">
    {options.map((opt) => {
      const active = opt.id === value;
      return (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
            active
              ? 'bg-white text-[#333333] shadow-xs'
              : 'text-[#595959] hover:text-[#333333]'
          }`}
        >
          <span>{opt.label}</span>
          {opt.count !== undefined && (
            <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-[#F58220]' : 'text-[#808080]'}`}>
              {opt.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export const PopupModal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, size = 'lg', headerAction, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const widthClass =
    size === 'sm'
      ? 'max-w-md'
      : size === 'md'
      ? 'max-w-xl'
      : size === 'lg'
      ? 'max-w-2xl'
      : size === 'xl'
      ? 'max-w-4xl'
      : 'max-w-5xl';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141416]/45 p-3 backdrop-blur-[2px] sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-[#E6E8EC] bg-white shadow-2xl ${widthClass}`}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#F0F1F4] px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate font-display text-base font-bold tracking-tight text-[#333333] sm:text-lg">
              {title}
            </h2>
            {subtitle && (
              <div className="mt-0.5 truncate font-mono text-[11px] text-[#808080]">{subtitle}</div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerAction}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#808080] transition-colors hover:bg-[#F5F6F8] hover:text-[#333333]"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export const SlideDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'md' | 'lg';
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, size = 'lg', headerAction, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141416]/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex h-full w-full flex-col border-l border-[#E6E8EC] bg-white shadow-2xl ${
          size === 'md' ? 'max-w-lg' : 'max-w-2xl'
        }`}
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#F0F1F4] px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate font-display text-lg font-bold tracking-tight text-[#333333]">
              {title}
            </h2>
            {subtitle && (
              <div className="mt-0.5 truncate font-mono text-[11px] text-[#808080]">{subtitle}</div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerAction}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#808080] transition-colors hover:bg-[#F5F6F8] hover:text-[#333333]"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export const INPUT_CLS =
  'w-full rounded-lg border border-[#DDE0E6] bg-white px-3 py-2 text-xs text-[#333333] placeholder:text-[#9A9FA8] focus:border-[#F58220] focus:outline-none transition-colors';

export const LABEL_CLS = 'mb-1.5 block text-[11px] font-semibold text-[#595959]';
