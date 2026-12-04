import { useMemo, useState } from 'react';
import { Calendar, PlusCircle } from 'lucide-react';
import { TrendChart } from '../components/charts/TrendChart';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useHealth } from '../context/HealthContext';
import {
  CONTEXT_TAG_META,
  evaluateBloodPressure,
} from '../engine/healthRules';
import type { DataSource, MetricKey } from '../types/health';

const METRIC_TABS: Array<{ key: MetricKey; label: string }> = [
  { key: 'bloodPressure', label: '血压' },
  { key: 'sleep', label: '睡眠' },
  { key: 'steps', label: '步数' },
  { key: 'heartRate', label: '心率' },
  { key: 'weight', label: '体重' },
];

const SOURCE_LABEL: Record<DataSource, string> = {
  device: '设备同步',
  voice: '语音录入',
  camera: '拍照识别',
  manual: '手动微调',
};

export function HistoryPage() {
  const { records, openEntryPage } = useHealth();
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('bloodPressure');
  const [rangeDays, setRangeDays] = useState<7 | 30>(7);

  // 取最近 N 天并转为时间升序供折线图绘制
  const chartRecords = useMemo(() => {
    return records.slice(0, rangeDays).slice().reverse();
  }, [records, rangeDays]);

  // 确定性计算区间均值与一句话温和趋势小结
  const trendSummary = useMemo(() => {
    const slice = records.slice(0, rangeDays);
    if (slice.length === 0) return '';

    if (selectedMetric === 'bloodPressure') {
      const avgSys = Math.round(
        slice.reduce((s, r) => s + r.systolic, 0) / slice.length
      );
      const avgDia = Math.round(
        slice.reduce((s, r) => s + r.diastolic, 0) / slice.length
      );
      return `近 ${slice.length} 天平均血压 ${avgSys}/${avgDia} mmHg，整体波动温和可控。`;
    }
    if (selectedMetric === 'sleep') {
      const avg = (
        slice.reduce((s, r) => s + r.sleepHours, 0) / slice.length
      ).toFixed(1);
      return `近 ${slice.length} 天平均每晚睡 ${avg} 小时，规律就寝对精力恢复帮助明显。`;
    }
    if (selectedMetric === 'steps') {
      const avg = Math.round(
        slice.reduce((s, r) => s + r.steps, 0) / slice.length
      );
      return `近 ${slice.length} 天日均步行 ${avg.toLocaleString('zh-CN')} 步，保持稳步日常活动。`;
    }
    if (selectedMetric === 'heartRate') {
      const avg = Math.round(
        slice.reduce((s, r) => s + r.heartRate, 0) / slice.length
      );
      return `近 ${slice.length} 天平均静息心率 ${avg} 次/分，心律节律较为沉稳。`;
    }
    const avgW = (
      slice.reduce((s, r) => s + r.weight, 0) / slice.length
    ).toFixed(1);
    return `近 ${slice.length} 天平均体重 ${avgW} kg，长期保持在稳定舒适带内。`;
  }, [records, rangeDays, selectedMetric]);

  return (
    <div className="space-y-4 px-4 pt-4 pb-8">
      {/* 1. 趋势图表总卡片 */}
      <section aria-labelledby="trend-chart-heading" className="card-warm space-y-4 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="trend-chart-heading"
            className="font-serif-brand text-lg-ui font-semibold"
          >
            指标变化趋势
          </h2>

          {/* 7天 / 30天切换 */}
          <div
            className="inline-flex rounded-xl p-1"
            style={{ backgroundColor: 'var(--bg-paper)' }}
            role="group"
            aria-label="趋势时间范围"
          >
            {([7, 30] as const).map((days) => {
              const active = rangeDays === days;
              return (
                <button
                  key={days}
                  type="button"
                  onClick={() => setRangeDays(days)}
                  aria-pressed={active}
                  className="min-h-[36px] rounded-lg px-3 text-xs-ui font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--brand-pine)' : 'transparent',
                    color: active ? '#FFFFFF' : 'var(--text-secondary)',
                  }}
                >
                  近 {days} 天
                </button>
              );
            })}
          </div>
        </div>

        {/* 指标切换胶囊 */}
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="选择查看的健康指标"
        >
          {METRIC_TABS.map(({ key, label }) => {
            const active = selectedMetric === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedMetric(key)}
                aria-pressed={active}
                className="min-h-[42px] rounded-full border px-3.5 text-sm-ui font-medium transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--brand-pine-soft)'
                    : 'var(--bg-card)',
                  borderColor: active
                    ? 'var(--brand-pine)'
                    : 'var(--border-warm)',
                  color: active ? 'var(--brand-pine)' : 'var(--text-secondary)',
                }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 一句话温和趋势小结 */}
        <p
          className="m-0 text-sm-ui leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          {trendSummary}
        </p>

        {/* 自研大字 SVG 折线图 */}
        <TrendChart records={chartRecords} metric={selectedMetric} />
      </section>

      {/* 2. 近期历史记录列表 */}
      <section aria-labelledby="history-list-heading" className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2
            id="history-list-heading"
            className="font-serif-brand text-lg-ui font-semibold"
          >
            近期健康记录
          </h2>
          <button
            type="button"
            onClick={openEntryPage}
            className="inline-flex min-h-[40px] items-center gap-1 text-xs-ui font-semibold"
            style={{ color: 'var(--brand-pine)' }}
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>补录/更新今日</span>
          </button>
        </div>

        <ul className="m-0 list-none space-y-2.5 p-0" role="list">
          {records.slice(0, 10).map((rec, idx) => {
            const bpStatus = evaluateBloodPressure(rec.systolic, rec.diastolic);
            return (
              <li key={rec.id} className="card-warm space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Calendar
                      className="h-4 w-4 shrink-0"
                      style={{ color: 'var(--brand-pine)' }}
                      aria-hidden="true"
                    />
                    <span className="text-base-ui font-semibold tabular-nums">
                      {idx === 0 ? `${rec.date}（今日）` : rec.date}
                    </span>
                    <span
                      className="rounded-md px-2 py-0.5 text-[12px]"
                      style={{
                        backgroundColor: 'var(--bg-paper)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {SOURCE_LABEL[rec.source]}
                    </span>
                  </div>
                  <StatusBadge status={bpStatus.status} label={bpStatus.statusLabel} />
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl p-2.5 text-center" style={{ backgroundColor: 'var(--bg-paper)' }}>
                  <div>
                    <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      血压
                    </div>
                    <div className="text-sm-ui font-bold tabular-nums">
                      {rec.systolic}/{rec.diastolic}
                    </div>
                  </div>
                  <div>
                    <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      睡眠 / 心率
                    </div>
                    <div className="text-sm-ui font-bold tabular-nums">
                      {rec.sleepHours}h · {rec.heartRate}
                    </div>
                  </div>
                  <div>
                    <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      步数 / 体重
                    </div>
                    <div className="text-sm-ui font-bold tabular-nums">
                      {(rec.steps / 1000).toFixed(1)}k · {rec.weight}
                    </div>
                  </div>
                </div>

                {rec.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {rec.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border px-2.5 py-0.5 text-[12px]"
                        style={{
                          borderColor: 'var(--border-warm)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {CONTEXT_TAG_META[tag].shortLabel}
                      </span>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
