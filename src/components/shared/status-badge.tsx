import { AlertTriangle, CheckCircle2, Clock, ExternalLink, LifeBuoy } from 'lucide-react';
import { STATUS_LABELS, type AnswerStatus } from '@/lib/landing-content';

const STATUS_STYLES: Record<AnswerStatus, { className: string; Icon: typeof CheckCircle2 }> = {
  VERIFIED: { className: 'bg-primary-soft text-primary border-primary/25', Icon: CheckCircle2 },
  STALE: { className: 'bg-warn-soft text-warn border-warn/30', Icon: Clock },
  CONFLICT: { className: 'bg-warn-soft text-warn border-warn/30', Icon: AlertTriangle },
  ESCALATED: { className: 'bg-gold-soft text-gold-ink border-gold/40', Icon: LifeBuoy },
};

export function StatusBadge({ status, className = '' }: { status: AnswerStatus; className?: string }) {
  const { className: tone, Icon } = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${tone} ${className}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}

interface SourceChipProps {
  source: string;
  updated: string;
  claim?: string;
  sourceLabel?: string;
  updatedLabel?: string;
}

export function SourceChip({ source, updated, claim, sourceLabel = 'Source', updatedLabel = 'Last updated' }: SourceChipProps) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-line bg-surface-muted px-3.5 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">{sourceLabel}</span>
        <ExternalLink className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
      </div>
      <span className="text-sm font-semibold text-foreground">
        {source}
        {claim ? <span className="text-warn">{` · ${claim}`}</span> : null}
      </span>
      <span className="text-xs text-muted">{`${updatedLabel}: ${updated}`}</span>
    </div>
  );
}
