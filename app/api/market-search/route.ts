import {NextRequest, NextResponse} from 'next/server';
import {
  CompetitorResult,
  deriveInsightsFromResults,
  formatQueryLabel,
  MarketReport,
  sanitizeHttpUrl,
} from '@/lib/market-types';

const ALLOWED_SCRAPINGDOG_HOSTS = new Set([
  'api.scrapingdog.com',
]);

function validateScrapingdogEndpoint(rawEndpoint: string): URL | null {
  try {
    const parsed = new URL(rawEndpoint.trim());
    if (parsed.protocol !== 'https:') return null;
    if (!ALLOWED_SCRAPINGDOG_HOSTS.has(parsed.hostname.toLowerCase())) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function mapOrganicResults(payload: unknown): CompetitorResult[] {
  if (!payload || typeof payload !== 'object') return [];

  const record = payload as Record<string, unknown>;
  const rawList = record.organic_results;

  if (!Array.isArray(rawList)) return [];

  const mapped: CompetitorResult[] = [];

  for (let idx = 0; idx < rawList.length; idx += 1) {
    const item = rawList[idx];
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;

    const title = typeof row.title === 'string' ? row.title.trim() : '';
    const rawLink = typeof row.link === 'string' ? row.link.trim() : '';
    const snippet = typeof row.snippet === 'string' ? row.snippet.trim() : '';

    const safeLink = sanitizeHttpUrl(rawLink);
    if (!title || !safeLink) continue;

    mapped.push({
      id: `result-${mapped.length + 1}`,
      position: mapped.length + 1,
      title,
      link: safeLink,
      snippet:
        snippet || 'No public description snippet returned for this result.',
    });

    if (mapped.length >= 10) break;
  }

  return mapped;
}

function extractUpstreamErrorMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== 'object') return null;
  const record = payload as Record<string, unknown>;
  const candidate =
    typeof record.message === 'string'
      ? record.message
      : typeof record.error === 'string'
        ? record.error
        : null;
  if (!candidate) return null;
  // Strip any accidental query strings or sensitive tokens from upstream text
  const sanitized = candidate.replace(/api_key=[^&\s]+/gi, 'api_key=[redacted]').trim();
  return sanitized.length > 220 ? `${sanitized.slice(0, 220)}...` : sanitized;
}

export async function GET() {
  const hasApiKey = Boolean(
    process.env.SCRAPINGDOG_API_KEY &&
      process.env.SCRAPINGDOG_API_KEY.trim() !== '' &&
      process.env.SCRAPINGDOG_API_KEY !== 'MY_SCRAPINGDOG_API_KEY'
  );
  const endpointUrl = process.env.SCRAPINGDOG_API_ENDPOINT
    ? validateScrapingdogEndpoint(process.env.SCRAPINGDOG_API_ENDPOINT)
    : null;

  return NextResponse.json({
    configured: hasApiKey && endpointUrl !== null,
    hasApiKey,
    hasEndpoint: endpointUrl !== null,
  });
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        code: 'INVALID_REQUEST',
        error: 'Invalid JSON request body.',
      },
      {status: 400}
    );
  }

  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      {
        code: 'INVALID_REQUEST',
        error: 'Request body must be an object.',
      },
      {status: 400}
    );
  }

  const {category, city} = body as {category?: unknown; city?: unknown};

  if (typeof category !== 'string' || typeof city !== 'string') {
    return NextResponse.json(
      {
        code: 'VALIDATION_ERROR',
        error: 'Both business category and city are required.',
      },
      {status: 400}
    );
  }

  const cleanCategory = category.trim();
  const cleanCity = city.trim();

  if (!cleanCategory || !cleanCity) {
    return NextResponse.json(
      {
        code: 'VALIDATION_ERROR',
        error: 'Please enter both a business category and a city.',
      },
      {status: 400}
    );
  }

  if (cleanCategory.length > 100 || cleanCity.length > 100) {
    return NextResponse.json(
      {
        code: 'VALIDATION_ERROR',
        error: 'Category and city must each be 100 characters or fewer.',
      },
      {status: 400}
    );
  }

  const apiKey = process.env.SCRAPINGDOG_API_KEY?.trim() || '';
  const rawEndpoint = process.env.SCRAPINGDOG_API_ENDPOINT?.trim() || '';

  if (!apiKey || apiKey === 'MY_SCRAPINGDOG_API_KEY' || !rawEndpoint) {
    return NextResponse.json(
      {
        code: 'NOT_CONFIGURED',
        error:
          'Live Scrapingdog search is not configured yet. Add SCRAPINGDOG_API_KEY and SCRAPINGDOG_API_ENDPOINT to server environment secrets.',
      },
      {status: 503}
    );
  }

  const targetUrl = validateScrapingdogEndpoint(rawEndpoint);
  if (!targetUrl) {
    return NextResponse.json(
      {
        code: 'INVALID_ENDPOINT',
        error:
          'Configured SCRAPINGDOG_API_ENDPOINT must be a valid HTTPS URL on api.scrapingdog.com.',
      },
      {status: 500}
    );
  }

  targetUrl.searchParams.set('api_key', apiKey);
  targetUrl.searchParams.set('query', `${cleanCategory} in ${cleanCity}`);
  targetUrl.searchParams.set('country', 'in');
  targetUrl.searchParams.set('domain', 'google.co.in');
  targetUrl.searchParams.set('location', cleanCity);
  targetUrl.searchParams.set('language', 'en');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const upstreamRes = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      cache: 'no-store',
      signal: controller.signal,
    });

    const rawText = await upstreamRes.text();
    let payload: unknown = null;
    try {
      payload = rawText ? JSON.parse(rawText) : null;
    } catch {
      payload = null;
    }

    if (!upstreamRes.ok) {
      const detail = extractUpstreamErrorMessage(payload);
      let errorMessage: string;

      if (upstreamRes.status === 401 || upstreamRes.status === 403) {
        errorMessage =
          'Scrapingdog rejected the API credentials. Verify SCRAPINGDOG_API_KEY in server environment secrets.';
      } else if (upstreamRes.status === 429) {
        errorMessage =
          'Scrapingdog rate or credit limit was reached. Wait a moment and retry your search.';
      } else {
        errorMessage = detail
          ? `Scrapingdog returned status ${upstreamRes.status}: ${detail}`
          : `The search service responded with status ${upstreamRes.status}. No partial or cached data was substituted.`;
      }

      return NextResponse.json(
        {
          code: 'UPSTREAM_ERROR',
          error: errorMessage,
        },
        {status: 502}
      );
    }

    if (!payload || typeof payload !== 'object') {
      return NextResponse.json(
        {
          code: 'INVALID_RESPONSE',
          error:
            'Scrapingdog returned an unexpected non-JSON response. Please verify SCRAPINGDOG_API_ENDPOINT.',
        },
        {status: 502}
      );
    }

    const record = payload as Record<string, unknown>;
    if (record.success === false) {
      const detail = extractUpstreamErrorMessage(payload);
      return NextResponse.json(
        {
          code: 'UPSTREAM_ERROR',
          error:
            detail ||
            'Scrapingdog reported that the search request failed. Please retry your search.',
        },
        {status: 502}
      );
    }

    const results = mapOrganicResults(payload);

    if (results.length === 0) {
      return NextResponse.json(
        {
          code: 'NO_RESULTS',
          error: `No organic search results were returned for "${cleanCategory} in ${cleanCity}". Try a broader business category or nearby city.`,
        },
        {status: 404}
      );
    }

    const queryLabel = formatQueryLabel(cleanCategory, cleanCity);
    const report: MarketReport = {
      id: `live-${Date.now()}`,
      category: cleanCategory,
      city: cleanCity,
      queryLabel,
      isSampleData: false,
      fetchedAt: new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      insights: deriveInsightsFromResults(results, cleanCategory, cleanCity),
      results,
    };

    return NextResponse.json({
      report,
      organic_results: results.map(({title, link, snippet}) => ({
        title,
        link,
        snippet,
      })),
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === 'AbortError';
    return NextResponse.json(
      {
        code: isTimeout ? 'TIMEOUT' : 'FETCH_FAILED',
        error: isTimeout
          ? 'The Scrapingdog search request timed out before completing. No partial or cached data was substituted. Please retry your search.'
          : 'Unable to reach the Scrapingdog search service. Check server connectivity and retry your search.',
      },
      {status: 504}
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
