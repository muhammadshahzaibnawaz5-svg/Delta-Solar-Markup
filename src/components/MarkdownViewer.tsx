import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ExternalLink, FileText } from 'lucide-react';
import { resolveRelativeLink, slugify } from '../data/docs';

interface MarkdownViewerProps {
  docPath: string;
  content: string;
  onNavigateDoc: (path: string, hash?: string) => void;
  onOpenPdf: () => void;
}

function getNodeText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return getNodeText(node.props.children);
  }
  return '';
}

export const MarkdownViewer: React.FC<MarkdownViewerProps> = ({
  docPath,
  content,
  onNavigateDoc,
  onOpenPdf,
}) => {
  const seenSlugs = new Map<string, number>();

  const nextSlug = (text: string): string => {
    const base = slugify(text);
    const count = seenSlugs.get(base) ?? 0;
    seenSlugs.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  return (
    <article className="text-[15px] leading-7 text-slate-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-4 border-b border-slate-200 pb-4 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {children}
            </h1>
          ),
          h2: ({ children }) => {
            const id = nextSlug(getNodeText(children));
            return (
              <h2
                id={id}
                className="group mt-10 mb-3 scroll-mt-24 border-b border-slate-100 pb-2 text-xl font-semibold tracking-tight text-slate-900"
              >
                <a href={`#${id}`} className="hover:text-amber-700">
                  {children}
                </a>
              </h2>
            );
          },
          h3: ({ children }) => {
            const id = nextSlug(getNodeText(children));
            return (
              <h3
                id={id}
                className="mt-7 mb-2 scroll-mt-24 text-base font-semibold text-slate-900"
              >
                <a href={`#${id}`} className="hover:text-amber-700">
                  {children}
                </a>
              </h3>
            );
          },
          h4: ({ children }) => (
            <h4 className="mt-5 mb-1.5 text-sm font-semibold uppercase tracking-wide text-slate-700">
              {children}
            </h4>
          ),
          p: ({ children }) => <p className="my-3.5 text-slate-700">{children}</p>,
          ul: ({ children }) => (
            <ul className="my-3.5 list-disc space-y-2 pl-6 marker:text-amber-600">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-3.5 list-decimal space-y-2 pl-6 marker:font-medium marker:text-slate-500">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-1 leading-7">{children}</li>,
          strong: ({ children }) => {
            const text = getNodeText(children).trim();
            const isReqId = /^(CLIENT-)?[A-Z]{2,8}-\d+[A-Za-z]?(\s*[—–-]|$)/.test(text);
            if (isReqId) {
              const splitMatch = text.match(/^((?:CLIENT-)?[A-Z]{2,8}-\d+[A-Za-z]?)\s*([—–-]\s*.*)$/);
              if (splitMatch) {
                return (
                  <strong className="font-semibold text-slate-900">
                    <span className="mr-1.5 inline-block rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 font-mono text-[12px] font-semibold leading-none text-amber-800">
                      {splitMatch[1]}
                    </span>
                    {splitMatch[2]}
                  </strong>
                );
              }
            }
            return <strong className="font-semibold text-slate-900">{children}</strong>;
          },
          blockquote: ({ children }) => (
            <blockquote className="my-4 border-l-3 border-amber-500 bg-amber-50/50 px-4 py-2.5 text-slate-700">
              {children}
            </blockquote>
          ),
          code: ({ className, children, ...props }) => {
            const isBlock = Boolean(className);
            if (isBlock) {
              return (
                <code className={`font-mono text-[13px] ${className ?? ''}`} {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[12.5px] text-slate-800"
                {...props}
              >
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="my-4 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-4 text-[13px] leading-6 text-slate-100">
              {children}
            </pre>
          ),
          hr: () => <hr className="my-8 border-slate-200" />,
          table: ({ children }) => (
            <div className="my-5 overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full min-w-[540px] border-collapse text-left text-[13.5px] leading-6">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
              {children}
            </thead>
          ),
          tbody: ({ children }) => <tbody className="divide-y divide-slate-100">{children}</tbody>,
          tr: ({ children }) => <tr className="hover:bg-slate-50/70">{children}</tr>,
          th: ({ children }) => <th className="px-4 py-2.5 font-semibold text-slate-700">{children}</th>,
          td: ({ children }) => <td className="px-4 py-2.5 align-top text-slate-700">{children}</td>,
          a: ({ href, children }) => {
            const resolved = resolveRelativeLink(docPath, href ?? '');

            if (resolved.type === 'doc') {
              return (
                <a
                  href={`#${encodeURIComponent(resolved.path)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateDoc(resolved.path, resolved.hash);
                  }}
                  className="font-medium text-amber-700 underline decoration-amber-300 underline-offset-2 transition-colors hover:text-amber-900 hover:decoration-amber-600"
                >
                  {children}
                </a>
              );
            }

            if (resolved.type === 'pdf') {
              return (
                <button
                  type="button"
                  onClick={onOpenPdf}
                  className="inline-flex items-center gap-1 font-medium text-amber-700 underline decoration-amber-300 underline-offset-2 transition-colors hover:text-amber-900 hover:decoration-amber-600"
                >
                  <FileText className="inline h-3.5 w-3.5 shrink-0" />
                  <span>{children}</span>
                </button>
              );
            }

            if (resolved.type === 'hash') {
              return (
                <a
                  href={`#${resolved.hash}`}
                  onClick={(e) => {
                    e.preventDefault();
                    const target = document.getElementById(resolved.hash);
                    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="font-medium text-amber-700 underline decoration-amber-300 underline-offset-2 hover:text-amber-900"
                >
                  {children}
                </a>
              );
            }

            return (
              <a
                href={resolved.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-slate-800 underline decoration-slate-300 underline-offset-2 hover:text-amber-700"
              >
                <span>{children}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
};
