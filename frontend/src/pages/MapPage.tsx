import { useState } from 'react';
import { PinkLineMap } from '../components/PinkLineMap';
import { useApp } from '../context/AppContext';
import type { StationRecord } from '@metromitra/shared';

export default function MapPage() {
  const { activeJourney } = useApp();
  const [selectedStation, setSelectedStation] = useState<StationRecord | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Interactive Pink Line Map</h1>
          <p className="text-sm text-[var(--mm-text-secondary)]">
            Click or press Enter on any station marker to inspect provenance, Marathi/Hindi names,
            and interchange status.
          </p>
        </div>
        {activeJourney && (
          <div className="rounded-lg bg-[#E83E8C]/10 px-3 py-1.5 text-xs font-semibold text-[#E83E8C]">
            Highlighting: {activeJourney.origin.name} → {activeJourney.destination.name}
          </div>
        )}
      </div>

      <PinkLineMap
        highlightedJourney={activeJourney}
        selectedStationId={selectedStation?.id}
        onSelectStation={setSelectedStation}
      />
    </div>
  );
}
