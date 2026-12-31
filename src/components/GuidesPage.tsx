import { ArrowLeft, ArrowRight, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import guidesData from '../data/guides.json';
import { JTMonogram } from './JTMonogram';

export interface GuideTable {
  headers: string[];
  rows: string[][];
}

export interface GuideTemplate {
  label: string;
  subject: string;
  body: string;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  table?: GuideTable;
  templates?: GuideTemplate[];
}

export interface GuideArticle {
  slug: string;
  category: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  publishedDate: string;
  updatedDate: string;
  readTime: string;
  directAnswer: string;
  keyTakeaways: string[];
  sections: GuideSection[];
}

export const GUIDES: GuideArticle[] = guidesData as GuideArticle[];

interface GuidesPageProps {
  slug?: string | null;
  onNavigateRoute: (path: string) => void;
}

const CONTACT_EMAIL = 'jackinson6435@gmail.com';

function TemplateCard({ template }: { template: GuideTemplate }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${template.subject}\n\n${template.body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-[4px] border border-[#e4e4e1] bg-[#fafaf9] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e4e1] pb-3">
        <p className="text-xs font-medium text-[#111111]">{template.label}</p>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5f5f5d] hover:text-[#111111] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#111111]" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              Copy template
            </>
          )}
        </button>
      </div>
      <p className="mt-4 text-xs text-[#5f5f5d]">
        Subject: <span className="font-medium text-[#111111]">{template.subject}</span>
      </p>
      <pre className="mt-3 whitespace-pre-wrap font-sans text-sm leading-[1.65] text-[#111111]">
        {template.body}
      </pre>
    </div>
  );
}

export function GuidesPage({ slug, onNavigateRoute }: GuidesPageProps) {
  const article = slug ? GUIDES.find((g) => g.slug === slug) ?? null : null;

  return (
    <div className="studio-editorial min-h-screen bg-[#ffffff] text-[#111111] flex flex-col">
      <header className="border-b border-[#e4e4e1] bg-[#ffffff]">
        <div className="mx-auto flex max-w-[860px] items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateRoute('/');
            }}
            className="inline-flex items-center gap-3 text-[#111111] hover:opacity-70 transition-opacity"
          >
            <JTMonogram size={30} variant="light" />
            <span className="text-sm font-medium tracking-[-0.015em]">
              Built by Jacky
            </span>
          </a>

          <div className="flex items-center gap-5">
            {article && (
              <a
                href="/guides"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateRoute('/guides');
                }}
                className="text-xs font-medium text-[#5f5f5d] hover:text-[#111111] transition-colors"
              >
                All guides
              </a>
            )}
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateRoute('/');
              }}
              className="studio-link-plain text-xs font-medium text-[#111111]"
            >
              <ArrowLeft className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
              Back to site
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {!article ? (
          <div className="mx-auto max-w-[860px] px-5 py-16 sm:px-8 sm:py-24">
            <p className="text-sm font-medium text-[#5f5f5d]">Quote Checkin · Guides</p>
            <h1 className="mt-3 text-4xl sm:text-[2.75rem] font-medium tracking-[-0.025em] leading-[1.08] text-[#111111]">
              Practical guides for reviving stalled quotes.
            </h1>
            <p className="mt-4 max-w-[58ch] text-[15px] leading-[1.65] text-[#5f5f5d]">
              Short, plain-English playbooks for sign and vehicle wrap shops — templates, CAN-SPAM rules, CSV exports, and how the one-time 45–60 day sprint works.
            </p>

            <ol className="mt-12 divide-y divide-[#e4e4e1] border-y border-[#e4e4e1]">
              {GUIDES.map((guide, idx) => (
                <li key={guide.slug}>
                  <a
                    href={`/guides/${guide.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigateRoute(`/guides/${guide.slug}`);
                    }}
                    className="group grid grid-cols-1 gap-3 py-8 sm:grid-cols-12 sm:items-baseline sm:gap-6 transition-colors hover:bg-[#fafaf9] -mx-3 px-3 rounded-[4px]"
                  >
                    <span className="sm:col-span-1 text-sm tabular-nums text-[#787875]">
                      0{idx + 1}
                    </span>
                    <div className="sm:col-span-9">
                      <p className="text-xs text-[#787875]">
                        {guide.category} · {guide.readTime}
                      </p>
                      <h2 className="mt-1.5 text-xl font-medium tracking-[-0.02em] text-[#111111] group-hover:opacity-75 transition-opacity">
                        {guide.title}
                      </h2>
                      <p className="mt-2 max-w-[60ch] text-sm leading-[1.6] text-[#5f5f5d]">
                        {guide.metaDescription}
                      </p>
                    </div>
                    <span className="sm:col-span-2 sm:justify-self-end inline-flex items-center gap-1.5 text-xs font-medium text-[#111111]">
                      Read
                      <ArrowRight className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              ))}
            </ol>

            <div className="mt-12 bg-[#f5f5f4] p-7 sm:p-9 rounded-[4px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-medium text-[#111111]">
                  Rather skip doing it yourself?
                </h2>
                <p className="mt-1 text-sm text-[#5f5f5d]">
                  Ask Jacky about running a one-time 45–60 day backlog reactivation sprint.
                </p>
              </div>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Quote Checkin sprint inquiry')}`}
                className="inline-flex items-center justify-center rounded-[4px] bg-[#111111] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2b2b2b] transition-colors shrink-0"
              >
                Email Jacky
              </a>
            </div>
          </div>
        ) : (
          <article className="mx-auto max-w-[860px] px-5 py-16 sm:px-8 sm:py-24">
            <nav aria-label="Breadcrumb" className="text-xs text-[#787875] flex flex-wrap items-center gap-2">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateRoute('/');
                }}
                className="hover:text-[#111111] transition-colors"
              >
                Built by Jacky
              </a>
              <span aria-hidden="true">/</span>
              <a
                href="/guides"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateRoute('/guides');
                }}
                className="hover:text-[#111111] transition-colors"
              >
                Guides
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-[#5f5f5d]">{article.category}</span>
            </nav>

            <header className="mt-5 border-b border-[#e4e4e1] pb-9">
              <h1 className="text-3xl sm:text-[2.75rem] font-medium tracking-[-0.025em] leading-[1.08] text-[#111111]">
                {article.title}
              </h1>
              <p className="mt-4 text-xs text-[#787875]">
                By Jacky Tan · Updated {article.updatedDate} · {article.readTime}
              </p>

              {/* Answer-first BLUF summary for readers and AI answer engines */}
              <div className="mt-7 bg-[#f5f5f4] rounded-[4px] px-5 py-5 sm:px-6">
                <p className="text-xs font-medium text-[#5f5f5d]">Short answer</p>
                <p className="mt-2 text-[15px] leading-[1.65] text-[#111111]">
                  {article.directAnswer}
                </p>
              </div>
            </header>

            <section className="mt-9">
              <h2 className="text-sm font-medium text-[#5f5f5d]">Key takeaways</h2>
              <ul className="mt-4 space-y-2.5 text-[15px] leading-[1.6] text-[#111111]">
                {article.keyTakeaways.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[#111111] shrink-0" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="mt-12 space-y-12 border-t border-[#e4e4e1] pt-10">
              {article.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="text-2xl font-medium tracking-[-0.02em] text-[#111111]">
                    {section.heading}
                  </h2>
                  <div className="mt-4 space-y-4">
                    {section.paragraphs.map((p) => (
                      <p key={p} className="max-w-[66ch] text-[15px] leading-[1.7] text-[#5f5f5d]">
                        {p}
                      </p>
                    ))}
                  </div>

                  {section.table && (
                    <div className="mt-6 overflow-x-auto border-y border-[#e4e4e1]">
                      <table className="w-full min-w-[540px] text-left text-sm">
                        <thead className="border-b border-[#e4e4e1] text-xs font-medium text-[#5f5f5d]">
                          <tr>
                            {section.table.headers.map((header) => (
                              <th key={header} className="py-3 pr-6 whitespace-nowrap">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ecece8] text-[#111111]">
                          {section.table.rows.map((row, idx) => (
                            <tr key={idx}>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`py-3.5 pr-6 align-top leading-relaxed ${
                                    cIdx === 0
                                      ? 'font-medium text-[#111111] whitespace-nowrap'
                                      : 'text-[#5f5f5d]'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {section.templates && (
                    <div className="mt-6 space-y-5">
                      {section.templates.map((tpl) => (
                        <TemplateCard key={tpl.label} template={tpl} />
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>

            <div className="mt-14 border-t border-[#e4e4e1] pt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-medium text-[#111111]">
                  Have 45–60 days of stalled quotes sitting around?
                </h2>
                <p className="mt-1 text-sm text-[#5f5f5d]">
                  One-time reactivation sprint for sign and vehicle wrap shops — no monthly software pitch.
                </p>
              </div>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Quote Checkin sprint inquiry (${article.category})`)}`}
                className="inline-flex items-center justify-center rounded-[4px] bg-[#111111] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2b2b2b] transition-colors shrink-0"
              >
                Ask about the sprint
              </a>
            </div>

            <section className="mt-14 border-t border-[#e4e4e1] pt-10">
              <h2 className="text-sm font-medium text-[#5f5f5d]">More guides</h2>
              <ul className="mt-4 divide-y divide-[#e4e4e1] border-y border-[#e4e4e1]">
                {GUIDES.filter((g) => g.slug !== article.slug).map((other) => (
                  <li key={other.slug}>
                    <a
                      href={`/guides/${other.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateRoute(`/guides/${other.slug}`);
                      }}
                      className="flex items-center justify-between gap-4 py-4 text-sm text-[#111111] hover:opacity-65 transition-opacity"
                    >
                      <span className="font-medium">{other.title}</span>
                      <span className="text-xs text-[#787875] shrink-0">{other.readTime}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </article>
        )}
      </main>

      <footer className="bg-[#111111] text-[#f5f5f4]">
        <div className="mx-auto flex max-w-[860px] flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8 text-xs">
          <span className="font-medium">Built by Jacky</span>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="text-[#a1a19d] hover:text-white transition-colors"
          >
            {CONTACT_EMAIL}
          </a>
        </div>
      </footer>
    </div>
  );
}
