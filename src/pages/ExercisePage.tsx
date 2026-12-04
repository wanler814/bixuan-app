import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Footprints,
  Hand,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useHealth } from '../context/HealthContext';
import { WELLNESS_CATEGORY_META } from '../engine/baduanjinLibrary';
import type { WellnessCategory } from '../types/health';

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

type FilterKey = 'recommended' | WellnessCategory;

const FILTER_TABS: Array<{ key: FilterKey; label: string }> = [
  { key: 'recommended', label: '为您推荐' },
  { key: 'daoyin', label: '传统导引' },
  { key: 'breath', label: '六字诀吐纳' },
  { key: 'selfcare', label: '随手微保健' },
];

export function ExercisePage() {
  const {
    report,
    latestRecord,
    exerciseLogs,
    todayExerciseMinutes,
    openGuidedPlan,
    logExerciseComplete,
  } = useHealth();

  const [activeFilter, setActiveFilter] = useState<FilterKey>('recommended');

  const progressPct = Math.min(
    100,
    Math.round((todayExerciseMinutes / report.dailyExerciseTargetMinutes) * 100)
  );

  const completedPlanIds = new Set(exerciseLogs.map((l) => l.planId));
  const featuredPlan = report.featuredExercise;
  const selfCarePair = report.featuredSelfCare;
  const acupoint = report.acupointGuide;
  const acupointDone = completedPlanIds.has(acupoint.id);

  // 默认“为您推荐”下的跨流派备选（排除已展示的主推与配伍微保健）
  const backupPlans = report.homeSwapCandidates.filter(
    (p) => p.id !== featuredPlan.id && p.id !== selfCarePair.id
  );

  const filteredCategoryPlans =
    activeFilter === 'recommended'
      ? []
      : report.allSafePlans.filter((p) => p.category === activeFilter);

  return (
    <div className="space-y-4 px-4 pt-3 pb-8">
      {/* 1. 精简今日调养进度条 */}
      <section aria-label="今日调养与步数追踪" className="card-warm space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-xs-ui" style={{ color: 'var(--text-muted)' }}>
              今日舒缓调养进度
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span
                className="text-num-ui font-bold"
                style={{ color: 'var(--brand-pine)' }}
              >
                {todayExerciseMinutes}
              </span>
              <span className="text-sm-ui" style={{ color: 'var(--text-secondary)' }}>
                / {report.dailyExerciseTargetMinutes} 分钟
              </span>
            </div>
          </div>

          <div
            className="rounded-xl px-3 py-1.5 text-right"
            style={{ backgroundColor: 'var(--bg-paper)' }}
          >
            <div
              className="flex items-center justify-end gap-1 text-[12px]"
              style={{ color: 'var(--text-muted)' }}
            >
              <Footprints className="h-3.5 w-3.5" aria-hidden="true" />
              <span>今日步数</span>
            </div>
            <div className="text-base-ui font-bold tabular-nums">
              {latestRecord.steps.toLocaleString('zh-CN')}
            </div>
          </div>
        </div>

        <div
          className="h-2.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="今日舒缓调养完成进度"
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: 'var(--brand-pine)',
            }}
          />
        </div>

        <div className="grid grid-cols-7 gap-1 pt-0.5 text-center">
          {WEEKDAYS.map((day, idx) => {
            const done = idx < 5 || (idx === 6 && todayExerciseMinutes > 0);
            const isToday = idx === 6;
            return (
              <div key={day} className="flex flex-col items-center gap-0.5">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-full text-xs-ui font-semibold"
                  style={{
                    backgroundColor: done ? 'var(--brand-pine)' : 'var(--bg-paper)',
                    color: done ? '#FFFFFF' : 'var(--text-muted)',
                    border: isToday
                      ? '2px solid var(--accent-amber)'
                      : '1px solid var(--border-warm)',
                  }}
                >
                  {done ? '✓' : day}
                </span>
                <span
                  className="text-[11px]"
                  style={{ color: isToday ? 'var(--brand-pine)' : 'var(--text-muted)' }}
                >
                  {isToday ? '今日' : day}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 安全保护降级提示 */}
      {report.exerciseNotice && (
        <div
          className="flex items-start gap-2 rounded-2xl border p-3.5 text-xs-ui leading-relaxed"
          style={{
            backgroundColor: 'var(--status-attention-bg)',
            borderColor: 'var(--status-attention-border)',
            color: 'var(--status-attention-text)',
          }}
        >
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p className="m-0">{report.exerciseNotice}</p>
        </div>
      )}

      {/* 2. 四枚清爽流派胶囊（平时看精选，想看全时按流派一键探索） */}
      <div
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="中医调养流派筛选"
      >
        {FILTER_TABS.map(({ key, label }) => {
          const active = activeFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveFilter(key)}
              aria-pressed={active}
              className="min-h-[40px] rounded-full border px-3.5 text-xs-ui font-semibold transition-colors"
              style={{
                backgroundColor: active ? 'var(--brand-pine)' : 'var(--bg-card)',
                borderColor: active ? 'var(--brand-pine)' : 'var(--border-warm)',
                color: active ? '#FFFFFF' : 'var(--text-secondary)',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* 视图 A：默认「为您推荐」—— 一动一静黄金配伍 + 1 分钟穴位 */}
      {activeFilter === 'recommended' ? (
        <>
          {/* 主角卡：此刻首选主法 */}
          <section
            aria-labelledby="featured-move-heading"
            className="card-warm space-y-3 p-5"
            style={{ borderColor: 'var(--brand-pine-border)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs-ui font-semibold"
                style={{
                  backgroundColor: 'var(--brand-pine-soft)',
                  color: 'var(--brand-pine)',
                }}
              >
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {report.timeSlot.shichen} · 今日主法
              </span>
              {completedPlanIds.has(featuredPlan.id) && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs-ui font-semibold"
                  style={{
                    backgroundColor: 'var(--status-steady-bg)',
                    color: 'var(--status-steady-text)',
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  已练
                </span>
              )}
            </div>

            <div>
              <div className="text-xs-ui" style={{ color: 'var(--accent-amber)' }}>
                {featuredPlan.categoryLabel} · {featuredPlan.orderLabel} ·{' '}
                {featuredPlan.durationMinutes} 分钟
              </div>
              <h2
                id="featured-move-heading"
                className="font-serif-brand mt-0.5 text-xl-ui font-semibold"
              >
                {featuredPlan.title}
              </h2>
              <p className="mt-1 mb-0 text-sm-ui" style={{ color: 'var(--text-secondary)' }}>
                口诀：{featuredPlan.mantra}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {featuredPlan.matchReasons.map((reason) => (
                <span
                  key={reason}
                  className="rounded-lg px-2.5 py-1 text-xs-ui"
                  style={{
                    backgroundColor: 'var(--bg-paper)',
                    color: 'var(--text-ink)',
                  }}
                >
                  {reason}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => openGuidedPlan(featuredPlan)}
                className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl text-sm-ui font-semibold text-white"
                style={{ backgroundColor: 'var(--brand-pine)' }}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>
                  {featuredPlan.category === 'breath'
                    ? '吐纳跟练'
                    : featuredPlan.category === 'selfcare'
                      ? '节拍跟做'
                      : '呼吸跟练'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  logExerciseComplete(
                    featuredPlan.id,
                    featuredPlan.title,
                    featuredPlan.durationMinutes
                  )
                }
                className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border text-sm-ui font-semibold"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-ink)',
                }}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>直接打卡</span>
              </button>
            </div>
          </section>

          {/* 静养配伍卡：1 项随手微保健（干梳头 / 鸣天鼓 / 拍八虚 / 摩腹） */}
          {selfCarePair && selfCarePair.id !== featuredPlan.id && (
            <section
              aria-labelledby="selfcare-pair-heading"
              className="card-warm space-y-2.5 p-4"
              style={{ backgroundColor: '#FBF9F4' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs-ui font-semibold"
                  style={{
                    backgroundColor: 'var(--status-attention-bg)',
                    color: 'var(--status-attention-text)',
                  }}
                >
                  一静配伍 · {selfCarePair.orderLabel}
                </span>
                <span className="text-xs-ui" style={{ color: 'var(--text-muted)' }}>
                  {selfCarePair.durationMinutes} 分钟
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <h2
                    id="selfcare-pair-heading"
                    className="font-serif-brand text-lg-ui font-semibold"
                  >
                    {selfCarePair.title}
                  </h2>
                  <p className="m-0 text-xs-ui leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {selfCarePair.benefit}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openGuidedPlan(selfCarePair)}
                  className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl px-3.5 text-sm-ui font-semibold text-white"
                  style={{ backgroundColor: 'var(--brand-pine)' }}
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>跟做</span>
                </button>
              </div>
            </section>
          )}

          {/* 1 分钟办公/睡前穴位微调 */}
          <section
            aria-labelledby="acupoint-heading"
            className="card-warm space-y-2 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Hand className="h-4 w-4" style={{ color: 'var(--accent-amber)' }} aria-hidden="true" />
                <h2
                  id="acupoint-heading"
                  className="font-serif-brand text-base-ui font-semibold"
                >
                  1 分钟穴位按揉 · {acupoint.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  logExerciseComplete(acupoint.id, acupoint.name, acupoint.durationMinutes)
                }
                className="min-h-[36px] rounded-xl border px-3 text-xs-ui font-semibold"
                style={{
                  backgroundColor: acupointDone
                    ? 'var(--status-steady-bg)'
                    : 'var(--bg-paper)',
                  borderColor: acupointDone
                    ? 'var(--status-steady-border)'
                    : 'var(--border-warm)',
                  color: acupointDone ? 'var(--status-steady-text)' : 'var(--brand-pine)',
                }}
              >
                {acupointDone ? '已按揉 ✓' : '打卡'}
              </button>
            </div>
            <p className="m-0 text-xs-ui" style={{ color: 'var(--brand-pine)' }}>
              {acupoint.matchReason}
            </p>
            <p className="m-0 text-xs-ui leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {acupoint.location}。{acupoint.method}。
            </p>
          </section>

          {/* 跨流派备选 */}
          {backupPlans.length > 0 && (
            <section aria-labelledby="backup-moves-heading" className="space-y-2.5">
              <h2
                id="backup-moves-heading"
                className="font-serif-brand px-1 text-base-ui font-semibold"
              >
                更多对症备选
              </h2>
              <ul className="m-0 list-none space-y-2.5 p-0" role="list">
                {backupPlans.map((plan) => (
                  <li
                    key={plan.id}
                    className="card-warm flex items-center justify-between gap-3 p-4"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="text-xs-ui" style={{ color: 'var(--accent-amber)' }}>
                        {plan.categoryLabel} · {plan.orderLabel} · {plan.durationMinutes} 分钟
                      </div>
                      <div className="font-serif-brand text-base-ui font-semibold">
                        {plan.title}
                      </div>
                      <div className="text-xs-ui" style={{ color: 'var(--text-secondary)' }}>
                        {plan.reasonTag} · {plan.subtitle}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openGuidedPlan(plan)}
                      className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl px-3.5 text-sm-ui font-semibold text-white"
                      style={{ backgroundColor: 'var(--brand-pine)' }}
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>跟练</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      ) : (
        /* 视图 B：按流派浏览全部经过安全筛选的调养法 */
        <section aria-label="按流派浏览中医调养法" className="space-y-3">
          <div className="px-1">
            <h2 className="font-serif-brand text-base-ui font-semibold">
              {WELLNESS_CATEGORY_META[activeFilter].label}
            </h2>
            <p className="mt-0.5 mb-0 text-xs-ui" style={{ color: 'var(--text-muted)' }}>
              {WELLNESS_CATEGORY_META[activeFilter].shortDesc}（已按今日体征自动排序并筛除禁忌项）
            </p>
          </div>

          <ul className="m-0 list-none space-y-2.5 p-0" role="list">
            {filteredCategoryPlans.map((plan) => {
              const isDone = completedPlanIds.has(plan.id);
              return (
                <li
                  key={plan.id}
                  className="card-warm flex items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs-ui">
                      <span style={{ color: 'var(--accent-amber)' }}>
                        {plan.orderLabel}
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        · {plan.durationMinutes} 分钟 · {plan.intensity}
                      </span>
                      {isDone && (
                        <span
                          className="font-semibold"
                          style={{ color: 'var(--brand-pine)' }}
                        >
                          · 已练
                        </span>
                      )}
                    </div>
                    <div className="font-serif-brand text-base-ui font-semibold">
                      {plan.title}
                    </div>
                    <div
                      className="text-xs-ui leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {plan.subtitle}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openGuidedPlan(plan)}
                    className="flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl px-3.5 text-sm-ui font-semibold text-white"
                    style={{ backgroundColor: 'var(--brand-pine)' }}
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>跟练</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* 今日打卡记录 */}
      {exerciseLogs.length > 0 && (
        <section aria-labelledby="exercise-log-heading" className="space-y-2">
          <h2
            id="exercise-log-heading"
            className="font-serif-brand px-1 text-base-ui font-semibold"
          >
            今日打卡记录
          </h2>
          <ul className="card-warm m-0 list-none divide-y divide-[#ECE6D8] p-0" role="list">
            {exerciseLogs.map((log, i) => (
              <li
                key={`${log.planId}-${i}`}
                className="flex items-center justify-between px-4 py-2.5 text-sm-ui"
              >
                <span className="flex items-center gap-1.5 font-medium">
                  <Sparkles
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: 'var(--brand-pine)' }}
                    aria-hidden="true"
                  />
                  {log.title}
                </span>
                <span
                  className="text-xs-ui tabular-nums"
                  style={{ color: 'var(--text-muted)' }}
                >
                  +{log.minutes} 分钟 · {log.completedAt}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
