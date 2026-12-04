import { Check, Leaf } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';
import { CONSTITUTION_PROFILES } from '../../engine/baduanjinLibrary';
import { USER_PROFILE } from '../../engine/healthRules';
import type { ConstitutionId } from '../../types/health';
import { AccessibleDialog } from './AccessibleDialog';

const ORDER: ConstitutionId[] = [
  'yin_deficiency',
  'spleen_weak',
  'qi_stagnation',
  'balanced',
];

export function ProfileConstitutionDialog() {
  const {
    isProfileOpen,
    closeProfileDialog,
    constitutionId,
    setConstitutionId,
  } = useHealth();

  return (
    <AccessibleDialog
      open={isProfileOpen}
      onClose={closeProfileDialog}
      title="私人中医体质档案"
    >
      <div className="space-y-3.5">
        <p className="m-0 text-sm-ui leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {USER_PROFILE.name}（{USER_PROFILE.age} 岁 · {USER_PROFILE.tcmHabit}）。选择贴近您近期的体质特征，八段锦单式、穴位与茶饮将实时为您定制：
        </p>

        <div className="space-y-2.5">
          {ORDER.map((id) => {
            const profile = CONSTITUTION_PROFILES[id];
            const active = constitutionId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setConstitutionId(id)}
                aria-pressed={active}
                className="w-full rounded-2xl border p-3.5 text-left transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--brand-pine-soft)'
                    : 'var(--bg-card)',
                  borderColor: active
                    ? 'var(--brand-pine)'
                    : 'var(--border-warm)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="flex items-center gap-1.5 text-base-ui font-semibold"
                    style={{
                      color: active ? 'var(--brand-pine)' : 'var(--text-ink)',
                    }}
                  >
                    <Leaf className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {profile.name}
                  </span>
                  {active && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs-ui font-semibold text-white"
                      style={{ backgroundColor: 'var(--brand-pine)' }}
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      当前
                    </span>
                  )}
                </div>
                <p
                  className="mt-1 mb-0 text-xs-ui leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {profile.traits}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </AccessibleDialog>
  );
}
