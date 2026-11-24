import { NextResponse } from 'next/server';
import { ASSETS_DATA } from '@/data/assetsData';
import { fetchLiveQuote } from '@/lib/marketData';

export async function GET() {
  const tickers = Object.keys(ASSETS_DATA).filter((t) => t !== 'TIKO');

  const results = await Promise.all(
    tickers.map(async (ticker) => {
      const live = await fetchLiveQuote(ticker);
      const fallback = ASSETS_DATA[ticker];
      return {
        ticker,
        price: live?.price ?? fallback.currentPrice,
        dailyDelta: live?.dailyDelta ?? fallback.dailyDelta,
        isLive: Boolean(live),
      };
    })
  );

  const quotes: Record<string, { price: number; dailyDelta: number; isLive: boolean }> = {};
  for (const r of results) {
    quotes[r.ticker] = {
      price: r.price,
      dailyDelta: r.dailyDelta,
      isLive: r.isLive,
    };
  }

  return NextResponse.json({
    quotes,
    timestamp: new Date().toISOString(),
  });
}
