import React from 'react';
import { Download, FileText } from 'lucide-react';
import { PDF_URL } from '../data/docs';

export const PdfView: React.FC = () => {
  return (
    <div className="flex h-[calc(100vh-8.5rem)] min-h-[540px] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6E8EC] bg-white px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF4EC] text-[#F58220]">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-[#333333]">Delta Solar CRM Handbook</h1>
            <p className="text-xs text-[#808080]">
              Operations &amp; workflow guide
            </p>
          </div>
        </div>
        <a
          href={PDF_URL}
          download="Delta-Solar-CRM-Handbook.pdf"
          className="inline-flex items-center gap-2 rounded-lg bg-[#333333] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1F1F21]"
        >
          <Download className="h-3.5 w-3.5" />
          Download PDF
        </a>
      </div>

      <div className="flex-1 overflow-hidden rounded-xl border border-[#E6E8EC] bg-white">
        <iframe
          src={PDF_URL}
          title="Delta Solar CRM Handbook"
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
};
