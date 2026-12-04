import { describe, expect, it } from 'vitest';
import {
  calculateBmi,
  computeSteadyDays,
  evaluateBloodPressure,
  evaluateHeartRate,
  evaluateSleep,
  evaluateSteps,
  generateHealthReport,
} from './healthRules';
import { createRecordsForPreset } from '../data/presets';

describe('四维确定性健康与多元中医自我调养引擎', () => {
  it('血压三级判定严格符合医学阈值', () => {
    expect(evaluateBloodPressure(122, 78).status).toBe('steady');
    expect(evaluateBloodPressure(134, 82).status).toBe('attention');
    expect(evaluateBloodPressure(126, 87).status).toBe('attention');
    expect(evaluateBloodPressure(142, 86).status).toBe('rest');
    expect(evaluateBloodPressure(130, 92).status).toBe('rest');
  });

  it('静息心率、睡眠、步数与 BMI 精确计算', () => {
    expect(evaluateHeartRate(68).status).toBe('steady');
    expect(evaluateHeartRate(86).status).toBe('attention');
    expect(evaluateHeartRate(98).status).toBe('rest');

    expect(evaluateSleep(7.2).status).toBe('steady');
    expect(evaluateSleep(6.1).status).toBe('attention');
    expect(evaluateSleep(5.2).status).toBe('rest');

    expect(evaluateSteps(6800).status).toBe('steady');
    expect(evaluateSteps(4100).status).toBe('attention');
    expect(calculateBmi(70.2, 172)).toBe(23.7);
  });

  it('安全处方库涵盖三大中医流派（传统导引/六字诀吐纳/随手微保健），且首页轮换池跨流派覆盖', () => {
    const records = createRecordsForPreset('steady_day');
    const report = generateHealthReport(records[0], records, {
      timeSlot: 'noon',
      constitutionId: 'yin_deficiency',
    });

    const categories = new Set(report.allSafePlans.map((p) => p.category));
    expect(categories.has('daoyin')).toBe(true);
    expect(categories.has('breath')).toBe(true);
    expect(categories.has('selfcare')).toBe(true);

    // 首页「换一法」覆盖至少 3 个流派，绝不单一
    const swapCats = new Set(report.homeSwapCandidates.map((p) => p.category));
    expect(swapCats.size).toBe(3);
    expect(report.featuredSelfCare.category).toBe('selfcare');
  });

  it('高血压应酬偏累日安全拦截弯腰招式（两手攀足、鹿抵）并优先推荐静坐零负荷调养', () => {
    const records = createRecordsForPreset('banquet_tired');
    const report = generateHealthReport(records[0], records, {
      timeSlot: 'noon',
      constitutionId: 'yin_deficiency',
    });

    expect(report.overallStatus).toBe('rest');
    expect(report.exerciseNotice).toContain('自动规避弯腰低头');
    expect(
      report.allSafePlans.some(
        (p) => p.id === 'bdj-6-shenyao' || p.id === 'wqx-luxi'
      )
    ).toBe(false);
    // 高血压下「嘘字诀」或「摇头摆尾去心火」应进入最高推荐位
    expect(['bdj-5-xinhuo', 'lzj-xu', 'lzj-he']).toContain(
      report.featuredExercise.id
    );
  });

  it('不同时辰与体质组合精准切换：晨起双手托天、午时摇头摆尾、气滞易筋经、睡前摩腹/七颠', () => {
    const records = createRecordsForPreset('steady_day');

    const morningReport = generateHealthReport(records[0], records, {
      timeSlot: 'morning',
      constitutionId: 'balanced',
    });
    expect(morningReport.featuredExercise.title).toBe('双手托天理三焦');

    const noonSteadyReport = generateHealthReport(records[0], records, {
      timeSlot: 'noon',
      constitutionId: 'yin_deficiency',
    });
    expect(noonSteadyReport.featuredExercise.title).toBe('摇头摆尾去心火');

    const qiReport = generateHealthReport(records[0], records, {
      timeSlot: 'evening',
      constitutionId: 'qi_stagnation',
    });
    expect(qiReport.featuredExercise.title).toBe('韦驮献杵松肩背');

    const nightReport = generateHealthReport(records[0], records, {
      timeSlot: 'night',
      constitutionId: 'spleen_weak',
    });
    expect(['温掌顺时针摩腹', '背后七颠百病消']).toContain(
      nightReport.featuredExercise.title
    );
    expect(nightReport.acupointGuide.name).toBe('搓热涌泉穴');
  });

  it('中医理疗日触发安全保护与理疗后避风嘱咐', () => {
    const records = createRecordsForPreset('tcm_care');
    const report = generateHealthReport(records[0], records, {
      timeSlot: 'evening',
      constitutionId: 'qi_stagnation',
    });

    expect(computeSteadyDays(records)).toBeGreaterThanOrEqual(5);
    expect(report.tcmAdvice.badge).toBe('理疗后必看');
    expect(report.exerciseNotice).toContain('今日已做中医理疗');
    expect(report.dailyExerciseTargetMinutes).toBe(10);
  });
});
