import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createRecordsForPreset } from '../data/presets';
import {
  CONSTITUTION_PROFILES,
  TIME_SLOT_META,
  resolveCurrentTimeSlot,
} from '../engine/baduanjinLibrary';
import { generateHealthReport } from '../engine/healthRules';
import type {
  ConstitutionId,
  DemoPresetId,
  ExerciseLog,
  ExercisePlanItem,
  FontScale,
  HealthRecord,
  HealthReport,
  TabKey,
  TimeSlotKey,
  TimeSlotMode,
} from '../types/health';

const STORAGE_KEY = 'anheng_health_demo_v2';

interface PersistedState {
  presetId: DemoPresetId;
  constitutionId: ConstitutionId;
  timeSlotMode: TimeSlotMode;
  records: HealthRecord[];
  exerciseLogs: ExerciseLog[];
  fontScale: FontScale;
}

interface HealthContextValue {
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  isEntryOpen: boolean;
  openEntryPage: () => void;
  closeEntryPage: () => void;
  isProfileOpen: boolean;
  openProfileDialog: () => void;
  closeProfileDialog: () => void;
  guidedPlan: ExercisePlanItem | null;
  openGuidedPlan: (plan: ExercisePlanItem) => void;
  closeGuidedPlan: () => void;
  fontScale: FontScale;
  toggleFontScale: () => void;
  presetId: DemoPresetId;
  applyPreset: (preset: DemoPresetId) => void;
  constitutionId: ConstitutionId;
  setConstitutionId: (id: ConstitutionId) => void;
  timeSlotMode: TimeSlotMode;
  activeTimeSlot: TimeSlotKey;
  setTimeSlotMode: (mode: TimeSlotMode) => void;
  resetDemo: () => void;
  records: HealthRecord[];
  latestRecord: HealthRecord;
  report: HealthReport;
  saveTodayRecord: (record: Omit<HealthRecord, 'id' | 'date' | 'recordedAt'>) => void;
  exerciseLogs: ExerciseLog[];
  todayExerciseMinutes: number;
  logExerciseComplete: (planId: string, title: string, minutes: number) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const HealthContext = createContext<HealthContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.records) && parsed.records.length > 0) {
        return {
          ...parsed,
          constitutionId: parsed.constitutionId ?? 'yin_deficiency',
          timeSlotMode: parsed.timeSlotMode ?? 'auto',
        };
      }
    }
  } catch {
    // 忽略本地存储读取异常
  }

  return {
    presetId: 'steady_day',
    constitutionId: 'yin_deficiency',
    timeSlotMode: 'auto',
    records: createRecordsForPreset('steady_day'),
    exerciseLogs: [
      {
        planId: 'bdj-1-sanjiao',
        title: '双手托天理三焦',
        minutes: 4,
        completedAt: '08:25',
      },
    ],
    fontScale: 'standard',
  };
}

const PAGE_TITLES: Record<TabKey | 'entry', string> = {
  home: '今日调养 | 安衡 · 私人健康简养',
  exercise: '时辰功法 | 安衡 · 私人健康简养',
  report: '调养一纸笺 | 安衡 · 私人健康简养',
  history: '长期趋势 | 安衡 · 私人健康简养',
  entry: '记录与同步 | 安衡 · 私人健康简养',
};

export function HealthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeTab, setActiveTabState] = useState<TabKey>('home');
  const [isEntryOpen, setIsEntryOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [guidedPlan, setGuidedPlan] = useState<ExercisePlanItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // 忽略写入异常
    }
  }, [state]);

  useEffect(() => {
    document.title = isEntryOpen ? PAGE_TITLES.entry : PAGE_TITLES[activeTab];
  }, [activeTab, isEntryOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activeTimeSlot: TimeSlotKey = useMemo(
    () =>
      state.timeSlotMode === 'auto'
        ? resolveCurrentTimeSlot()
        : state.timeSlotMode,
    [state.timeSlotMode]
  );

  const latestRecord = state.records[0];

  const report = useMemo(
    () =>
      generateHealthReport(latestRecord, state.records, {
        timeSlot: activeTimeSlot,
        constitutionId: state.constitutionId,
      }),
    [latestRecord, state.records, activeTimeSlot, state.constitutionId]
  );

  const todayExerciseMinutes = useMemo(
    () => state.exerciseLogs.reduce((sum, item) => sum + item.minutes, 0),
    [state.exerciseLogs]
  );

  const setActiveTab = (tab: TabKey) => {
    setIsEntryOpen(false);
    setActiveTabState(tab);
  };

  const toggleFontScale = () => {
    setState((prev) => {
      const next: FontScale = prev.fontScale === 'standard' ? 'large' : 'standard';
      showToast(next === 'large' ? '已切换至舒视大字模式' : '已切换至标准字号');
      return { ...prev, fontScale: next };
    });
  };

  const setConstitutionId = (constitutionId: ConstitutionId) => {
    setState((prev) => ({ ...prev, constitutionId }));
    setIsProfileOpen(false);
    showToast(`已切换体质档案：${CONSTITUTION_PROFILES[constitutionId].name}`);
  };

  const setTimeSlotMode = (timeSlotMode: TimeSlotMode) => {
    setState((prev) => ({ ...prev, timeSlotMode }));
    if (timeSlotMode === 'auto') {
      const real = resolveCurrentTimeSlot();
      showToast(`已恢复真实时辰：${TIME_SLOT_META[real].shichen}`);
    } else {
      showToast(`已切换演示时辰：${TIME_SLOT_META[timeSlotMode].shichen}`);
    }
  };

  const applyPreset = (presetId: DemoPresetId) => {
    const nextRecords = createRecordsForPreset(presetId);
    const defaultLogs: ExerciseLog[] =
      presetId === 'steady_day'
        ? [
            {
              planId: 'bdj-1-sanjiao',
              title: '双手托天理三焦',
              minutes: 4,
              completedAt: '08:25',
            },
          ]
        : [];
    setState((prev) => ({
      ...prev,
      presetId,
      records: nextRecords,
      exerciseLogs: defaultLogs,
    }));
    setIsEntryOpen(false);
    const labelMap: Record<DemoPresetId, string> = {
      steady_day: '常态稳健日',
      banquet_tired: '应酬偏累日',
      tcm_care: '中医理疗日',
    };
    showToast(`已切换演示情景：${labelMap[presetId]}`);
  };

  const resetDemo = () => {
    setState({
      presetId: 'steady_day',
      constitutionId: 'yin_deficiency',
      timeSlotMode: 'auto',
      records: createRecordsForPreset('steady_day'),
      exerciseLogs: [
        {
          planId: 'bdj-1-sanjiao',
          title: '双手托天理三焦',
          minutes: 4,
          completedAt: '08:25',
        },
      ],
      fontScale: 'standard',
    });
    setIsEntryOpen(false);
    setActiveTabState('home');
    showToast('已重置为初始演示状态');
  };

  const saveTodayRecord = (
    input: Omit<HealthRecord, 'id' | 'date' | 'recordedAt'>
  ) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const todayDate = state.records[0]?.date ?? '2026-11-29';

    const newRecord: HealthRecord = {
      ...input,
      id: `rec-${Date.now()}`,
      date: todayDate,
      recordedAt: `${hh}:${mm}`,
    };

    setState((prev) => {
      const rest = prev.records.filter((r) => r.date !== todayDate);
      return {
        ...prev,
        records: [newRecord, ...rest],
      };
    });
    setIsEntryOpen(false);
    setActiveTabState('report');
    showToast('今日数据已记好，专属调养笺已更新');
  };

  const logExerciseComplete = (planId: string, title: string, minutes: number) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setState((prev) => ({
      ...prev,
      exerciseLogs: [
        { planId, title, minutes, completedAt: `${hh}:${mm}` },
        ...prev.exerciseLogs,
      ],
    }));
    showToast(`已完成「${title}」（+${minutes} 分钟），气血更舒畅！`);
  };

  return (
    <HealthContext.Provider
      value={{
        activeTab,
        setActiveTab,
        isEntryOpen,
        openEntryPage: () => setIsEntryOpen(true),
        closeEntryPage: () => setIsEntryOpen(false),
        isProfileOpen,
        openProfileDialog: () => setIsProfileOpen(true),
        closeProfileDialog: () => setIsProfileOpen(false),
        guidedPlan,
        openGuidedPlan: (plan) => setGuidedPlan(plan),
        closeGuidedPlan: () => setGuidedPlan(null),
        fontScale: state.fontScale,
        toggleFontScale,
        presetId: state.presetId,
        applyPreset,
        constitutionId: state.constitutionId,
        setConstitutionId,
        timeSlotMode: state.timeSlotMode,
        activeTimeSlot,
        setTimeSlotMode,
        resetDemo,
        records: state.records,
        latestRecord,
        report,
        saveTodayRecord,
        exerciseLogs: state.exerciseLogs,
        todayExerciseMinutes,
        logExerciseComplete,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </HealthContext.Provider>
  );
}

export function useHealth() {
  const ctx = useContext(HealthContext);
  if (!ctx) throw new Error('useHealth must be used inside HealthProvider');
  return ctx;
}
