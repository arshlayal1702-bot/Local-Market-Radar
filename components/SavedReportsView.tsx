'use client';

import {ArrowUpRight, Bookmark, Compass, Trash2} from 'lucide-react';
import type {MarketReport} from '@/lib/market-types';

interface SavedReportsViewProps {
  reports: MarketReport[];
  onOpenReport: (report: MarketReport) => void;
  onDeleteReport: (reportId: string) => void;
  onGoToSearch: () => void;
}

export function SavedReportsView({
  reports,
  onOpenReport,
  onDeleteReport,
  onGoToSearch,
}: SavedReportsViewProps) {
  if (reports.length === 0) {
    return (
      <section
        aria-label="Saved reports empty state"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl text-center flex flex-col items-center gap-gutter-md"
      >
        <div className="w-12 h-12 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
          <Bookmark className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-gutter-xs max-w-md">
          <h2 className="font-headline text-[18px] lg:text-[24px] leading-[26px] lg:leading-[32px] font-semibold text-light-on-surface">
            No saved market reports yet
          </h2>
          <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
            Save any market search snapshot from the results header to compare
            competitor headlines across categories and cities.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToSearch}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-[8px] bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer font-label text-[14px] font-semibold"
        >
          <Compass className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>Go to Market Search</span>
        </button>
      </section>
    );
  }

  return (
    <section aria-labelledby="saved-reports-heading" className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="saved-reports-heading"
          className="font-headline text-[18px] leading-[26px] font-semibold text-light-on-surface"
        >
          Saved market snapshots
        </h2>
        <span className="font-mono text-[12px] leading-[18px] text-light-on-surface-variant tabular-nums">
          {reports.length} saved
        </span>
      </div>

      <div className="flex flex-col gap-gutter-md">
        {reports.map((report) => (
          <article
            key={report.id}
            className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md hover:border-light-outline transition-colors duration-150"
          >
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                  {report.queryLabel}
                </h3>
                <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-light-secondary-container text-light-on-secondary-container font-mono text-[12px] tabular-nums">
                  {report.results.length} results
                </span>
              </div>
              <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
                {report.isSampleData ? 'Sample snapshot' : 'Live Scrapingdog snapshot'} ·{' '}
                {report.fetchedAt} · {report.insights.length} insights
              </p>
            </div>

            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => onOpenReport(report)}
                className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded-[8px] bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer font-label text-[13px] font-semibold whitespace-nowrap"
              >
                <span>Open report</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteReport(report.id)}
                aria-label={`Delete saved report for ${report.queryLabel}`}
                className="inline-flex items-center justify-center w-10 h-10 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-error hover:border-light-error transition-colors duration-150 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
