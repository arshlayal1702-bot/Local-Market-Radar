'use client';

import {useState} from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  FileSearch,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  sanitizeHttpUrl,
  type MarketReport,
  type SearchErrorInfo,
  type SearchViewState,
} from '@/lib/market-types';

interface MarketResultsViewProps {
  viewState: SearchViewState;
  report: MarketReport;
  errorInfo: SearchErrorInfo | null;
  isSaved: boolean;
  onNewSearch: () => void;
  onRetrySearch: () => void;
  onLoadExample: () => void;
  onLoadSampleSnapshot: () => void;
  onSimulateError: () => void;
  onToggleSaveReport: (report: MarketReport) => void;
}

export function MarketResultsView({
  viewState,
  report,
  errorInfo,
  isSaved,
  onNewSearch,
  onRetrySearch,
  onLoadExample,
  onLoadSampleSnapshot,
  onSimulateError,
  onToggleSaveReport,
}: MarketResultsViewProps) {
  const [highlightedResultId, setHighlightedResultId] = useState<string | null>(
    null
  );

  const handleJumpToResult = (resultId: string) => {
    const target = document.getElementById(resultId);
    if (target) {
      target.scrollIntoView({behavior: 'smooth', block: 'center'});
      setHighlightedResultId(resultId);
      setTimeout(() => {
        setHighlightedResultId((prev) => (prev === resultId ? null : prev));
      }, 1500);
    }
  };

  if (viewState === 'empty') {
    return (
      <section
        aria-label="Empty search state"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg lg:p-gutter-xl text-center flex flex-col items-center gap-gutter-md"
      >
        <div className="w-12 h-12 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
          <FileSearch className="w-6 h-6" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-gutter-xs max-w-md">
          <h2 className="font-headline text-[18px] lg:text-[24px] leading-[26px] lg:leading-[32px] tracking-[-0.2px] font-semibold text-light-on-surface">
            Start with a category and city
          </h2>
          <p className="font-body text-[13px] lg:text-[14px] leading-[18px] lg:leading-[22px] text-light-on-surface-variant text-pretty">
            Enter any local business type and city above to inspect live public
            web results and see what competitors highlight.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-gutter-sm pt-gutter-xs w-full sm:w-auto">
          <button
            type="button"
            onClick={onLoadExample}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container transition-colors duration-150 cursor-pointer"
          >
            <Search
              className="w-4 h-4 text-light-primary shrink-0"
              aria-hidden="true"
            />
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold whitespace-nowrap">
              Load &ldquo;Coworking spaces in Jaipur&rdquo;
            </span>
          </button>
          <button
            type="button"
            onClick={onLoadSampleSnapshot}
            className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-light-primary hover:underline px-gutter-sm py-2 cursor-pointer"
          >
            View sample snapshot
          </button>
          <button
            type="button"
            onClick={onSimulateError}
            className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-light-on-surface-variant hover:text-light-error px-gutter-sm py-2 transition-colors duration-150 cursor-pointer"
          >
            Simulate error state
          </button>
        </div>
      </section>
    );
  }

  if (viewState === 'loading') {
    return (
      <section
        aria-live="polite"
        aria-busy="true"
        className="flex flex-col gap-gutter-md lg:gap-gutter-lg"
      >
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex items-center gap-gutter-md">
          <div
            className="w-5 h-5 rounded-full border-2 border-light-primary border-t-transparent animate-spin shrink-0"
            aria-hidden="true"
          />
          <div className="flex flex-col">
            <span className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
              Fetching public web search results...
            </span>
            <span className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
              Querying live search index and summarizing visible competitor
              highlights.
            </span>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <div className="h-4 w-2/3 rounded bg-light-surface-container-low animate-pulse" />
              <div className="h-3 w-full rounded bg-light-surface-container-low animate-pulse" />
              <div className="h-3 w-4/5 rounded bg-light-surface-container-low animate-pulse" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (viewState === 'error') {
    const title = errorInfo?.title || 'Unable to fetch live search results';
    const message =
      errorInfo?.message ||
      'The search service did not respond in time. No partial or cached data was substituted. Please retry your search.';

    return (
      <section aria-label="Search error">
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md p-gutter-md lg:p-gutter-lg rounded-md bg-light-error-container border border-light-error text-light-on-error-container"
        >
          <div className="flex items-start gap-gutter-sm">
            <AlertCircle
              className="w-[22px] h-[22px] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-title text-[16px] leading-[24px] font-semibold">
                {title}
              </span>
              <span className="font-body text-[14px] leading-[22px]">
                {message}
              </span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onRetrySearch}
              className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2.5 rounded-[8px] bg-light-error text-light-on-error hover:opacity-90 shrink-0 transition-opacity duration-150 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="font-label text-[14px] leading-[20px] font-semibold">
                Retry search
              </span>
            </button>
            <button
              type="button"
              onClick={onLoadSampleSnapshot}
              className="inline-flex items-center justify-center px-gutter-md py-2.5 rounded-[8px] border border-light-error/40 bg-light-surface-container-lowest text-light-on-error-container hover:bg-light-surface-container-low shrink-0 transition-colors duration-150 cursor-pointer whitespace-nowrap font-label text-[13px] font-semibold"
            >
              View sample snapshot
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-gutter-lg lg:gap-gutter-xl">
      {/* Summary Card */}
      <section
        aria-label="Search summary"
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <div className="flex flex-wrap items-center justify-between sm:justify-start gap-gutter-sm">
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-light-on-surface-variant uppercase">
              Search query
            </span>
            {report.isSampleData ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-status-warning-bg text-status-warning font-label text-[11px] leading-[14px] tracking-[0.2px] font-medium">
                Sample placeholder data
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-status-live-bg text-status-live font-label text-[11px] leading-[14px] tracking-[0.2px] font-medium">
                Live search snapshot · {report.fetchedAt}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm lg:gap-gutter-md">
            <h2 className="font-headline text-[18px] lg:text-[24px] leading-[26px] lg:leading-[32px] tracking-[-0.2px] font-semibold text-light-on-surface">
              {report.queryLabel}
            </h2>
            <span
              role="status"
              className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container tabular-nums shrink-0"
            >
              <span className="font-mono text-[12px] leading-[18px] font-normal">
                {report.results.length} results
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => onToggleSaveReport(report)}
            className={`inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-[8px] border transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              isSaved
                ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="w-[18px] h-[18px]" aria-hidden="true" />
            ) : (
              <Bookmark className="w-[18px] h-[18px]" aria-hidden="true" />
            )}
            <span className="font-label text-[14px] leading-[20px] font-semibold">
              {isSaved ? 'Saved' : 'Save report'}
            </span>
          </button>

          <button
            type="button"
            onClick={onNewSearch}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
            <span className="font-label text-[14px] leading-[20px] font-semibold">
              New search
            </span>
          </button>
        </div>
      </section>

      {/* Insights from search results */}
      <section aria-labelledby="insights-heading" className="flex flex-col gap-gutter-sm lg:gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-xs">
          <h2
            id="insights-heading"
            className="font-headline text-[18px] leading-[26px] font-semibold text-light-on-surface"
          >
            Insights from search results
          </h2>
          <span className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
            Summarized strictly from visible titles &amp; snippets
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm lg:gap-gutter-md items-stretch">
          {report.insights.map((insight) => (
            <article
              key={insight.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col justify-between gap-gutter-sm lg:gap-gutter-md h-full"
            >
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                  {insight.title}
                </h3>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                  {insight.description}
                </p>
              </div>
              <div className="pt-gutter-xs lg:pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-xs">
                <span className="font-label text-[11px] leading-[14px] tracking-[0.2px] font-medium text-light-on-surface-variant">
                  Based on sources:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {insight.sources.map((src) => (
                    <button
                      key={`${insight.id}-${src.resultId}`}
                      type="button"
                      onClick={() => handleJumpToResult(src.resultId)}
                      className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-[11px] leading-[14px] tracking-[0.2px] font-medium hover:bg-light-secondary-container transition-colors duration-150 cursor-pointer"
                    >
                      {src.label}
                    </button>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Competitor Results List */}
      <section aria-labelledby="results-heading" className="flex flex-col gap-gutter-sm lg:gap-gutter-md">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="results-heading"
            className="font-headline text-[18px] leading-[26px] font-semibold text-light-on-surface"
          >
            Competitor search results
          </h2>
          <span className="font-mono text-[12px] leading-[18px] text-light-on-surface-variant tabular-nums whitespace-nowrap">
            Showing {report.results.length} of {report.results.length}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-sm lg:gap-gutter-md">
          {report.results.map((result) => {
            const rawLink = result.link || result.url || '';
            const safeUrl = sanitizeHttpUrl(rawLink);
            const isHighlighted = highlightedResultId === result.id;
            return (
              <article
                key={result.id}
                id={result.id}
                className={`bg-light-surface-container-lowest border rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-xs lg:gap-gutter-sm transition-colors duration-150 ${
                  isHighlighted
                    ? 'border-light-primary ring-2 ring-light-primary/30'
                    : 'border-light-outline-variant hover:border-light-outline'
                }`}
              >
                <header className="flex flex-col gap-gutter-xs min-w-0">
                  <h3 className="font-title text-[16px] leading-[24px] font-semibold text-light-on-surface">
                    {result.title}
                  </h3>
                  <p className="font-mono text-[12px] leading-[18px] text-light-primary truncate">
                    {rawLink}
                  </p>
                </header>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                  {result.snippet}
                </p>
                {safeUrl && (
                  <footer className="pt-gutter-xs flex items-center justify-between">
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-label text-[14px] leading-[20px] tracking-[0.1px] font-semibold text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-[4px]"
                    >
                      <span>Visit source</span>
                      <ExternalLink className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </footer>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
