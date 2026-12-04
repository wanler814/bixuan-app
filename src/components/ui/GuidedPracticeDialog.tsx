import { useEffect, useState } from 'react';
import { CheckCircle2, Hand, Pause, Play, ShieldAlert, Volume2 } from 'lucide-react';
import { useHealth } from '../../context/HealthContext';
import { AccessibleDialog } from './AccessibleDialog';

/**
 * 三类流派专属跟练弹窗：
 * 1. 传统导引（八段锦/易筋经/五禽戏）：吸 4s / 呼 6s 柔和呼吸圆环 + 口诀
 * 2. 六字诀吐纳（嘘/呵/呼/吹）：呼气阶段超大字高亮发音与口型提示
 * 3. 随手微保健（干梳头/鸣天鼓/拍八虚/摩腹）：温和节拍自动计数 + 手法要领
 */
export function GuidedPracticeDialog() {
  const { guidedPlan, closeGuidedPlan, logExerciseComplete } = useHealth();
  const [remainingSec, setRemainingSec] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    if (!guidedPlan) return;
    setRemainingSec(guidedPlan.durationMinutes * 60);
    setElapsedSec(0);
    setIsRunning(true);
  }, [guidedPlan]);

  useEffect(() => {
    if (!guidedPlan || !isRunning || remainingSec <= 0) return;
    const timer = window.setInterval(() => {
      setRemainingSec((s) => Math.max(0, s - 1));
      setElapsedSec((e) => e + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [guidedPlan, isRunning, remainingSec]);

  const cycleSec = elapsedSec % 10;
  const isInhale = cycleSec < 4;
  const phaseCountdown = isInhale ? 4 - cycleSec : 10 - cycleSec;

  const mm = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const ss = String(remainingSec % 60).padStart(2, '0');

  const isBreath = guidedPlan?.category === 'breath' && Boolean(guidedPlan.breathSound);
  const isSelfCare = guidedPlan?.category === 'selfcare' && Boolean(guidedPlan.rhythmCount);

  const currentRep = isSelfCare && guidedPlan?.rhythmCount
    ? Math.min(
        guidedPlan.rhythmCount.targetCount,
        Math.floor(elapsedSec / guidedPlan.rhythmCount.secondsPerRep) + 1
      )
    : 0;
  const pulseTick = elapsedSec % 2 === 0;

  const handleComplete = () => {
    if (!guidedPlan) return;
    logExerciseComplete(
      guidedPlan.id,
      guidedPlan.title,
      guidedPlan.durationMinutes
    );
    closeGuidedPlan();
  };

  return (
    <AccessibleDialog
      open={Boolean(guidedPlan)}
      onClose={closeGuidedPlan}
      title={guidedPlan?.title ?? '舒缓跟练'}
    >
      {guidedPlan && (
        <div className="space-y-4">
          <div
            className="flex flex-col items-center rounded-2xl border px-4 py-4 text-center"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-warm)',
            }}
          >
            <div className="text-xs-ui font-medium" style={{ color: 'var(--accent-amber)' }}>
              {guidedPlan.orderLabel} · {guidedPlan.mantra}
            </div>

            {/* 专属交互中心圆环 */}
            {isBreath && guidedPlan.breathSound ? (
              <div className="my-3 flex w-full flex-col items-center gap-2.5">
                <div className="relative flex h-32 w-32 items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full transition-transform duration-1000 ease-in-out"
                    style={{
                      backgroundColor: isInhale
                        ? 'var(--brand-pine-soft)'
                        : 'var(--status-attention-bg)',
                      border: isInhale
                        ? '2px solid var(--brand-pine-border)'
                        : '2px solid var(--status-attention-border)',
                      transform: isRunning
                        ? isInhale
                          ? 'scale(1.06)'
                          : 'scale(0.88)'
                        : 'scale(0.95)',
                    }}
                  />
                  <div className="relative z-10 text-center">
                    {isInhale ? (
                      <>
                        <div
                          className="text-xl-ui font-bold"
                          style={{ color: 'var(--brand-pine)' }}
                        >
                          鼻缓吸
                        </div>
                        <div
                          className="mt-1 text-xs-ui font-semibold tabular-nums"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {phaseCountdown} 秒 · {mm}:{ss}
                        </div>
                      </>
                    ) : (
                      <>
                        <div
                          className="font-serif-brand text-[34px] font-bold leading-none"
                          style={{ color: 'var(--accent-amber)' }}
                        >
                          {guidedPlan.breathSound.char}
                        </div>
                        <div
                          className="mt-1 text-xs-ui font-semibold tabular-nums"
                          style={{ color: 'var(--status-attention-text)' }}
                        >
                          缓吐 {guidedPlan.breathSound.pinyin} · {phaseCountdown}s
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <div
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs-ui font-medium"
                  style={{
                    backgroundColor: 'var(--status-attention-bg)',
                    color: 'var(--status-attention-text)',
                  }}
                >
                  <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {guidedPlan.breathSound.mouthShape}（{guidedPlan.breathSound.organCue}）
                  </span>
                </div>
              </div>
            ) : isSelfCare && guidedPlan.rhythmCount ? (
              <div className="my-3 flex w-full flex-col items-center gap-2.5">
                <div className="relative flex h-32 w-32 items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full transition-transform duration-700 ease-in-out"
                    style={{
                      backgroundColor: 'var(--brand-pine-soft)',
                      border: '2px solid var(--brand-pine-border)',
                      transform: isRunning && pulseTick ? 'scale(1.04)' : 'scale(0.95)',
                    }}
                  />
                  <div className="relative z-10 text-center">
                    <div className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      温和节律
                    </div>
                    <div
                      className="text-[28px] font-bold leading-tight tabular-nums"
                      style={{ color: 'var(--brand-pine)' }}
                    >
                      {currentRep} / {guidedPlan.rhythmCount.targetCount}
                    </div>
                    <div
                      className="text-xs-ui font-semibold tabular-nums"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {guidedPlan.rhythmCount.unit} · {mm}:{ss}
                    </div>
                  </div>
                </div>

                <div
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs-ui font-medium"
                  style={{
                    backgroundColor: 'var(--brand-pine-soft)',
                    color: 'var(--brand-pine)',
                  }}
                >
                  <Hand className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{guidedPlan.rhythmCount.handCue}</span>
                </div>
              </div>
            ) : (
              <div className="relative my-3 flex h-32 w-32 items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full transition-transform duration-1000 ease-in-out"
                  style={{
                    backgroundColor: 'var(--brand-pine-soft)',
                    border: '2px solid var(--brand-pine-border)',
                    transform: isRunning
                      ? isInhale
                        ? 'scale(1.06)'
                        : 'scale(0.88)'
                      : 'scale(0.95)',
                  }}
                />
                <div className="relative z-10 text-center">
                  <div
                    className="text-[30px] font-bold leading-none tabular-nums"
                    style={{ color: 'var(--brand-pine)' }}
                  >
                    {mm}:{ss}
                  </div>
                  <div
                    className="mt-1.5 text-xs-ui font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {isRunning
                      ? `${isInhale ? '鼻吸气' : '缓呼气'} · ${phaseCountdown}s`
                      : '已暂停休息'}
                  </div>
                </div>
              </div>
            )}

            {/* 适老安全要点 */}
            <div
              className="flex w-full items-start gap-1.5 rounded-xl px-3 py-2 text-left text-xs-ui"
              style={{
                backgroundColor: 'var(--bg-paper)',
                color: 'var(--text-secondary)',
              }}
            >
              <ShieldAlert
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{ color: 'var(--accent-amber)' }}
                aria-hidden="true"
              />
              <span>{guidedPlan.safetyNote}</span>
            </div>
          </div>

          {/* 精简步骤要点 */}
          <div className="space-y-1.5">
            <div className="text-sm-ui font-semibold">三步慢练要点：</div>
            <ol
              className="m-0 space-y-1.5 pl-5 text-sm-ui leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {guidedPlan.stepsGuide.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          {/* 控制按钮 */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setIsRunning((r) => !r)}
              className="flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border text-base-ui font-semibold"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-ink)',
              }}
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  <span>暂停</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>继续</span>
                </>
              )}
            </button>

            <button
              type="button"
              autoFocus
              onClick={handleComplete}
              className="flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl text-base-ui font-semibold text-white"
              style={{ backgroundColor: 'var(--brand-pine)' }}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>练完打卡</span>
            </button>
          </div>
        </div>
      )}
    </AccessibleDialog>
  );
}
