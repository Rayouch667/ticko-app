import { ASSETS_DATA } from '@/data/assetsData';
import { Asset, TimeframeData, TimeframeKey } from '@/types/finance';

const YAHOO_SYMBOL_MAP: Record<string, string> = {
  XEQT: 'XEQT.TO',
  CW8: 'CW8.PA',
};

const QUOTE_TTL_MS = 60 * 1000; // 60 secondes pour le prix en direct
const SHORT_CHART_TTL_MS = 15 * 60 * 1000; // 15 minutes pour 1S / 1M
const LONG_CHART_TTL_MS = 24 * 60 * 60 * 1000; // 24 heures pour 1A / 5A
const METRICS_TTL_MS = 24 * 60 * 60 * 1000; // 24 heures pour les ratios

interface QuoteCacheEntry {
  price: number;
  dailyDelta: number;
  expiresAt: number;
}

interface ChartCacheEntry {
  data: TimeframeData;
  expiresAt: number;
}

interface MetricsCacheEntry {
  pe?: string;
  netMargin?: string;
  marketCap?: string;
  expiresAt: number;
}

const quoteCache = new Map<string, QuoteCacheEntry>();
const chartCache = new Map<string, ChartCacheEntry>();
const metricsCache = new Map<string, MetricsCacheEntry>();

function toYahooSymbol(ticker: string): string {
  const upper = ticker.toUpperCase();
  return YAHOO_SYMBOL_MAP[upper] || upper;
}

function formatShortDate(timestampSec: number, tf: TimeframeKey): string {
  const d = new Date(timestampSec * 1000);
  if (tf === '1S') {
    return d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '');
  }
  if (tf === '1M') {
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }).replace('.', '');
  }
  if (tf === '1A') {
    return d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '');
  }
  return String(d.getFullYear());
}

/**
 * Récupère le prix et la variation du jour (Cache 60s)
 */
export async function fetchLiveQuote(
  ticker: string
): Promise<{ price: number; dailyDelta: number } | null> {
  const upper = ticker.toUpperCase();
  if (upper === 'TIKO') return null;

  const cached = quoteCache.get(upper);
  if (cached && cached.expiresAt > Date.now()) {
    return { price: cached.price, dailyDelta: cached.dailyDelta };
  }

  // 1. Si Finnhub est configuré et titre US (sans point), priorité Finnhub temps réel
  const finnhubKey = process.env.FINNHUB_API_KEY;
  if (finnhubKey && !toYahooSymbol(upper).includes('.')) {
    try {
      const res = await fetch(
        `https://finnhub.io/api/v1/quote?symbol=${upper}&token=${finnhubKey}`,
        { cache: 'no-store', signal: AbortSignal.timeout(3500) }
      );
      if (res.ok) {
        const q = await res.json();
        if (typeof q.c === 'number' && q.c > 0 && typeof q.dp === 'number') {
          const entry = {
            price: Number(q.c.toFixed(2)),
            dailyDelta: Number(q.dp.toFixed(2)),
            expiresAt: Date.now() + QUOTE_TTL_MS,
          };
          quoteCache.set(upper, entry);
          return { price: entry.price, dailyDelta: entry.dailyDelta };
        }
      }
    } catch {
      // Fallback sur Yahoo Finance
    }
  }

  // 2. Yahoo Finance (Gratuit, sans clé, couvre US + Europe + Canada)
  try {
    const yahooSym = toYahooSymbol(upper);
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSym)}?range=2d&interval=1d`,
      {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return null;

    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const meta = result?.meta;
    const price = meta?.regularMarketPrice;
    const closes: (number | null)[] = result?.indicators?.quote?.[0]?.close || [];
    const validCloses = closes.filter((c): c is number => typeof c === 'number' && !Number.isNaN(c));
    const prevClose =
      meta?.previousClose ??
      (validCloses.length >= 2 ? validCloses[validCloses.length - 2] : meta?.chartPreviousClose);

    if (typeof price === 'number' && price > 0) {
      let dailyDelta = 0;
      if (typeof prevClose === 'number' && prevClose > 0) {
        dailyDelta = ((price - prevClose) / prevClose) * 100;
      }
      const entry = {
        price: Number(price.toFixed(2)),
        dailyDelta: Number(dailyDelta.toFixed(2)),
        expiresAt: Date.now() + QUOTE_TTL_MS,
      };
      quoteCache.set(upper, entry);
      return { price: entry.price, dailyDelta: entry.dailyDelta };
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Récupère une courbe historique réelle (Cache 15m pour 1S/1M, 24h pour 1A/5A)
 */
async function fetchLiveTimeframe(
  ticker: string,
  tf: TimeframeKey
): Promise<TimeframeData | null> {
  const upper = ticker.toUpperCase();
  const cacheKey = `${upper}:${tf}`;
  const cached = chartCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data;
  }

  const rangeMap: Record<TimeframeKey, { range: string; interval: string; ttl: number }> = {
    '1S': { range: '5d', interval: '1d', ttl: SHORT_CHART_TTL_MS },
    '1M': { range: '1mo', interval: '1d', ttl: SHORT_CHART_TTL_MS },
    '1A': { range: '1y', interval: '1wk', ttl: LONG_CHART_TTL_MS },
    '5A': { range: '5y', interval: '1mo', ttl: LONG_CHART_TTL_MS },
  };

  const cfg = rangeMap[tf];
  const yahooSym = toYahooSymbol(upper);

  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSym)}?range=${cfg.range}&interval=${cfg.interval}`,
      {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        cache: 'no-store',
        signal: AbortSignal.timeout(4500),
      }
    );
    if (!res.ok) return null;

    const json = await res.json();
    const result = json?.chart?.result?.[0];
    const timestamps: number[] = result?.timestamp || [];
    const closes: (number | null)[] = result?.indicators?.quote?.[0]?.close || [];

    // Filtrer les points valides
    const pairs: { ts: number; val: number }[] = [];
    for (let i = 0; i < timestamps.length; i++) {
      const val = closes[i];
      if (typeof val === 'number' && !Number.isNaN(val)) {
        pairs.push({ ts: timestamps[i], val: Number(val.toFixed(2)) });
      }
    }

    if (pairs.length < 2) return null;

    // Sous-échantillonner à ~12 points max pour garder la courbe fluide et les labels lisibles
    const maxPts = tf === '1S' ? 6 : 12;
    const sampled: { ts: number; val: number }[] = [];
    if (pairs.length <= maxPts) {
      sampled.push(...pairs);
    } else {
      for (let i = 0; i < maxPts; i++) {
        const idx = Math.round((i / (maxPts - 1)) * (pairs.length - 1));
        sampled.push(pairs[idx]);
      }
    }

    const first = sampled[0].val;
    const last = sampled[sampled.length - 1].val;
    const delta = first > 0 ? Number((((last - first) / first) * 100).toFixed(2)) : 0;

    const dates = sampled.map((p, idx) =>
      idx === sampled.length - 1 ? 'Auj.' : formatShortDate(p.ts, tf)
    );
    const points = sampled.map((p) => p.val);

    const tfData: TimeframeData = { delta, dates, points };
    chartCache.set(cacheKey, { data: tfData, expiresAt: Date.now() + cfg.ttl });
    return tfData;
  } catch {
    return null;
  }
}

/**
 * Récupère les ratios financiers frais via Finnhub si disponible (Cache 24h)
 */
async function fetchLiveMetrics(ticker: string): Promise<MetricsCacheEntry | null> {
  const upper = ticker.toUpperCase();
  const finnhubKey = process.env.FINNHUB_API_KEY;
  if (!finnhubKey || toYahooSymbol(upper).includes('.')) return null;

  const cached = metricsCache.get(upper);
  if (cached && cached.expiresAt > Date.now()) {
    return cached;
  }

  try {
    const res = await fetch(
      `https://finnhub.io/api/v1/stock/metric?symbol=${upper}&metric=all&token=${finnhubKey}`,
      { cache: 'no-store', signal: AbortSignal.timeout(4000) }
    );
    if (!res.ok) return null;

    const json = await res.json();
    const m = json?.metric;
    if (!m) return null;

    const entry: MetricsCacheEntry = {
      pe: typeof m.peNormalizedAnnual === 'number' ? `${m.peNormalizedAnnual.toFixed(1)}x` : undefined,
      netMargin:
        typeof m.netProfitMarginTTM === 'number'
          ? `${m.netProfitMarginTTM.toFixed(1)} %`
          : undefined,
      marketCap:
        typeof m.marketCapitalization === 'number'
          ? m.marketCapitalization >= 1_000_000
            ? `${(m.marketCapitalization / 1_000_000).toFixed(2)} T$`
            : `${(m.marketCapitalization / 1000).toFixed(1)} Md$`
          : undefined,
      expiresAt: Date.now() + METRICS_TTL_MS,
    };

    metricsCache.set(upper, entry);
    return entry;
  } catch {
    return null;
  }
}

/**
 * Assemble l'actif complet en fusionnant les données temps réel avec la pédagogie locale
 */
export async function getEnrichedAsset(ticker: string): Promise<{
  asset: Asset | null;
  source: 'demo' | 'live-market' | 'local-fallback';
}> {
  const upper = ticker.toUpperCase();
  const base = ASSETS_DATA[upper];

  if (!base) {
    return { asset: null, source: 'local-fallback' };
  }

  if (upper === 'TIKO') {
    return { asset: base, source: 'demo' };
  }

  // Exécution en parallèle (prix 60s + courbes + ratios 24h)
  const [quote, tf1S, tf1M, tf1A, tf5A, metrics] = await Promise.all([
    fetchLiveQuote(upper),
    fetchLiveTimeframe(upper, '1S'),
    fetchLiveTimeframe(upper, '1M'),
    fetchLiveTimeframe(upper, '1A'),
    fetchLiveTimeframe(upper, '5A'),
    fetchLiveMetrics(upper),
  ]);

  if (!quote && !tf1M) {
    return { asset: base, source: 'local-fallback' };
  }

  const mergedStats = { ...base.stats };
  if (metrics) {
    if (metrics.pe && mergedStats.pe) {
      mergedStats.pe = { ...mergedStats.pe, value: metrics.pe };
    }
    if (metrics.netMargin && mergedStats.netMargin) {
      mergedStats.netMargin = { ...mergedStats.netMargin, value: metrics.netMargin };
    }
    if (metrics.marketCap && mergedStats.marketCap) {
      mergedStats.marketCap = { ...mergedStats.marketCap, value: metrics.marketCap };
    }
  }

  const enriched: Asset = {
    ...base,
    tickerLine: base.tickerLine.replace('Données de référence', 'Marché en direct'),
    currentPrice: quote?.price ?? base.currentPrice,
    dailyDelta: quote?.dailyDelta ?? base.dailyDelta,
    timeframes: {
      '1S': tf1S ?? base.timeframes['1S'],
      '1M': tf1M ?? base.timeframes['1M'],
      '1A': tf1A ?? base.timeframes['1A'],
      '5A': tf5A ?? base.timeframes['5A'],
    },
    stats: mergedStats,
  };

  return { asset: enriched, source: 'live-market' };
}
