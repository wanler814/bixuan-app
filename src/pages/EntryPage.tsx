import { useId, useState } from 'react';
import {
  Camera,
  Check,
  Mic,
  Minus,
  Plus,
  RefreshCw,
  Watch,
} from 'lucide-react';
import { AccessibleDialog } from '../components/ui/AccessibleDialog';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useHealth } from '../context/HealthContext';
import { QUICK_IMPORT_SAMPLES } from '../data/presets';
import {
  CONTEXT_TAG_META,
  evaluateBloodPressure,
  evaluateHeartRate,
  evaluateSleep,
  evaluateSteps,
  evaluateWeight,
} from '../engine/healthRules';
import type { ContextTag, DataSource } from '../types/health';

const ALL_TAGS: ContextTag[] = ['banquet', 'sedentary', 'tcm_therapy', 'travel'];

interface CompactStepperRowProps {
  label: string;
  unit: string;
  value: number;
  step: number;
  min: number;
  max: number;
  decimals?: number;
  statusNode: React.ReactNode;
  onChange: (next: number) => void;
}

function CompactStepperRow({
  label,
  unit,
  value,
  step,
  min,
  max,
  decimals = 0,
  statusNode,
  onChange,
}: CompactStepperRowProps) {
  const inputId = useId();

  const adjust = (delta: number) => {
    const raw = Math.min(max, Math.max(min, value + delta));
    const fixed = decimals > 0 ? Math.round(raw * 10) / 10 : Math.round(raw);
    onChange(fixed);
  };

  return (
    <div className="flex items-center justify-between gap-2 px-4 py-3.5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <label
            htmlFor={inputId}
            className="text-base-ui font-semibold"
            style={{ color: 'var(--text-ink)' }}
          >
            {label}
          </label>
          {statusNode}
        </div>
        <div className="text-xs-ui" style={{ color: 'var(--text-muted)' }}>
          单位：{unit}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => adjust(-step)}
          aria-label={`减少${label}`}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors active:scale-95"
          style={{
            backgroundColor: 'var(--bg-paper)',
            borderColor: 'var(--border-strong)',
            color: 'var(--text-ink)',
          }}
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>

        <input
          id={inputId}
          type="number"
          inputMode="decimal"
          step="any"
          min={min}
          max={max}
          value={decimals > 0 ? value.toFixed(decimals) : value}
          onChange={(e) => {
            const parsed = Number(e.target.value);
            if (!Number.isNaN(parsed)) {
              onChange(parsed);
            }
          }}
          className="text-lg-ui w-[76px] rounded-lg border-0 bg-transparent text-center font-bold tabular-nums"
          style={{ color: 'var(--text-ink)' }}
        />

        <button
          type="button"
          onClick={() => adjust(step)}
          aria-label={`增加${label}`}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors active:scale-95"
          style={{
            backgroundColor: 'var(--brand-pine-soft)',
            borderColor: 'var(--brand-pine-border)',
            color: 'var(--brand-pine)',
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function EntryPage() {
  const { latestRecord, saveTodayRecord, showToast } = useHealth();

  const [systolic, setSystolic] = useState(latestRecord.systolic);
  const [diastolic, setDiastolic] = useState(latestRecord.diastolic);
  const [heartRate, setHeartRate] = useState(latestRecord.heartRate);
  const [sleepHours, setSleepHours] = useState(latestRecord.sleepHours);
  const [steps, setSteps] = useState(latestRecord.steps);
  const [weight, setWeight] = useState(latestRecord.weight);
  const [tags, setTags] = useState<ContextTag[]>(latestRecord.tags);
  const [source, setSource] = useState<DataSource>(latestRecord.source);
  const [tcmNote, setTcmNote] = useState(latestRecord.tcmNote ?? '背部艾灸与肩颈推拿');

  const [syncing, setSyncing] = useState(false);
  const [importBanner, setImportBanner] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<'voice' | 'camera' | null>(null);

  const bpEval = evaluateBloodPressure(systolic, diastolic);
  const hrEval = evaluateHeartRate(heartRate);
  const sleepEval = evaluateSleep(sleepHours);
  const stepsEval = evaluateSteps(steps);
  const weightEval = evaluateWeight(weight);

  const toggleTag = (tag: ContextTag) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleDeviceSync = () => {
    setSyncing(true);
    window.setTimeout(() => {
      const sample = QUICK_IMPORT_SAMPLES.deviceSync;
      setSystolic(sample.systolic);
      setDiastolic(sample.diastolic);
      setHeartRate(sample.heartRate);
      setSleepHours(sample.sleepHours);
      setSteps(sample.steps);
      setWeight(sample.weight);
      setSource('device');
      setSyncing(false);
      setImportBanner(`已从「${sample.deviceNames}」同步最新读数，核对后保存即可。`);
      showToast('手表与血压计数据已同步');
    }, 500);
  };

  const applyVoiceSample = () => {
    const sample = QUICK_IMPORT_SAMPLES.voiceSample;
    setSystolic(sample.systolic);
    setDiastolic(sample.diastolic);
    setHeartRate(sample.heartRate);
    setSleepHours(sample.sleepHours);
    setWeight(sample.weight);
    setSource('voice');
    setModalMode(null);
    setImportBanner('已根据语音自动填入血压、心率、睡眠与体重。');
    showToast('语音数据已为您填好');
  };

  const applyCameraSample = () => {
    const sample = QUICK_IMPORT_SAMPLES.cameraSample;
    setSystolic(sample.systolic);
    setDiastolic(sample.diastolic);
    setHeartRate(sample.heartRate);
    setSource('camera');
    setModalMode(null);
    setImportBanner(sample.ocrSummary);
    showToast('血压计屏幕读数已自动填入');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveTodayRecord({
      systolic: Math.round(systolic),
      diastolic: Math.round(diastolic),
      heartRate: Math.round(heartRate),
      weight: Math.round(weight * 10) / 10,
      sleepHours: Math.round(sleepHours * 10) / 10,
      steps: Math.round(steps),
      tags,
      source,
      tcmNote: tags.includes('tcm_therapy') ? tcmNote : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 px-4 pt-3 pb-8">
      {/* 1. 免打字三合一快捷行（极简不占地） */}
      <section aria-labelledby="quick-import-heading" className="space-y-2.5">
        <h2
          id="quick-import-heading"
          className="font-serif-brand px-1 text-base-ui font-semibold"
        >
          免打字快捷获取
        </h2>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={handleDeviceSync}
            disabled={syncing}
            className="card-warm flex min-h-[70px] flex-col items-center justify-center gap-1.5 px-2 py-2.5 text-center transition-colors hover:border-[#234B3E]"
            style={{
              backgroundColor: 'var(--brand-pine-soft)',
              borderColor: 'var(--brand-pine-border)',
              color: 'var(--brand-pine)',
            }}
          >
            {syncing ? (
              <RefreshCw className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <Watch className="h-5 w-5" aria-hidden="true" />
            )}
            <span className="text-xs-ui font-semibold">
              {syncing ? '同步中…' : '手表同步'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setModalMode('voice')}
            className="card-warm flex min-h-[70px] flex-col items-center justify-center gap-1.5 px-2 py-2.5 text-center transition-colors hover:border-[#234B3E]"
          >
            <Mic className="h-5 w-5" style={{ color: 'var(--brand-pine)' }} aria-hidden="true" />
            <span className="text-xs-ui font-semibold">语音说一句</span>
          </button>

          <button
            type="button"
            onClick={() => setModalMode('camera')}
            className="card-warm flex min-h-[70px] flex-col items-center justify-center gap-1.5 px-2 py-2.5 text-center transition-colors hover:border-[#234B3E]"
          >
            <Camera className="h-5 w-5" style={{ color: 'var(--accent-amber)' }} aria-hidden="true" />
            <span className="text-xs-ui font-semibold">拍血压计</span>
          </button>
        </div>

        {importBanner && (
          <div
            className="rounded-2xl border px-3.5 py-2.5 text-xs-ui"
            style={{
              backgroundColor: 'var(--status-steady-bg)',
              borderColor: 'var(--status-steady-border)',
              color: 'var(--status-steady-text)',
            }}
          >
            {importBanner}
          </div>
        )}
      </section>

      {/* 2. 1 秒点选今日高管行程与理疗情景 */}
      <section aria-labelledby="context-tags-heading" className="space-y-2.5">
        <h2
          id="context-tags-heading"
          className="font-serif-brand px-1 text-base-ui font-semibold"
        >
          今日情景（点选即定制八段锦与饮食）
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {ALL_TAGS.map((tag) => {
            const active = tags.includes(tag);
            const meta = CONTEXT_TAG_META[tag];
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                aria-pressed={active}
                className="flex min-h-[48px] items-center justify-between gap-1 rounded-2xl border px-3.5 py-2 text-left text-sm-ui font-semibold transition-colors"
                style={{
                  backgroundColor: active ? 'var(--brand-pine)' : 'var(--bg-card)',
                  borderColor: active ? 'var(--brand-pine)' : 'var(--border-warm)',
                  color: active ? '#FFFFFF' : 'var(--text-ink)',
                }}
              >
                <span>{meta.label}</span>
                {active && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>

        {tags.includes('tcm_therapy') && (
          <div className="card-warm p-3">
            <label
              htmlFor="tcm-note-input"
              className="block text-xs-ui font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              本次中医理疗项目
            </label>
            <input
              id="tcm-note-input"
              type="text"
              value={tcmNote}
              onChange={(e) => setTcmNote(e.target.value)}
              placeholder="如：背部艾灸、肩颈推拿"
              className="mt-1 min-h-[42px] w-full rounded-xl border px-3 text-sm-ui"
              style={{
                borderColor: 'var(--border-warm)',
                backgroundColor: 'var(--bg-paper)',
                color: 'var(--text-ink)',
              }}
            />
          </div>
        )}
      </section>

      {/* 3. 一体化 5 项体征紧凑微调清表（告别超长滑屏） */}
      <section aria-labelledby="manual-metrics-heading" className="space-y-2.5">
        <h2
          id="manual-metrics-heading"
          className="font-serif-brand px-1 text-base-ui font-semibold"
        >
          核对 5 项体征
        </h2>

        <div className="card-warm divide-y divide-[#ECE6D8] overflow-hidden">
          {/* 血压双值紧凑区 */}
          <div className="space-y-2.5 px-4 py-3.5">
            <div className="flex items-center justify-between">
              <span className="text-base-ui font-semibold">血压 (mmHg)</span>
              <StatusBadge status={bpEval.status} label={bpEval.statusLabel} />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div
                className="flex items-center justify-between rounded-xl px-2.5 py-2"
                style={{ backgroundColor: 'var(--bg-paper)' }}
              >
                <button
                  type="button"
                  onClick={() => setSystolic((v) => Math.max(80, v - 2))}
                  aria-label="减少收缩压"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border bg-white"
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="text-center">
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    高压
                  </div>
                  <div className="text-lg-ui font-bold tabular-nums">{systolic}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setSystolic((v) => Math.min(200, v + 2))}
                  aria-label="增加收缩压"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border"
                  style={{
                    backgroundColor: 'var(--brand-pine-soft)',
                    borderColor: 'var(--brand-pine-border)',
                    color: 'var(--brand-pine)',
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div
                className="flex items-center justify-between rounded-xl px-2.5 py-2"
                style={{ backgroundColor: 'var(--bg-paper)' }}
              >
                <button
                  type="button"
                  onClick={() => setDiastolic((v) => Math.max(50, v - 2))}
                  aria-label="减少舒张压"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border bg-white"
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="text-center">
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    低压
                  </div>
                  <div className="text-lg-ui font-bold tabular-nums">{diastolic}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setDiastolic((v) => Math.min(130, v + 2))}
                  aria-label="增加舒张压"
                  className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border"
                  style={{
                    backgroundColor: 'var(--brand-pine-soft)',
                    borderColor: 'var(--brand-pine-border)',
                    color: 'var(--brand-pine)',
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          <CompactStepperRow
            label="静息心率"
            unit="次/分"
            value={heartRate}
            step={1}
            min={40}
            max={140}
            statusNode={<StatusBadge status={hrEval.status} label={hrEval.statusLabel} />}
            onChange={(v) => {
              setHeartRate(v);
              setSource('manual');
            }}
          />

          <CompactStepperRow
            label="昨晚睡眠"
            unit="小时"
            value={sleepHours}
            step={0.5}
            min={3}
            max={12}
            decimals={1}
            statusNode={<StatusBadge status={sleepEval.status} label={sleepEval.statusLabel} />}
            onChange={(v) => {
              setSleepHours(v);
              setSource('manual');
            }}
          />

          <CompactStepperRow
            label="今日步数"
            unit="步"
            value={steps}
            step={500}
            min={0}
            max={30000}
            statusNode={<StatusBadge status={stepsEval.status} label={stepsEval.statusLabel} />}
            onChange={(v) => {
              setSteps(v);
              setSource('manual');
            }}
          />

          <CompactStepperRow
            label="晨起体重"
            unit="kg"
            value={weight}
            step={0.2}
            min={40}
            max={140}
            decimals={1}
            statusNode={<StatusBadge status={weightEval.status} label={weightEval.statusLabel} />}
            onChange={(v) => {
              setWeight(v);
              setSource('manual');
            }}
          />
        </div>
      </section>

      <button
        type="submit"
        className="flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl text-lg-ui font-semibold text-white shadow-md transition-colors"
        style={{ backgroundColor: 'var(--brand-pine)' }}
      >
        <Check className="h-5 w-5" aria-hidden="true" />
        <span>保存并更新专属调养笺</span>
      </button>

      {/* 原生无障碍语音识别弹窗 */}
      <AccessibleDialog
        open={modalMode === 'voice'}
        onClose={() => setModalMode(null)}
        title="语音快捷录入"
      >
        <div className="space-y-4">
          <div
            className="rounded-2xl border p-4"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-warm)',
            }}
          >
            <div className="mb-1.5 flex items-center gap-1.5 text-xs-ui font-semibold" style={{ color: 'var(--brand-pine)' }}>
              <Mic className="h-4 w-4" aria-hidden="true" />
              <span>已听懂您的口述（演示示例）</span>
            </div>
            <p className="m-0 text-base-ui leading-relaxed">
              {QUICK_IMPORT_SAMPLES.voiceSample.transcript}
            </p>
          </div>

          <div
            className="grid grid-cols-2 gap-2 rounded-2xl p-3 text-sm-ui"
            style={{ backgroundColor: 'var(--brand-pine-soft)', color: 'var(--brand-pine)' }}
          >
            <div>血压：132/84 mmHg</div>
            <div>心率：72 次/分</div>
            <div>睡眠：6.5 小时</div>
            <div>体重：70.4 kg</div>
          </div>

          <button
            type="button"
            autoFocus
            onClick={applyVoiceSample}
            className="min-h-[50px] w-full rounded-2xl text-base-ui font-semibold text-white"
            style={{ backgroundColor: 'var(--brand-pine)' }}
          >
            确认并自动填表
          </button>
        </div>
      </AccessibleDialog>

      {/* 原生无障碍拍血压计屏幕识别弹窗 */}
      <AccessibleDialog
        open={modalMode === 'camera'}
        onClose={() => setModalMode(null)}
        title="拍血压计屏幕识别"
      >
        <div className="space-y-4">
          <div
            className="rounded-2xl border p-4 text-center"
            style={{
              backgroundColor: '#1F2B27',
              borderColor: '#364942',
              color: '#F4F1E8',
            }}
          >
            <div className="text-xs-ui text-white/70">血压计屏幕识别预览</div>
            <div className="my-3 flex items-baseline justify-center gap-4 tabular-nums">
              <div>
                <div className="text-xs-ui text-white/65">高压</div>
                <div className="text-num-lg-ui font-bold text-[#9EDAC3]">136</div>
              </div>
              <span className="text-xl-ui text-white/40">/</span>
              <div>
                <div className="text-xs-ui text-white/65">低压</div>
                <div className="text-num-lg-ui font-bold text-[#9EDAC3]">86</div>
              </div>
              <div>
                <div className="text-xs-ui text-white/65">脉搏</div>
                <div className="text-num-ui font-bold text-[#E8C988]">76</div>
              </div>
            </div>
            <div className="text-xs-ui text-white/75">
              识别清晰 · 自动核对数值无异常
            </div>
          </div>

          <button
            type="button"
            autoFocus
            onClick={applyCameraSample}
            className="min-h-[50px] w-full rounded-2xl text-base-ui font-semibold text-white"
            style={{ backgroundColor: 'var(--brand-pine)' }}
          >
            一键填入血压与心率
          </button>
        </div>
      </AccessibleDialog>
    </form>
  );
}
