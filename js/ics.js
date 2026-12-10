import { HOSPITAL_INFO, MILESTONES } from '../data/protocol.js';
import { addDaysKey, parseDateKey } from './storage.js';

function pad2(n) {
  return String(n).padStart(2, '0');
}

function formatIcsDateOnly(dateKey) {
  return dateKey.replaceAll('-', '');
}

function formatIcsDateTimeLocal(dateKey, hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${dateKey.replaceAll('-', '')}T${pad2(h)}${pad2(m)}00`;
}

function escapeIcs(text) {
  return String(text || '')
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll('\n', '\\n');
}

function uid(tag) {
  return `knee-rehab-${tag}@btch-companion`;
}

/**
 * 生成标准 .ics 日历文件（完美兼容安卓小米/华为/OPPO/vivo/三星/Google 日历与 iOS）
 */
export function generateRehabIcs(settings, appUrl = '') {
  const surgeryDate = settings.surgeryDate;
  const rem = settings.reminders;
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const urlNote = appUrl ? `\n打开康复打卡页：${appUrl}` : '';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ryan Knee Rehab Companion//BTCH 90-Day Plan//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:左膝半月板术后康复计划',
    'X-WR-TIMEZONE:Asia/Shanghai'
  ];

  const pushTimedEvent = ({ id, dateKey, startTime, durationMin = 20, summary, description, rrule = null }) => {
    const dtStart = formatIcsDateTimeLocal(dateKey, startTime);
    const [h, m] = startTime.split(':').map(Number);
    const endDt = parseDateKey(dateKey);
    endDt.setHours(h, m + durationMin, 0, 0);
    const dtEnd = `${endDt.getFullYear()}${pad2(endDt.getMonth() + 1)}${pad2(endDt.getDate())}T${pad2(endDt.getHours())}${pad2(endDt.getMinutes())}00`;

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${uid(id)}`);
    lines.push(`DTSTAMP:${nowStamp}`);
    lines.push(`DTSTART;TZID=Asia/Shanghai:${dtStart}`);
    lines.push(`DTEND;TZID=Asia/Shanghai:${dtEnd}`);
    if (rrule) lines.push(`RRULE:${rrule}`);
    lines.push(`SUMMARY:${escapeIcs(summary)}`);
    lines.push(`DESCRIPTION:${escapeIcs(description + urlNote)}`);
    if (appUrl) lines.push(`URL:${appUrl}`);
    lines.push('BEGIN:VALARM');
    lines.push('ACTION:DISPLAY');
    lines.push('TRIGGER:-PT5M');
    lines.push(`DESCRIPTION:${escapeIcs(summary)}`);
    lines.push('END:VALARM');
    lines.push('END:VEVENT');
  };

  // 1. 每日三时段训练提醒（前 60 天重复）
  const startDay1 = addDaysKey(surgeryDate, 1);
  pushTimedEvent({
    id: 'daily-morning',
    dateKey: startDay1,
    startTime: rem.morning || '09:30',
    durationMin: 25,
    summary: '🦵 上午膝关节康复训练（屈膝/肌力）',
    description: '打开「左膝康复伴侣」查看今日动作清单。医院建议：上午练屈膝（拆棉花腿后），练后冰敷 20 分钟；前 3 周牢记每日走路限额！',
    rrule: 'FREQ=DAILY;COUNT=60'
  });

  pushTimedEvent({
    id: 'daily-afternoon',
    dateKey: startDay1,
    startTime: rem.afternoon || '14:30',
    durationMin: 25,
    summary: '🦵 下午膝关节康复训练（抬腿/伸膝）',
    description: '完成直抬腿、侧抬腿、后抬腿分组训练及踝泵/股四头肌累加。注意：屈曲前后 3 小时内勿强行练伸直！',
    rrule: 'FREQ=DAILY;COUNT=60'
  });

  pushTimedEvent({
    id: 'daily-evening',
    dateKey: startDay1,
    startTime: rem.evening || '19:30',
    durationMin: 20,
    summary: '🌙 晚间康复打卡 & 5秒膝盖晴雨表',
    description: '补齐今日剩余动作、垫高冰敷消肿，花 5 秒记录今日疼痛/肿胀/屈膝角度，保住连续打卡记录！',
    rrule: 'FREQ=DAILY;COUNT=60'
  });

  // 2. 出院带药提醒（Day 1 - Day 20，共20天）
  pushTimedEvent({
    id: 'daily-med-20d',
    dateKey: startDay1,
    startTime: rem.med || '09:00',
    durationMin: 10,
    summary: `💊 服药提醒：${HOSPITAL_INFO.medication.name}`,
    description: `${HOSPITAL_INFO.medication.dosage}（共 20 粒）。${HOSPITAL_INFO.medication.note}`,
    rrule: 'FREQ=DAILY;COUNT=20'
  });

  // 3. 全部 10 个关键医疗/阶段解锁里程碑
  for (const m of MILESTONES) {
    const mDate = addDaysKey(surgeryDate, m.day);
    const nextDate = addDaysKey(surgeryDate, m.day + 1);
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${uid('milestone-' + m.id)}`);
    lines.push(`DTSTAMP:${nowStamp}`);
    lines.push(`DTSTART;VALUE=DATE:${formatIcsDateOnly(mDate)}`);
    lines.push(`DTEND;VALUE=DATE:${formatIcsDateOnly(nextDate)}`);
    lines.push(`SUMMARY:${escapeIcs(`${m.icon} [术后Day ${m.day}] ${m.title}`)}`);
    lines.push(`DESCRIPTION:${escapeIcs(`${m.medicalAlert}\n\n阶段说明：${m.desc}${urlNote}`)}`);
    if (appUrl) lines.push(`URL:${appUrl}`);
    lines.push('BEGIN:VALARM');
    lines.push('ACTION:DISPLAY');
    lines.push('TRIGGER:PT9H'); // 当天早上 9:00 弹窗提醒
    lines.push(`DESCRIPTION:${escapeIcs(`${m.icon} 术后Day ${m.day}：${m.title}`)}`);
    lines.push('END:VALARM');
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadRehabIcs(settings) {
  const appUrl = window.location.href.startsWith('http') ? window.location.href.split('#')[0] : '';
  const content = generateRehabIcs(settings, appUrl);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '左膝半月板术后90天康复提醒.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
