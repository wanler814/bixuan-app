import { ArrowLeft, Type } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';

interface TopHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
}

export function TopHeader({
  title,
  subtitle,
  showBack = false,
  onBack,
}: TopHeaderProps) {
  const { fontScale, toggleFontScale } = useHealth();

  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b px-4 py-3 backdrop-blur-md"
      style={{
        backgroundColor: 'rgba(247, 244, 237, 0.94)',
        borderColor: 'var(--border-warm)',
      }}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {showBack && onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="返回上一页"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border transition-colors"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-warm)',
              color: 'var(--text-ink)',
            }}
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <h1 className="font-serif-brand truncate text-xl-ui font-semibold tracking-wide">
              {title}
            </h1>
            {subtitle && (
              <span
                className="truncate text-xs-ui"
                style={{ color: 'var(--text-muted)' }}
              >
                {subtitle}
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={toggleFontScale}
        aria-pressed={fontScale === 'large'}
        className="flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs-ui font-medium transition-colors"
        style={{
          backgroundColor:
            fontScale === 'large' ? 'var(--brand-pine)' : 'var(--bg-card)',
          borderColor:
            fontScale === 'large' ? 'var(--brand-pine)' : 'var(--border-warm)',
          color: fontScale === 'large' ? '#FFFFFF' : 'var(--text-ink)',
        }}
      >
        <Type className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{fontScale === 'large' ? '标准字' : '大字版'}</span>
      </button>
    </header>
  );
}
