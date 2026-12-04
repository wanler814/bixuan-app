import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Clock,
  Leaf,
  Play,
  PlusCircle,
  RefreshCw,
  Sparkles,
  Watch,
} from 'lucide-react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useHealth } from '../context/HealthContext';
import {
  CONTEXT_TAG_META,
  USER_PROFILE,
  computeSteadyDays,
} from '../engine/healthRules';

export function HomePage() {
  const {
    latestRecord,
    records,
    report,
    activeTimeSlot,
    constitutionId,
    openEntryPage,
    openProfileDialog,
    openGuidedPlan,
    setActiveTab,
  } = useHealth();

  const [swapIdx, setSwapIdx] = useState(0);

  // 当时辰、体质或今日体征变化时，自动归位到规则引擎推荐的首选法
  useEffect(() => {
    setSwapIdx(0);
  }, [activeTimeSlot, constitutionId, latestRecord.id]);

  const candidates = report.homeSwapCandidates;
  const featured = candidates[swapIdx % candidates.length] ?? report.featuredExercise;
  const steadyDays = computeSteadyDays(records);
  const bpEval = report.evaluations[0];
  const otherEvals = report.evaluations.slice(1);

  const handleSwapMethod = () => {
    setSwapIdx((i) => (i + 1) % candidates.length);
  };

  return (
    <div className="space-y-4 px-4 pt-3 pb-7">
      {/* 极轻顶部称呼与私人中医体质入口 */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-base-ui font-medium" style={{ color: 'var(--text-secondary)' }}>
          {report.timeSlot.greeting}，{USER_PROFILE.name}
        </span>
        <button
          type="button"
          onClick={openProfileDialog}
          className="inline-flex min-h-[38px] items-center gap-1 rounded-full border px-3 py-1 text-xs-ui font-medium transition-colors hover:border-[#234B3E]"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-warm)',
            color: 'var(--brand-pine)',
          }}
        >
          <Leaf className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{report.constitution.shortTag}</span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
        </button>
      </div>

      {/* 区块 1：首屏视觉主角——「此刻时辰 · 私人调养一纸笺」（支持轻点「换一法」轮换流派） */}
      <section
        aria-label="此刻专属调养建议"
        className="card-warm relative overflow-hidden p-5"
      >
        <img
          src="/assets/hero-ink-pine.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.88) 56%, rgba(255,255,255,0.18) 100%)',
          }}
        />

        <div className="relative z-10 space-y-3.5">
          {/* 时辰 + 整体温和状态 + 轻巧「换一法」 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs-ui font-semibold"
              style={{
                backgroundColor: 'var(--brand-pine-soft)',
                color: 'var(--brand-pine)',
              }}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {report.timeSlot.shichen}
            </span>

            <div className="flex items-center gap-1.5">
              <StatusBadge
                status={report.overallStatus}
                label={`今日${report.overallLabel}`}
              />
              <button
                type="button"
                onClick={handleSwapMethod}
                aria-label="换一种中医调养方式"
                className="inline-flex min-h-[32px] items-center gap-1 rounded-full border bg-white/90 px-2.5 py-0.5 text-xs-ui font-medium transition-colors hover:border-[#234B3E]"
                style={{
                  borderColor: 'var(--border-warm)',
                  color: 'var(--brand-pine)',
                }}
              >
                <RefreshCw className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>换一法</span>
              </button>
            </div>
          </div>

          {/* 此刻最对症的中医调养法 */}
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs-ui font-medium" style={{ color: 'var(--accent-amber)' }}>
              <span>{featured.categoryLabel}</span>
              <span>·</span>
              <span>{featured.orderLabel}</span>
              <span>·</span>
              <span>{featured.durationMinutes} 分钟</span>
            </div>
            <h2 className="font-serif-brand mt-1 text-2xl-ui font-semibold tracking-wide">
              {featured.title}
            </h2>
            <p
              className="mt-1 mb-0 text-sm-ui leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {featured.benefit}
            </p>
          </div>

          {/* 透明专属匹配依据 */}
          <div
            className="rounded-2xl border px-3.5 py-2.5"
            style={{
              backgroundColor: 'rgba(247, 244, 237, 0.92)',
              borderColor: 'var(--border-warm)',
            }}
          >
            <div
              className="mb-1 flex items-center justify-between gap-2 text-xs-ui font-semibold"
              style={{ color: 'var(--brand-pine)' }}
            >
              <span className="flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>为您匹配依据</span>
              </span>
              <span className="font-normal tabular-nums" style={{ color: 'var(--text-muted)' }}>
                {(swapIdx % candidates.length) + 1} / {candidates.length} 法
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {featured.matchReasons.map((reason) => (
                <span
                  key={reason}
                  className="rounded-lg bg-white px-2 py-0.5 text-xs-ui"
                  style={{
                    color: 'var(--text-ink)',
                    border: '1px solid var(--border-warm)',
                  }}
                >
                  {reason}
                </span>
              ))}
            </div>
          </div>

          {/* 直接跟练或看完整调养笺 */}
          <div className="grid grid-cols-5 gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={() => openGuidedPlan(featured)}
              className="col-span-3 flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl text-base-ui font-semibold text-white shadow-sm transition-colors"
              style={{ backgroundColor: 'var(--brand-pine)' }}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>马上跟着做</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('report')}
              className="col-span-2 flex min-h-[50px] items-center justify-center gap-1 rounded-2xl border text-sm-ui font-semibold transition-colors"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.92)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-ink)',
              }}
            >
              <span>调养笺</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 区块 2：极致精简——一体化「今日 5 项体征速览卡」 */}
      <section aria-labelledby="home-vitals-heading" className="card-warm overflow-hidden">
        <div
          className="flex items-center justify-between border-b px-4 py-3"
          style={{ borderColor: 'var(--border-warm)' }}
        >
          <div className="flex items-baseline gap-2">
            <h2
              id="home-vitals-heading"
              className="font-serif-brand text-lg-ui font-semibold"
            >
              今日体征
            </h2>
            <span className="text-xs-ui" style={{ color: 'var(--text-muted)' }}>
              {latestRecord.recordedAt} · 近 7 天稳健 {steadyDays} 天
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className="inline-flex min-h-[36px] items-center gap-0.5 text-xs-ui font-semibold"
            style={{ color: 'var(--brand-pine)' }}
          >
            <span>趋势</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 血压置顶清晰行 */}
        <button
          type="button"
          onClick={() => setActiveTab('report')}
          className="flex w-full items-center justify-between border-b px-4 py-3.5 text-left transition-colors hover:bg-[#FAF8F3]"
          style={{ borderColor: 'var(--border-warm)' }}
        >
          <div>
            <div className="text-xs-ui" style={{ color: 'var(--text-muted)' }}>
              血压（{bpEval.referenceRange}）
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-num-ui font-bold">{bpEval.valueText}</span>
              <span className="text-xs-ui" style={{ color: 'var(--text-muted)' }}>
                {bpEval.unit}
              </span>
            </div>
          </div>
          <StatusBadge status={bpEval.status} label={bpEval.statusLabel} size="md" />
        </button>

        {/* 其余 4 项紧凑 2x2 格 */}
        <div className="grid grid-cols-2 divide-x divide-y divide-[#ECE6D8]">
          {otherEvals.map((item) => {
            const dotColor =
              item.status === 'steady'
                ? 'var(--brand-pine)'
                : item.status === 'attention'
                  ? 'var(--accent-amber)'
                  : 'var(--status-rest-text)';
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab('history')}
                className="flex flex-col justify-between px-4 py-3 text-left transition-colors hover:bg-[#FAF8F3]"
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="text-xs-ui"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {item.label}
                  </span>
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: dotColor }}
                    title={item.statusLabel}
                    aria-label={`${item.label}${item.statusLabel}`}
                  />
                </div>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-xl-ui font-bold tabular-nums">
                    {item.valueText}
                  </span>
                  <span
                    className="text-xs-ui"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {item.unit}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {latestRecord.tags.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-1.5 border-t px-4 py-2.5"
            style={{
              borderColor: 'var(--border-warm)',
              backgroundColor: 'var(--bg-paper)',
            }}
          >
            <span className="text-xs-ui" style={{ color: 'var(--text-muted)' }}>
              今日情景：
            </span>
            {latestRecord.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-white px-2.5 py-0.5 text-xs-ui font-medium"
                style={{
                  color: 'var(--brand-pine)',
                  border: '1px solid var(--border-warm)',
                }}
              >
                {CONTEXT_TAG_META[tag].shortLabel}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* 区块 3：底栏一枚温润清晰的「记录今日数据 / 同步设备」入口 */}
      <button
        type="button"
        onClick={openEntryPage}
        className="card-warm flex min-h-[62px] w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:border-[#234B3E]"
        style={{
          backgroundColor: 'var(--brand-pine-soft)',
          borderColor: 'var(--brand-pine-border)',
        }}
      >
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
            style={{ backgroundColor: 'var(--brand-pine)' }}
          >
            <PlusCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div
              className="text-base-ui font-semibold leading-tight"
              style={{ color: 'var(--brand-pine)' }}
            >
              记录今日数据 / 同步设备
            </div>
            <div
              className="mt-0.5 flex items-center gap-1 text-xs-ui"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Watch className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>手表同步 · 语音 · 拍血压计</span>
            </div>
          </div>
        </div>
        <ChevronRight
          className="h-5 w-5 shrink-0"
          style={{ color: 'var(--brand-pine)' }}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
