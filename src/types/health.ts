export type ContextTag = 'banquet' | 'sedentary' | 'tcm_therapy' | 'travel';

export type MetricStatus = 'steady' | 'attention' | 'rest';

export type MetricKey = 'bloodPressure' | 'heartRate' | 'sleep' | 'steps' | 'weight';

export type DataSource = 'manual' | 'device' | 'voice' | 'camera';

export type TabKey = 'home' | 'exercise' | 'report' | 'history';

export type FontScale = 'standard' | 'large';

export type DemoPresetId = 'steady_day' | 'banquet_tired' | 'tcm_care';

/** 十二时辰归类（按打开时间段自动匹配子午流注） */
export type TimeSlotKey = 'morning' | 'noon' | 'evening' | 'night';

/** 演示时辰选择：auto 跟随真实系统时间，其余用于演示切换 */
export type TimeSlotMode = 'auto' | TimeSlotKey;

/** 高管私人中医体质画像 */
export type ConstitutionId =
  | 'yin_deficiency' // 偏阴虚 · 易心火旺
  | 'spleen_weak'    // 脾胃偏弱 · 常应酬
  | 'qi_stagnation'  // 气滞 · 肩颈易紧
  | 'balanced';      // 平和稳健

/** 多元中医调养三大流派 */
export type WellnessCategory = 'daoyin' | 'breath' | 'selfcare';

export interface ConstitutionProfile {
  id: ConstitutionId;
  name: string;
  shortTag: string;
  traits: string;
  teaTip: string;
  focusGoal: string;
}

export interface TimeSlotMeta {
  key: TimeSlotKey;
  shichen: string;
  periodLabel: string;
  greeting: string;
  meridianTip: string;
}

export interface AcupointGuide {
  id: string;
  name: string;
  location: string;
  method: string;
  durationMinutes: number;
  benefit: string;
  matchReason: string;
}

export interface HealthRecord {
  id: string;
  date: string;
  recordedAt: string;
  systolic: number;
  diastolic: number;
  heartRate: number;
  weight: number;
  sleepHours: number;
  steps: number;
  tags: ContextTag[];
  source: DataSource;
  tcmNote?: string;
}

export interface MetricEvaluation {
  key: MetricKey;
  label: string;
  valueText: string;
  unit: string;
  status: MetricStatus;
  statusLabel: string;
  referenceRange: string;
  plainNote: string;
}

export interface BreathSoundCue {
  char: string;       // 如：呵
  pinyin: string;     // 如：hē
  mouthShape: string; // 如：口微张，舌抵下齿，轻缓吐气
  organCue: string;   // 如：泻心火 · 安心神
}

export interface RhythmCountCue {
  targetCount: number;   // 如：36
  unit: string;          // 如：次 / 响 / 下 / 圈
  secondsPerRep: number; // 温和节拍间隔（秒）
  handCue: string;       // 手法要领
}

export interface ExercisePlanItem {
  id: string;
  category: WellnessCategory;
  categoryLabel: string; // 传统导引 | 六字诀吐纳 | 随手微保健
  orderLabel: string;    // 如：八段锦 · 第五式 / 六字诀 · 养心诀 / 中医微保健
  title: string;
  subtitle: string;
  sceneTag: string;
  durationMinutes: number;
  intensity: '极温和' | '舒缓' | '轻中度';
  mantra: string;
  safetyNote: string;
  stepsGuide: string[];
  benefit: string;
  reasonTag: string;
  matchReasons: string[];
  breathSound?: BreathSoundCue;
  rhythmCount?: RhythmCountCue;
}

export interface AdviceSection {
  title: string;
  badge: string;
  points: string[];
}

export interface HealthReport {
  overallStatus: MetricStatus;
  overallLabel: string;
  rhythmScore: number;
  headline: string;
  encouragement: string;
  timeSlot: TimeSlotMeta;
  constitution: ConstitutionProfile;
  solarTermTitle: string;
  solarTermTip: string;
  /** 此刻最优先推荐的主调理法 */
  featuredExercise: ExercisePlanItem;
  /** 首页「换一法」轮换池（跨传统导引、六字诀吐纳、随手微保健 3 大流派） */
  homeSwapCandidates: ExercisePlanItem[];
  /** 今日最配伍的 1 项静养微保健（与主调理组成“一动一静”） */
  featuredSelfCare: ExercisePlanItem;
  /** 匹配此刻的 1 分钟办公/睡前穴位按揉 */
  acupointGuide: AcupointGuide;
  /** 专属归因摘要 */
  personalizationReasons: string[];
  evaluations: MetricEvaluation[];
  dietAdvice: AdviceSection;
  routineAdvice: AdviceSection;
  tcmAdvice: AdviceSection;
  exerciseNotice?: string;
  /** 精选 Top 3 推荐（用于默认视图） */
  exercisePlans: ExercisePlanItem[];
  /** 经安全过滤后的全部多元调养项（用于流派胶囊按需浏览） */
  allSafePlans: ExercisePlanItem[];
  dailyExerciseTargetMinutes: number;
}

export interface ExerciseLog {
  planId: string;
  title: string;
  minutes: number;
  completedAt: string;
}
