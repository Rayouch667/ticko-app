import { NextRequest, NextResponse } from 'next/server';
import { ASSETS_DATA } from '@/data/assetsData';
import { getEnrichedAsset } from '@/lib/marketData';

export function generateStaticParams() {
  return Object.keys(ASSETS_DATA).map((ticker) => ({
    ticker,
  }));
}

export async function GET(
  request: NextRequest,
  { params }: { params: { ticker: string } }
) {
  const ticker = params.ticker?.toUpperCase();

  if (!ticker) {
    return NextResponse.json({ error: 'Ticker manquant' }, { status: 400 });
  }

  const { asset, source } = await getEnrichedAsset(ticker);

  if (!asset) {
    return NextResponse.json(
      {
        error: `Actif ${ticker} introuvable`,
        availableTickers: Object.keys(ASSETS_DATA),
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    data: asset,
    source,
    timestamp: new Date().toISOString(),
  });
}
