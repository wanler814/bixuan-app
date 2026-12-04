import { useState } from 'react';
import type { HealthRecord, MetricKey } from '../../types/health';

interface TrendChartProps {
  records: HealthRecord[]; // 时间升序（旧 -> 新）
  metric: MetricKey;
}

interface MetricConfig {
  label: string;
  unit: string;
  minY: number;
  maxY: number;
  safeMin: number;
  safeMax: number;
  safeLabel: string;
  extract: (r: HealthRecord) => number;
}

const METRIC_CONFIGS: Record<Exclude<MetricKey, 'bloodPressure'>, MetricConfig> = {
  heartRate: {
    label: '静息心率',
    unit: '次/分',
    minY: 50,
    maxY: 100,
    safeMin: 55,
    safeMax: 80,
    safeLabel: '稳健区间 55–80',
    extract: (r) => r.heartRate,
  },
  sleep: {
    label: '昨晚睡眠',
    unit: '小时',
    minY: 4,
    maxY: 9,
    safeMin: 6.8,
    safeMax: 8.2,
    safeLabel: '建议区间 6.8–8.2h',
    extract: (r) => r.sleepHours,
  },
  steps: {
    label: '日均步数',
    unit: '步',
    minY: 2000,
    maxY: 10000,
    safeMin: 6000,
    safeMax: 10000,
    safeLabel: '达标区间 ≥ 6,000',
    extract: (r) => r.steps,
  },
  weight: {
    label: '晨起体重',
    unit: 'kg',
    minY: 67,
    maxY: 74,
    safeMin: 68.5,
    safeMax: 71.5,
    safeLabel: '平稳区间 68.5–71.5',
    extract: (r) => r.weight,
  },
};

function shortDate(dateStr: string): string {
  const parts = dateStr.split('-');
  return `${Number(parts[1])}/${Number(parts[2])}`;
}

export function TrendChart({ records, metric }: TrendChartProps) {
  const [selectedIdx, setSelectedIdx] = useState<number>(Math.max(0, records.length - 1));

  if (records.length === 0) {
    return null;
  }

  const safeIdx = Math.min(selectedIdx, records.length - 1);
  const activeRecord = records[safeIdx];

  const width = 344;
  const height = 196;
  const padLeft = 40;
  const padRight = 14;
  const padTop = 16;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const isBP = metric === 'bloodPressure';
  const cfg = isBP ? null : METRIC_CONFIGS[metric];

  const minY = isBP ? 60 : cfg!.minY;
  const maxY = isBP ? 155 : cfg!.maxY;
  const safeMin = isBP ? 65 : cfg!.safeMin;
  const safeMax = isBP ? 130 : cfg!.safeMax;

  const xOf = (idx: number) =>
    records.length === 1
      ? padLeft + plotW / 2
      : padLeft + (idx / (records.length - 1)) * plotW;

  const yOf = (val: number) => {
    const clamped = Math.max(minY, Math.min(maxY, val));
    const ratio = (clamped - minY) / (maxY - minY);
    return padTop + plotH * (1 - ratio);
  };

  const buildPath = (values: number[]) =>
    values
      .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xOf(i).toFixed(1)} ${yOf(v).toFixed(1)}`)
      .join(' ');

  const yTicks = isBP
    ? [70, 100, 130, 150]
    : [minY, Math.round((minY + maxY) / 2), maxY];

  const primaryValues = isBP
    ? records.map((r) => r.systolic)
    : records.map((r) => cfg!.extract(r));
  const secondaryValues = isBP ? records.map((r) => r.diastolic) : [];

  const primaryPath = buildPath(primaryValues);
  const secondaryPath = isBP ? buildPath(secondaryValues) : '';

  const safeRectY = yOf(safeMax);
  const safeRectH = Math.max(6, yOf(safeMin) - safeRectY);

  // X 轴仅展示首、中、尾 3 个清晰日期，避免长辈看花眼
  const labelIndices =
    records.length <= 3
      ? records.map((_, i) => i)
      : [0, Math.floor((records.length - 1) / 2), records.length - 1];

  const summaryText = isBP
    ? `${shortDate(activeRecord.date)}：收缩压 ${activeRecord.systolic} / 舒张压 ${activeRecord.diastolic} mmHg`
    : `${shortDate(activeRecord.date)}：${cfg!.label} ${
        metric === 'steps'
          ? activeRecord.steps.toLocaleString('zh-CN')
          : cfg!.extract(activeRecord)
      } ${cfg!.unit}`;

  return (
    <figure className="m-0 space-y-3">
      {/* 选中节点的大字读数提示条 */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5"
        style={{ backgroundColor: 'var(--bg-paper)' }}
      >
        <span className="text-sm-ui font-semibold tabular-nums" style={{ color: 'var(--brand-pine)' }}>
          {summaryText}
        </span>
        <span className="text-xs-ui" style={{ color: 'var(--text-muted)' }}>
          {isBP ? '绿带：理想参考区' : cfg!.safeLabel}
        </span>
      </div>

      <svg
        role="img"
        aria-label={`${isBP ? '血压' : cfg!.label}近${records.length}天趋势折线图，当前选中${summaryText}`}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full select-none overflow-visible"
      >
        {/* 稳健参考区间带 */}
        <rect
          x={padLeft}
          y={safeRectY}
          width={plotW}
          height={safeRectH}
          rx={6}
          fill="#E7F2EC"
          opacity={0.78}
        />

        {/* 水平参考网格线与 Y 轴刻度 */}
        {yTicks.map((tick) => {
          const y = yOf(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#E5DEC9"
                strokeDasharray="3 4"
                strokeWidth={1}
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#616E68"
                className="tabular-nums"
              >
                {metric === 'steps' ? `${(tick / 1000).toFixed(0)}k` : tick}
              </text>
            </g>
          );
        })}

        {/* 主折线（收缩压或单指标） */}
        <path
          d={primaryPath}
          fill="none"
          stroke="#234B3E"
          strokeWidth={2.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* 次折线（仅血压舒张压） */}
        {isBP && (
          <path
            d={secondaryPath}
            fill="none"
            stroke="#A87628"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* 选中日期垂直指引线 */}
        <line
          x1={xOf(safeIdx)}
          x2={xOf(safeIdx)}
          y1={padTop}
          y2={padTop + plotH}
          stroke="#A87628"
          strokeWidth={1.2}
          strokeDasharray="3 3"
          opacity={0.7}
        />

        {/* 可点击数据点（大隐形热区方便老人点选） */}
        {records.map((rec, idx) => {
          const cx = xOf(idx);
          const cy = yOf(primaryValues[idx]);
          const isSelected = idx === safeIdx;
          const showDot = records.length <= 10 || isSelected || idx === records.length - 1;

          return (
            <g
              key={rec.id}
              onClick={() => setSelectedIdx(idx)}
              style={{ cursor: 'pointer' }}
            >
              {/* 扩大触控命中区 */}
              <rect
                x={cx - 12}
                y={padTop}
                width={24}
                height={plotH}
                fill="transparent"
              />
              {showDot && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 6 : 3.8}
                  fill={isSelected ? '#234B3E' : '#FFFFFF'}
                  stroke="#234B3E"
                  strokeWidth={2.2}
                />
              )}
              {isBP && showDot && (
                <circle
                  cx={cx}
                  cy={yOf(secondaryValues[idx])}
                  r={isSelected ? 5.5 : 3.5}
                  fill={isSelected ? '#A87628' : '#FFFFFF'}
                  stroke="#A87628"
                  strokeWidth={2}
                />
              )}
            </g>
          );
        })}

        {/* X 轴稀疏日期标签 */}
        {labelIndices.map((idx) => (
          <text
            key={idx}
            x={xOf(idx)}
            y={height - 6}
            textAnchor={
              idx === 0 ? 'start' : idx === records.length - 1 ? 'end' : 'middle'
            }
            fontSize="11.5"
            fill="#56635D"
            className="tabular-nums"
          >
            {shortDate(records[idx].date)}
          </text>
        ))}
      </svg>

      {/* 图例与无障碍说明 */}
      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs-ui" style={{ color: 'var(--text-muted)' }}>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#234B3E]" aria-hidden="true" />
            {isBP ? '高压（收缩压）' : cfg!.label}
          </span>
          {isBP && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#A87628]" aria-hidden="true" />
              低压（舒张压）
            </span>
          )}
        </div>
        <span>轻点曲线可查看当日数值</span>
      </figcaption>
    </figure>
  );
}
