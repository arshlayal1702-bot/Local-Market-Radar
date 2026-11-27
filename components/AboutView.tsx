'use client';

import {Compass, Lock, Radar, ShieldCheck} from 'lucide-react';

interface AboutViewProps {
  apiConfigured: boolean | null;
  onGoToSearch: () => void;
}

export function AboutView({apiConfigured, onGoToSearch}: AboutViewProps) {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="w-9 h-9 rounded-[8px] bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
            <Radar className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-headline text-[18px] leading-[26px] font-semibold text-light-on-surface">
              How Local Market Radar works
            </h2>
            <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
              Transparent competitor research from public web search snippets
            </p>
          </div>
        </div>

        <p className="font-body text-[14px] leading-[22px] text-light-on-surface-variant text-pretty">
          Enter a business category and city to inspect what local competitors
          highlight in their public web search titles and snippets. Every
          insight shown in the radar links directly to the visible source
          results below—without fabricated traffic estimates, hidden scores, or
          opaque metrics.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
          <div className="flex items-start gap-gutter-sm">
            <Lock
              className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-[15px] leading-[22px] font-semibold text-light-on-surface">
                Server-side Scrapingdog integration
              </h3>
              <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
                Search requests run exclusively through the Next.js server route
                using server-side environment variables
                (<code className="font-mono text-[12px]">SCRAPINGDOG_API_KEY</code>{' '}
                and{' '}
                <code className="font-mono text-[12px]">
                  SCRAPINGDOG_API_ENDPOINT
                </code>
                ). API keys are never exposed to the browser.
              </p>
              <p className="font-mono text-[12px] text-light-on-surface pt-1">
                Status:{' '}
                {apiConfigured === null
                  ? 'Checking server configuration...'
                  : apiConfigured
                    ? 'Configured and ready for live queries'
                    : 'Awaiting SCRAPINGDOG_API_KEY & SCRAPINGDOG_API_ENDPOINT on server'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-gutter-sm">
            <ShieldCheck
              className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-[15px] leading-[22px] font-semibold text-light-on-surface">
                Strict source attribution
              </h3>
              <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
                Every summary card maps directly to the competitor listings
                returned for your query. Sample placeholder data is clearly
                marked so you always know when you are viewing demo output
                versus live search results.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-gutter-sm border-t border-light-outline-variant flex justify-start">
          <button
            type="button"
            onClick={onGoToSearch}
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-2 rounded-[8px] bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 cursor-pointer font-label text-[14px] font-semibold"
          >
            <Compass className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Return to Market Search</span>
          </button>
        </div>
      </section>
    </div>
  );
}
