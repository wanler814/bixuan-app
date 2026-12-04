import { Activity, ClipboardList, Home, TrendingUp } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';
import type { TabKey } from '../../types/health';

const NAV_ITEMS: Array<{
  key: TabKey;
  label: string;
  icon: typeof Home;
}> = [
  { key: 'home', label: '今日', icon: Home },
  { key: 'exercise', label: '运动', icon: Activity },
  { key: 'report', label: '报告', icon: ClipboardList },
  { key: 'history', label: '趋势', icon: TrendingUp },
];

export function BottomNav() {
  const { activeTab, setActiveTab } = useHealth();

  return (
    <nav
      aria-label="主功能"
      className="sticky bottom-0 z-20 border-t px-2 pt-2 pb-3"
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.96)',
        borderColor: 'var(--border-warm)',
      }}
    >
      <ul className="m-0 grid list-none grid-cols-4 gap-1 p-0" role="list">
        {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
          const isActive = activeTab === key;
          return (
            <li key={key}>
              <button
                type="button"
                onClick={() => setActiveTab(key)}
                aria-current={isActive ? 'page' : undefined}
                className="flex min-h-[54px] w-full flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 transition-colors"
                style={{
                  backgroundColor: isActive
                    ? 'var(--brand-pine-soft)'
                    : 'transparent',
                  color: isActive ? 'var(--brand-pine)' : 'var(--text-muted)',
                }}
              >
                <Icon
                  className="h-6 w-6"
                  strokeWidth={isActive ? 2.25 : 1.85}
                  aria-hidden="true"
                />
                <span
                  className={`text-xs-ui leading-none ${
                    isActive ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
