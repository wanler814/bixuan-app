import type { ContextTag, DemoPresetId, HealthRecord } from '../types/health';

function formatDateOffset(daysAgo: number): string {
  const base = new Date('2026-11-29T09:00:00');
  base.setDate(base.getDate() - daysAgo);
  const y = base.getFullYear();
  const m = String(base.getMonth() + 1).padStart(2, '0');
  const d = String(base.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * 生成近 29 天真实平滑的历史基线数据（第 0 天由当前情景决定）
 */
function buildBaseHistory(): HealthRecord[] {
  const patterns: Array<{
    sys: number;
    dia: number;
    hr: number;
    wt: number;
    sleep: number;
    steps: number;
    tags: ContextTag[];
    source: HealthRecord['source'];
    tcmNote?: string;
  }> = [
    { sys: 124, dia: 79, hr: 68, wt: 70.3, sleep: 7.2, steps: 6850, tags: ['sedentary'], source: 'device' },
    { sys: 126, dia: 81, hr: 71, wt: 70.4, sleep: 6.9, steps: 6120, tags: ['tcm_therapy'], source: 'device', tcmNote: '背部艾灸' },
    { sys: 133, dia: 85, hr: 78, wt: 70.8, sleep: 6.0, steps: 4280, tags: ['banquet', 'sedentary'], source: 'manual' },
    { sys: 125, dia: 80, hr: 69, wt: 70.5, sleep: 7.4, steps: 7240, tags: [], source: 'device' },
    { sys: 121, dia: 77, hr: 66, wt: 70.2, sleep: 7.5, steps: 8150, tags: [], source: 'device' },
    { sys: 123, dia: 78, hr: 67, wt: 70.3, sleep: 7.1, steps: 6430, tags: ['sedentary'], source: 'device' },
    { sys: 129, dia: 83, hr: 74, wt: 70.6, sleep: 6.4, steps: 5120, tags: ['travel'], source: 'voice' },
    { sys: 127, dia: 81, hr: 70, wt: 70.5, sleep: 7.0, steps: 6300, tags: ['tcm_therapy'], source: 'device', tcmNote: '肩颈推拿' },
    { sys: 122, dia: 78, hr: 67, wt: 70.2, sleep: 7.4, steps: 7600, tags: [], source: 'device' },
    { sys: 135, dia: 86, hr: 80, wt: 70.9, sleep: 5.9, steps: 3980, tags: ['banquet'], source: 'camera' },
    { sys: 126, dia: 80, hr: 71, wt: 70.6, sleep: 6.8, steps: 6520, tags: ['sedentary'], source: 'device' },
    { sys: 124, dia: 79, hr: 68, wt: 70.4, sleep: 7.3, steps: 7180, tags: [], source: 'device' },
    { sys: 120, dia: 76, hr: 65, wt: 70.1, sleep: 7.6, steps: 8420, tags: [], source: 'device' },
    { sys: 125, dia: 80, hr: 69, wt: 70.3, sleep: 7.0, steps: 6040, tags: ['sedentary'], source: 'device' },
    { sys: 128, dia: 82, hr: 72, wt: 70.6, sleep: 6.6, steps: 5490, tags: ['tcm_therapy'], source: 'device', tcmNote: '背部艾灸' },
    { sys: 131, dia: 84, hr: 76, wt: 70.8, sleep: 6.2, steps: 4700, tags: ['travel', 'sedentary'], source: 'manual' },
    { sys: 126, dia: 80, hr: 70, wt: 70.5, sleep: 7.1, steps: 6780, tags: [], source: 'device' },
    { sys: 123, dia: 78, hr: 68, wt: 70.4, sleep: 7.3, steps: 7350, tags: [], source: 'device' },
    { sys: 127, dia: 81, hr: 71, wt: 70.5, sleep: 6.9, steps: 6180, tags: ['sedentary'], source: 'device' },
    { sys: 136, dia: 87, hr: 81, wt: 71.0, sleep: 5.8, steps: 3650, tags: ['banquet'], source: 'device' },
    { sys: 128, dia: 82, hr: 73, wt: 70.8, sleep: 6.7, steps: 5890, tags: [], source: 'device' },
    { sys: 124, dia: 79, hr: 69, wt: 70.6, sleep: 7.2, steps: 6940, tags: ['tcm_therapy'], source: 'device', tcmNote: '足底调理' },
    { sys: 122, dia: 77, hr: 67, wt: 70.5, sleep: 7.4, steps: 7820, tags: [], source: 'device' },
    { sys: 126, dia: 80, hr: 70, wt: 70.6, sleep: 7.0, steps: 6410, tags: ['sedentary'], source: 'device' },
    { sys: 130, dia: 83, hr: 74, wt: 70.8, sleep: 6.5, steps: 5230, tags: ['travel'], source: 'manual' },
    { sys: 127, dia: 81, hr: 71, wt: 70.7, sleep: 7.1, steps: 6600, tags: [], source: 'device' },
    { sys: 125, dia: 79, hr: 69, wt: 70.6, sleep: 7.2, steps: 7090, tags: [], source: 'device' },
    { sys: 128, dia: 82, hr: 72, wt: 70.8, sleep: 6.8, steps: 6150, tags: ['sedentary'], source: 'device' },
    { sys: 126, dia: 80, hr: 70, wt: 70.7, sleep: 7.0, steps: 6500, tags: ['tcm_therapy'], source: 'device', tcmNote: '肩颈推拿' },
  ];

  return patterns.map((p, idx) => ({
    id: `hist-${idx + 1}`,
    date: formatDateOffset(idx + 1),
    recordedAt: '08:15',
    systolic: p.sys,
    diastolic: p.dia,
    heartRate: p.hr,
    weight: p.wt,
    sleepHours: p.sleep,
    steps: p.steps,
    tags: p.tags,
    source: p.source,
    tcmNote: p.tcmNote,
  }));
}

export interface DemoPreset {
  id: DemoPresetId;
  label: string;
  shortDesc: string;
  todayRecord: HealthRecord;
}

export const DEMO_PRESETS: Record<DemoPresetId, DemoPreset> = {
  steady_day: {
    id: 'steady_day',
    label: '常态稳健日',
    shortDesc: '指标平稳 · 日常久坐办公',
    todayRecord: {
      id: 'today-steady',
      date: formatDateOffset(0),
      recordedAt: '08:10',
      systolic: 122,
      diastolic: 78,
      heartRate: 68,
      weight: 70.2,
      sleepHours: 7.3,
      steps: 7180,
      tags: ['sedentary'],
      source: 'device',
    },
  },
  banquet_tired: {
    id: 'banquet_tired',
    label: '应酬偏累日',
    shortDesc: '血压略升 · 睡眠偏短 · 今晚应酬',
    todayRecord: {
      id: 'today-banquet',
      date: formatDateOffset(0),
      recordedAt: '08:35',
      systolic: 141,
      diastolic: 90,
      heartRate: 84,
      weight: 71.1,
      sleepHours: 5.4,
      steps: 3250,
      tags: ['banquet', 'sedentary'],
      source: 'device',
    },
  },
  tcm_care: {
    id: 'tcm_care',
    label: '中医理疗日',
    shortDesc: '刚做背部艾灸 · 宜静养避风',
    todayRecord: {
      id: 'today-tcm',
      date: formatDateOffset(0),
      recordedAt: '14:20',
      systolic: 126,
      diastolic: 80,
      heartRate: 70,
      weight: 70.4,
      sleepHours: 6.9,
      steps: 5120,
      tags: ['tcm_therapy'],
      source: 'manual',
      tcmNote: '背部艾灸与肩颈推拿',
    },
  },
};

export function createRecordsForPreset(presetId: DemoPresetId): HealthRecord[] {
  return [DEMO_PRESETS[presetId].todayRecord, ...buildBaseHistory()];
}

export const QUICK_IMPORT_SAMPLES = {
  deviceSync: {
    deviceNames: '华为 WATCH GT 5 + 欧姆龙蓝牙血压计',
    systolic: 124,
    diastolic: 79,
    heartRate: 67,
    sleepHours: 7.4,
    steps: 6840,
    weight: 70.1,
  },
  voiceSample: {
    transcript: '“今早测完血压一百三十二、八十四，心率七十二，昨晚睡了六点五个小时，体重七十点四公斤。”',
    systolic: 132,
    diastolic: 84,
    heartRate: 72,
    sleepHours: 6.5,
    weight: 70.4,
  },
  cameraSample: {
    ocrSummary: '已识别欧姆龙血压计读数：高压 136 / 低压 86 mmHg，脉搏 76 次/分',
    systolic: 136,
    diastolic: 86,
    heartRate: 76,
  },
};
