import type { VerificationStatus, CrowdDataClassification } from '@metromitra/shared';

const STATUS_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  OPERATIONAL_VERIFIED: {
    bg: 'bg-[#23865B]/15 border-[#23865B]/30',
    text: 'text-[#23865B]',
    label: 'Operational (Verified)'
  },
  PROJECT_PLANNED: {
    bg: 'bg-[#D99B35]/15 border-[#D99B35]/30',
    text: 'text-[#B7791F] dark:text-[#D99B35]',
    label: 'Project Planned'
  },
  NOT_OPERATIONAL: {
    bg: 'bg-[#D64A4A]/15 border-[#D64A4A]/30',
    text: 'text-[#D64A4A]',
    label: 'Not Operational'
  },
  SERVICE_STATUS_UNKNOWN: {
    bg: 'bg-[#718096]/15 border-[#718096]/30',
    text: 'text-[#4A5568] dark:text-[#A0AEC0]',
    label: 'Status Unknown'
  },
  DATA_UNAVAILABLE: {
    bg: 'bg-[#718096]/15 border-[#718096]/30',
    text: 'text-[#4A5568] dark:text-[#A0AEC0]',
    label: 'Data Unavailable'
  },
  SIMULATED_DEMO: {
    bg: 'bg-[#20B8C5]/15 border-[#20B8C5]/30',
    text: 'text-[#0E7490] dark:text-[#20B8C5]',
    label: 'Simulated Demo'
  },
  VERIFIED_HISTORICAL: {
    bg: 'bg-[#142238]/10 border-[#142238]/25 dark:bg-white/10',
    text: 'text-[#142238] dark:text-[#E2E8F0]',
    label: 'Verified Historical'
  },
  VERIFIED_LIVE: {
    bg: 'bg-[#23865B]/15 border-[#23865B]/30',
    text: 'text-[#23865B]',
    label: 'Verified Live'
  }
};

export function StatusBadge({
  status
}: {
  status: VerificationStatus | CrowdDataClassification | string;
}) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.DATA_UNAVAILABLE!;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${style.bg} ${style.text}`}
    >
      {style.label}
    </span>
  );
}
