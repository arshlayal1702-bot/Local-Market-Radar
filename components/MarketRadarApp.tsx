'use client';

import {useEffect, useRef, useState} from 'react';
import {MotionConfig, motion} from 'motion/react';
import {
  SAMPLE_JAIPUR_REPORT,
  type MarketReport,
  type NavSection,
  type SearchErrorInfo,
  type SearchViewState,
} from '@/lib/market-types';
import {Sidebar} from '@/components/Sidebar';
import {SearchPanel} from '@/components/SearchPanel';
import {MarketResultsView} from '@/components/MarketResultsView';
import {SavedReportsView} from '@/components/SavedReportsView';
import {AboutView} from '@/components/AboutView';

const SAVED_REPORTS_STORAGE_KEY = 'lmr_saved_reports_v1';

export function MarketRadarApp() {
  const [activeSection, setActiveSection] =
    useState<NavSection>('market-search');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [category, setCategory] = useState('coworking spaces');
  const [city, setCity] = useState('Jaipur');

  const [viewState, setViewState] = useState<SearchViewState>('results');
  const [activeReport, setActiveReport] = useState<MarketReport>(
    SAMPLE_JAIPUR_REPORT
  );
  const [errorInfo, setErrorInfo] = useState<SearchErrorInfo | null>(null);
  const [apiConfigured, setApiConfigured] = useState<boolean | null>(null);
  const [savedReports, setSavedReports] = useState<MarketReport[]>([]);

  const categoryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(SAVED_REPORTS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setSavedReports(parsed);
          }
        }
      } catch {
        // Ignore malformed storage
      }
    });

    fetch('/api/market-search', {method: 'GET'})
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.configured === 'boolean') {
          setApiConfigured(data.configured);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setApiConfigured(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const persistSavedReports = (next: MarketReport[]) => {
    setSavedReports(next);
    try {
      window.localStorage.setItem(
        SAVED_REPORTS_STORAGE_KEY,
        JSON.stringify(next)
      );
    } catch {
      // Ignore storage quota errors
    }
  };

  const executeSearch = async (
    overrideCategory?: string,
    overrideCity?: string
  ) => {
    const queryCategory = (overrideCategory ?? category).trim();
    const queryCity = (overrideCity ?? city).trim();

    if (!queryCategory || !queryCity) {
      setErrorInfo({
        title: 'Enter a category and city',
        message:
          'Both a business category and a city are required to query live public web search results.',
      });
      setViewState('error');
      return;
    }

    setActiveSection('market-search');
    setViewState('loading');
    setErrorInfo(null);

    try {
      const res = await fetch('/api/market-search', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          category: queryCategory,
          city: queryCity,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.report) {
        const errorTitleByCode: Record<string, string> = {
          NOT_CONFIGURED: 'Search API not configured',
          INVALID_ENDPOINT: 'Invalid search API endpoint',
          NO_RESULTS: 'No organic search results found',
          TIMEOUT: 'Search request timed out',
          VALIDATION_ERROR: 'Enter a category and city',
        };
        const code = typeof data?.code === 'string' ? data.code : '';
        setErrorInfo({
          title:
            errorTitleByCode[code] || 'Unable to fetch live search results',
          message:
            (data && typeof data.error === 'string' && data.error) ||
            'The search service did not respond in time. No partial or cached data was substituted. Please retry your search.',
          notConfigured: code === 'NOT_CONFIGURED',
        });
        setViewState('error');
        return;
      }

      setActiveReport(data.report as MarketReport);
      setViewState('results');
    } catch {
      setErrorInfo({
        title: 'Unable to fetch live search results',
        message:
          'Unable to reach the server-side search route. No partial or cached data was substituted. Please retry your search.',
      });
      setViewState('error');
    }
  };

  const handleLoadExample = () => {
    setCategory('coworking spaces');
    setCity('Jaipur');
    void executeSearch('coworking spaces', 'Jaipur');
  };

  const handleLoadSampleSnapshot = () => {
    setCategory(SAMPLE_JAIPUR_REPORT.category);
    setCity(SAMPLE_JAIPUR_REPORT.city);
    setActiveReport(SAMPLE_JAIPUR_REPORT);
    setErrorInfo(null);
    setViewState('results');
  };

  const handleNewSearch = () => {
    setCategory('');
    setCity('');
    setErrorInfo(null);
    setViewState('empty');
    setTimeout(() => {
      categoryInputRef.current?.focus();
    }, 20);
  };

  const handleSimulateError = () => {
    setErrorInfo({
      title: 'Unable to fetch live search results',
      message:
        'The search service did not respond in time. No partial or cached data was substituted. Please retry your search.',
    });
    setViewState('error');
  };

  const handleToggleSaveReport = (reportToSave: MarketReport) => {
    const exists = savedReports.some((item) => item.id === reportToSave.id);
    if (exists) {
      persistSavedReports(
        savedReports.filter((item) => item.id !== reportToSave.id)
      );
    } else {
      persistSavedReports([reportToSave, ...savedReports]);
    }
  };

  const handleOpenSavedReport = (report: MarketReport) => {
    setCategory(report.category);
    setCity(report.city);
    setActiveReport(report);
    setErrorInfo(null);
    setViewState('results');
    setActiveSection('market-search');
  };

  const handleDeleteSavedReport = (reportId: string) => {
    persistSavedReports(savedReports.filter((item) => item.id !== reportId));
  };

  const isCurrentReportSaved = savedReports.some(
    (item) => item.id === activeReport.id
  );

  const headerTitle =
    activeSection === 'market-search'
      ? 'Understand your local market'
      : activeSection === 'saved-reports'
        ? 'Saved market reports'
        : 'About Local Market Radar';

  const headerDescription =
    activeSection === 'market-search'
      ? 'Explore public web search results for any business category and city to see what local competitors highlight online.'
      : activeSection === 'saved-reports'
        ? 'Reopen previously saved market search snapshots to review competitor headlines and snippets.'
        : 'Inspect how Local Market Radar collects public search snippets without estimates or hidden scores.';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          savedCount={savedReports.length}
          mobileDrawerOpen={mobileDrawerOpen}
          onToggleMobileDrawer={setMobileDrawerOpen}
          apiConfigured={apiConfigured}
        />

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Desktop Top Header */}
          <header className="hidden lg:block bg-light-surface-container-lowest border-b border-light-outline-variant px-gutter-xl py-gutter-lg">
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-[34px] leading-[42px] tracking-[-0.4px] font-bold text-light-on-surface text-balance">
                  {headerTitle}
                </h1>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant max-w-prose text-pretty">
                  {headerDescription}
                </p>
              </div>

              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-live-bg text-status-live border border-light-outline-variant shrink-0 self-start sm:self-center"
              >
                <span
                  className="w-2 h-2 rounded-full bg-status-live"
                  aria-hidden="true"
                />
                <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold whitespace-nowrap">
                  {apiConfigured === false ? 'Snapshot mode' : 'Live web data'}
                </span>
              </span>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 px-gutter-md lg:px-gutter-xl py-gutter-lg lg:py-gutter-xl">
            <div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg lg:gap-gutter-xl">
              {/* Mobile Page Intro */}
              <section className="lg:hidden flex flex-col gap-gutter-xs">
                <h1 className="font-headline text-[26px] leading-[34px] tracking-[-0.25px] font-bold text-light-on-surface text-balance">
                  {headerTitle}
                </h1>
                <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
                  {headerDescription}
                </p>
              </section>

              <motion.div
                key={activeSection}
                initial={{opacity: 0, y: 6}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.16, ease: [0.16, 1, 0.3, 1]}}
                className="flex flex-col gap-gutter-lg lg:gap-gutter-xl"
              >
                {activeSection === 'market-search' && (
                  <>
                    <SearchPanel
                      category={category}
                      city={city}
                      isLoading={viewState === 'loading'}
                      categoryInputRef={categoryInputRef}
                      onCategoryChange={setCategory}
                      onCityChange={setCity}
                      onSubmit={executeSearch}
                      onLoadExample={handleLoadExample}
                    />
                    <MarketResultsView
                      viewState={viewState}
                      report={activeReport}
                      errorInfo={errorInfo}
                      isSaved={isCurrentReportSaved}
                      onNewSearch={handleNewSearch}
                      onRetrySearch={() => executeSearch()}
                      onLoadExample={handleLoadExample}
                      onLoadSampleSnapshot={handleLoadSampleSnapshot}
                      onSimulateError={handleSimulateError}
                      onToggleSaveReport={handleToggleSaveReport}
                    />
                  </>
                )}

                {activeSection === 'saved-reports' && (
                  <SavedReportsView
                    reports={savedReports}
                    onOpenReport={handleOpenSavedReport}
                    onDeleteReport={handleDeleteSavedReport}
                    onGoToSearch={() => setActiveSection('market-search')}
                  />
                )}

                {activeSection === 'about' && (
                  <AboutView
                    apiConfigured={apiConfigured}
                    onGoToSearch={() => setActiveSection('market-search')}
                  />
                )}
              </motion.div>
            </div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
