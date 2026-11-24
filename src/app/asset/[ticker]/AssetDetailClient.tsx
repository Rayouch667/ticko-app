'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ASSETS_DATA } from '@/data/assetsData';
import { Asset, TimeframeKey, TimeframeData, StatItem, PipMood } from '@/types/finance';
import { AssetHeader } from '@/components/asset/AssetHeader';
import { InteractiveChart } from '@/components/chart/InteractiveChart';
import { TimeframeSelector } from '@/components/asset/TimeframeSelector';
import { PipMascot } from '@/components/mascot/PipMascot';
import { StockTabs } from '@/components/asset/StockTabs';
import { EtfTabs } from '@/components/asset/EtfTabs';
import { PaperTradeWidget } from '@/components/asset/PaperTradeWidget';
import { useWatchlist } from '@/context/WatchlistContext';

export default function AssetDetailClient() {
  const params = useParams();
  const router = useRouter();
  const topChartRef = useRef<HTMLElement>(null);
  const rawTicker = params?.ticker as string;
  const ticker = rawTicker?.toUpperCase();

  const [asset, setAsset] = useState<Asset | null>(() => {
    return ASSETS_DATA[ticker] || null;
  });

  const [activeTimeframe, setActiveTimeframe] = useState<TimeframeKey>('1M');
  const [activePrice, setActivePrice] = useState<number>(0);
  const [activeDelta, setActiveDelta] = useState<number>(0);
  const [scrubDate, setScrubDate] = useState<string | null>(null);

  const [pipMood, setPipMood] = useState<PipMood>('neutral');
  const [pipMessage, setPipMessage] = useState<string>('');

  // Inline 3-tier pedagogy state
  const [selectedStat, setSelectedStat] = useState<StatItem | null>(null);
  // Top chart metric state (null = show stock/ETF price; StatItem = show 5-year metric evolution)
  const [selectedMetric, setSelectedMetric] = useState<StatItem | null>(null);

  const { markStatExplored } = useWatchlist();

  // Compute 5-year TimeframeData when a numeric metric with history is selected
  const metricChartData: TimeframeData | null = useMemo(() => {
    if (!selectedMetric?.history || selectedMetric.history.length === 0) return null;
    const pts = selectedMetric.history.map((h) => h.value);
    const dts = selectedMetric.history.map((h) => h.year);
    const first = pts[0];
    const last = pts[pts.length - 1];
    const delta =
      first !== 0 ? Number((((last - first) / Math.abs(first)) * 100).toFixed(2)) : 0;
    return {
      points: pts,
      dates: dts,
      delta,
    };
  }, [selectedMetric]);

  const handleOpenStat = (stat: StatItem) => {
    // 1. Always unfold the 3-tier pedagogy card inline below the 2x2 grid
    setSelectedStat(stat);
    if (ticker) {
      markStatExplored(`${ticker}-${stat.id}`);
    }

    // 2. If numeric stat with 5-year history, switch top chart to this metric
    if (stat.history && stat.history.length > 0) {
      setSelectedMetric(stat);
      setScrubDate(null);
      const pts = stat.history.map((h) => h.value);
      const first = pts[0];
      const last = pts[pts.length - 1];
      const delta =
        first !== 0 ? Number((((last - first) / Math.abs(first)) * 100).toFixed(2)) : 0;
      setActivePrice(last);
      setActiveDelta(delta);
      setPipMood(stat.pipMood);
      setPipMessage(stat.pipComment);
    }
  };

  const handleResetToPrice = () => {
    setSelectedMetric(null);
    setScrubDate(null);
    if (!asset) return;
    const tfData = asset.timeframes[activeTimeframe];
    if (tfData) {
      const latest = tfData.points[tfData.points.length - 1];
      setActivePrice(latest);
      setActiveDelta(tfData.delta);
      setPipMood('neutral');
      setPipMessage(asset.introPip);
    }
  };

  // Initialize and update with local fallback or API
  useEffect(() => {
    if (!ticker) return;

    const base = ASSETS_DATA[ticker];
    if (base) {
      setAsset(base);
      setSelectedMetric(null);
      const tfData = base.timeframes[activeTimeframe];
      const latestPrice = tfData.points[tfData.points.length - 1];
      setActivePrice(latestPrice);
      setActiveDelta(tfData.delta);
      setPipMessage(base.introPip);
      setPipMood(base.id === 'TIKO' ? 'bullish' : 'neutral');
    }

    // Try fetching fresh quote if API available (skip for internal demo $TIKO)
    if (ticker !== 'TIKO') {
      fetch(`/api/stock/${ticker}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (json?.data) {
            setAsset(json.data);
            const tf = json.data.timeframes[activeTimeframe] || base?.timeframes[activeTimeframe];
            if (tf) {
              const p = tf.points[tf.points.length - 1];
              setActivePrice(p);
              setActiveDelta(tf.delta);
            }
          }
        })
        .catch((err) => {
          console.warn('Utilisation du fallback local pour', ticker, err);
        });
    }
  }, [ticker, activeTimeframe]);

  // Handle timeframe change (also exits metric chart mode back to price)
  const handleTimeframeChange = (tf: TimeframeKey) => {
    setSelectedMetric(null);
    setActiveTimeframe(tf);
    setScrubDate(null);
    if (!asset) return;

    const tfData = asset.timeframes[tf];
    if (tfData) {
      const latest = tfData.points[tfData.points.length - 1];
      setActivePrice(latest);
      setActiveDelta(tfData.delta);

      if (tfData.delta > 20) {
        setPipMood('bullish');
        setPipMessage(`Impressionnant ! +${tfData.delta.toFixed(1)}% sur cette période. La puissance des intérêts composés en action !`);
      } else if (tfData.delta < 0) {
        setPipMood('curious');
        setPipMessage(`Période en recul (${tfData.delta.toFixed(1)}%). Rappelle-toi : la volatilité est normale, l'important est l'horizon long terme.`);
      } else {
        setPipMood('neutral');
        setPipMessage(`Une progression de +${tfData.delta.toFixed(1)}%. Glisse ton doigt sur la courbe pour explorer jour après jour !`);
      }
    }
  };

  // Handle single-point chart scrubbing
  const handleScrub = (price: number, dateLabel: string, pctFromStart: number) => {
    setActivePrice(price);
    setActiveDelta(pctFromStart);
    setScrubDate(dateLabel);

    if (selectedMetric) {
      setPipMood(selectedMetric.pipMood);
      setPipMessage(
        `${selectedMetric.label} en ${dateLabel} : ${price.toFixed(2)} ${selectedMetric.unit || ''} (${
          pctFromStart >= 0 ? '+' : ''
        }${pctFromStart.toFixed(1)}% depuis 2022).`
      );
      return;
    }

    if (pctFromStart > 5) {
      setPipMood('bullish');
      setPipMessage(`Point haut atteint le ${dateLabel} (${price.toFixed(2)}$). Les investisseurs étaient très confiants !`);
    } else if (pctFromStart < -2) {
      setPipMood('curious');
      setPipMessage(`Creux de marché vers ${dateLabel} (${price.toFixed(2)}$). En DCA, c'est là qu'on achète plus de parts pour moins cher !`);
    }
  };

  // Handle 2-finger touch / click-and-drag range comparison
  const handleRangeScrub = (
    startVal: number,
    endVal: number,
    rangeLabel: string,
    deltaPct: number
  ) => {
    setActivePrice(endVal);
    setActiveDelta(deltaPct);
    setScrubDate(rangeLabel);

    const unit = selectedMetric ? selectedMetric.unit || '' : asset?.currency === '€ EUR' ? '€' : '$';
    const label = selectedMetric ? selectedMetric.label : 'Le cours';

    if (deltaPct > 0) {
      setPipMood('bullish');
      setPipMessage(
        `📈 Sur [${rangeLabel}], ${label} a grimpé de +${deltaPct.toFixed(2)}% (de ${startVal.toFixed(2)}${unit} à ${endVal.toFixed(2)}${unit}) !`
      );
    } else if (deltaPct < 0) {
      setPipMood('curious');
      setPipMessage(
        `📉 Sur [${rangeLabel}], ${label} a reculé de ${deltaPct.toFixed(2)}% (de ${startVal.toFixed(2)}${unit} à ${endVal.toFixed(2)}${unit}).`
      );
    } else {
      setPipMood('neutral');
      setPipMessage(`⚖️ Stabilité parfaite (0.00%) sur la période [${rangeLabel}].`);
    }
  };

  const handleScrubEnd = () => {
    setScrubDate(null);
    if (metricChartData) {
      const latest = metricChartData.points[metricChartData.points.length - 1];
      setActivePrice(latest);
      setActiveDelta(metricChartData.delta);
      return;
    }
    if (asset) {
      const tfData = asset.timeframes[activeTimeframe];
      const latest = tfData.points[tfData.points.length - 1];
      setActivePrice(latest);
      setActiveDelta(tfData.delta);
    }
  };

  const handlePipReact = (mood: PipMood, msg: string) => {
    setPipMood(mood);
    setPipMessage(msg);
  };

  if (!asset) {
    return (
      <div className="p-6 text-center space-y-4">
        <div className="text-4xl">🐧❓</div>
        <h2 className="font-fredoka font-black text-xl text-tiko-text">
          Actif introuvable
        </h2>
        <p className="text-xs font-bold text-tiko-muted">
          Le ticker "{rawTicker}" n'est pas encore présent dans la démonstration.
        </p>
        <button
          onClick={() => router.push('/')}
          className="px-5 py-2.5 rounded-2xl bg-tiko-sky text-white font-black text-xs border-2 border-tiko-border border-b-4 border-b-tiko-shadow"
        >
          Retour à la Watchlist
        </button>
      </div>
    );
  }

  const displayedChartData = metricChartData || asset.timeframes[activeTimeframe];
  const activeUnitLabel = selectedMetric ? selectedMetric.unit || '' : asset.currency;

  return (
    <div className="w-full flex flex-col">
      <main className="p-4 sm:p-5 space-y-4">
        {/* Card 1: Asset Header + Interactive Chart + Timeframe Selector */}
        <section
          ref={topChartRef}
          className={`bg-white rounded-3xl border-2 border-b-4 p-4 sm:p-5 shadow-sm transition-colors duration-200 ${
            selectedMetric
              ? 'border-[#1CB0F6] border-b-[#1899D6] ring-2 ring-[#1CB0F6]/20'
              : 'border-tiko-border border-b-tiko-shadow'
          }`}
        >
          <AssetHeader
            asset={asset}
            activePrice={activePrice}
            activeDelta={activeDelta}
            scrubDate={scrubDate}
            unitLabel={activeUnitLabel}
          />

          {/* Bandeau de contrôle au-dessus du graphique quand un Chiffre Clé est actif */}
          {selectedMetric && metricChartData && (
            <div className="mt-3 mb-1 flex items-center justify-between gap-2 bg-[#E5F6FD] border-2 border-[#1CB0F6] rounded-2xl px-3 py-1.5 animate-[fadeIn_0.15s_ease-out]">
              <span className="text-[11px] sm:text-xs font-black text-[#1899D6] truncate">
                📊 Historique : {selectedMetric.label} (5 ans)
              </span>
              <button
                onClick={handleResetToPrice}
                className="px-2.5 py-1 rounded-xl bg-white text-tiko-text border-2 border-tiko-border border-b-3 font-black text-[11px] whitespace-nowrap active:translate-y-0.5 transition-all cursor-pointer"
              >
                ← {asset.type === 'ETF' ? "Prix de l'ETF" : "Prix de l'action"}
              </button>
            </div>
          )}

          <div className="my-3">
            <InteractiveChart
              data={displayedChartData}
              currency={activeUnitLabel}
              onScrub={handleScrub}
              onRangeScrub={handleRangeScrub}
              onScrubEnd={handleScrubEnd}
            />
          </div>

          <div className="text-center pb-1">
            <span className="text-[11px] font-extrabold text-tiko-muted">
              👆 Glisse 1 doigt (ou la souris) • ✌️ 2 doigts (ou clic-glissé) pour comparer 2 dates
            </span>
          </div>

          <TimeframeSelector
            activeTimeframe={activeTimeframe}
            onChange={handleTimeframeChange}
          />
        </section>

        {/* Pip Mascot Feedback Card */}
        <PipMascot
          mood={pipMood}
          message={pipMessage}
          size="md"
        />

        {/* Simulateur d'achat/vente virtuel */}
        <PaperTradeWidget asset={asset} onPipReact={handlePipReact} />

        {/* Dynamic Tabs: StockTabs if ACTION or DÉMO, EtfTabs if ETF */}
        {asset.type === 'ACTION' || asset.type === 'DÉMO' ? (
          <StockTabs
            asset={asset}
            selectedMetricId={selectedMetric?.id || null}
            activeExplainedStat={selectedStat}
            onSelectStat={handleOpenStat}
            onCloseExplainer={() => setSelectedStat(null)}
            onScrollToChart={() =>
              topChartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            onPipReact={handlePipReact}
          />
        ) : (
          <EtfTabs
            asset={asset}
            selectedMetricId={selectedMetric?.id || null}
            activeExplainedStat={selectedStat}
            onSelectStat={handleOpenStat}
            onCloseExplainer={() => setSelectedStat(null)}
            onScrollToChart={() =>
              topChartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            onPipReact={handlePipReact}
          />
        )}
      </main>
    </div>
  );
}
