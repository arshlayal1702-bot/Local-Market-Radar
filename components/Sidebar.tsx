'use client';

import {useEffect} from 'react';
import {
  Bookmark,
  Compass,
  Info,
  Menu,
  Radar,
  X,
} from 'lucide-react';
import type {NavSection} from '@/lib/market-types';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  savedCount: number;
  mobileDrawerOpen: boolean;
  onToggleMobileDrawer: (open: boolean) => void;
  apiConfigured: boolean | null;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof Compass;
}> = [
  {id: 'market-search', label: 'Market Search', icon: Compass},
  {id: 'saved-reports', label: 'Saved Reports', icon: Bookmark},
  {id: 'about', label: 'About', icon: Info},
];

export function Sidebar({
  activeSection,
  onSelectSection,
  savedCount,
  mobileDrawerOpen,
  onToggleMobileDrawer,
  apiConfigured,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onToggleMobileDrawer(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen, onToggleMobileDrawer]);

  const handleNavClick = (section: NavSection) => {
    onSelectSection(section);
    onToggleMobileDrawer(false);
  };

  return (
    <>
      {/* Left Navigation Sidebar (Desktop) */}
      <aside className="hidden lg:flex w-64 shrink-0 min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant flex-col justify-between p-gutter-lg">
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-gutter-sm px-gutter-xs">
            <div className="w-9 h-9 rounded-[8px] bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <Radar className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-headline text-[16px] leading-tight font-semibold text-light-on-surface whitespace-nowrap">
                Local Market Radar
              </span>
              <span className="font-label text-[11px] leading-[14px] tracking-[0.2px] font-medium text-light-on-surface-variant">
                Public web snapshot
              </span>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav aria-label="Primary navigation" className="flex flex-col gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-2.5 rounded-[8px] font-label text-[14px] leading-[20px] tracking-[0.1px] font-semibold transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isActive
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-gutter-sm whitespace-nowrap">
                    <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'saved-reports' && savedCount > 0 && (
                    <span className="font-mono text-[12px] tabular-nums opacity-80">
                      {savedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Attribution */}
        <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-light-on-surface">
            Data source
          </span>
          <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant text-pretty">
            Reads public web search snippets via Scrapingdog API. No estimates or
            hidden metrics.
          </p>
        </div>
      </aside>

      {/* Mobile Top App Bar */}
      <header className="lg:hidden bg-light-surface-container-lowest border-b border-light-outline-variant px-3 py-2.5 flex items-center justify-between gap-2 sticky top-0 z-20">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => onToggleMobileDrawer(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileDrawerOpen}
            className="inline-flex items-center justify-center w-10 h-10 rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 shrink-0"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-7 h-7 rounded-[8px] bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <Radar className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="font-headline text-[16px] leading-[24px] font-semibold text-light-on-surface truncate">
              Local Market Radar
            </span>
          </div>
        </div>

        <span
          role="status"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-live-bg text-status-live border border-light-outline-variant shrink-0"
        >
          <span
            className="w-1.5 h-1.5 rounded-full bg-status-live"
            aria-hidden="true"
          />
          <span className="font-label text-[11px] leading-[14px] tracking-[0.2px] font-medium whitespace-nowrap">
            {apiConfigured === false ? 'Snapshot mode' : 'Live web data'}
          </span>
        </span>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-30 flex">
          <div
            onClick={() => onToggleMobileDrawer(false)}
            className="fixed inset-0 bg-light-inverse-surface/40"
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile navigation drawer"
            className="relative w-64 max-w-[80vw] min-h-screen bg-light-surface-container-lowest border-r border-light-outline-variant p-gutter-md flex flex-col justify-between z-40"
          >
            <div className="flex flex-col gap-gutter-lg">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-gutter-xs min-w-0">
                  <div className="w-8 h-8 rounded-[8px] bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
                    <Radar className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="font-headline text-[16px] leading-[24px] font-semibold text-light-on-surface truncate">
                    Local Market Radar
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMobileDrawer(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-[8px] text-light-on-surface-variant hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary shrink-0"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Mobile primary navigation" className="flex flex-col gap-gutter-xs">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center justify-between gap-gutter-sm px-gutter-md py-2.5 rounded-[8px] font-label text-[14px] leading-[20px] tracking-[0.1px] font-semibold transition-colors duration-150 ${
                        isActive
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                      }`}
                    >
                      <span className="flex items-center gap-gutter-sm whitespace-nowrap">
                        <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      {item.id === 'saved-reports' && savedCount > 0 && (
                        <span className="font-mono text-[12px] tabular-nums opacity-80">
                          {savedCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-xs">
              <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-light-on-surface">
                Data source
              </span>
              <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant text-pretty">
                Reads public web search snippets via Scrapingdog API. No estimates
                or hidden metrics.
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
