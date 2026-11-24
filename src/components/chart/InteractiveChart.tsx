'use client';

import React, { useRef, useState, useMemo, useId } from 'react';
import { TimeframeData } from '@/types/finance';

interface InteractiveChartProps {
  data: TimeframeData;
  currency?: string;
  accentColor?: string;
  onScrub?: (price: number, dateLabel: string, deltaPct: number) => void;
  onRangeScrub?: (
    startVal: number,
    endVal: number,
    rangeLabel: string,
    deltaPct: number
  ) => void;
  onScrubEnd?: () => void;
}

export function InteractiveChart({
  data,
  currency = '$ US',
  accentColor,
  onScrub,
  onRangeScrub,
  onScrubEnd,
}: InteractiveChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const clipId = useId();

  // Single-point scrub index
  const [scrubIndex, setScrubIndex] = useState<number | null>(null);
  // Desktop drag anchor index (allows 2-point range selection on computer via click & drag)
  const [dragAnchorIdx, setDragAnchorIdx] = useState<number | null>(null);
  // Active range [startIdx, endIdx] (from 2 fingers on mobile OR click & drag on desktop)
  const [rangeIndices, setRangeIndices] = useState<[number, number] | null>(null);

  const { points, dates, delta } = data;
  const isPositive = delta >= 0;
  const defaultStrokeColor = accentColor || (isPositive ? '#58CC02' : '#FF4B4B');

  // Chart dimensions in SVG coordinate space
  const width = 360;
  const height = 150;
  const padX = 12;
  const padY = 22;

  // Normalized coordinates calculation
  const coords = useMemo(() => {
    if (!points || points.length === 0) return [];
    const minVal = Math.min(...points);
    const maxVal = Math.max(...points);
    const range = maxVal - minVal || 1;

    return points.map((val, i) => {
      const x = padX + (i / Math.max(1, points.length - 1)) * (width - padX * 2);
      const y = height - padY - ((val - minVal) / range) * (height - padY * 2);
      return { x, y, val, date: dates[i] || `P${i + 1}` };
    });
  }, [points, dates]);

  // Smooth SVG bezier curve path
  const { linePath, areaPath } = useMemo(() => {
    if (coords.length === 0) return { linePath: '', areaPath: '' };

    let lineD = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const curr = coords[i];
      const next = coords[i + 1];
      const midX = (curr.x + next.x) / 2;
      lineD += ` C ${midX} ${curr.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
    }

    const last = coords[coords.length - 1];
    const areaD = `${lineD} L ${last.x} ${height} L ${coords[0].x} ${height} Z`;

    return { linePath: lineD, areaPath: areaD };
  }, [coords, height]);

  const clientXToIndex = (clientX: number): number => {
    if (!containerRef.current || coords.length === 0) return 0;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(relX * (coords.length - 1));
  };

  const triggerRangeUpdate = (idxA: number, idxB: number) => {
    if (coords.length === 0) return;
    const startIdx = Math.min(idxA, idxB);
    const endIdx = Math.max(idxA, idxB);

    setScrubIndex(null);
    setRangeIndices([startIdx, endIdx]);

    const startPt = coords[startIdx];
    const endPt = coords[endIdx];
    const pct =
      startPt.val !== 0
        ? Number((((endPt.val - startPt.val) / Math.abs(startPt.val)) * 100).toFixed(2))
        : 0;

    if (onRangeScrub) {
      onRangeScrub(startPt.val, endPt.val, `${startPt.date} → ${endPt.date}`, pct);
    } else if (onScrub) {
      onScrub(endPt.val, `${startPt.date} → ${endPt.date}`, pct);
    }
  };

  const handleSinglePointer = (clientX: number) => {
    if (coords.length === 0) return;
    const targetIdx = clientXToIndex(clientX);

    setRangeIndices(null);
    setScrubIndex(targetIdx);
    const currentPt = coords[targetIdx];
    const firstVal = coords[0].val;
    const pctFromStart =
      firstVal !== 0 ? ((currentPt.val - firstVal) / Math.abs(firstVal)) * 100 : 0;

    if (onScrub) {
      onScrub(currentPt.val, currentPt.date, pctFromStart);
    }
  };

  // Mouse handlers (Hover = single point scrub; Click & drag = 2-point range comparison!)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (coords.length === 0) return;
    const idx = clientXToIndex(e.clientX);
    setDragAnchorIdx(idx);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (coords.length === 0) return;
    if (dragAnchorIdx !== null && e.buttons === 1) {
      const currentIdx = clientXToIndex(e.clientX);
      if (currentIdx !== dragAnchorIdx) {
        triggerRangeUpdate(dragAnchorIdx, currentIdx);
        return;
      }
    }
    handleSinglePointer(e.clientX);
  };

  const handleMouseUp = () => {
    setDragAnchorIdx(null);
  };

  // Touch handlers (1 finger = single point scrub; 2 fingers = period range comparison!)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (coords.length === 0) return;
    if (e.touches.length >= 2) {
      const idx1 = clientXToIndex(e.touches[0].clientX);
      const idx2 = clientXToIndex(e.touches[1].clientX);
      triggerRangeUpdate(idx1, idx2);
    } else if (e.touches.length === 1) {
      handleSinglePointer(e.touches[0].clientX);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (coords.length === 0) return;
    if (e.touches.length >= 2) {
      const idx1 = clientXToIndex(e.touches[0].clientX);
      const idx2 = clientXToIndex(e.touches[1].clientX);
      triggerRangeUpdate(idx1, idx2);
    } else if (e.touches.length === 1) {
      handleSinglePointer(e.touches[0].clientX);
    }
  };

  const handleLeave = () => {
    setScrubIndex(null);
    setDragAnchorIdx(null);
    setRangeIndices(null);
    if (onScrubEnd) {
      onScrubEnd();
    }
  };

  const activeCoord = scrubIndex !== null ? coords[scrubIndex] : null;
  const isRangeMode =
    rangeIndices !== null &&
    coords[rangeIndices[0]] !== undefined &&
    coords[rangeIndices[1]] !== undefined &&
    rangeIndices[0] !== rangeIndices[1];

  const rangeDetails = useMemo(() => {
    if (!isRangeMode || !rangeIndices) return null;
    const startPt = coords[rangeIndices[0]];
    const endPt = coords[rangeIndices[1]];
    const diffVal = Number((endPt.val - startPt.val).toFixed(2));
    const growthPct =
      startPt.val !== 0
        ? Number((((endPt.val - startPt.val) / Math.abs(startPt.val)) * 100).toFixed(2))
        : 0;

    // DA color logic: > 0% Mint Green (#58CC02), < 0% Coral Red (#FF4B4B), 0% Neutral Gray (#64748B)
    const color =
      growthPct > 0 ? '#58CC02' : growthPct < 0 ? '#FF4B4B' : '#64748B';

    return {
      startPt,
      endPt,
      diffVal,
      growthPct,
      color,
    };
  }, [isRangeMode, rangeIndices, coords]);

  const shortUnit =
    currency === '$ CA'
      ? '$ CA'
      : currency === '€ EUR'
      ? '€'
      : currency.startsWith('$')
      ? '$'
      : currency;

  return (
    <div className="w-full select-none">
      <div
        ref={containerRef}
        className="relative w-full h-[160px] sm:h-[180px] touch-none cursor-crosshair overflow-hidden rounded-xl"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleLeave}
      >
        {/* Floating Live Range Comparison Pill */}
        {rangeDetails && (
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
            <div
              className={`px-3 py-1 rounded-full border-2 border-tiko-border shadow-3d-sm text-[11px] font-black flex items-center gap-1.5 whitespace-nowrap ${
                rangeDetails.growthPct > 0
                  ? 'bg-[#EEFBE6] text-[#46A302]'
                  : rangeDetails.growthPct < 0
                  ? 'bg-[#FFEDED] text-[#D93636]'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              <span className="text-tiko-text">
                {rangeDetails.startPt.date} → {rangeDetails.endPt.date}
              </span>
              <span>•</span>
              <span className="font-mono">
                {rangeDetails.diffVal > 0 ? '+' : ''}
                {rangeDetails.diffVal.toFixed(2)} {shortUnit} (
                {rangeDetails.growthPct > 0 ? '+' : ''}
                {rangeDetails.growthPct.toFixed(2)}%)
              </span>
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={`grad-base-${clipId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={defaultStrokeColor} stopOpacity="0.35" />
              <stop offset="100%" stopColor={defaultStrokeColor} stopOpacity="0.0" />
            </linearGradient>

            {rangeDetails && (
              <>
                <clipPath id={`range-clip-${clipId}`}>
                  <rect
                    x={rangeDetails.startPt.x}
                    y="0"
                    width={Math.max(2, rangeDetails.endPt.x - rangeDetails.startPt.x)}
                    height={height}
                  />
                </clipPath>
                <linearGradient id={`grad-range-${clipId}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={rangeDetails.color} stopOpacity="0.38" />
                  <stop offset="100%" stopColor={rangeDetails.color} stopOpacity="0.02" />
                </linearGradient>
              </>
            )}
          </defs>

          {/* Guide line */}
          <line
            x1="0"
            y1={height - padY}
            x2={width}
            y2={height - padY}
            stroke="#E2E6EC"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Base Area & Line: turns gray (#CBD5E1) when a 2-finger/drag range is active */}
          {areaPath && (
            <path
              d={areaPath}
              fill={rangeDetails ? 'rgba(203, 213, 225, 0.20)' : `url(#grad-base-${clipId})`}
              className="transition-all duration-150"
            />
          )}

          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={rangeDetails ? '#CBD5E1' : defaultStrokeColor}
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-colors duration-150"
            />
          )}

          {/* Active Range Segment Highlight (Mint Green > 0%, Coral Red < 0%, Gray = 0%) */}
          {rangeDetails && (
            <g>
              {/* Soft vertical zone tint */}
              <rect
                x={rangeDetails.startPt.x}
                y="0"
                width={Math.max(2, rangeDetails.endPt.x - rangeDetails.startPt.x)}
                height={height - padY}
                fill={rangeDetails.color}
                fillOpacity="0.07"
              />

              {/* Clipped colored area & curve */}
              <g clipPath={`url(#range-clip-${clipId})`}>
                {areaPath && <path d={areaPath} fill={`url(#grad-range-${clipId})`} />}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke={rangeDetails.color}
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </g>

              {/* Start boundary line & dot */}
              <line
                x1={rangeDetails.startPt.x}
                y1="0"
                x2={rangeDetails.startPt.x}
                y2={height}
                stroke={rangeDetails.color}
                strokeWidth="2"
                strokeDasharray="3 3"
              />
              <circle
                cx={rangeDetails.startPt.x}
                cy={rangeDetails.startPt.y}
                r="8"
                fill={rangeDetails.color}
                fillOpacity="0.25"
              />
              <circle
                cx={rangeDetails.startPt.x}
                cy={rangeDetails.startPt.y}
                r="5"
                fill="#FFFFFF"
                stroke={rangeDetails.color}
                strokeWidth="3"
              />

              {/* End boundary line & dot */}
              <line
                x1={rangeDetails.endPt.x}
                y1="0"
                x2={rangeDetails.endPt.x}
                y2={height}
                stroke={rangeDetails.color}
                strokeWidth="2"
                strokeDasharray="3 3"
              />
              <circle
                cx={rangeDetails.endPt.x}
                cy={rangeDetails.endPt.y}
                r="8"
                fill={rangeDetails.color}
                fillOpacity="0.25"
              />
              <circle
                cx={rangeDetails.endPt.x}
                cy={rangeDetails.endPt.y}
                r="5"
                fill="#FFFFFF"
                stroke={rangeDetails.color}
                strokeWidth="3"
              />
            </g>
          )}

          {/* Single-point Scrub pointer */}
          {!rangeDetails && activeCoord && (
            <g className="transition-all duration-75">
              <line
                x1={activeCoord.x}
                y1="0"
                x2={activeCoord.x}
                y2={height}
                stroke={defaultStrokeColor}
                strokeWidth="2"
                strokeDasharray="3 3"
              />
              <circle
                cx={activeCoord.x}
                cy={activeCoord.y}
                r="9"
                fill={defaultStrokeColor}
                fillOpacity="0.25"
              />
              <circle
                cx={activeCoord.x}
                cy={activeCoord.y}
                r="5"
                fill="#FFFFFF"
                stroke={defaultStrokeColor}
                strokeWidth="3"
              />
            </g>
          )}
        </svg>
      </div>

      {/* Date timeline labels */}
      <div className="flex justify-between items-center px-2 pt-2 text-[11px] font-extrabold text-kubo-muted">
        {dates.map((date, idx) => {
          const isHighlighted =
            scrubIndex === idx ||
            (rangeIndices !== null && (rangeIndices[0] === idx || rangeIndices[1] === idx));
          return (
            <span
              key={idx}
              className={`transition-colors duration-150 ${
                isHighlighted ? 'text-tiko-sky font-black scale-110' : ''
              }`}
            >
              {date}
            </span>
          );
        })}
      </div>
    </div>
  );
}
