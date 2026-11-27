export type NavSection = 'market-search' | 'saved-reports' | 'about';

export type SearchViewState = 'empty' | 'loading' | 'error' | 'results';

export interface CompetitorResult {
  id: string;
  title: string;
  link: string;
  snippet: string;
  position?: number;
  /** @deprecated Backwards compatibility for previously saved reports */
  url?: string;
}

export interface InsightSourceRef {
  resultId: string;
  label: string;
}

export interface MarketInsight {
  id: string;
  title: string;
  description: string;
  sources: InsightSourceRef[];
}

export interface MarketReport {
  id: string;
  category: string;
  city: string;
  queryLabel: string;
  isSampleData: boolean;
  fetchedAt: string;
  insights: MarketInsight[];
  results: CompetitorResult[];
}

export interface SearchErrorInfo {
  title: string;
  message: string;
  notConfigured?: boolean;
}

export function formatQueryLabel(category: string, city: string): string {
  const cleanCategory = category.trim() || 'coworking spaces';
  const cleanCity = city.trim() || 'Jaipur';
  const capitalized =
    cleanCategory.charAt(0).toUpperCase() + cleanCategory.slice(1);
  return `${capitalized} in ${cleanCity}`;
}

export function sanitizeHttpUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const SAMPLE_JAIPUR_REPORT: MarketReport = {
  id: 'sample-coworking-spaces-jaipur',
  category: 'coworking spaces',
  city: 'Jaipur',
  queryLabel: 'Coworking spaces in Jaipur',
  isSampleData: true,
  fetchedAt: 'Sample snapshot',
  insights: [
    {
      id: 'insight-1',
      title: 'Day passes & flexible seating lead headlines',
      description:
        'Multiple results lead with daily passes and hot desks rather than long-term leases, targeting freelancers and visiting teams.',
      sources: [
        { resultId: 'result-1', label: 'C-Scheme WorkHub' },
        { resultId: 'result-3', label: 'PinkCity Desk Collective' },
      ],
    },
    {
      id: 'insight-2',
      title: 'Neighborhoods are named directly in titles',
      description:
        'Competitors prominently highlight C-Scheme, Malviya Nagar, and Vaishali Nagar in snippets to signal central access.',
      sources: [
        { resultId: 'result-2', label: 'Malviya Nagar Spaces' },
        { resultId: 'result-5', label: 'Vaishali Studio Office' },
      ],
    },
    {
      id: 'insight-3',
      title: 'Meeting rooms & high-speed Wi-Fi emphasized',
      description:
        'Search snippets consistently pair private cabins with bookable conference rooms, backup power, and fiber internet.',
      sources: [
        { resultId: 'result-4', label: 'Jaipur Founders Loft' },
        { resultId: 'result-6', label: 'Tonk Road Business Hub' },
      ],
    },
  ],
  results: [
    {
      id: 'result-1',
      position: 1,
      title: 'C-Scheme WorkHub — Flexible Coworking & Day Passes in Jaipur',
      link: 'https://cschemeworkhub.in/jaipur-day-pass',
      snippet:
        'Walk-in day passes, dedicated desks, and private team cabins located off Bhagwan Das Road in C-Scheme. Open Monday through Saturday with dual fiber broadband.',
    },
    {
      id: 'result-2',
      position: 2,
      title: 'Malviya Nagar Spaces — Shared Office Near World Trade Park',
      link: 'https://malviyanagarspaces.com/workspaces',
      snippet:
        'Quiet study and coworking floors in Malviya Nagar tailored for remote developers, consultants, and university students preparing projects.',
    },
    {
      id: 'result-3',
      position: 3,
      title: 'PinkCity Desk Collective — Hot Desks & Weekly Plans',
      link: 'https://pinkcitydesk.in/plans',
      snippet:
        'Bookable hot desks by the day or week in MI Road, Jaipur. Includes printing access, phone booths for client calls, and tea/coffee pantry.',
    },
    {
      id: 'result-4',
      position: 4,
      title: 'Jaipur Founders Loft — Private Cabins & Conference Rooms',
      link: 'https://foundersloftjaipur.com/meeting-rooms',
      snippet:
        'Designed for small startups and agencies needing 4-to-12 seat private offices, 24/7 power backup, and hourly conference room bookings.',
    },
    {
      id: 'result-5',
      position: 5,
      title: 'Vaishali Studio Office — Coworking in Vaishali Nagar',
      link: 'https://vaishalistudiooffice.in/jaipur',
      snippet:
        'Neighborhood coworking studio on Queens Road, Vaishali Nagar, offering ergonomic seating, lockers, and high-speed Wi-Fi for solo founders.',
    },
    {
      id: 'result-6',
      position: 6,
      title: 'Tonk Road Business Hub — Managed Desks & Meeting Suites',
      link: 'https://tonkroadhub.in/coworking',
      snippet:
        'Commercial workspace near Durgapura with receptionist support, projector-equipped boardrooms, and dedicated parking for members.',
    },
  ],
};

function shortSourceLabel(title: string, link: string): string {
  const beforeDash = title.split(/\s+[—–|-]\s+/)[0]?.trim();
  if (beforeDash && beforeDash.length >= 3 && beforeDash.length <= 28) {
    return beforeDash;
  }
  try {
    return new URL(link).hostname.replace(/^www\./, '');
  } catch {
    return title.slice(0, 24);
  }
}

export function deriveInsightsFromResults(
  results: CompetitorResult[],
  category: string,
  city: string
): MarketInsight[] {
  if (results.length === 0) return [];

  const toRefs = (items: CompetitorResult[]): InsightSourceRef[] =>
    items.slice(0, 2).map((r) => ({
      resultId: r.id,
      label: shortSourceLabel(r.title, r.link || r.url || ''),
    }));

  const cityLower = city.toLowerCase();
  const cityInTitle = results.filter((r) =>
    r.title.toLowerCase().includes(cityLower)
  );

  const pricingOrPlanRegex =
    /\b(price|pricing|plan|plans|pass|passes|hour|hourly|day|daily|weekly|monthly|book|booking|appointment|quote|free|discount|affordable|package|packages)\b/i;
  const pricingMatches = results.filter((r) =>
    pricingOrPlanRegex.test(`${r.title} ${r.snippet}`)
  );

  const trustOrQualityRegex =
    /\b(best|top|trusted|certified|verified|review|reviews|rating|rated|experience|expert|specialist|modern|dedicated|24\/7|fast|support)\b/i;
  const trustMatches = results.filter((r) =>
    trustOrQualityRegex.test(`${r.title} ${r.snippet}`)
  );

  const insights: MarketInsight[] = [];

  if (cityInTitle.length > 0) {
    insights.push({
      id: 'live-insight-location',
      title: `${city} location signals appear directly in headlines`,
      description: `${cityInTitle.length} of ${results.length} visible search results include "${city}" in the page title to capture local intent.`,
      sources: toRefs(cityInTitle),
    });
  } else {
    insights.push({
      id: 'live-insight-coverage',
      title: `Top ${results.length} visible listings for ${category}`,
      description: `Results reflect the primary competitor domains and directories currently surfacing for "${category} in ${city}".`,
      sources: toRefs(results),
    });
  }

  if (pricingMatches.length > 0) {
    insights.push({
      id: 'live-insight-offers',
      title: 'Plans, booking options & offers highlighted in snippets',
      description: `${pricingMatches.length} visible snippet${pricingMatches.length === 1 ? '' : 's'} call out specific booking formats, plans, or availability terms up front.`,
      sources: toRefs(pricingMatches),
    });
  } else {
    const midSlice = results.slice(1, 3);
    insights.push({
      id: 'live-insight-positioning',
      title: 'Competitor positioning focuses on core services',
      description:
        'Visible snippets emphasize core offerings and service scope rather than explicit promotional pricing in search headlines.',
      sources: toRefs(midSlice.length > 0 ? midSlice : results),
    });
  }

  if (trustMatches.length > 0) {
    insights.push({
      id: 'live-insight-trust',
      title: 'Credibility & service differentiators emphasized',
      description: `${trustMatches.length} result${trustMatches.length === 1 ? '' : 's'} highlight ratings, specializations, or operational reliability in public search text.`,
      sources: toRefs(trustMatches),
    });
  } else {
    const tailSlice = results.slice(-2);
    insights.push({
      id: 'live-insight-domains',
      title: 'Mix of local operators and directory pages',
      description:
        'Inspecting the URLs below shows how independent local businesses compare against multi-listing directories.',
      sources: toRefs(tailSlice.length > 0 ? tailSlice : results),
    });
  }

  return insights;
}
