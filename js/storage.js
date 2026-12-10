import {
  DEFAULT_SURGERY_DATE,
  EXERCISES,
  MILESTONES,
  getExercisesForDay,
  getPhaseForDay
} from '../data/protocol.js';

const STORAGE_KEY = 'ryan_left_knee_rehab_v1';

/** 本地日期 YYYY-MM-DD（规避 UTC 偏移坑） */
export function toDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 解析 YYYY-MM-DD 为本地零点 Date */
export function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** 在指定基准日期上加 N 天，返回 YYYY-MM-DD */
export function addDaysKey(baseKey, offsetDays) {
  const dt = parseDateKey(baseKey);
  dt.setDate(dt.getDate() + offsetDays);
  return toDateKey(dt);
}

/** 格式化为中文短日期（例如 12月13日 周日） */
export function formatShortZhDate(dateKey) {
  const dt = parseDateKey(dateKey);
  const w = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][dt.getDay()];
  return `${dt.getMonth() + 1}月${dt.getDate()}日 ${w}`;
}

/** 计算给定日期距离手术日的天数（手术日=0，术后第一天=1） */
export function calcPostOpDay(surgeryDateKey, targetDateKey = toDateKey()) {
  const s = parseDateKey(surgeryDateKey);
  const t = parseDateKey(targetDateKey);
  return Math.round((t.getTime() - s.getTime()) / 86400000);
}

function defaultState() {
  return {
    version: 1,
    settings: {
      surgeryDate: DEFAULT_SURGERY_DATE,
      soundEnabled: true,
      vibrateEnabled: true,
      reminders: {
        morning: '09:30',
        afternoon: '14:30',
        evening: '19:30',
        med: '09:00'
      }
    },
    // key: YYYY-MM-DD -> { exercises: { [exId]: number }, walkMin: number, medTaken: boolean, iceCount: number, lastFlexionTs: number|null, log: { pain, swelling, rom, redFlags: [], note } }
    days: {}
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      settings: {
        ...base.settings,
        ...(parsed.settings || {}),
        reminders: {
          ...base.settings.reminders,
          ...(parsed.settings?.reminders || {})
        }
      },
      days: parsed.days || {}
    };
  } catch {
    return defaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to persist state:', e);
  }
}

export function getDayRecord(state, dateKey) {
  if (!state.days[dateKey]) {
    state.days[dateKey] = {
      exercises: {},
      walkMin: 0,
      medTaken: false,
      iceCount: 0,
      lastFlexionTs: null,
      log: {
        pain: null,
        swelling: null,
        rom: null,
        redFlags: [],
        note: ''
      }
    };
  }
  return state.days[dateKey];
}

/** 计算某一天的任务完成比例 (0..1) */
export function calcDayCompletion(state, dateKey, postOpDay) {
  const rec = state.days[dateKey];
  if (!rec) return { ratio: 0, doneCount: 0, totalCount: 0, hasAnyActivity: false };
  const active = getExercisesForDay(postOpDay).filter(e => !e.isOptional);
  if (active.length === 0) return { ratio: 0, doneCount: 0, totalCount: 0, hasAnyActivity: false };

  let ratioSum = 0;
  let doneCount = 0;
  let hasAnyActivity = false;

  for (const ex of active) {
    const val = rec.exercises?.[ex.id] || 0;
    if (val > 0) hasAnyActivity = true;
    const r = Math.min(1, val / ex.target);
    ratioSum += r;
    if (r >= 1) doneCount += 1;
  }

  if (rec.medTaken || rec.iceCount > 0 || rec.log?.pain !== null) {
    hasAnyActivity = true;
  }

  return {
    ratio: ratioSum / active.length,
    doneCount,
    totalCount: active.length,
    hasAnyActivity
  };
}

/** 计算连续打卡天数（从今天或昨天往前推，只要有核心进度 >= 30% 或完成任意2项即算当日有效打卡） */
export function calcStreakAndTotals(state) {
  const todayKey = toDateKey();
  const todayPostOp = calcPostOpDay(state.settings.surgeryDate, todayKey);

  const isDayCheckedIn = (dateKey, dayNum) => {
    const c = calcDayCompletion(state, dateKey, dayNum);
    return c.ratio >= 0.35 || c.doneCount >= 2;
  };

  let streak = 0;
  let cursorOffset = 0;
  // 如果今天还没打卡，允许从昨天起算连续天数（防止早上打开看到0打击信心）
  if (!isDayCheckedIn(todayKey, todayPostOp) && todayPostOp > 0) {
    cursorOffset = -1;
  }

  while (true) {
    const dKey = addDaysKey(todayKey, cursorOffset);
    const dNum = calcPostOpDay(state.settings.surgeryDate, dKey);
    if (dNum < 0) break;
    if (isDayCheckedIn(dKey, dNum)) {
      streak += 1;
      cursorOffset -= 1;
    } else {
      break;
    }
  }

  let totalAnklePumps = 0;
  let totalQuadIso = 0;
  let totalSets = 0;
  let totalIce = 0;
  let checkedDays = 0;
  let bestRom = 0;

  for (const [dKey, rec] of Object.entries(state.days)) {
    const dNum = calcPostOpDay(state.settings.surgeryDate, dKey);
    if (dNum < 0) continue;
    if (isDayCheckedIn(dKey, dNum)) checkedDays += 1;
    totalAnklePumps += rec.exercises?.ankle_pump || 0;
    totalQuadIso += rec.exercises?.quad_iso || 0;
    totalIce += rec.iceCount || 0;
    if (typeof rec.log?.rom === 'number' && rec.log.rom > bestRom) {
      bestRom = rec.log.rom;
    }
    for (const ex of EXERCISES) {
      if (ex.type === 'sets') {
        totalSets += rec.exercises?.[ex.id] || 0;
      }
    }
  }

  return {
    streak,
    checkedDays,
    totalAnklePumps,
    totalQuadIso,
    totalSets,
    totalIce,
    bestRom,
    todayPostOp
  };
}

/** 生成给北京清华长庚医院复诊/随访的文本摘要 */
export function buildDoctorReport(state) {
  const todayKey = toDateKey();
  const postOpDay = Math.max(0, calcPostOpDay(state.settings.surgeryDate, todayKey));
  const phase = getPhaseForDay(postOpDay);
  const stats = calcStreakAndTotals(state);

  const lines = [
    `【左膝半月板成形术 · 康复复诊摘要】`,
    `生成日期：${todayKey}（术后第 ${postOpDay} 天）`,
    `手术日期：${state.settings.surgeryDate} | 当前阶段：${phase.title}`,
    `累计打卡：${stats.checkedDays} 天（当前连续 ${stats.streak} 天）`,
    `最高记录屈膝角度：${stats.bestRom ? stats.bestRom + '°' : '暂未记录'}`,
    `累计踝泵：${stats.totalAnklePumps} 次 | 累计肌力训练：${stats.totalSets} 组 | 冰敷：${stats.totalIce} 次`,
    ``,
    `--- 近 7 天每日记录 ---`
  ];

  const swellingMap = { 0: '无肿胀', 1: '轻微肿胀', 2: '中度肿胀', 3: '明显肿胀' };

  for (let i = 6; i >= 0; i--) {
    const dKey = addDaysKey(todayKey, -i);
    const dNum = calcPostOpDay(state.settings.surgeryDate, dKey);
    if (dNum < 0) continue;
    const rec = state.days[dKey];
    const comp = calcDayCompletion(state, dKey, dNum);
    const pct = Math.round(comp.ratio * 100);
    if (!rec) {
      lines.push(`Day ${dNum} (${dKey})：无记录`);
      continue;
    }
    const painStr = rec.log?.pain !== null && rec.log?.pain !== undefined ? `疼痛${rec.log.pain}/10` : '疼痛未填';
    const swStr = rec.log?.swelling !== null && rec.log?.swelling !== undefined ? swellingMap[rec.log.swelling] : '肿胀未填';
    const romStr = rec.log?.rom ? `屈膝${rec.log.rom}°` : '';
    const walkStr = rec.walkMin ? `行走${rec.walkMin}分` : '';
    const medStr = rec.medTaken ? '已服药' : '';
    const parts = [`训练${pct}%`, painStr, swStr, romStr, walkStr, medStr].filter(Boolean);
    lines.push(`Day ${dNum} (${dKey})：${parts.join(' · ')}`);
    if (rec.log?.note) {
      lines.push(`  备注：${rec.log.note}`);
    }
    if (rec.log?.redFlags?.length) {
      lines.push(`  ⚠️ 异常记录：${rec.log.redFlags.join('、')}`);
    }
  }

  lines.push('', '（由「左膝康复伴侣」辅助记录，仅供复诊沟通参考）');
  return lines.join('\n');
}

/** 导出/导入备份 */
export function exportBackupJson(state) {
  return JSON.stringify(state, null, 2);
}

export function importBackupJson(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== 'object' || !parsed.settings || !parsed.days) {
    throw new Error('备份格式无效，请粘贴完整的备份文本');
  }
  saveState(parsed);
  return loadState();
}

/** 勋章解锁判断 */
export function getUnlockedBadges(state) {
  const stats = calcStreakAndTotals(state);
  return MILESTONES.filter(m => m.badge).map(m => {
    const unlocked = stats.todayPostOp >= m.day && (m.day > 1 || stats.checkedDays >= 1);
    return { ...m, unlocked };
  });
}
