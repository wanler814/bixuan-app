import type {
  AcupointGuide,
  AdviceSection,
  ConstitutionId,
  ContextTag,
  ExercisePlanItem,
  HealthRecord,
  HealthReport,
  MetricEvaluation,
  MetricStatus,
  TimeSlotKey,
} from '../types/health';
import {
  ACUPOINT_LIBRARY,
  BADUANJIN_LIBRARY,
  CONSTITUTION_PROFILES,
  TIME_SLOT_META,
  WELLNESS_CATEGORY_META,
  type WellnessMoveSpec,
} from './baduanjinLibrary';

export const USER_PROFILE = {
  name: '陈先生',
  age: 62,
  heightCm: 172,
  tcmHabit: '每周定期背部艾灸与肩颈推拿',
};

export const STATUS_META: Record<
  MetricStatus,
  { label: string; shortDesc: string }
> = {
  steady: { label: '稳健', shortDesc: '处于理想养护区间' },
  attention: { label: '略需留意', shortDesc: '轻度波动，稍作调适即可' },
  rest: { label: '建议休整', shortDesc: '宜放缓节奏，优先休息与复测' },
};

export const CONTEXT_TAG_META: Record<
  ContextTag,
  { label: string; shortLabel: string; desc: string }
> = {
  banquet: {
    label: '今晚商务应酬',
    shortLabel: '商务应酬',
    desc: '自动触发护胃缓冲与次晨血压提醒',
  },
  sedentary: {
    label: '全天久坐会议',
    shortLabel: '久坐会议',
    desc: '匹配会间 4 分钟肩颈与三焦微调',
  },
  tcm_therapy: {
    label: '今日中医理疗',
    shortLabel: '中医理疗',
    desc: '自动调低强度并提示艾灸/推拿后避风养护',
  },
  travel: {
    label: '差旅奔波',
    shortLabel: '差旅奔波',
    desc: '侧重下肢回流、补水与晚间助眠放松',
  },
};

export function evaluateBloodPressure(
  systolic: number,
  diastolic: number
): MetricEvaluation {
  let status: MetricStatus = 'steady';
  let plainNote = '血压平稳舒展，心血管负荷轻松。';

  if (systolic >= 140 || diastolic >= 90 || systolic < 90 || diastolic < 55) {
    status = 'rest';
    plainNote =
      systolic < 90 || diastolic < 55
        ? '血压略偏低，起身宜缓，注意补充温水。'
        : '血压较平日偏高，今天先放慢半拍，静坐练几息「嘘」字诀再复测。';
  } else if (systolic >= 130 || diastolic >= 85) {
    status = 'attention';
    plainNote = '处于正常高值边缘，晚餐宜清淡少盐，晚间少饮浓茶烈酒。';
  }

  return {
    key: 'bloodPressure',
    label: '血压',
    valueText: `${Math.round(systolic)}/${Math.round(diastolic)}`,
    unit: 'mmHg',
    status,
    statusLabel: STATUS_META[status].label,
    referenceRange: '理想 < 130/85',
    plainNote,
  };
}

export function evaluateHeartRate(heartRate: number): MetricEvaluation {
  let status: MetricStatus = 'steady';
  let plainNote = '静息心律沉稳有度，自主神经状态放松。';

  if (heartRate > 95 || heartRate < 48) {
    status = 'rest';
    plainNote =
      heartRate > 95
        ? '心率偏快，可能与劳累、咖啡因或应酬有关，宜先静坐按揉内关穴或吐「呵」字诀。'
        : '心率偏慢，如无头晕乏力可继续观察，若有不适请及时咨询医生。';
  } else if (heartRate > 80 || heartRate < 55) {
    status = 'attention';
    plainNote = '心率略有起伏，午后建议闭目小憩 15 分钟帮助回稳。';
  }

  return {
    key: 'heartRate',
    label: '静息心率',
    valueText: `${Math.round(heartRate)}`,
    unit: '次/分',
    status,
    statusLabel: STATUS_META[status].label,
    referenceRange: '参考 55–80',
    plainNote,
  };
}

export function evaluateSleep(sleepHours: number): MetricEvaluation {
  const rounded = Math.round(sleepHours * 10) / 10;
  let status: MetricStatus = 'steady';
  let plainNote = '夜间休养充足，日间精力与专注度有扎实底气。';

  if (rounded < 5.5) {
    status = 'rest';
    plainNote = '睡眠偏短易生虚火，重要事务宜放上午，午间静心吐纳并小憩一刻钟。';
  } else if (rounded < 6.8) {
    status = 'attention';
    plainNote = '睡眠略浅，午间可安排 20 分钟养神小睡补足精神。';
  }

  return {
    key: 'sleep',
    label: '昨晚睡眠',
    valueText: rounded.toFixed(1),
    unit: '小时',
    status,
    statusLabel: STATUS_META[status].label,
    referenceRange: '建议 6.8–8.0',
    plainNote,
  };
}

export function evaluateSteps(steps: number): MetricEvaluation {
  const cleanSteps = Math.max(0, Math.round(steps));
  let status: MetricStatus = 'steady';
  let plainNote = '日常活动量恰到好处，下肢循环与代谢都很顺畅。';

  if (cleanSteps < 3500) {
    status = 'attention';
    plainNote = '今日伏案偏多，傍晚茶后散步 12 分钟就能轻松补足活力。';
  } else if (cleanSteps < 5500) {
    status = 'attention';
    plainNote = '活动量接近达标，会议间隙起身做一式传统导引会更舒展。';
  }

  return {
    key: 'steps',
    label: '今日步数',
    valueText: cleanSteps.toLocaleString('zh-CN'),
    unit: '步',
    status,
    statusLabel: STATUS_META[status].label,
    referenceRange: '建议 ≥ 6,000',
    plainNote,
  };
}

export function calculateBmi(
  weightKg: number,
  heightCm: number = USER_PROFILE.heightCm
): number {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export function evaluateWeight(
  weightKg: number,
  heightCm: number = USER_PROFILE.heightCm
): MetricEvaluation {
  const bmi = calculateBmi(weightKg, heightCm);
  let status: MetricStatus = 'steady';
  let plainNote = `当前 BMI ${bmi.toFixed(1)}，体态匀称，继续保持清淡有节的饮食节奏即可。`;

  if (bmi >= 28 || bmi < 18.5) {
    status = 'rest';
    plainNote =
      bmi >= 28
        ? `当前 BMI ${bmi.toFixed(1)}，建议适度控油并增加餐后舒缓步走，减轻关节与代谢负担。`
        : `当前 BMI ${bmi.toFixed(1)} 略偏轻，注意优质蛋白与温热营养的均衡摄入。`;
  } else if (bmi >= 24.5) {
    status = 'attention';
    plainNote = `当前 BMI ${bmi.toFixed(1)} 略微偏丰，应酬日注意晚餐七分饱即可。`;
  }

  return {
    key: 'weight',
    label: '体重',
    valueText: weightKg.toFixed(1),
    unit: 'kg',
    status,
    statusLabel: STATUS_META[status].label,
    referenceRange: `BMI ${bmi.toFixed(1)}（宜 20–24.5）`,
    plainNote,
  };
}

export function computeSteadyDays(records: HealthRecord[]): number {
  const recent7 = records.slice(0, 7);
  if (recent7.length === 0) return 0;

  return recent7.reduce((count, rec) => {
    const bp = evaluateBloodPressure(rec.systolic, rec.diastolic).status;
    const sleep = evaluateSleep(rec.sleepHours).status;
    if (bp !== 'rest' && sleep !== 'rest') {
      return count + 1;
    }
    return count;
  }, 0);
}

export function getSolarTermInfo(dateStr?: string): { title: string; tip: string } {
  const d = dateStr ? new Date(dateStr) : new Date();
  const month = d.getMonth() + 1;
  const day = d.getDate();

  if (month === 11 && day >= 22) {
    return {
      title: '小雪时节 · 宜温养藏精',
      tip: '初冬寒意渐起，晨起先饮半杯温水再起身，外出护好颈肩与腰背。',
    };
  }
  if (month === 12 || month === 1) {
    return {
      title: '冬藏时节 · 宜静守温补',
      tip: '天寒易引起血管轻度收缩，宜早卧晚起、温水泡脚，忌清晨迎风快走。',
    };
  }
  if (month >= 2 && month <= 4) {
    return {
      title: '春生时节 · 宜疏肝舒展',
      tip: '顺应春气升发，会议间隙多做扩胸与传统导引拉伸，饮食少酸增甘。',
    };
  }
  if (month >= 5 && month <= 7) {
    return {
      title: '夏长时节 · 宜清心养神',
      tip: '午间宜静坐小憩一刻钟，空调房内备一杯温热陈皮淡茶，切忌贪凉。',
    };
  }
  return {
    title: '秋收时节 · 宜润燥平和',
    tip: '早晚温差加大，饮食可佐银耳百合或温梨汤，运动以微汗舒展为宜。',
  };
}

/**
 * 四维交叉确定性筛选多元中医调养法（时辰 × 体质 × 实时体征 × 高管情景）
 * 涵盖三大流派：传统导引（八段锦/易筋经/五禽戏）、六字诀吐纳、随手微保健
 */
function selectPersonalizedWellness(params: {
  record: HealthRecord;
  timeSlot: TimeSlotKey;
  constitutionId: ConstitutionId;
  bpEval: MetricEvaluation;
  hrEval: MetricEvaluation;
  sleepEval: MetricEvaluation;
}): {
  featuredExercise: ExercisePlanItem;
  homeSwapCandidates: ExercisePlanItem[];
  featuredSelfCare: ExercisePlanItem;
  plans: ExercisePlanItem[];
  allSafePlans: ExercisePlanItem[];
  notice?: string;
  targetMinutes: number;
  topReasons: string[];
} {
  const { record, timeSlot, constitutionId, bpEval, hrEval, sleepEval } = params;
  const slotMeta = TIME_SLOT_META[timeSlot];
  const constitution = CONSTITUTION_PROFILES[constitutionId];

  const hasBanquet = record.tags.includes('banquet');
  const hasTcm = record.tags.includes('tcm_therapy');
  const hasSedentary = record.tags.includes('sedentary');
  const hasTravel = record.tags.includes('travel');

  const highBpOrTcm =
    bpEval.status === 'rest' || hrEval.status === 'rest' || hasTcm;
  const lowSleepOrHighHr =
    sleepEval.status !== 'steady' || hrEval.status !== 'steady';

  // 1. 安全硬过滤：高血压休整期或中医理疗日，强制排除弯腰低头与较大幅度拉伸
  const safePool = BADUANJIN_LIBRARY.filter(
    (move) => !(highBpOrTcm && move.avoidOnHighBpOrTcm)
  );

  // 2. 确定性四维打分 + 生成透明匹配归因
  const scored = safePool.map((move: WellnessMoveSpec) => {
    let score = 10;
    const reasons: string[] = [];

    // 维度一：打开时辰（子午流注）
    if (move.preferredSlots.includes(timeSlot)) {
      score += 30;
      reasons.push(slotMeta.shichen);
    }

    // 经典时辰基准锚点（让四个时辰在常态下各有鲜明代表法）
    if (timeSlot === 'morning' && move.id === 'bdj-1-sanjiao') score += 26;
    if (timeSlot === 'morning' && move.id === 'sc-comb-hair') score += 20;
    if (timeSlot === 'noon' && move.id === 'bdj-5-xinhuo') score += 26;
    if (timeSlot === 'noon' && move.id === 'lzj-he') score += 22;
    if (timeSlot === 'night' && move.id === 'bdj-8-qidian') score += 22;
    if (timeSlot === 'night' && move.id === 'sc-mofu') score += 22;
    if (timeSlot === 'night' && move.id === 'lzj-chui') score += 20;

    // 维度二：个人中医体质
    if (move.preferredConstitutions.includes(constitutionId)) {
      score += 24;
      reasons.push(`${constitution.shortTag}体质`);
    }

    // 体质特化加强：气滞肩颈紧优先突出易筋经韦驮献杵/拍打八虚；脾胃偏弱优先突出熊戏/调理脾胃/呼字诀
    if (constitutionId === 'qi_stagnation' && move.id === 'yjj-weituo') {
      score += 20;
      reasons.push('易筋经松解肩背僵紧');
    }
    if (constitutionId === 'spleen_weak' && (move.id === 'wqx-xiongxi' || move.id === 'lzj-hu')) {
      score += 18;
    }

    // 维度三：实时健康体征联动
    // 血压 ≥ 140/90 时，强推零负荷的「六字诀·嘘字平肝稳压」与坐姿静养法
    if (bpEval.status === 'rest') {
      if (move.id === 'lzj-xu') {
        score += 48;
        reasons.push(`血压 ${record.systolic}/${record.diastolic} 宜静坐平肝`);
      } else if (move.category === 'breath') {
        score += 24;
        reasons.push('静坐吐纳零血压负荷');
      }
    }

    // 眠浅或心率偏快 → 强推「摇头摆尾去心火」与「六字诀·呵字诀」
    if (lowSleepOrHighHr && (move.id === 'bdj-5-xinhuo' || move.id === 'lzj-he')) {
      score += 34;
      if (sleepEval.status !== 'steady') {
        reasons.push(`昨晚睡 ${record.sleepHours.toFixed(1)}h 易生虚火`);
      }
      if (hrEval.status !== 'steady') {
        reasons.push(`心率 ${record.heartRate} 宜静心安神`);
      }
    }

    if (highBpOrTcm && move.calmingPriority) {
      score += 14;
      if (hasTcm) {
        reasons.push('理疗后静养无出汗负荷');
      }
    }

    // 中医理疗日特别契合六字诀静坐吐纳与鸣天鼓/摩腹
    if (hasTcm && (move.category === 'breath' || move.id === 'sc-tiangu')) {
      score += 20;
    }

    // 维度四：今日高管情景标签
    if (hasBanquet) {
      if (move.id === 'bdj-3-piwei' || move.id === 'wqx-xiongxi' || move.id === 'sc-mofu' || move.id === 'lzj-hu') {
        score += 28;
        reasons.push('今晚商务应酬护脾胃');
      }
    }
    if (hasSedentary && (move.id === 'yjj-weituo' || move.id === 'bdj-2-shegong' || move.id === 'bdj-4-wanghouqiao' || move.id === 'sc-baxu')) {
      score += 18;
      reasons.push('久坐会议松肩颈');
    }
    if (hasTravel && (move.id === 'bdj-8-qidian' || move.id === 'sc-tiangu' || move.category === 'breath')) {
      score += 22;
      reasons.push('差旅途中坐姿即可练');
    }

    if (reasons.length === 0) {
      reasons.push(`${slotMeta.periodLabel}温和调养`);
    }

    // 去重保持清爽
    const uniqueReasons = Array.from(new Set(reasons)).slice(0, 3);

    const item: ExercisePlanItem = {
      id: move.id,
      category: move.category,
      categoryLabel: WELLNESS_CATEGORY_META[move.category].label,
      orderLabel: move.orderLabel,
      title: move.title,
      subtitle: move.subtitle,
      sceneTag: move.sceneTag,
      durationMinutes: move.durationMinutes,
      intensity: highBpOrTcm ? '极温和' : move.intensity,
      mantra: move.mantra,
      safetyNote: move.safetyNote,
      stepsGuide: move.stepsGuide,
      benefit: move.benefit,
      reasonTag: uniqueReasons[0],
      matchReasons: uniqueReasons,
      breathSound: move.breathSound,
      rhythmCount: move.rhythmCount,
    };

    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const allSafePlans = scored.map((s) => s.item);

  // 精选主推（最高分）
  const featuredExercise = allSafePlans[0];

  // 精选 1 项最配伍的随手微保健（与主推组成“一动一静”）
  const topSelfCare =
    allSafePlans.find((p) => p.category === 'selfcare' && p.id !== featuredExercise.id) ??
    allSafePlans.find((p) => p.category === 'selfcare') ??
    allSafePlans[1];

  // 首页「换一法」轮换池：确保跨 传统导引 / 六字诀吐纳 / 随手微保健 三大流派，点一下就能体会多元化！
  const homeSwapCandidates: ExercisePlanItem[] = [featuredExercise];
  const categoriesOrder: Array<ExercisePlanItem['category']> = ['breath', 'selfcare', 'daoyin'];
  for (const cat of categoriesOrder) {
    if (homeSwapCandidates.some((p) => p.category === cat)) continue;
    const match = allSafePlans.find((p) => p.category === cat);
    if (match) homeSwapCandidates.push(match);
  }
  // 再补 1 个不同功法（如易筋经/五禽戏）丰富轮换
  const extraMove = allSafePlans.find(
    (p) => !homeSwapCandidates.some((c) => c.id === p.id)
  );
  if (extraMove) homeSwapCandidates.push(extraMove);

  // 运动页默认推荐 3 项（主推 + 跨流派 2 项备选）
  const plans = homeSwapCandidates.slice(0, 3);

  let notice: string | undefined;
  if (highBpOrTcm) {
    const triggers: string[] = [];
    if (hasTcm) triggers.push('今日已做中医理疗');
    if (bpEval.status === 'rest') triggers.push(`血压 ${record.systolic}/${record.diastolic} 偏高`);
    if (hrEval.status === 'rest') triggers.push(`心率 ${record.heartRate} 偏快`);
    notice = `安全保护已开启：结合「${triggers.join('、')}」，已自动规避弯腰低头（两手攀足、鹿抵），优先为您匹配静坐零负荷的六字诀吐纳与微保健。`;
  } else if (hasBanquet) {
    notice = '结合今晚商务应酬，已优先配伍理脾胃导引、六字诀「呼」字吐纳与顺时针摩腹，重在温和缓冲。';
  }

  return {
    featuredExercise,
    homeSwapCandidates,
    featuredSelfCare: topSelfCare,
    plans,
    allSafePlans,
    notice,
    targetMinutes: highBpOrTcm ? 10 : 15,
    topReasons: featuredExercise.matchReasons,
  };
}

/**
 * 确定性匹配 1 分钟办公/睡前穴位微调理
 */
function selectAcupoint(params: {
  record: HealthRecord;
  timeSlot: TimeSlotKey;
  constitutionId: ConstitutionId;
  hrEval: MetricEvaluation;
  sleepEval: MetricEvaluation;
}): AcupointGuide {
  const { record, timeSlot, constitutionId, hrEval, sleepEval } = params;

  if (timeSlot === 'night' || sleepEval.status === 'rest') {
    return {
      ...ACUPOINT_LIBRARY.yongquan,
      matchReason:
        sleepEval.status === 'rest'
          ? `昨晚睡 ${record.sleepHours.toFixed(1)}h · 睡前引火归元助深眠`
          : '戌亥时安神 · 泡脚后搓热涌泉助眠',
    };
  }

  if (record.tags.includes('banquet') || constitutionId === 'spleen_weak') {
    return {
      ...ACUPOINT_LIBRARY.zusanli,
      matchReason: record.tags.includes('banquet')
        ? '今晚商务应酬 · 提前按揉护脾胃'
        : '契合您的脾胃偏弱体质',
    };
  }

  if (
    timeSlot === 'noon' ||
    hrEval.status !== 'steady' ||
    constitutionId === 'yin_deficiency'
  ) {
    return {
      ...ACUPOINT_LIBRARY.neiguan,
      matchReason:
        timeSlot === 'noon'
          ? '午时心经当令 · 1 分钟宁心稳律'
          : '契合偏阴虚易心火体质，舒缓心神',
    };
  }

  return {
    ...ACUPOINT_LIBRARY.fengchi,
    matchReason: '久坐办公与会议间隙 · 1 分钟松颈明目',
  };
}

/**
 * 主规则引擎入口：四维交叉确定性生成多元中医私人调养报告
 */
export function generateHealthReport(
  latest: HealthRecord,
  history: HealthRecord[],
  options?: {
    timeSlot?: TimeSlotKey;
    constitutionId?: ConstitutionId;
  }
): HealthReport {
  const timeSlot: TimeSlotKey = options?.timeSlot ?? 'noon';
  const constitutionId: ConstitutionId =
    options?.constitutionId ?? 'yin_deficiency';

  const slotMeta = TIME_SLOT_META[timeSlot];
  const constitution = CONSTITUTION_PROFILES[constitutionId];

  const bpEval = evaluateBloodPressure(latest.systolic, latest.diastolic);
  const hrEval = evaluateHeartRate(latest.heartRate);
  const sleepEval = evaluateSleep(latest.sleepHours);
  const stepsEval = evaluateSteps(latest.steps);
  const weightEval = evaluateWeight(latest.weight);

  const evaluations = [bpEval, hrEval, sleepEval, stepsEval, weightEval];
  const restCount = evaluations.filter((e) => e.status === 'rest').length;
  const attentionCount = evaluations.filter((e) => e.status === 'attention').length;

  let overallStatus: MetricStatus = 'steady';
  if (restCount > 0) {
    overallStatus = 'rest';
  } else if (attentionCount >= 2) {
    overallStatus = 'attention';
  }

  const rhythmScore = Math.max(68, Math.min(98, 96 - restCount * 10 - attentionCount * 4));
  const steadyDays = computeSteadyDays(history);
  const solarTerm = getSolarTermInfo(latest.date);

  const hasBanquet = latest.tags.includes('banquet');
  const hasSedentary = latest.tags.includes('sedentary');
  const hasTcm = latest.tags.includes('tcm_therapy');
  const hasTravel = latest.tags.includes('travel');

  const {
    featuredExercise,
    homeSwapCandidates,
    featuredSelfCare,
    plans,
    allSafePlans,
    notice,
    targetMinutes,
    topReasons,
  } = selectPersonalizedWellness({
    record: latest,
    timeSlot,
    constitutionId,
    bpEval,
    hrEval,
    sleepEval,
  });

  const acupointGuide = selectAcupoint({
    record: latest,
    timeSlot,
    constitutionId,
    hrEval,
    sleepEval,
  });

  let headline = `${slotMeta.shichen.split(' · ')[0]}宜行「${featuredExercise.title}」`;
  let encouragement = `近 7 天已有 ${steadyDays} 天保持稳健节律，顺着时辰轻调几分钟便很受用。`;

  if (overallStatus === 'rest') {
    headline = `今日宜静守降压，先练「${featuredExercise.title}」`;
    encouragement = `您近 7 天已有 ${steadyDays} 天状态稳健，今天不必勉强活动，静坐吐纳歇稳气血就是最好的保养。`;
  } else if (hasBanquet) {
    headline = `今晚有应酬，此刻先做「${featuredExercise.title}」打底`;
    encouragement = `近 7 天 ${steadyDays} 天节律平稳；提前护好脾胃与血压，应酬也能从容应对。`;
  } else if (hasTcm) {
    headline = `理疗之日宜静养避风，轻做「${featuredExercise.title}」`;
    encouragement = `坚持定期中医调理配近 7 天 ${steadyDays} 天稳健节律，这正是精力长青的秘诀。`;
  }

  // 1. 茶饮与食养（精简 2 句）
  const dietPoints: string[] = [];
  if (hasBanquet) {
    dietPoints.push(
      '赴宴前 20 分钟先垫几口温热主食或米汤，席间以温水/陈皮淡茶交替缓冲，七分饱即止。'
    );
  } else if (hasTcm) {
    dietPoints.push(
      '理疗后脾胃喜温润，晚餐选小米山药粥或温热清炖时蔬，忌冰饮与生冷瓜果。'
    );
  } else {
    dietPoints.push(
      `结合您的「${constitution.name}」体质，日常茶歇首选：${constitution.teaTip}。`
    );
  }
  dietPoints.push(
    bpEval.status !== 'steady'
      ? '今日饮食刻意少盐少酱，下午避开浓茶咖啡，改饮温白开水或淡菊花茶。'
      : '晚餐保持清淡温热，睡前两小时不再进食宵夜，给夜间深睡留足空间。'
  );

  const dietAdvice: AdviceSection = {
    title: '茶饮与食养',
    badge: hasBanquet ? '应酬缓冲' : hasTcm ? '理疗温养' : constitution.shortTag,
    points: dietPoints,
  };

  // 2. 起居与节律（精简 2 句）
  const routinePoints: string[] = [slotMeta.meridianTip];
  if (sleepEval.status !== 'steady') {
    routinePoints.push(
      '昨晚休息偏短，午间请务必闭目养神 15–20 分钟，今晚 22:30 前放下手机。'
    );
  } else if (hasSedentary) {
    routinePoints.push(
      '会议连轴时，每坐满 60 分钟借倒温水起身舒展 2 分钟，避免肩颈久滞。'
    );
  } else if (hasTravel) {
    routinePoints.push(
      '行程途中少量多次补温水，晚间 40℃ 温水泡脚 12 分钟消解旅途疲乏。'
    );
  } else {
    routinePoints.push(
      '保持当前平稳就寝节奏，睡前半小时调暗灯光，远离公务信息干扰。'
    );
  }

  const routineAdvice: AdviceSection = {
    title: '起居与节律',
    badge: slotMeta.shichen.split(' · ')[0],
    points: routinePoints,
  };

  // 3. 经络微保健与节气（精简 2 句）
  const tcmPoints: string[] = [
    `${acupointGuide.name}（${acupointGuide.location}）：${acupointGuide.method}，搭配「${featuredSelfCare.title}」效果更润。`,
  ];
  if (hasTcm) {
    tcmPoints.push(
      `${latest.tcmNote ? `今日完成了「${latest.tcmNote}」，` : '今日刚做完理疗，'}2 小时内避空调直吹、忌冷水洗手，晚间短时温水淋浴即可。`
    );
  } else {
    tcmPoints.push(solarTerm.tip);
  }

  const tcmAdvice: AdviceSection = {
    title: '经络穴位与节气',
    badge: hasTcm ? '理疗后必看' : acupointGuide.name,
    points: tcmPoints,
  };

  return {
    overallStatus,
    overallLabel: STATUS_META[overallStatus].label,
    rhythmScore,
    headline,
    encouragement,
    timeSlot: slotMeta,
    constitution,
    solarTermTitle: solarTerm.title,
    solarTermTip: solarTerm.tip,
    featuredExercise,
    homeSwapCandidates,
    featuredSelfCare,
    acupointGuide,
    personalizationReasons: topReasons,
    evaluations,
    dietAdvice,
    routineAdvice,
    tcmAdvice,
    exerciseNotice: notice,
    exercisePlans: plans,
    allSafePlans,
    dailyExerciseTargetMinutes: targetMinutes,
  };
}
