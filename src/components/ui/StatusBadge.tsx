import type { MetricStatus } from '../../types/health';
import { STATUS_META } from '../../engine/healthRules';

interface StatusBadgeProps {
  status: MetricStatus;
  label?: string;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, label, size = 'sm' }: StatusBadgeProps) {
  const text = label ?? STATUS_META[status].label;

  const styleMap: Record<MetricStatus, React.CSSProperties> = {
    steady: {
      color: 'var(--status-steady-text)',
      backgroundColor: 'var(--status-steady-bg)',
      borderColor: 'var(--status-steady-border)',
    },
    attention: {
      color: 'var(--status-attention-text)',
      backgroundColor: 'var(--status-attention-bg)',
      borderColor: 'var(--status-attention-border)',
    },
    rest: {
      color: 'var(--status-rest-text)',
      backgroundColor: 'var(--status-rest-bg)',
      borderColor: 'var(--status-rest-border)',
    },
  };

  const dotColor: Record<MetricStatus, string> = {
    steady: 'var(--brand-pine)',
    attention: 'var(--accent-amber)',
    rest: 'var(--status-rest-text)',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${
        size === 'md' ? 'px-3 py-1 text-sm-ui' : 'px-2.5 py-0.5 text-xs-ui'
      }`}
      style={styleMap[status]}
    >
      <span
        className="h-2 w-2 rounded-full shrink-0"
        style={{ backgroundColor: dotColor[status] }}
        aria-hidden="true"
      />
      {text}
    </span>
  );
}
