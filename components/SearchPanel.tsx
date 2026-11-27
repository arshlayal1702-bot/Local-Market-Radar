'use client';

import type {RefObject} from 'react';
import {MapPin, Radar, Search, ShieldCheck} from 'lucide-react';

interface SearchPanelProps {
  category: string;
  city: string;
  isLoading: boolean;
  categoryInputRef: RefObject<HTMLInputElement | null>;
  onCategoryChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onSubmit: (category?: string, city?: string) => void;
  onLoadExample: () => void;
}

export function SearchPanel({
  category,
  city,
  isLoading,
  categoryInputRef,
  onCategoryChange,
  onCityChange,
  onSubmit,
  onLoadExample,
}: SearchPanelProps) {
  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section
      aria-label="Market search form"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md"
    >
      <form
        onSubmit={handleFormSubmit}
        className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-end"
      >
        {/* Business Category Input */}
        <div className="md:col-span-5">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-[14px] leading-[20px] tracking-[0.1px] font-semibold text-light-on-surface">
              Business category
            </span>
            <input
              ref={categoryInputRef}
              type="text"
              value={category}
              onChange={(e) => onCategoryChange(e.target.value)}
              placeholder="e.g. coworking spaces"
              maxLength={100}
              className="w-full rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-2.5 font-body text-[14px] leading-[22px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-150"
            />
          </label>
        </div>

        {/* City Input */}
        <div className="md:col-span-4">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-[14px] leading-[20px] tracking-[0.1px] font-semibold text-light-on-surface">
              City
            </span>
            <div className="relative flex items-center">
              <MapPin
                className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={city}
                onChange={(e) => onCityChange(e.target.value)}
                placeholder="e.g. Jaipur"
                maxLength={100}
                className="w-full rounded-[8px] border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-gutter-md py-2.5 font-body text-[14px] leading-[22px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors duration-150"
              />
            </div>
          </label>
        </div>

        {/* Analyze Market Button */}
        <div className="md:col-span-3 flex">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded-[8px] bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Radar className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
            <span className="font-label text-[14px] leading-[20px] tracking-[0.1px] font-semibold">
              {isLoading ? 'Analyzing...' : 'Analyze market'}
            </span>
          </button>
        </div>
      </form>

      {/* Example Query Chip & Transparency Note */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm lg:gap-gutter-md pt-gutter-sm border-t border-light-outline-variant">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-body text-[13px] leading-[18px] text-light-on-surface-variant">
            <span className="hidden sm:inline">Try an example:</span>
            <span className="sm:hidden">Example:</span>
          </span>
          <button
            type="button"
            onClick={onLoadExample}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-secondary-container hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 cursor-pointer disabled:opacity-60"
          >
            <Search
              className="w-4 h-4 text-light-primary shrink-0"
              aria-hidden="true"
            />
            <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold whitespace-nowrap">
              Coworking spaces in Jaipur
            </span>
          </button>
        </div>

        <p className="font-body text-[13px] leading-[18px] text-light-on-surface-variant flex items-center gap-1.5">
          <ShieldCheck
            className="w-4 h-4 text-light-primary shrink-0"
            aria-hidden="true"
          />
          <span>Insights are based on the search results shown below.</span>
        </p>
      </div>
    </section>
  );
}
