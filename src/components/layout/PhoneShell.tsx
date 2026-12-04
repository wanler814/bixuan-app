import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { DEMO_PRESETS } from '../../data/presets';
import { useHealth } from '../../context/HealthContext';
import type { DemoPresetId, TimeSlotMode } from '../../types/health';

const PRESET_ORDER: DemoPresetId[] = ['steady_day', 'banquet_tired', 'tcm_care'];

const TIME_SLOTS: Array<{ mode: TimeSlotMode; label: string; sub: string }> = [
  { mode: 'auto', label: '真实时间', sub: '自动感知' },
  { mode: 'morning', label: '晨起 · 辰时', sub: '升阳通三焦' },
  { mode: 'noon', label: '午间 · 午时', sub: '养心去心火' },
  { mode: 'evening', label: '傍晚 · 酉时', sub: '理脾固肾腰' },
  { mode: 'night', label: '睡前 · 戌时', sub: '安神引归元' },
];

export function PhoneShell({ children }: { children: React.ReactNode }) {
  const {
    fontScale,
    presetId,
    applyPreset,
    timeSlotMode,
    setTimeSlotMode,
    resetDemo,
    toastMessage,
  } = useHealth();
  const [panelCollapsed, setPanelCollapsed] = useState(false);

  return (
    <div
      className="min-h-screen w-full md:flex md:items-center md:justify-center md:gap-8 md:px-6 md:py-8"
      style={{
        background:
          'radial-gradient(circle at 20% 15%, #F4EFE4 0%, #E7E0D0 55%, #DDD5C2 100%)',
      }}
    >
      {/* 手机样机主容器（桌面端居中，移动端原生全屏） */}
      <div
        data-font-scale={fontScale}
        className="relative mx-auto flex min-h-screen w-full flex-col overflow-hidden md:mx-0 md:h-[836px] md:min-h-0 md:w-[408px] md:rounded-[44px] md:border-[10px]"
        style={{
          backgroundColor: 'var(--bg-paper)',
          borderColor: '#242B28',
          boxShadow: 'var(--shadow-phone)',
        }}
      >
        {/* 桌面端模拟手机状态栏 */}
        <div
          aria-hidden="true"
          className="hidden h-8 shrink-0 items-center justify-between px-7 pt-2 text-[13px] font-semibold md:flex"
          style={{
            backgroundColor: 'var(--bg-paper)',
            color: 'var(--text-ink)',
          }}
        >
          <span className="tabular-nums">
            {timeSlotMode === 'morning'
              ? '08:15'
              : timeSlotMode === 'noon'
                ? '12:30'
                : timeSlotMode === 'evening'
                  ? '17:45'
                  : timeSlotMode === 'night'
                    ? '21:30'
                    : '09:41'}
          </span>
          <div className="h-4 w-24 rounded-full bg-[#1C2521]" />
          <div className="flex items-center gap-1.5 text-[11px]">
            <span>5G</span>
            <span className="inline-block h-2.5 w-5 rounded-[3px] border border-[#1C2521] p-[1px]">
              <span className="block h-full w-4/5 rounded-[1px] bg-[#1C2521]" />
            </span>
          </div>
        </div>

        {/* App 内容区域 */}
        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
          {children}
        </div>

        {/* 全局温和反馈 Toast + 无障碍播报区 */}
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="pointer-events-none absolute inset-x-4 bottom-24 z-30 flex justify-center"
        >
          {toastMessage && (
            <div
              className="rounded-2xl px-4 py-3 text-center text-sm-ui font-medium text-white shadow-lg"
              style={{ backgroundColor: 'rgba(35, 75, 62, 0.96)' }}
            >
              {toastMessage}
            </div>
          )}
        </div>
      </div>

      {/* 桌面端手机框外极简「演示控制台」（时辰模拟 + 情景切换，完全独立于 App 内部） */}
      <aside
        aria-label="演示控制台"
        className="hidden w-[304px] shrink-0 self-center md:block"
      >
        <div
          className="rounded-3xl border p-5 backdrop-blur-md"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.88)',
            borderColor: 'var(--border-warm)',
            boxShadow: '0 14px 36px rgba(28, 37, 33, 0.08)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                className="h-4 w-4"
                style={{ color: 'var(--brand-pine)' }}
                aria-hidden="true"
              />
              <span
                className="font-serif-brand text-[16px] font-semibold"
                style={{ color: 'var(--text-ink)' }}
              >
                评委演示控制台
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPanelCollapsed((v) => !v)}
              aria-expanded={!panelCollapsed}
              aria-label={panelCollapsed ? '展开演示控制台' : '收起演示控制台'}
              className="flex h-8 w-8 items-center justify-center rounded-full border"
              style={{
                borderColor: 'var(--border-warm)',
                color: 'var(--text-secondary)',
              }}
            >
              {panelCollapsed ? (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {!panelCollapsed && (
            <div className="mt-3.5 space-y-4">
              {/* 1. 模拟打开时辰（子午流注实时联动） */}
              <div className="space-y-2">
                <div
                  className="flex items-center gap-1.5 text-[12px] font-semibold"
                  style={{ color: 'var(--brand-pine)' }}
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>模拟打开时辰（看多元中医法随时间切换）</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {TIME_SLOTS.map((slot) => {
                    const active = timeSlotMode === slot.mode;
                    return (
                      <button
                        key={slot.mode}
                        type="button"
                        onClick={() => setTimeSlotMode(slot.mode)}
                        aria-pressed={active}
                        className={`rounded-xl border px-2.5 py-2 text-left transition-colors ${
                          slot.mode === 'auto' ? 'col-span-2' : ''
                        }`}
                        style={{
                          backgroundColor: active
                            ? 'var(--brand-pine)'
                            : 'var(--bg-paper)',
                          borderColor: active
                            ? 'var(--brand-pine)'
                            : 'var(--border-warm)',
                          color: active ? '#FFFFFF' : 'var(--text-ink)',
                        }}
                      >
                        <div className="text-[13px] font-semibold leading-tight">
                          {slot.label}
                        </div>
                        <div
                          className="mt-0.5 text-[11px]"
                          style={{
                            color: active
                              ? 'rgba(255,255,255,0.82)'
                              : 'var(--text-muted)',
                          }}
                        >
                          {slot.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. 演示体征与行程情景 */}
              <div className="space-y-2">
                <div
                  className="text-[12px] font-semibold"
                  style={{ color: 'var(--brand-pine)' }}
                >
                  切换高管当日体征情景
                </div>
                <div className="space-y-1.5">
                  {PRESET_ORDER.map((id) => {
                    const preset = DEMO_PRESETS[id];
                    const active = presetId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => applyPreset(id)}
                        aria-pressed={active}
                        className="w-full rounded-xl border px-3 py-2 text-left transition-all"
                        style={{
                          backgroundColor: active
                            ? 'var(--brand-pine-soft)'
                            : 'var(--bg-paper)',
                          borderColor: active
                            ? 'var(--brand-pine)'
                            : 'var(--border-warm)',
                          color: active ? 'var(--brand-pine)' : 'var(--text-ink)',
                        }}
                      >
                        <div className="flex items-center justify-between text-[13px] font-semibold">
                          <span>{preset.label}</span>
                          {active && (
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </div>
                        <div
                          className="mt-0.5 text-[11px]"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {preset.shortDesc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={resetDemo}
                className="flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl border text-[12px] font-medium transition-colors"
                style={{
                  borderColor: 'var(--border-warm)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-secondary)',
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                重置全部演示状态
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
