import {
  EXERCISES,
  GOLDEN_TIPS,
  HOSPITAL_INFO,
  MILESTONES,
  PHASES,
  getExercisesForDay,
  getPhaseForDay,
  getUpcomingMilestones
} from '../data/protocol.js';
import {
  addDaysKey,
  buildDoctorReport,
  calcDayCompletion,
  calcPostOpDay,
  calcStreakAndTotals,
  exportBackupJson,
  formatShortZhDate,
  getDayRecord,
  getUnlockedBadges,
  importBackupJson,
  loadState,
  saveState,
  toDateKey
} from './storage.js';
import { playTone } from './audio.js';
import { downloadRehabIcs } from './ics.js';

let state = loadState();
let activeTab = 'today';
let viewingDateKey = toDateKey(); // 允许左右切换查看/补录或预习
let activeCoachCleanup = null;
let activeDetailExerciseId = null;
let deferredInstallPrompt = null;
let toastTimer = null;

// ==================== 工具函数 ====================
function $(id) {
  return document.getElementById(id);
}

function showToast(msg, duration = 2200) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-visible'), duration);
}

function getFeedbackOpts() {
  return {
    sound: state.settings.soundEnabled,
    vibrate: state.settings.vibrateEnabled
  };
}

function formatClock(totalSec) {
  const s = Math.max(0, Math.ceil(totalSec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

// ==================== 轻点背景关闭 <dialog> 降级兼容（Modern Web Guidance） ====================
function installDialogLightDismissFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  }
}

// ==================== Tab 导航 ====================
function switchTab(tabName) {
  activeTab = tabName;
  for (const panel of document.querySelectorAll('.tab-panel')) {
    panel.hidden = panel.id !== `panel-${tabName}`;
  }
  for (const btn of document.querySelectorAll('.nav-item')) {
    const isAct = btn.dataset.tab === tabName;
    btn.classList.toggle('is-active', isAct);
    if (isAct) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
  renderAll();
}

// ==================== 今日驾驶舱渲染 ====================
function renderToday() {
  const todayKey = toDateKey();
  const postOpDay = Math.max(0, calcPostOpDay(state.settings.surgeryDate, viewingDateKey));
  const realPostOpDay = Math.max(0, calcPostOpDay(state.settings.surgeryDate, todayKey));
  const phase = getPhaseForDay(postOpDay);
  const rec = getDayRecord(state, viewingDateKey);
  const comp = calcDayCompletion(state, viewingDateKey, postOpDay);
  const stats = calcStreakAndTotals(state);

  // 头部连续打卡
  $('headerStreakText').textContent = `${stats.streak}天`;

  // 预览/非今日横幅
  const isToday = viewingDateKey === todayKey;
  const previewBanner = $('previewBanner');
  previewBanner.hidden = isToday;
  if (!isToday) {
    const label = viewingDateKey > todayKey ? '正在预习未来计划' : '正在查看历史日期';
    $('previewBannerText').textContent = `${label}：术后第 ${postOpDay} 天（${formatShortZhDate(viewingDateKey)}）`;
  }

  // Hero 卡片
  $('heroDayBadge').textContent = postOpDay === 0 ? '手术当天 (Day 0)' : `术后第 ${postOpDay} 天`;
  $('heroPhaseTitle').textContent = phase.title;
  $('heroDateMeta').textContent = `${viewingDateKey} · ${formatShortZhDate(viewingDateKey)}${isToday ? ' · 今天' : ''}`;

  const pct = Math.round(comp.ratio * 100);
  $('todayProgressRing').style.setProperty('--pct', pct);
  $('todayPctText').textContent = `${pct}%`;
  $('todayDoneCount').textContent = `${comp.doneCount}/${comp.totalCount}`;
  $('heroRomTarget').textContent = phase.romTarget;

  // 下一个里程碑
  const upcoming = getUpcomingMilestones(postOpDay);
  if (upcoming.length > 0) {
    const nextM = upcoming[0];
    const diff = nextM.day - postOpDay;
    const nextDate = addDaysKey(state.settings.surgeryDate, nextM.day);
    $('heroNextMilestone').textContent =
      diff === 0
        ? `就是今天！${nextM.icon} ${nextM.title}`
        : `${diff}天后 (${nextDate.slice(5)}) · ${nextM.title}`;
  } else {
    $('heroNextMilestone').textContent = '🏆 已达完全运动期';
  }

  $('heroKeyNote').textContent = `💡 阶段重点：${phase.keyNote}`;

  // 当日里程碑横幅
  const todayMilestone = MILESTONES.find(m => m.day === postOpDay);
  const alertEl = $('todayMilestoneAlert');
  if (todayMilestone) {
    alertEl.hidden = false;
    alertEl.textContent = todayMilestone.medicalAlert;
  } else {
    alertEl.hidden = true;
  }

  // 走路额度卡片
  const walkLimit = phase.walkLimitMin;
  const walkUsed = rec.walkMin || 0;
  $('walkNoteText').textContent = phase.walkNote;
  const walkBar = $('walkBarFill');
  const walkPill = $('walkStatusPill');

  if (walkLimit !== null) {
    $('walkCardTitle').innerHTML = `今日走路额度：<span id="walkUsedText">${walkUsed}</span> / <span id="walkLimitText">${walkLimit}</span> 分钟`;
    const wPct = Math.min(100, Math.round((walkUsed / walkLimit) * 100));
    walkBar.style.setProperty('--fill', `${wPct}%`);
    walkBar.classList.toggle('is-warn', walkUsed >= walkLimit * 0.8 && walkUsed <= walkLimit);
    walkBar.classList.toggle('is-danger', walkUsed > walkLimit);

    walkPill.classList.remove('is-warn', 'is-danger');
    if (walkUsed > walkLimit) {
      walkPill.textContent = '已超额 · 建议垫高冰敷';
      walkPill.classList.add('is-danger');
    } else if (walkUsed >= walkLimit * 0.8) {
      walkPill.textContent = '接近上限';
      walkPill.classList.add('is-warn');
    } else {
      walkPill.textContent = `余 ${Math.max(0, walkLimit - walkUsed)} 分钟`;
    }
  } else {
    $('walkCardTitle').innerHTML = `今日步行记录：<span id="walkUsedText">${walkUsed}</span> 分钟`;
    walkBar.style.setProperty('--fill', `${Math.min(100, Math.round((walkUsed / 60) * 100))}%`);
    walkBar.classList.remove('is-warn', 'is-danger');
    walkPill.classList.remove('is-warn', 'is-danger');
    walkPill.textContent = '循序恢复期';
  }

  // 吃药打卡卡片（Day 1–20 显示）
  const medCard = $('medCard');
  const showMed = postOpDay >= HOSPITAL_INFO.medication.startDay && postOpDay <= HOSPITAL_INFO.medication.endDay;
  medCard.hidden = !showMed;
  if (showMed) {
    const medBtn = $('medToggleBtn');
    medBtn.setAttribute('aria-pressed', rec.medTaken ? 'true' : 'false');
    medBtn.textContent = rec.medTaken ? '✅ 今日已服药 (75mg)' : '点此标记已服药';
  }

  // 冰敷卡片
  $('iceCountText').textContent = rec.iceCount || 0;

  // 屈伸 3 小时安全锁提示
  const lockBanner = $('flexionLockBanner');
  if (isToday && rec.lastFlexionTs) {
    const elapsedMin = Math.floor((Date.now() - rec.lastFlexionTs) / 60000);
    if (elapsedMin >= 0 && elapsedMin < 180) {
      const remain = 180 - elapsedMin;
      lockBanner.hidden = false;
      $('flexionLockText').textContent = `距离刚完成的屈膝练习已过 ${elapsedMin} 分钟；按医院“屈伸隔离原则”，建议再等 ${remain} 分钟（满3小时）后再练伸直，避免关节刺激肿胀。`;
    } else {
      lockBanner.hidden = true;
    }
  } else {
    lockBanner.hidden = true;
  }

  // 训练清单渲染
  renderExerciseList(postOpDay, rec);

  // 每日晴雨表渲染
  renderDailyLog(rec, realPostOpDay);
}

function renderExerciseList(postOpDay, rec) {
  const listEl = $('exerciseList');
  const exercises = getExercisesForDay(postOpDay);
  $('exerciseCountHint').textContent = `今日共 ${exercises.length} 项 · 点图片看医院示范`;

  listEl.innerHTML = exercises
    .map((ex) => {
      const val = rec.exercises?.[ex.id] || 0;
      const pct = Math.min(100, Math.round((val / ex.target) * 100));
      const isDone = val >= ex.target;

      let controlsHtml = '';
      if (ex.type === 'reps') {
        const adds = ex.quickAdds
          .map(
            (n) =>
              `<button type="button" class="btn-quick" data-action="add-rep" data-ex="${ex.id}" data-delta="${n}">+${n}</button>`
          )
          .join('');
        controlsHtml = `
          <div class="ex-quick-btns">${adds}</div>
          <button type="button" class="btn-coach ${isDone ? 'is-done' : ''}" data-action="coach" data-ex="${ex.id}">
            ${isDone ? '继续节拍练' : '▶ 节拍陪练'}
          </button>
        `;
      } else if (ex.type === 'sets') {
        const dots = Array.from({ length: ex.target }, (_, idx) => {
          const filled = idx < val;
          return `<button type="button" class="set-dot ${filled ? 'is-filled' : ''}" data-action="toggle-set" data-ex="${ex.id}" data-set="${idx + 1}" aria-label="第${idx + 1}组">${filled ? '✓' : idx + 1}</button>`;
        }).join('');
        controlsHtml = `
          <div class="set-dots">${dots}</div>
          <button type="button" class="btn-coach ${isDone ? 'is-done' : ''}" data-action="coach" data-ex="${ex.id}">
            ${isDone ? '已完成' : '⏱ 组间陪练'}
          </button>
        `;
      } else if (ex.type === 'timer') {
        controlsHtml = `
          <div class="ex-quick-btns">
            <button type="button" class="btn-quick" data-action="add-rep" data-ex="${ex.id}" data-delta="1">+1次完成</button>
            ${val > 0 ? `<button type="button" class="btn-quick" data-action="add-rep" data-ex="${ex.id}" data-delta="-1">-1</button>` : ''}
          </div>
          <button type="button" class="btn-coach ${isDone ? 'is-done' : ''}" data-action="coach" data-ex="${ex.id}">
            ⏱ 开启计时
          </button>
        `;
      } else {
        controlsHtml = `
          <div class="ex-quick-btns">
            <button type="button" class="btn-quick" data-action="detail" data-ex="${ex.id}">查看4种屈膝姿势</button>
          </div>
          <button type="button" class="btn-coach ${isDone ? 'is-done' : ''}" data-action="toggle-check" data-ex="${ex.id}">
            ${isDone ? '✅ 今日已完成' : '标记完成'}
          </button>
        `;
      }

      const unitLabel =
        ex.type === 'reps'
          ? `${val} / ${ex.target} 次`
          : ex.type === 'sets'
            ? `${val} / ${ex.target} 组`
            : `${val} / ${ex.target} 次`;

      return `
        <article class="ex-card ${isDone ? 'is-done' : ''}">
          <div class="ex-card__top">
            <button type="button" class="ex-thumb-btn" data-action="detail" data-ex="${ex.id}" aria-label="查看${escapeHtml(ex.name)}示范图与指导">
              <img src="${ex.image}" alt="${escapeHtml(ex.name)}医院示范" width="74" height="62" loading="lazy">
            </button>
            <div class="ex-info">
              <div class="ex-tags">
                <span class="tag">${escapeHtml(ex.category)}</span>
                ${ex.doctorTag ? `<span class="tag tag--doctor">${escapeHtml(ex.doctorTag)}</span>` : ''}
                ${ex.isOptional ? `<span class="tag tag--optional">选做巩固</span>` : ''}
                ${isDone ? `<span class="tag tag--done">✓ 达标</span>` : ''}
              </div>
              <button type="button" class="ex-name-btn" data-action="detail" data-ex="${ex.id}">
                <span>${escapeHtml(ex.name)}</span>
                <span aria-hidden="true" style="font-size:0.78rem;opacity:0.55;">ⓘ</span>
              </button>
              <p class="ex-sub">${escapeHtml(ex.displaySubtitle)}</p>
            </div>
          </div>
          ${ex.alternateHint ? `<p class="ex-alt-hint">${escapeHtml(ex.alternateHint)}</p>` : ''}
          <div class="ex-progress-row">
            <div class="bar-track"><div class="bar-fill ${isDone ? 'is-done' : ''}" style="--fill: ${pct}%;"></div></div>
            <span class="ex-progress-num">${unitLabel}</span>
          </div>
          <div class="ex-controls">${controlsHtml}</div>
        </article>
      `;
    })
    .join('');
}

function renderDailyLog(rec) {
  const log = rec.log || {};
  const painInput = $('painRange');
  if (typeof log.pain === 'number') {
    painInput.value = String(log.pain);
    $('painValDisplay').textContent = `${log.pain} / 10`;
  } else {
    painInput.value = '2';
    $('painValDisplay').textContent = '未记录（拖动记录）';
  }

  for (const btn of $('swellingGroup').querySelectorAll('.seg-btn')) {
    btn.classList.toggle('is-active', String(log.swelling) === btn.dataset.swelling);
  }

  $('romInput').value = typeof log.rom === 'number' ? String(log.rom) : '';
  $('noteInput').value = log.note || '';

  const rfBox = $('redflagChecks');
  const selected = new Set(log.redFlags || []);
  rfBox.innerHTML = HOSPITAL_INFO.redFlags
    .map(
      (flag, i) => `
      <label class="redflag-item">
        <input type="checkbox" data-redflag="${escapeHtml(flag)}" ${selected.has(flag) ? 'checked' : ''} id="rf-${i}">
        <span>${escapeHtml(flag)}</span>
      </label>
    `
    )
    .join('');

  const showWarn = selected.size > 0 || (typeof log.pain === 'number' && log.pain >= 7) || log.swelling === 3;
  $('redflagWarningBox').hidden = !showWarn;
}

// ==================== 路线图 Tab 渲染 ====================
function renderRoadmap() {
  const todayPostOp = Math.max(0, calcPostOpDay(state.settings.surgeryDate, toDateKey()));

  // 医生手写卡片
  $('handwrittenNotesCard').innerHTML = `
    <ul class="hw-list">
      ${HOSPITAL_INFO.doctorHandwrittenNotes
        .map((n) => `<li><strong>【${escapeHtml(n.label)}】</strong>${escapeHtml(n.text)}</li>`)
        .join('')}
    </ul>
  `;

  // 阶段时间线
  $('roadmapTimeline').innerHTML = PHASES.map((p) => {
    const isCurrent = todayPostOp >= p.startDay && todayPostOp <= p.endDay;
    const isPast = todayPostOp > p.endDay;
    const startDate = addDaysKey(state.settings.surgeryDate, p.startDay);
    const stageMilestones = MILESTONES.filter((m) => m.day >= p.startDay && m.day <= p.endDay);

    return `
      <article class="tl-card ${isCurrent ? 'is-current' : ''} ${isPast ? 'is-past' : ''}">
        <div class="tl-card__head">
          <span class="tl-badge">${isCurrent ? '📍 当前所在 · ' : ''}${escapeHtml(p.shortTitle)}</span>
          <span class="section-hint">${startDate.slice(5)} 起</span>
        </div>
        <h3 class="tl-title">${escapeHtml(p.title)}</h3>
        <p class="tl-meta"><strong>角度目标：</strong>${escapeHtml(p.romTarget)}</p>
        <p class="tl-meta"><strong>步行指引：</strong>${escapeHtml(p.walkNote)}</p>
        ${
          stageMilestones.length
            ? `<p class="tl-meta"><strong>节点：</strong>${stageMilestones.map((m) => `${m.icon}${m.title}(Day ${m.day})`).join(' · ')}</p>`
            : ''
        }
        <div class="tl-foot">
          <span class="section-hint">${escapeHtml(p.goal)}</span>
          <button type="button" class="btn-chip" data-preview-day="${p.startDay}">预习本阶段</button>
        </div>
      </article>
    `;
  }).join('');

  // 黄金锦囊
  $('goldenTipsGrid').innerHTML = GOLDEN_TIPS.map(
    (t) => `
      <article class="tip-card">
        <h3>${t.icon} ${escapeHtml(t.title)}</h3>
        <p>${escapeHtml(t.text)}</p>
      </article>
    `
  ).join('');
}

// ==================== 打卡与成就 Tab 渲染 ====================
function renderProgress() {
  const stats = calcStreakAndTotals(state);
  $('statStreak').textContent = `${stats.streak} 天`;
  $('statCheckedDays').textContent = `累计打卡 ${stats.checkedDays} 天 · 术后 Day ${Math.max(0, stats.todayPostOp)}`;
  $('statBestRom').textContent = stats.bestRom ? `${stats.bestRom}°` : '--°';
  $('statAnkle').textContent = stats.totalAnklePumps.toLocaleString();
  $('statSets').textContent = `${stats.totalSets} 组`;
  $('statIce').textContent = `累计垫高冰敷 ${stats.totalIce} 次`;

  // 90 天热力图（Day 1 到 Day 90）
  const todayKey = toDateKey();
  const hmHtml = [];
  for (let d = 1; d <= 90; d++) {
    const dKey = addDaysKey(state.settings.surgeryDate, d);
    const comp = calcDayCompletion(state, dKey, d);
    let level = 0;
    if (comp.ratio >= 0.85) level = 3;
    else if (comp.ratio >= 0.45) level = 2;
    else if (comp.hasAnyActivity) level = 1;
    const isToday = dKey === todayKey;
    const isFuture = dKey > todayKey;
    hmHtml.push(
      `<button type="button" class="hm-cell hm-l${level} ${isToday ? 'is-today' : ''} ${isFuture ? 'is-future' : ''}" data-hm-day="${d}" data-hm-date="${dKey}" aria-label="术后第${d}天，完成度${Math.round(comp.ratio * 100)}%">${d}</button>`
    );
  }
  $('heatmapGrid').innerHTML = hmHtml.join('');

  // 勋章墙
  const badges = getUnlockedBadges(state);
  $('badgesGrid').innerHTML = badges
    .map(
      (b) => `
      <article class="badge-card ${b.unlocked ? 'is-unlocked' : 'is-locked'}">
        <span class="badge-icon" aria-hidden="true">${b.icon}</span>
        <strong class="badge-title">${escapeHtml(b.title)}</strong>
        <span class="badge-desc">Day ${b.day} · ${escapeHtml(b.desc)}</span>
      </article>
    `
    )
    .join('');
}

// ==================== 设置 Tab 渲染 ====================
function renderSettings() {
  $('surgeryDateInput').value = state.settings.surgeryDate;
  $('soundToggle').checked = !!state.settings.soundEnabled;
  $('vibrateToggle').checked = !!state.settings.vibrateEnabled;
  $('remMorning').value = state.settings.reminders.morning;
  $('remAfternoon').value = state.settings.reminders.afternoon;
  $('remEvening').value = state.settings.reminders.evening;
  $('remMed').value = state.settings.reminders.med;
}

function renderAll() {
  if (activeTab === 'today') renderToday();
  else if (activeTab === 'roadmap') renderRoadmap();
  else if (activeTab === 'progress') renderProgress();
  else if (activeTab === 'settings') renderSettings();
}

// ==================== 动作详情弹窗 ====================
function openDetailModal(exId) {
  const postOpDay = Math.max(0, calcPostOpDay(state.settings.surgeryDate, viewingDateKey));
  const ex = getExercisesForDay(postOpDay).find((e) => e.id === exId) || EXERCISES.find((e) => e.id === exId);
  if (!ex) return;
  activeDetailExerciseId = ex.id;

  $('detailCategory').textContent = ex.category;
  $('detailTitle').textContent = ex.name;

  const extraGallery = ex.extraImages?.length
    ? `<div class="extra-gallery">${ex.extraImages
        .map(
          (img) => `
          <figure>
            <img src="${img.src}" alt="${escapeHtml(img.caption)}" width="180" height="120" loading="lazy">
            <figcaption>${escapeHtml(img.caption)}</figcaption>
          </figure>
        `
        )
        .join('')}</div>`
    : '';

  $('detailBody').innerHTML = `
    <figure class="detail-figure">
      <img src="${ex.image}" alt="${escapeHtml(ex.name)}医院官方示范图" width="320" height="200">
      <figcaption>北京清华长庚医院官方康复示范图 · ${escapeHtml(ex.displaySubtitle || ex.subtitle)}</figcaption>
    </figure>
    ${extraGallery}
    <h2 class="detail-section-title">✅ 标准动作要领</h2>
    <ol class="detail-list">
      ${ex.howTo.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
    </ol>
    <div class="detail-tips-box">
      <strong>💡 康复小 Tips 与防踩坑</strong>
      <ul>
        ${ex.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
      </ul>
    </div>
  `;

  $('detailStartCoachBtn').textContent = ex.type === 'check' ? '标记今日完成' : '▶ 开始沉浸式陪练';
  $('detailDialog').showModal();
}

// ==================== 沉浸式陪练弹窗（节拍器 / 分组30s休息 / 倒计时 / 冰敷） ====================
function stopActiveCoach() {
  if (typeof activeCoachCleanup === 'function') {
    activeCoachCleanup();
    activeCoachCleanup = null;
  }
}

function openIceCoachModal() {
  stopActiveCoach();
  $('coachTag').textContent = '🧊 消肿冰敷计时器';
  $('coachTitle').textContent = '垫高冰敷 20 分钟';
  const totalSec = 20 * 60;
  let remain = totalSec;
  let running = false;
  let timerId = null;

  const renderBody = () => {
    const pct = Math.round(((totalSec - remain) / totalSec) * 100);
    $('coachBody').innerHTML = `
      <div class="coach-stage">
        <div class="coach-ring" style="--ring-pct: ${pct};">
          <div class="coach-ring__inner">
            <span class="coach-big-num" id="iceClock">${formatClock(remain)}</span>
            <span class="coach-phase-label">${running ? '垫高静敷中…' : '准备冰敷'}</span>
          </div>
        </div>
        <p class="coach-sub-stat">小贴士：冰袋外垫干毛巾防冻伤；左腿垫高高于心脏，膝窝下方空出！</p>
        <div class="coach-btn-row">
          <button type="button" class="btn-primary" id="iceStartPause">${running ? '暂停' : '开始 20 分钟'}</button>
          <button type="button" class="btn-secondary" id="iceFinishNow">直接记 +1 次</button>
        </div>
      </div>
    `;

    $('iceStartPause').addEventListener('click', () => {
      if (running) {
        clearInterval(timerId);
        running = false;
        renderBody();
      } else {
        running = true;
        playTone('up', getFeedbackOpts());
        renderBody();
        timerId = setInterval(() => {
          remain -= 1;
          if (remain <= 0) {
            clearInterval(timerId);
            running = false;
            recordIceSession();
            playTone('complete', getFeedbackOpts());
            showToast('🧊 20 分钟冰敷完成！膝盖消肿 +1');
            $('coachDialog').close();
          } else {
            const clock = $('iceClock');
            if (clock) clock.textContent = formatClock(remain);
            const ring = $('coachBody').querySelector('.coach-ring');
            if (ring) ring.style.setProperty('--ring-pct', Math.round(((totalSec - remain) / totalSec) * 100));
          }
        }, 1000);
      }
    });

    $('iceFinishNow').addEventListener('click', () => {
      clearInterval(timerId);
      recordIceSession();
      playTone('complete', getFeedbackOpts());
      showToast('🧊 已记录本次冰敷！');
      $('coachDialog').close();
    });
  };

  activeCoachCleanup = () => clearInterval(timerId);
  renderBody();
  $('coachDialog').showModal();
}

function recordIceSession() {
  const rec = getDayRecord(state, viewingDateKey);
  rec.iceCount = (rec.iceCount || 0) + 1;
  saveState(state);
  renderToday();
}

function openExerciseCoachModal(exId) {
  stopActiveCoach();
  const postOpDay = Math.max(0, calcPostOpDay(state.settings.surgeryDate, viewingDateKey));
  const ex = getExercisesForDay(postOpDay).find((e) => e.id === exId) || EXERCISES.find((e) => e.id === exId);
  if (!ex) return;

  if (ex.type === 'check') {
    toggleCheckExercise(ex.id);
    return;
  }

  $('coachTag').textContent = ex.category;
  $('coachTitle').textContent = ex.name;

  // --- 类型 A: 高频节拍陪练（踝泵 / 股四头肌等长） ---
  if (ex.type === 'reps' && ex.pacer) {
    const steps = ex.pacer.steps;
    let stepIdx = 0;
    let secLeft = steps[0].seconds;
    let sessionReps = 0;
    let running = false;
    let timerId = null;

    const getVal = () => getDayRecord(state, viewingDateKey).exercises?.[ex.id] || 0;

    const updatePacerDom = () => {
      const st = steps[stepIdx];
      const pct = Math.round(((st.seconds - secLeft) / st.seconds) * 100);
      const ring = $('coachBody').querySelector('.coach-ring');
      if (ring) {
        ring.style.setProperty('--ring-pct', pct);
        ring.classList.toggle('is-cue-up', running && st.cue === 'up');
        ring.classList.toggle('is-cue-rest', running && st.cue === 'rest');
      }
      const numEl = $('pacerSec');
      if (numEl) numEl.textContent = `${secLeft}s`;
      const lblEl = $('pacerLabel');
      if (lblEl) lblEl.textContent = running ? st.label : '点开始跟着节奏练';
      const statEl = $('pacerStat');
      if (statEl) statEl.textContent = `本次已跟练 ${sessionReps} 次 · 今日累计 ${getVal()} / ${ex.target} 次`;
    };

    const renderBody = () => {
      $('coachBody').innerHTML = `
        <div class="coach-stage">
          <div class="coach-ring" style="--ring-pct: 0;">
            <div class="coach-ring__inner">
              <span class="coach-big-num" id="pacerSec">${secLeft}s</span>
              <span class="coach-phase-label" id="pacerLabel">${running ? steps[stepIdx].label : '点开始跟着节奏练'}</span>
            </div>
          </div>
          <p class="coach-sub-stat" id="pacerStat">本次已跟练 ${sessionReps} 次 · 今日累计 ${getVal()} / ${ex.target} 次</p>
          <div class="coach-btn-row">
            <button type="button" class="btn-primary" id="pacerToggleBtn">${running ? '暂停节奏' : '▶ 开始节拍引导'}</button>
          </div>
          <div class="coach-quick-strip">
            <p>自己边刷剧边练了？一键快捷补录今日次数：</p>
            <div class="ex-quick-btns" style="justify-content:center;">
              ${ex.quickAdds.map((n) => `<button type="button" class="btn-quick" data-coach-add="${n}">+${n}次</button>`).join('')}
            </div>
          </div>
        </div>
      `;

      $('pacerToggleBtn').addEventListener('click', () => {
        if (running) {
          clearInterval(timerId);
          running = false;
          $('pacerToggleBtn').textContent = '▶ 继续节拍引导';
          updatePacerDom();
        } else {
          running = true;
          $('pacerToggleBtn').textContent = '⏸ 暂停节奏';
          playTone(steps[stepIdx].cue, getFeedbackOpts());
          updatePacerDom();
          timerId = setInterval(() => {
            secLeft -= 1;
            if (secLeft <= 0) {
              stepIdx += 1;
              if (stepIdx >= steps.length) {
                stepIdx = 0;
                sessionReps += ex.pacer.repPerCycle;
                addExerciseProgress(ex.id, ex.pacer.repPerCycle, { silent: true });
              }
              secLeft = steps[stepIdx].seconds;
              playTone(steps[stepIdx].cue, getFeedbackOpts());
            }
            updatePacerDom();
          }, 1000);
        }
      });

      for (const btn of $('coachBody').querySelectorAll('[data-coach-add]')) {
        btn.addEventListener('click', () => {
          const delta = Number(btn.dataset.coachAdd);
          addExerciseProgress(ex.id, delta);
          updatePacerDom();
        });
      }
    };

    activeCoachCleanup = () => clearInterval(timerId);
    renderBody();
    $('coachDialog').showModal();
    return;
  }

  // --- 类型 B: 分组 + 自动 30 秒组间休息倒计时 ---
  if (ex.type === 'sets') {
    const restTotal = ex.restSec || 30;
    let restRemain = 0;
    let timerId = null;

    const renderBody = () => {
      const doneSets = getDayRecord(state, viewingDateKey).exercises?.[ex.id] || 0;
      const pct = restRemain > 0 ? Math.round(((restTotal - restRemain) / restTotal) * 100) : Math.round((doneSets / ex.target) * 100);
      const dots = Array.from({ length: ex.target }, (_, idx) => {
        const filled = idx < doneSets;
        return `<button type="button" class="set-dot ${filled ? 'is-filled' : ''}" data-coach-set="${idx + 1}">${filled ? '✓' : idx + 1}</button>`;
      }).join('');

      $('coachBody').innerHTML = `
        <div class="coach-stage">
          <div class="coach-ring" style="--ring-pct: ${pct};">
            <div class="coach-ring__inner">
              <span class="coach-big-num" id="setClock">${restRemain > 0 ? `${restRemain}s` : `${doneSets}/${ex.target}`}</span>
              <span class="coach-phase-label">${restRemain > 0 ? '组间放松休息' : doneSets >= ex.target ? '今日全组达标！' : '准备下一组'}</span>
            </div>
          </div>
          <p class="coach-sub-stat">${escapeHtml(ex.repsText || ex.subtitle)}</p>
          <div class="coach-sets-row">${dots}</div>
          <div class="coach-btn-row">
            <button type="button" class="btn-primary" id="completeSetBtn">
              ${doneSets >= ex.target ? '再加练 1 组' : `✅ 完成第 ${doneSets + 1} 组（开启${restTotal}s休息）`}
            </button>
          </div>
        </div>
      `;

      $('completeSetBtn').addEventListener('click', () => {
        addExerciseProgress(ex.id, 1);
        clearInterval(timerId);
        const nowDone = getDayRecord(state, viewingDateKey).exercises?.[ex.id] || 0;
        if (nowDone < ex.target) {
          restRemain = restTotal;
          renderBody();
          timerId = setInterval(() => {
            restRemain -= 1;
            if (restRemain <= 0) {
              clearInterval(timerId);
              playTone('complete', getFeedbackOpts());
              showToast(`🔔 休息结束！准备开始第 ${nowDone + 1} 组`);
              renderBody();
            } else {
              const clk = $('setClock');
              if (clk) clk.textContent = `${restRemain}s`;
              const ring = $('coachBody').querySelector('.coach-ring');
              if (ring) ring.style.setProperty('--ring-pct', Math.round(((restTotal - restRemain) / restTotal) * 100));
            }
          }, 1000);
        } else {
          restRemain = 0;
          renderBody();
        }
      });

      for (const dot of $('coachBody').querySelectorAll('[data-coach-set]')) {
        dot.addEventListener('click', () => {
          const targetSet = Number(dot.dataset.coachSet);
          const cur = getDayRecord(state, viewingDateKey).exercises?.[ex.id] || 0;
          setExerciseProgress(ex.id, cur === targetSet ? targetSet - 1 : targetSet);
          renderBody();
        });
      }
    };

    activeCoachCleanup = () => clearInterval(timerId);
    renderBody();
    $('coachDialog').showModal();
    return;
  }

  // --- 类型 C: 计时型（重心转移 / 单腿平衡 / 靠墙半蹲 / 固定单车 / 30分静蹲） ---
  if (ex.type === 'timer') {
    const totalSec = ex.durationSec || 300;
    let remain = totalSec;
    let running = false;
    let timerId = null;
    // 静蹲专属：支持一键穿插 1 分钟组间休
    const isStaticSquat = ex.id === 'static_squat_30m';
    let inMiniRest = false;
    let miniRestRemain = 60;

    const renderBody = () => {
      const doneCount = getDayRecord(state, viewingDateKey).exercises?.[ex.id] || 0;
      const pct = Math.round(((totalSec - remain) / totalSec) * 100);
      $('coachBody').innerHTML = `
        <div class="coach-stage">
          <div class="coach-ring" style="--ring-pct: ${pct};">
            <div class="coach-ring__inner">
              <span class="coach-big-num" id="timerClock">${formatClock(inMiniRest ? miniRestRemain : remain)}</span>
              <span class="coach-phase-label">${inMiniRest ? '站起休息 1 分钟' : running ? '保持稳定呼吸' : '准备开始计时'}</span>
            </div>
          </div>
          <p class="coach-sub-stat">今日已完成 ${doneCount} / ${ex.target} 次 · ${escapeHtml(ex.subtitle)}</p>
          <div class="coach-btn-row">
            <button type="button" class="btn-primary" id="timerStartPause">${running ? '暂停' : '▶ 开始计时'}</button>
            <button type="button" class="btn-secondary" id="timerMarkDone">直接记 +1 次</button>
          </div>
          ${
            isStaticSquat
              ? `<button type="button" class="btn-secondary btn-full" id="squatRestBtn">${inMiniRest ? '结束休息，继续下蹲' : '⏸ 力竭了：开启 1 分钟间歇休息'}</button>`
              : ''
          }
        </div>
      `;

      $('timerStartPause').addEventListener('click', () => {
        if (running) {
          clearInterval(timerId);
          running = false;
          renderBody();
        } else {
          running = true;
          playTone('up', getFeedbackOpts());
          renderBody();
          timerId = setInterval(() => {
            remain -= 1;
            if (inMiniRest) {
              miniRestRemain -= 1;
              if (miniRestRemain <= 0) {
                inMiniRest = false;
                miniRestRemain = 60;
                playTone('complete', getFeedbackOpts());
                showToast('🔔 1 分钟休息到！继续下一轮静蹲');
                renderBody();
                return;
              }
            }
            if (remain <= 0) {
              clearInterval(timerId);
              running = false;
              addExerciseProgress(ex.id, 1);
              playTone('complete', getFeedbackOpts());
              showToast(`🎉 ${ex.name}计时完成！`);
              $('coachDialog').close();
            } else {
              const clk = $('timerClock');
              if (clk) clk.textContent = formatClock(inMiniRest ? miniRestRemain : remain);
              const ring = $('coachBody').querySelector('.coach-ring');
              if (ring) ring.style.setProperty('--ring-pct', Math.round(((totalSec - remain) / totalSec) * 100));
            }
          }, 1000);
        }
      });

      $('timerMarkDone').addEventListener('click', () => {
        clearInterval(timerId);
        addExerciseProgress(ex.id, 1);
        $('coachDialog').close();
      });

      if (isStaticSquat && $('squatRestBtn')) {
        $('squatRestBtn').addEventListener('click', () => {
          inMiniRest = !inMiniRest;
          miniRestRemain = 60;
          playTone(inMiniRest ? 'rest' : 'up', getFeedbackOpts());
          renderBody();
        });
      }
    };

    activeCoachCleanup = () => clearInterval(timerId);
    renderBody();
    $('coachDialog').showModal();
  }
}

// ==================== 数据更新动作 ====================
function addExerciseProgress(exId, delta, { silent = false } = {}) {
  const rec = getDayRecord(state, viewingDateKey);
  const ex = EXERCISES.find((e) => e.id === exId);
  if (!ex) return;
  const prev = rec.exercises[exId] || 0;
  const next = Math.max(0, prev + delta);
  rec.exercises[exId] = next;

  if (ex.isFlexion && next > prev) {
    rec.lastFlexionTs = Date.now();
  }

  saveState(state);
  renderToday();

  if (!silent) {
    if (prev < ex.target && next >= ex.target) {
      playTone('complete', getFeedbackOpts());
      showToast(
        ex.isFlexion
          ? '🎉 屈膝打卡完成！记得立刻垫高冰敷 15–20 分钟'
          : `🎉 太棒了！「${ex.name}」今日达标！`
      );
    } else if (delta > 0) {
      playTone('tick', getFeedbackOpts());
      showToast(`已记录 ${ex.name} +${delta}`);
    }
  }
}

function setExerciseProgress(exId, val) {
  const rec = getDayRecord(state, viewingDateKey);
  const ex = EXERCISES.find((e) => e.id === exId);
  if (!ex) return;
  const prev = rec.exercises[exId] || 0;
  rec.exercises[exId] = Math.max(0, val);
  saveState(state);
  renderToday();
  if (prev < ex.target && val >= ex.target) {
    playTone('complete', getFeedbackOpts());
    showToast(`🎉 「${ex.name}」今日全组完成！`);
  } else {
    playTone('tick', getFeedbackOpts());
  }
}

function toggleCheckExercise(exId) {
  const rec = getDayRecord(state, viewingDateKey);
  const ex = EXERCISES.find((e) => e.id === exId);
  if (!ex) return;
  const cur = rec.exercises[exId] || 0;
  if (cur >= ex.target) {
    rec.exercises[exId] = 0;
    saveState(state);
    renderToday();
    showToast(`已取消「${ex.name}」完成标记`);
  } else {
    rec.exercises[exId] = ex.target;
    if (ex.isFlexion) rec.lastFlexionTs = Date.now();
    saveState(state);
    renderToday();
    playTone('complete', getFeedbackOpts());
    showToast(
      ex.isFlexion
        ? '✅ 屈膝完成！提醒：立刻垫高冰敷 15–20 分钟，3小时内不练伸直'
        : `✅ 「${ex.name}」已打卡！`
    );
  }
}

// ==================== 事件绑定 ====================
function bindEvents() {
  // 底部导航
  for (const btn of document.querySelectorAll('.nav-item')) {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  }

  $('streakJumpBtn').addEventListener('click', () => switchTab('progress'));

  // 日期前后切换 & 返回今天
  $('prevDayBtn').addEventListener('click', () => {
    const candidate = addDaysKey(viewingDateKey, -1);
    if (calcPostOpDay(state.settings.surgeryDate, candidate) < 0) {
      showToast('已经是手术当天 (Day 0) 啦');
      return;
    }
    viewingDateKey = candidate;
    renderToday();
  });

  $('nextDayBtn').addEventListener('click', () => {
    viewingDateKey = addDaysKey(viewingDateKey, 1);
    renderToday();
  });

  $('returnTodayBtn').addEventListener('click', () => {
    viewingDateKey = toDateKey();
    renderToday();
  });

  // 走路额度快捷按钮
  for (const btn of document.querySelectorAll('[data-walk-add]')) {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.walkAdd);
      const rec = getDayRecord(state, viewingDateKey);
      rec.walkMin = Math.max(0, (rec.walkMin || 0) + delta);
      saveState(state);
      playTone('tick', getFeedbackOpts());
      renderToday();
      const postOpDay = Math.max(0, calcPostOpDay(state.settings.surgeryDate, viewingDateKey));
      const limit = getPhaseForDay(postOpDay).walkLimitMin;
      if (limit !== null && rec.walkMin > limit) {
        showToast(`⚠️ 今日走路已超 ${limit} 分钟上限！建议立即躺下垫高冰敷`, 3200);
      }
    });
  }

  // 服药打卡
  $('medToggleBtn').addEventListener('click', () => {
    const rec = getDayRecord(state, viewingDateKey);
    rec.medTaken = !rec.medTaken;
    saveState(state);
    playTone(rec.medTaken ? 'complete' : 'tick', getFeedbackOpts());
    renderToday();
    showToast(rec.medTaken ? '💊 今日双氯芬酸钠已打卡' : '已取消服药标记');
  });

  // 冰敷计时器
  $('startIceTimerBtn').addEventListener('click', openIceCoachModal);

  // 训练列表事件委托
  $('exerciseList').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const exId = btn.dataset.ex;
    if (action === 'detail') openDetailModal(exId);
    else if (action === 'coach') openExerciseCoachModal(exId);
    else if (action === 'add-rep') addExerciseProgress(exId, Number(btn.dataset.delta));
    else if (action === 'toggle-set') {
      const targetSet = Number(btn.dataset.set);
      const cur = getDayRecord(state, viewingDateKey).exercises?.[exId] || 0;
      setExerciseProgress(exId, cur === targetSet ? targetSet - 1 : targetSet);
    } else if (action === 'toggle-check') {
      toggleCheckExercise(exId);
    }
  });

  // 详情弹窗 -> 开始陪练
  $('detailStartCoachBtn').addEventListener('click', () => {
    const exId = activeDetailExerciseId;
    $('detailDialog').close();
    if (exId) openExerciseCoachModal(exId);
  });

  // 关闭陪练弹窗时停止定时器
  $('coachDialog').addEventListener('close', () => {
    stopActiveCoach();
    $('coachDialog').returnValue = '';
  });

  // 每日晴雨表
  $('painRange').addEventListener('input', (e) => {
    const val = Number(e.target.value);
    const rec = getDayRecord(state, viewingDateKey);
    rec.log.pain = val;
    saveState(state);
    renderDailyLog(rec);
  });

  $('swellingGroup').addEventListener('click', (e) => {
    const btn = e.target.closest('.seg-btn');
    if (!btn) return;
    const rec = getDayRecord(state, viewingDateKey);
    rec.log.swelling = Number(btn.dataset.swelling);
    saveState(state);
    playTone('tick', getFeedbackOpts());
    renderDailyLog(rec);
  });

  $('romInput').addEventListener('change', (e) => {
    const val = e.target.value.trim();
    const rec = getDayRecord(state, viewingDateKey);
    rec.log.rom = val === '' ? null : Math.min(165, Math.max(0, Number(val)));
    saveState(state);
    if (rec.log.rom !== null) showToast(`📐 已记录今日屈膝 ${rec.log.rom}°`);
  });

  $('noteInput').addEventListener('change', (e) => {
    const rec = getDayRecord(state, viewingDateKey);
    rec.log.note = e.target.value.trim();
    saveState(state);
    showToast('📝 康复随记已保存');
  });

  $('redflagChecks').addEventListener('change', (e) => {
    const cb = e.target.closest('input[data-redflag]');
    if (!cb) return;
    const rec = getDayRecord(state, viewingDateKey);
    const set = new Set(rec.log.redFlags || []);
    if (cb.checked) set.add(cb.dataset.redflag);
    else set.delete(cb.dataset.redflag);
    rec.log.redFlags = Array.from(set);
    saveState(state);
    renderDailyLog(rec);
  });

  // 路线图：点击预习某阶段
  $('roadmapTimeline').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-preview-day]');
    if (!btn) return;
    const targetDay = Number(btn.dataset.previewDay);
    viewingDateKey = addDaysKey(state.settings.surgeryDate, targetDay);
    switchTab('today');
    showToast(`正在预习术后第 ${targetDay} 天计划`);
  });

  // 热力图方格查看
  $('heatmapGrid').addEventListener('click', (e) => {
    const cell = e.target.closest('[data-hm-day]');
    if (!cell) return;
    const d = Number(cell.dataset.hmDay);
    const dKey = cell.dataset.hmDate;
    const comp = calcDayCompletion(state, dKey, d);
    const rec = state.days[dKey];
    const insp = $('heatmapInspector');
    insp.hidden = false;
    const swellingMap = { 0: '无肿胀', 1: '微肿', 2: '中度', 3: '明显肿胀' };
    if (!rec) {
      insp.innerHTML = `<strong>术后 Day ${d}（${dKey}）</strong>：暂无打卡记录。 <button type="button" class="btn-chip" id="jumpDayBtn">前往查看</button>`;
    } else {
      const pain = typeof rec.log?.pain === 'number' ? `疼痛 ${rec.log.pain}/10` : '疼痛未填';
      const sw = typeof rec.log?.swelling === 'number' ? swellingMap[rec.log.swelling] : '肿胀未填';
      const rom = rec.log?.rom ? ` · 屈膝 ${rec.log.rom}°` : '';
      insp.innerHTML = `<strong>术后 Day ${d}（${dKey}）</strong> · 完成度 ${Math.round(comp.ratio * 100)}%<br>${pain} · ${sw}${rom} · 走路 ${rec.walkMin || 0} 分 · 冰敷 ${rec.iceCount || 0} 次 <button type="button" class="btn-chip" id="jumpDayBtn" style="margin-left:6px;">打开当天</button>`;
    }
    $('jumpDayBtn').addEventListener('click', () => {
      viewingDateKey = dKey;
      switchTab('today');
    });
  });

  // 复诊报告
  $('openReportBtn').addEventListener('click', () => {
    $('reportPre').textContent = buildDoctorReport(state);
    $('reportDialog').showModal();
  });

  $('copyReportBtn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('reportPre').textContent);
      showToast('✅ 复诊摘要已复制，可直接粘贴给医生/随访护士');
    } catch {
      showToast('请长按上方文本手动复制');
    }
  });

  // 数据备份 & 恢复
  $('exportBackupBtn').addEventListener('click', () => {
    const blob = new Blob([exportBackupJson(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `左膝康复备份_${toDateKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('💾 备份文件已下载');
  });

  $('copyBackupBtn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exportBackupJson(state));
      showToast('✅ 备份数据已复制到剪贴板');
    } catch {
      showToast('复制失败，请使用“导出备份文件”');
    }
  });

  $('importBackupBtn').addEventListener('click', () => {
    $('importTextarea').value = '';
    $('importFileInput').value = '';
    $('importDialog').showModal();
  });

  $('importFileInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      $('importTextarea').value = String(reader.result || '');
    };
    reader.readAsText(file);
  });

  $('confirmImportBtn').addEventListener('click', () => {
    const raw = $('importTextarea').value.trim();
    if (!raw) {
      showToast('请先粘贴或选择备份文件');
      return;
    }
    try {
      state = importBackupJson(raw);
      $('importDialog').close();
      renderAll();
      showToast('✅ 康复数据已成功恢复！');
    } catch (err) {
      showToast(`❌ ${err.message}`);
    }
  });

  // 设置与日历导出
  const updateReminder = () => {
    state.settings.reminders.morning = $('remMorning').value || '09:30';
    state.settings.reminders.afternoon = $('remAfternoon').value || '14:30';
    state.settings.reminders.evening = $('remEvening').value || '19:30';
    state.settings.reminders.med = $('remMed').value || '09:00';
    saveState(state);
  };
  for (const id of ['remMorning', 'remAfternoon', 'remEvening', 'remMed']) {
    $(id).addEventListener('change', updateReminder);
  }

  $('downloadIcsBtn').addEventListener('click', () => {
    updateReminder();
    downloadRehabIcs(state.settings);
    showToast('📅 已生成 .ics 康复日历，请点击下载文件导入手机日历！', 3400);
  });

  $('surgeryDateInput').addEventListener('change', (e) => {
    if (!e.target.value) return;
    state.settings.surgeryDate = e.target.value;
    saveState(state);
    viewingDateKey = toDateKey();
    renderAll();
    showToast(`已更新手术日期为 ${e.target.value}`);
  });

  $('soundToggle').addEventListener('change', (e) => {
    state.settings.soundEnabled = e.target.checked;
    saveState(state);
    if (e.target.checked) playTone('tick', getFeedbackOpts());
  });

  $('vibrateToggle').addEventListener('change', (e) => {
    state.settings.vibrateEnabled = e.target.checked;
    saveState(state);
    if (e.target.checked) playTone('tick', getFeedbackOpts());
  });

  // 安卓 PWA 一键安装监听
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = $('pwaInstallBtn');
    btn.hidden = false;
  });

  $('pwaInstallBtn').addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    $('pwaInstallBtn').hidden = true;
    if (outcome === 'accepted') showToast('🎉 正在添加到你的手机桌面！');
  });
}

// ==================== 注册 Service Worker ====================
function registerServiceWorker() {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('SW registration failed:', err);
    });
  }
}

// ==================== 启动 ====================
installDialogLightDismissFallback();
bindEvents();
renderAll();
registerServiceWorker();
