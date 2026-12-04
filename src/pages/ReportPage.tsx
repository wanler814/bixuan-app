import { Coffee, Leaf, MoonStar, Utensils } from 'lucide-react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useHealth } from '../context/HealthContext';
import { USER_PROFILE } from '../engine/healthRules';

export function ReportPage() {
  const { report, latestRecord, openEntryPage, openProfileDialog } = useHealth();

  return (
    <div className="space-y-4 px-4 pt-3 pb-8">
      {/* 1. 一纸私人调养笺头卡（配青瓷茶盏水墨插画） */}
      <section
        aria-label="今日调养综述"
        className="card-warm relative overflow-hidden p-5"
      >
        <img
          src="/assets/tcm-wellness.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(255,255,255,0.97) 0%, rgba(255,255,255,0.85) 54%, rgba(255,255,255,0.12) 100%)',
          }}
        />

        <div className="relative z-10 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs-ui" style={{ color: 'var(--text-muted)' }}>
              {USER_PROFILE.name}专属 · {report.timeSlot.shichen}
            </span>
            <StatusBadge
              status={report.overallStatus}
              label={`综合${report.overallLabel}`}
            />
          </div>

          <h2 className="font-serif-brand text-xl-ui font-semibold leading-snug">
            {report.headline}
          </h2>

          <p
            className="m-0 text-sm-ui leading-relaxed"
            style={{ color: 'var(--text-secondary)' }}
          >
            {report.encouragement}
          </p>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={openProfileDialog}
              className="rounded-full px-2.5 py-0.5 text-xs-ui font-medium"
              style={{
                backgroundColor: 'var(--brand-pine-soft)',
                color: 'var(--brand-pine)',
              }}
            >
              体质：{report.constitution.name}
            </button>
            <span
              className="rounded-full bg-white/90 px-2.5 py-0.5 text-xs-ui"
              style={{
                color: 'var(--text-secondary)',
                border: '1px solid var(--border-warm)',
              }}
            >
              {report.solarTermTitle.split(' · ')[0]}
            </span>
          </div>
        </div>
      </section>

      {/* 2. 紧凑一体化 5 项体征标注清单（告别厚重长卡片） */}
      <section aria-labelledby="report-metrics-heading" className="card-warm overflow-hidden">
        <div
          className="flex items-center justify-between border-b px-4 py-3"
          style={{ borderColor: 'var(--border-warm)' }}
        >
          <h2
            id="report-metrics-heading"
            className="font-serif-brand text-base-ui font-semibold"
          >
            今日指标标注（{latestRecord.date}）
          </h2>
          <button
            type="button"
            onClick={openEntryPage}
            className="min-h-[36px] text-xs-ui font-semibold underline underline-offset-4"
            style={{ color: 'var(--brand-pine)' }}
          >
            更新数值
          </button>
        </div>

        <ul className="m-0 list-none divide-y divide-[#ECE6D8] p-0" role="list">
          {report.evaluations.map((item) => (
            <li key={item.key} className="space-y-1 px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm-ui font-semibold">{item.label}</span>
                  <span
                    className="text-base-ui font-bold tabular-nums"
                    style={{ color: 'var(--brand-pine)' }}
                  >
                    {item.valueText}
                    <span
                      className="ml-1 text-xs-ui font-normal"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {item.unit}
                    </span>
                  </span>
                </div>
                <StatusBadge status={item.status} label={item.statusLabel} />
              </div>
              <p
                className="m-0 text-xs-ui leading-relaxed"
                style={{ color: 'var(--text-secondary)' }}
              >
                {item.plainNote}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. 精简三段式私人调养笺（茶饮食养 / 起居节律 / 经络节气） */}
      <section aria-label="专属饮食作息与中医调养" className="card-warm divide-y divide-[#ECE6D8] overflow-hidden">
        {/* 茶饮与食养 */}
        <div className="space-y-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Utensils className="h-4 w-4" style={{ color: 'var(--brand-pine)' }} aria-hidden="true" />
              <h3 className="font-serif-brand text-base-ui font-semibold">
                {report.dietAdvice.title}
              </h3>
            </div>
            <span
              className="rounded-full px-2.5 py-0.5 text-xs-ui font-medium"
              style={{
                backgroundColor: 'var(--status-attention-bg)',
                color: 'var(--status-attention-text)',
              }}
            >
              {report.dietAdvice.badge}
            </span>
          </div>
          <ul className="m-0 space-y-1.5 pl-4 text-sm-ui leading-relaxed">
            {report.dietAdvice.points.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>

        {/* 起居与节律 */}
        <div className="space-y-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <MoonStar className="h-4 w-4" style={{ color: 'var(--brand-pine)' }} aria-hidden="true" />
              <h3 className="font-serif-brand text-base-ui font-semibold">
                {report.routineAdvice.title}
              </h3>
            </div>
            <span
              className="rounded-full px-2.5 py-0.5 text-xs-ui font-medium"
              style={{
                backgroundColor: 'var(--brand-pine-soft)',
                color: 'var(--brand-pine)',
              }}
            >
              {report.routineAdvice.badge}
            </span>
          </div>
          <ul className="m-0 space-y-1.5 pl-4 text-sm-ui leading-relaxed">
            {report.routineAdvice.points.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>

        {/* 经络穴位与节气 */}
        <div className="space-y-2 p-4" style={{ backgroundColor: '#FBF9F4' }}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Leaf className="h-4 w-4" style={{ color: 'var(--brand-pine)' }} aria-hidden="true" />
              <h3 className="font-serif-brand text-base-ui font-semibold">
                {report.tcmAdvice.title}
              </h3>
            </div>
            <span
              className="rounded-full px-2.5 py-0.5 text-xs-ui font-medium"
              style={{
                backgroundColor: 'var(--brand-pine-soft)',
                color: 'var(--brand-pine)',
              }}
            >
              {report.tcmAdvice.badge}
            </span>
          </div>
          <ul className="m-0 space-y-1.5 pl-4 text-sm-ui leading-relaxed">
            {report.tcmAdvice.points.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>
      </section>

      <div
        className="flex items-center justify-center gap-1.5 text-xs-ui"
        style={{ color: 'var(--text-muted)' }}
      >
        <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
        <span>日常养护建议供参考，如有持续不适请遵私人保健医生医嘱</span>
      </div>
    </div>
  );
}
