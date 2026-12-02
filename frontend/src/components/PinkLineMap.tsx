import { useState } from 'react';
import { Maximize2, Minimize2, RotateCcw, ArrowRightLeft } from 'lucide-react';
import {
  ALL_STATIONS,
  AQUA_LINE_STATIONS,
  PINK_LINE_STATIONS,
  PURPLE_LINE_STATIONS,
  type JourneyAlternative,
  type MetroLineId,
  type StationRecord
} from '@metromitra/shared';
import { StatusBadge } from './StatusBadge';

interface PinkLineMapProps {
  highlightedJourney?: JourneyAlternative | null;
  selectedStationId?: string | null;
  onSelectStation?: (station: StationRecord) => void;
}

const LINE_COLORS: Record<MetroLineId, string> = {
  PINK_LINE_3: '#E83E8C',
  PURPLE_LINE_1: '#6F42C1',
  AQUA_LINE_2: '#20B8C5'
};

export function PinkLineMap({
  highlightedJourney,
  selectedStationId,
  onSelectStation
}: PinkLineMapProps) {
  const [zoom, setZoom] = useState(1);
  const [lineFilter, setLineFilter] = useState<'ALL' | MetroLineId>('ALL');
  const [localSelected, setLocalSelected] = useState<StationRecord | null>(null);

  const activeStation =
    ALL_STATIONS.find((s) => s.id === selectedStationId) ?? localSelected;

  const highlightedIds = new Set(
    highlightedJourney?.stations.map((s) => s.id) ?? []
  );

  const showLine = (lineId: MetroLineId) => lineFilter === 'ALL' || lineFilter === lineId;

  const handleSelect = (station: StationRecord) => {
    setLocalSelected(station);
    onSelectStation?.(station);
  };

  const renderStations = (stations: StationRecord[], lineId: MetroLineId) => {
    if (!showLine(lineId)) return null;
    const color = LINE_COLORS[lineId];

    return stations.map((station, idx) => {
      const isOrigin = highlightedJourney?.origin.id === station.id;
      const isDest = highlightedJourney?.destination.id === station.id;
      const isSelected = activeStation?.id === station.id;
      const isHighlighted = highlightedIds.has(station.id);
      const isPurple = lineId === 'PURPLE_LINE_1';
      const labelAbove = idx % 2 === 0;

      return (
        <g
          key={station.id}
          transform={`translate(${station.schematicPosition.x}, ${station.schematicPosition.y})`}
          onClick={() => handleSelect(station)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleSelect(station);
            }
          }}
          tabIndex={0}
          role="button"
          aria-label={`${station.name} - ${station.verificationStatus}`}
          className="cursor-pointer focus:outline-none"
        >
          <circle r="16" fill="transparent" />
          {(isOrigin || isDest || isSelected) && (
            <circle
              r="13"
              fill="none"
              stroke={isOrigin ? '#23865B' : isDest ? '#D64A4A' : '#142238'}
              strokeWidth="2.5"
            />
          )}
          <circle
            r={station.isInterchange ? 10 : isHighlighted ? 8 : 6}
            fill={
              isOrigin
                ? '#23865B'
                : isDest
                  ? '#D64A4A'
                  : station.isInterchange
                    ? '#142238'
                    : color
            }
            stroke="white"
            strokeWidth="2"
          />
          <text
            x={isPurple ? 14 : 0}
            y={isPurple ? 4 : labelAbove ? -13 : 19}
            textAnchor={isPurple ? 'start' : 'middle'}
            fontSize="9.5"
            fontWeight={isSelected || station.isInterchange ? '700' : '500'}
            fill="#182334"
            className="dark:fill-slate-200 select-none"
          >
            {station.name.length > 18 ? `${station.name.slice(0, 16)}…` : station.name}
          </text>
        </g>
      );
    });
  };

  return (
    <div className="rounded-xl border border-[var(--mm-border)] bg-[var(--mm-surface)] overflow-hidden">
      {/* Map Toolbar + Line Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--mm-border)] px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--mm-text)]">
            Pune Metro Unified Network Map (Lines 1, 2 &amp; 3)
          </h2>
          <p className="text-xs text-[var(--mm-text-secondary)]">
            Interactive 53-station corridor map with District Court 3-line interchange hub.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Metro line filter" className="flex flex-wrap gap-1">
            {(
              [
                { id: 'ALL', label: 'All Lines', color: '#142238' },
                { id: 'PURPLE_LINE_1', label: 'Purple (L1)', color: '#6F42C1' },
                { id: 'AQUA_LINE_2', label: 'Aqua (L2)', color: '#20B8C5' },
                { id: 'PINK_LINE_3', label: 'Pink (L3)', color: '#E83E8C' }
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLineFilter(item.id)}
                aria-pressed={lineFilter === item.id}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold border transition-colors ${
                  lineFilter === item.id
                    ? 'text-white border-transparent'
                    : 'border-[var(--mm-border)] text-[var(--mm-text)] hover:bg-[var(--mm-bg)]'
                }`}
                style={lineFilter === item.id ? { backgroundColor: item.color } : undefined}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
              aria-label="Zoom out map"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--mm-border)] hover:bg-[var(--mm-bg)]"
            >
              <Minimize2 className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[42px] text-center text-xs font-medium">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              aria-label="Zoom in map"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--mm-border)] hover:bg-[var(--mm-bg)]"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset map zoom"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--mm-border)] px-2 text-xs font-medium hover:bg-[var(--mm-bg)]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* SVG Network Canvas */}
      <div className="overflow-x-auto bg-[#F7F8FA] dark:bg-[#0D1524] p-4">
        <div
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
          className="transition-transform duration-150"
        >
          <svg
            viewBox="0 0 1480 570"
            className="h-auto w-full min-w-[980px]"
            role="img"
            aria-label="Pune Metro unified 3-line network map covering Purple Line 1, Aqua Line 2, and Pink Line 3"
          >
            {/* Legend */}
            <g transform="translate(24, 18)">
              <rect
                x="0"
                y="0"
                width="540"
                height="40"
                rx="8"
                fill="white"
                fillOpacity="0.94"
                stroke="#E2E8F0"
              />
              <circle cx="22" cy="20" r="6" fill="#6F42C1" />
              <text x="34" y="24" fontSize="11" fill="#182334" fontWeight="600">
                Purple L1 (Operational)
              </text>
              <circle cx="182" cy="20" r="6" fill="#20B8C5" />
              <text x="194" y="24" fontSize="11" fill="#182334" fontWeight="600">
                Aqua L2 (Operational)
              </text>
              <circle cx="342" cy="20" r="6" fill="#E83E8C" />
              <text x="354" y="24" fontSize="11" fill="#182334" fontWeight="600">
                Pink L3 (PMRDA Planned)
              </text>
            </g>

            {/* Purple Line 1 Polyline */}
            {showLine('PURPLE_LINE_1') && (
              <polyline
                fill="none"
                stroke="#6F42C1"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeOpacity={highlightedJourney ? 0.35 : 0.9}
                points={PURPLE_LINE_STATIONS.map(
                  (s) => `${s.schematicPosition.x},${s.schematicPosition.y}`
                ).join(' ')}
              />
            )}

            {/* Aqua Line 2 Polyline */}
            {showLine('AQUA_LINE_2') && (
              <polyline
                fill="none"
                stroke="#20B8C5"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeOpacity={highlightedJourney ? 0.35 : 0.9}
                points={AQUA_LINE_STATIONS.map(
                  (s) => `${s.schematicPosition.x},${s.schematicPosition.y}`
                ).join(' ')}
              />
            )}

            {/* Pink Line 3 Polyline */}
            {showLine('PINK_LINE_3') && (
              <polyline
                fill="none"
                stroke="#E83E8C"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="8 4"
                strokeOpacity={highlightedJourney ? 0.35 : 0.9}
                points={PINK_LINE_STATIONS.map(
                  (s) => `${s.schematicPosition.x},${s.schematicPosition.y}`
                ).join(' ')}
              />
            )}

            {/* Highlighted Active Journey Path */}
            {highlightedJourney && highlightedJourney.stations.length > 1 && (
              <polyline
                fill="none"
                stroke="#142238"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={highlightedJourney.stations
                  .map((s) => `${s.schematicPosition.x},${s.schematicPosition.y}`)
                  .join(' ')}
              />
            )}

            {renderStations(PURPLE_LINE_STATIONS, 'PURPLE_LINE_1')}
            {renderStations(AQUA_LINE_STATIONS, 'AQUA_LINE_2')}
            {renderStations(PINK_LINE_STATIONS, 'PINK_LINE_3')}
          </svg>
        </div>
      </div>

      {/* Selected Station Info Panel */}
      {activeStation && (
        <div className="border-t border-[var(--mm-border)] bg-[var(--mm-surface)] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="rounded px-2 py-0.5 text-xs font-mono text-white"
                  style={{ backgroundColor: LINE_COLORS[activeStation.metroLineId] }}
                >
                  {activeStation.id}
                </span>
                <h3 className="text-base font-bold text-[var(--mm-text)]">
                  {activeStation.name}
                </h3>
                <StatusBadge status={activeStation.verificationStatus} />
              </div>
              <p className="mt-1 text-xs text-[var(--mm-text-secondary)]">
                मराठी: {activeStation.marathiName} · हिंदी: {activeStation.hindiName}
              </p>
              {activeStation.alternateNames.length > 0 && (
                <p className="mt-1 text-xs text-[var(--mm-text-secondary)]">
                  Also known as: {activeStation.alternateNames.join(', ')}
                </p>
              )}
              {activeStation.isInterchange && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#20B8C5]/10 px-2.5 py-1 text-xs font-medium text-[#0E7490] dark:text-[#20B8C5]">
                  <ArrowRightLeft className="h-3.5 w-3.5" />
                  Interchange Hub: {activeStation.interchangeLines.join(', ')}
                </p>
              )}
            </div>
            <div className="text-right text-xs text-[var(--mm-text-secondary)]">
              <p>Line: {activeStation.metroLineId}</p>
              <p>Source: {activeStation.dataSource}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
