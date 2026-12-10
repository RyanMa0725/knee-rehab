/**
 * 左膝关节镜下半月板成形术 · 90天+康复方案数据
 * 数据来源：北京清华长庚医院 骨科运动医学
 * - 《术后康复运动.pdf》（含医生手写批注）
 * - 《康复训练.pdf》（膝关节术前康复教育）
 * - 《出院指导.pdf》（含出院带药与护理节点）
 */

export const DEFAULT_SURGERY_DATE = '2026-12-09'; // Day 0 手术当天，2026-12-10 为术后第 1 天

export const HOSPITAL_INFO = {
  hospital: '北京清华长庚医院 骨科运动医学',
  procedure: '左膝关节镜下半月板成形术（修整/切除）',
  medication: {
    name: '双氯芬酸钠双释肠溶胶囊',
    spec: '75mg × 20粒',
    dosage: '每日一次，每次 1 粒（75mg）口服',
    startDay: 1,
    endDay: 20,
    note: '建议餐后温水整粒吞服；如疼痛明显缓解可咨询医生是否停用，切勿超量。'
  },
  redFlags: [
    '膝关节疼痛突然明显加重或持续加剧',
    '膝关节肿胀明显加重、皮温明显发烫',
    '全身发热或伤口处红肿、渗液、流脓',
    '小腿或足趾发青、发紫、苍白或麻木发凉'
  ],
  doctorHandwrittenNotes: [
    { label: '行走总原则', text: '2周以内少走路，3周后逐渐恢复，6–8周后快走（第1周≤10分/日，第2周≤20分/日，第3周≤30分/日）。' },
    { label: '靠墙半蹲时机', text: '医生手写将靠墙半蹲练习从术后1周调整为【术后2周–3周】开始。' },
    { label: '大角度屈膝频率', text: '医生手写标注第3周140°被动屈曲【2天一次】，与术前宣教“早期每两日一次大角度屈伸”一致。' },
    { label: '角度里程碑', text: '医生逐一圈出关键角度：第4天 70–80° → 第1周 >90° → 第2周 120–130° → 第3周 140° → 第5周 150°。' }
  ]
};

/**
 * 完整康复阶段（用于今日驾驶舱 & 90天全景路线图）
 */
export const PHASES = [
  {
    id: 'p1_acute',
    title: '早期 · 消肿防血栓与唤醒',
    shortTitle: 'Day 0–3',
    startDay: 0,
    endDay: 3,
    romTarget: '暂不强行屈膝，保持完全伸直位垫高',
    romDeg: 0,
    walkLimitMin: 10,
    walkNote: '术后第1周每日负重行走不超过 10 分钟（手术当天仅限去厕所）',
    goal: '消除肿胀、预防下肢深静脉血栓、唤醒大腿前后侧肌力。',
    keyNote: '双腿常规伸直垫高高于心脏，足尖朝正上方，膝关节下方务必空出！'
  },
  {
    id: 'p1_flex_start',
    title: '早期 · 拆棉花腿与初启屈膝',
    shortTitle: 'Day 4–6',
    startDay: 4,
    endDay: 6,
    romTarget: '主动屈膝达 70–80°（第5天加站立 0–45° 伸屈）',
    romDeg: 80,
    walkLimitMin: 10,
    walkNote: '仍在第1周内，每日负重行走 ≤ 10 分钟，伤口严禁沾水',
    goal: '拆除棉花腿改换绷带，启动安全角度屈膝与单腿平衡训练。',
    keyNote: '屈膝练习后务必垫高冰敷 15–20 分钟；屈曲前后 3 小时内不得练伸直！'
  },
  {
    id: 'p2_week1',
    title: '早期进阶 · 突破 90° 与逐步脱拐',
    shortTitle: 'Day 7–13 (第2周)',
    startDay: 7,
    endDay: 13,
    romTarget: '主动屈曲 > 90°',
    romDeg: 95,
    walkLimitMin: 20,
    walkNote: '医生手写“2周以内少走路”，出院指导：第2周负重行走 ≤ 20 分钟/日',
    goal: '突破 90° 屈膝大关，建立单足站立稳定，可逐步不用拐杖行走。',
    keyNote: '医生手写已将“靠墙半蹲”推迟至 2–3 周开始，本周先稳扎稳打冲 90°+。'
  },
  {
    id: 'p3_week2',
    title: '中期 · 拆线自由与 120–130°',
    shortTitle: 'Day 14–20 (第3周)',
    startDay: 14,
    endDay: 20,
    romTarget: '主动屈曲至 120–130°',
    romDeg: 130,
    walkLimitMin: 30,
    walkNote: '第3周负重行走 ≤ 30 分钟/日；无明显肿痛不稳可恢复正常步态',
    goal: '术后满2周拆线拆绷带，开启靠墙半蹲（按医生手写2–3周开启），提升控制力。',
    keyNote: '若靠墙半蹲引起疼痛或肿胀加重，立即暂停该项或复诊咨询。'
  },
  {
    id: 'p3_week3',
    title: '中期 · 隔日 140° 冲刺与步态恢复',
    shortTitle: 'Day 21–34 (第4–5周)',
    startDay: 21,
    endDay: 34,
    romTarget: '被动屈曲至 140°（2天一次）',
    romDeg: 140,
    walkLimitMin: null,
    walkNote: '医生手写“3周后逐渐恢复”，循序渐进增加日常行走，以次日不肿痛为准',
    goal: '每两日一次大角度被动屈曲至 140°，巩固膝关节完全伸直与稳定性。',
    keyNote: '屈曲切忌每日蛮力硬掰！严格遵循“2天一次”与“练后冰敷 20 分钟”。'
  },
  {
    id: 'p4_week5',
    title: '中期强化 · 150° 与固定单车',
    shortTitle: 'Day 35–41 (第5周)',
    startDay: 35,
    endDay: 41,
    romTarget: '主动屈曲达 150° 且基本无痛',
    romDeg: 150,
    walkLimitMin: null,
    walkNote: '日常步态自然流畅，开启无负荷/轻负荷固定自行车训练',
    goal: '关节活动度逼近全角，通过固定单车温和润滑关节并提升耐力。',
    keyNote: '固定单车座椅高度以脚蹬至最低点时膝微屈 15–20° 为宜，切忌一上来加阻力。'
  },
  {
    id: 'p4_week6_8',
    title: '中期冲刺 · 健侧同角与快走',
    shortTitle: 'Day 42–59 (第6–8周)',
    startDay: 42,
    endDay: 59,
    romTarget: '主动屈伸与健侧完全相同且无痛',
    romDeg: 155,
    walkLimitMin: null,
    walkNote: '医生手写“6–8周后快走”；目标上下楼、骑车、行走 5000m 以上无肿痛',
    goal: '全面对齐健侧活动度，加入患侧单腿 45° 半蹲，恢复高质量日常生活。',
    keyNote: '单腿 45° 半蹲注意膝盖对准第二脚趾，不要内扣，也不要超过脚尖太多。'
  },
  {
    id: 'p5_month2_3',
    title: '后期 · 强化肌力与关节稳定',
    shortTitle: 'Day 60–89 (2–3个月)',
    startDay: 60,
    endDay: 89,
    romTarget: '全角度无痛自如',
    romDeg: 155,
    walkLimitMin: null,
    walkNote: '全面恢复日常活动，逐步开展基础运动准备',
    goal: '深度强化股四头肌与下肢稳定，为 3 个月后全面回归运动打牢地基。',
    keyNote: '必要时可戴护膝保护，但医生强调“只主张在剧烈运动时使用”，平时不依赖。'
  },
  {
    id: 'p6_month3plus',
    title: '恢复运动期 · 重返运动场',
    shortTitle: 'Day 90+ (3个月后)',
    startDay: 90,
    endDay: 180,
    romTarget: '全角度无痛 + 患健肌力达健侧 85% 以上',
    romDeg: 155,
    walkLimitMin: null,
    walkNote: '逐步恢复慢跑、跳绳、游泳（早期禁止蛙泳）及各类专项运动',
    goal: '完成 30 分钟静蹲 + VMO 抗阻强化 + 跑跳敏捷训练，通过肌力考核全面复出！',
    keyNote: '静蹲考核目标：屈膝 80° 一口气坚持 20 分钟；游泳早期严禁蛙泳（蹬夹伤半月板）。'
  }
];

/**
 * 关键医疗里程碑（用于首页倒计时提醒、日历导出、勋章解锁）
 */
export const MILESTONES = [
  { id: 'm_day1', day: 1, icon: '🧊', title: '术后破冰 Day 1', desc: '完成首日消肿与肌力唤醒（踝泵+等长+抬腿）', badge: true, medicalAlert: '今天开始加入直抬腿、侧抬腿、后抬腿与重心微转移；走路严格控制在 10 分钟以内！' },
  { id: 'm_day4', day: 4, icon: '🩹', title: '告别棉花腿', desc: '拆除棉花腿改换绷带，伤口禁沾水，初启 70–80° 屈膝', badge: true, medicalAlert: '🏥 今日节点：术后第 4 天拆除棉花腿更换绷带（伤口避水），开始 70–80° 主动屈膝与单腿站立平衡！' },
  { id: 'm_day5', day: 5, icon: '📐', title: '站立屈伸开启', desc: '新增站立位 0–45° 主动伸屈练习，练后冰敷 20 分钟', badge: false, medicalAlert: '今天解锁【站立位 0–45° 主动伸屈】，30次/组，2–3组/日，练完记得冰敷 20 分钟。' },
  { id: 'm_day7', day: 7, icon: '🎯', title: '突破 90° 大关', desc: '术后满 1 周，主动屈曲 > 90°，逐步不用拐行走', badge: true, medicalAlert: '🎉 满 1 周啦！今日目标屈膝 > 90°；本周每日走路额度放宽至 20 分钟（仍要少走路）。' },
  { id: 'm_day14', day: 14, icon: '✂️', title: '拆线自由', desc: '术后满 2 周拆线拆绷带，主动屈曲 120–130°', badge: true, medicalAlert: '🏥 重要节点：术后满 2 周去拆线拆绷带！解锁【靠墙半蹲（医生手写 2–3 周开始）】，本周走路限额 30 分钟/日。' },
  { id: 'm_day21', day: 21, icon: '🔥', title: '140° 隔日冲刺', desc: '术后 3 周，被动屈曲至 140°（每2天一次），走路逐渐恢复', badge: true, medicalAlert: '🎉 满 3 周！医生手写“3周后逐渐恢复走路”，被动屈曲目标 140°（严格 2 天练一次，避免肿胀）。' },
  { id: 'm_day35', day: 35, icon: '🚴', title: '150° 单车启航', desc: '术后 5 周，主动屈曲 150° 基本无痛，开启固定自行车', badge: true, medicalAlert: '🚴 满 5 周！主动屈曲目标 150°，解锁【固定自行车无负荷/轻负荷练习】30分×2次/日！' },
  { id: 'm_day42', day: 42, icon: '🚶‍♂️', title: '健侧同角 · 快走达成', desc: '术后 6–8 周，屈伸同健侧无痛，快走/5000米无肿痛', badge: true, medicalAlert: '⚡ 满 6 周！医生手写“6–8周后快走”，解锁【患侧单腿 45° 半蹲】，向 5000 米无痛进发！' },
  { id: 'm_day60', day: 60, icon: '🛡️', title: '两个月稳健期', desc: '全面恢复日常活动，强化肌力与关节稳定', badge: true, medicalAlert: '🛡️ 术后满 2 个月！日常活动基本全面恢复，持续强化肌力，为 3 个月重返运动蓄力。' },
  { id: 'm_day90', day: 90, icon: '🏆', title: '重返运动场', desc: '术后 3 个月，静蹲 30 分钟专项 + 慢跑/游泳（禁蛙泳）', badge: true, medicalAlert: '🏆 术后满 3 个月！解锁 30 分钟静蹲强化、VMO 抗阻与跑跳敏捷训练（提醒：游泳早期禁蛙泳）。' }
];

/**
 * 全部训练动作库（完整对应医院两份 PDF 的 22 张官方示范图 + 执行细节 + 陪练参数）
 * type:
 *  - 'reps'  : 高频计数型（带节拍引导 + 快捷加数 +20/+50/+100）
 *  - 'sets'  : 分组型（点亮组数 + 自动 30 秒组间休息倒计时）
 *  - 'timer' : 计时型（一键倒计时 / 静蹲循环计时）
 *  - 'check' : 打卡型（活动度/复合流程/专项动作）
 */
export const EXERCISES = [
  // ========= 基础防血栓与等长肌力（Day 0 起） =========
  {
    id: 'ankle_pump',
    name: '踝泵练习',
    subtitle: '勾脚背 4s → 放 2s → 踩脚 4s → 放 2s',
    category: '消肿防血栓',
    startDay: 0,
    endDay: 20, // 恢复完全居家日常活动后可停，但前3周为核心
    optionalAfterDay: 14,
    type: 'reps',
    target: 1000,
    unit: '次/日',
    quickAdds: [20, 50, 100],
    pacer: {
      steps: [
        { label: '用力勾脚背（背伸）', seconds: 4, cue: 'up' },
        { label: '自然放松', seconds: 2, cue: 'rest' },
        { label: '用力往下踩（跖屈）', seconds: 4, cue: 'down' },
        { label: '自然放松', seconds: 2, cue: 'rest' }
      ],
      repPerCycle: 1
    },
    image: 'assets/exercises/ankle-pump.jpg',
    howTo: [
      '平躺或半卧，双腿自然伸直放松。',
      '全力向上勾起脚尖（踝背伸）保持 4 秒，放松 2 秒。',
      '再用力向下踩脚尖至极限（踝跖屈）保持 4 秒，放松 2 秒。',
      '一勾一踩全范围算 1 次，尽可能多做，每天不少于 1000 次。'
    ],
    tips: [
      '速度要“慢而用力”，切忌像抖腿一样快速乱晃，慢速全幅度泵血消肿效果最好！',
      '可以边看剧、边回微信边练；每 10 分钟大约能做 50 次，分碎片时间轻松凑满。',
      '下地后也可尝试坐位抗重力练习；随着后期走路增多、完全恢复居家活动后可停止。'
    ],
    doctorTag: '医院打钩必做'
  },
  {
    id: 'quad_iso',
    name: '股四头肌等长练习',
    subtitle: '绷紧大腿前侧 4s → 放松 2s',
    category: '肌力唤醒',
    startDay: 0,
    endDay: 41,
    optionalAfterDay: 21,
    type: 'reps',
    target: 1000,
    unit: '次/日',
    quickAdds: [20, 50, 100],
    pacer: {
      steps: [
        { label: '绷紧大腿前侧（膝窝下压）', seconds: 4, cue: 'up' },
        { label: '完全放松肌肉', seconds: 2, cue: 'rest' }
      ],
      repPerCycle: 1
    },
    image: 'assets/exercises/quad-iso.jpg',
    howTo: [
      '仰卧或长坐位，患腿伸直平放床面。',
      '用力绷紧大腿前侧肌肉（想象把膝盖窝往床面压平、髌骨往大腿根方向轻提），保持 4 秒。',
      '完全放松 2 秒，在不增加关节疼痛的前提下每天不少于 1000 次。'
    ],
    tips: [
      '把手轻放在大腿前侧内上方，能摸到肌肉明显变硬鼓起就说明发力找对了！',
      '可以和踝泵交替着做，防止大腿肌肉“失忆”萎缩。',
      '记住不憋气，保持正常均匀呼吸。'
    ],
    doctorTag: '医院打钩必做'
  },
  {
    id: 'hamstring_iso',
    name: '腘绳肌等长练习',
    subtitle: '伸直下压床面 · 勿挺腰',
    category: '肌力唤醒',
    startDay: 0,
    endDay: 41,
    optionalAfterDay: 21,
    type: 'sets',
    target: 5,
    repsText: '15–20次/组，每日 4–5 组',
    restSec: 30,
    image: 'assets/exercises/hamstring-iso.jpg',
    howTo: [
      '仰卧位，患腿伸直平放床面。',
      '用脚跟与整个下肢用力向下压床面，感受大腿后侧（腘绳肌）及臀部紧绷收缩。',
      '保持发力 4–5 秒后放松 2 秒，重复 15–20 次为 1 组。'
    ],
    tips: [
      '⚠️ 医院重点提醒：下压时腰部贴稳床面，【千万不要挺腰/拱屁股】代偿！',
      '把注意力放在大腿后侧和屁股收紧的感觉上，不要引起膝盖后窝刺痛。'
    ],
    doctorTag: '医院打钩必做'
  },

  // ========= 术后第 1 天起新增 =========
  {
    id: 'straight_leg_raise',
    name: '仰卧直抬腿练习',
    subtitle: '抬高 15cm(15°) 保持至力竭 · 10次×4–5组',
    category: '核心肌力',
    startDay: 1,
    endDay: 89,
    type: 'sets',
    target: 5,
    repsText: '10次/组，4–5组/日，组间休 30 秒',
    restSec: 30,
    image: 'assets/exercises/straight-leg-raise.jpg',
    howTo: [
      '仰卧，健侧（右腿）屈膝踩床稳定骨盆，患侧（左腿）膝盖完全伸直。',
      '先绷紧左大腿股四头肌并勾脚尖，再将整条左腿直直抬高至足跟离床约 15cm（与床面成 15° 角）。',
      '在空中稳定保持至轻微酸胀/力竭后缓慢放下片刻，继续下一次；10 次/组，每日 4–5 组，组间休息 30 秒。'
    ],
    tips: [
      '高度千万别抬太高！15cm（约一拳半到两拳高）对股四头肌刺激最强，抬太高反而变成练髂腰肌了。',
      '如果抬起时感觉膝盖打弯（伸不直），先绷紧股四头肌再抬，宁可少抬几秒也要保持笔直！',
      '后期变轻松后，可在踝关节加绑沙袋递增负荷。'
    ],
    doctorTag: 'Day 1 打钩开启'
  },
  {
    id: 'side_leg_raise',
    name: '侧抬腿练习',
    subtitle: '侧卧外展抬腿 · 10次×4–5组',
    category: '核心肌力',
    startDay: 1,
    endDay: 89,
    type: 'sets',
    target: 5,
    repsText: '10次/组，4–5组/日，组间休 30 秒',
    restSec: 30,
    image: 'assets/exercises/side-leg-raise.jpg',
    howTo: [
      '右侧卧（健侧在下，患侧左腿在上），下方右腿微屈稳定身体，左腿保持完全伸直。',
      '脚尖朝向正前方（不要脚尖朝天外翻），将左腿向正上方缓慢抬起约 30–40°。',
      '在顶点停顿 2–3 秒后缓慢下放；10 次/组，每日 4–5 组，组间休息 30 秒。'
    ],
    tips: [
      '这个动作练的是臀中肌，对术后走路稳不稳、防膝内扣超级关键！',
      '腰盆保持垂直床面不要向后倒，能感觉到屁股外侧酸胀就练对了。'
    ],
    doctorTag: 'Day 1 打钩开启'
  },
  {
    id: 'prone_leg_raise',
    name: '俯卧后抬腿练习',
    subtitle: '俯卧伸直抬离床 5cm · 10次×4–5组',
    category: '核心肌力',
    startDay: 1,
    endDay: 89,
    type: 'sets',
    target: 5,
    repsText: '10次/组，4–5组/日，组间休 30 秒',
    restSec: 30,
    image: 'assets/exercises/prone-leg-raise.jpg',
    howTo: [
      '俯卧在床上，双手垫在额头下方放松颈部。',
      '保持左膝完全伸直，用臀部与大腿后侧发力将左腿向后抬起，至足尖离床约 5 厘米为 1 次。',
      '停顿 2–3 秒后缓慢放下；10 次/组，每日 4–5 组，组间休息 30 秒。'
    ],
    tips: [
      '在《康复训练.pdf》中医生专门打了钩！',
      '幅度只需要离床 5cm 即可，切忌为了抬高而用力塌腰，保护腰椎。',
      '前几天裹着棉花腿趴着如不舒服，可在小腹下方垫一个薄枕头。'
    ],
    doctorTag: '术前宣教打钩'
  },
  {
    id: 'weight_shift',
    name: '负重及重心转移平衡',
    subtitle: '微痛范围内左右交替移重心 · 5分×2次',
    category: '负重平衡',
    startDay: 1,
    endDay: 6,
    type: 'timer',
    durationSec: 300,
    target: 2,
    unit: '次/日 (每次5分)',
    image: 'assets/exercises/weight-shift-lr.jpg',
    extraImages: [
      { src: 'assets/exercises/weight-shift-fb.jpg', caption: '前后向负重示意' }
    ],
    howTo: [
      '在床边或扶稳拐杖/椅背保护下站立，双脚分开与肩同宽。',
      '在无痛或仅轻微可耐受酸胀范围内，缓慢将身体重心从右脚平移到左脚，停留 2–3 秒再移回右脚。',
      '循序渐进也可做前后重心转移；每次 5 分钟，每日 2 次。'
    ],
    tips: [
      '⚠️ 动作一定要慢，双手随时扶着稳固的床栏/墙面保护，绝不冒险。',
      '若左膝出现明显锐痛，立刻减小向左腿转移的重量比例。'
    ]
  },

  // ========= 术后第 4 天起新增 =========
  {
    id: 'single_leg_balance',
    name: '单腿站立平衡练习',
    subtitle: '保护下患侧单腿站稳 · 5分×2–3次',
    category: '负重平衡',
    startDay: 4,
    endDay: 41,
    type: 'timer',
    durationSec: 300,
    target: 3,
    unit: '次/日 (每次5分)',
    image: 'assets/exercises/weight-shift-lr.jpg',
    howTo: [
      '站在床边或墙边有扶手保护的位置，双脚站稳后将重心移至左腿（患侧）。',
      '缓慢抬起健侧右脚离开地面几厘米，保持左膝微屈不要完全锁死，维持身体平衡。',
      '累计练习 5 分钟/次（中间累了可放脚歇几秒再抬），每日 2–3 次。'
    ],
    tips: [
      '术后第 4 天拆完棉花腿开始练，练好这项是第 1 周顺利脱拐行走的基石！',
      '眼睛平视前方一个固定点，核心微微收紧，更容易站稳。'
    ]
  },
  {
    id: 'patella_mob',
    name: '髌骨松动术（屈膝前热身）',
    subtitle: '上下左右推动髌骨 · 各20次 × 2–3次',
    category: '活动度热身',
    startDay: 4,
    endDay: 41,
    type: 'sets',
    target: 2,
    repsText: '上下左右4个方向各20次，每日 2–3 次',
    restSec: 15,
    image: 'assets/exercises/quad-iso.jpg',
    howTo: [
      '坐位或仰卧，【大腿必须完全放松】，摸到膝盖前方可滑动的圆形骨头（髌骨/膝盖骨）。',
      '用手掌根或拇指食指轻柔抵住髌骨边缘，分别向 上、下、左、右 四个方向缓慢用力推至极限位置并停顿 1 秒。',
      '每个方向推 20 次，每日 2–3 次，特别适合放在屈膝训练前做！'
    ],
    tips: [
      '如果大腿没放松，髌骨是推不动的！先深呼吸让股四头肌软下来再推。',
      '能有效防止术后关节粘连和髌骨活动度下降，手法要轻柔缓慢，不要戳压伤口。'
    ]
  },
  {
    id: 'flexion_rom',
    name: '膝关节屈曲活动度练习',
    subtitle: '随周数递增目标：70° → 90° → 130° → 140° → 150°',
    category: '关节活动度',
    startDay: 4,
    endDay: 59,
    isFlexion: true, // 触发3小时伸直隔离安全提醒 & 练后冰敷提示
    type: 'check',
    target: 1,
    unit: '次（注意频次）',
    image: 'assets/exercises/seated-dangle.jpg',
    extraImages: [
      { src: 'assets/exercises/supine-dangle.jpg', caption: '仰卧垂腿 (90–130°)' },
      { src: 'assets/exercises/seated-hug.jpg', caption: '坐位抱腿 (120°+)' },
      { src: 'assets/exercises/prone-flexion.jpg', caption: '俯卧屈膝 (110°+)' }
    ],
    getDynamicSubtitle(day) {
      if (day <= 6) return '今日目标：主动屈膝 70–80°（推荐：坐位垂腿）';
      if (day <= 13) return '今日目标：主动屈曲 > 90°（推荐：坐位垂腿 / 仰卧垂腿）';
      if (day <= 20) return '今日目标：主动屈曲 120–130°（推荐：仰卧垂腿 / 坐位抱腿）';
      if (day <= 34) return '今日目标：被动屈曲 140° · 医生手写【2天一次】（坐位抱腿 / 俯卧屈膝）';
      if (day <= 41) return '今日目标：主动屈曲 150° 且基本无痛';
      return '今日目标：主动屈伸与健侧完全相同且无痛';
    },
    getAlternateDayHint(day) {
      if (day >= 7 && day <= 34) {
        return day % 2 === 1
          ? '📅 今日建议：大角度屈膝冲刺日（每 2 天一次，避免反复刺激肿胀）'
          : '🌿 今日建议：关节缓冲日（早期大角度屈曲每 2 天一次，今天可只温和活动不硬掰）';
      }
      return null;
    },
    howTo: [
      '黄金四步流程：去除绷带/支具 → 5–10 分钟内循序弯至目标角度 → 维持角度 3–5 分钟 → 立刻垫高冰敷 15–20 分钟！',
      '【0–95°】坐位垂腿：坐床边，膝以下悬空，放松大腿让小腿自然下垂，达标后保持 10 分钟不动。',
      '【90–130°】仰卧垂腿：仰卧双手抱住大腿垂直于床面，放松小腿自然下垂，可轻加踝部负荷。',
      '【120°+】坐位抱膝：坐位双手抱脚踝使脚跟缓慢贴近臀部，可用脚跟距臀部距离记录进步。',
      '【110°+】俯卧屈膝：俯卧借用长毛巾拉患侧踝关节屈膝，绝对禁止他人暴力推拿！'
    ],
    tips: [
      '⚠️ 屈伸隔离铁律：屈曲练习【前后 3 小时内不得进行伸直练习】，避免互相干扰及刺激肿胀！',
      '⚠️ 医生手写重点：早期大角度屈曲【每 2 天一次】即可，力求每次比前一次略有进步，绝不一天掰好几次！',
      '练完一定立刻垫高左腿冰敷 15–20 分钟，能把肿胀压在摇篮里。'
    ],
    doctorTag: '医生圈画核心指标'
  },

  // ========= 术后第 5 天起新增 =========
  {
    id: 'standing_flex_ext',
    name: '站立位 0–45° 主动伸屈',
    subtitle: '温和微蹲伸直 · 30次×2–3组，练后冰敷20分',
    category: '关节控制',
    startDay: 5,
    endDay: 20,
    type: 'sets',
    target: 3,
    repsText: '30次/组，2–3组/日，练后冰敷 20 分钟',
    restSec: 30,
    image: 'assets/exercises/wall-squat.jpg',
    howTo: [
      '手扶桌沿或床尾保持平衡，双脚自然分开与肩同宽。',
      '在 0°（伸直）到 45°（微屈膝）的小范围内缓慢屈膝、再缓慢伸直，控制关节平稳不晃动。',
      '每组 30 次，每日 2–3 组；练习结束后立刻冰敷 20 分钟。'
    ],
    tips: [
      '幅度控制在 45° 以内（轻微屈膝即可），不要蹲太深，膝盖不要超过脚尖。',
      '重点体会大腿肌肉“带着膝盖平稳屈伸”的控制感。'
    ]
  },

  // ========= 术后第 2 周（Day 14）起新增（按医生手写调整！） =========
  {
    id: 'wall_half_squat',
    name: '靠墙半蹲练习',
    subtitle: '医生手写调整至 2–3 周开始 · 2–5分×3–5次',
    category: '肌力进阶',
    startDay: 14,
    endDay: 59,
    type: 'timer',
    durationSec: 180, // 默认3分钟（范围2-5分钟）
    target: 4,
    unit: '次/日 (每次2–5分)',
    image: 'assets/exercises/wall-squat.jpg',
    howTo: [
      '背部贴紧墙面，双脚比肩略宽、脚跟距墙约一脚半距离，脚尖自然朝前。',
      '身体沿墙面缓慢下滑至微痛或无痛的半蹲角度（初期 30–45° 即可，循序加深）。',
      '每次坚持 2–5 分钟，每日 3–5 次。'
    ],
    tips: [
      '✍️ 医生手写特别标注：原表印在“术后1周”，但你的主治医生手写改到了【2周–3周】开启！',
      '⚠️ 若练习后出现疼痛或肿胀加重，立即暂停本项训练或联系医生复诊。',
      '膝盖正对脚尖方向，千万不要向内“X型”扣膝。'
    ],
    doctorTag: '医生手写：2–3周开启'
  },
  {
    id: 'extension_hold',
    name: '下午伸膝练习（防伸直受限）',
    subtitle: '坐位伸膝 / 俯卧悬吊 · 持续 30 分钟',
    category: '关节活动度',
    startDay: 14,
    endDay: 41,
    optionalAfterDay: 28,
    isExtension: true,
    type: 'timer',
    durationSec: 1800,
    target: 1,
    unit: '次/日 (30分钟)',
    image: 'assets/exercises/prone-hang.jpg',
    howTo: [
      '【坐位伸膝（术后3–4周适用）】：坐位将左脚跟垫高，膝关节下方悬空，在膝盖上方适当放轻重物（如小沙袋），完全放松肌肉持续 30 分钟。',
      '【俯卧悬吊（术后4周后或伸直受限时）】：俯卧床边，膝以下悬于床外，踝关节处适当加轻重物，完全放松。',
      '练习中不得中途休息，牵拉感及轻微酸痛为正常，切勿绷紧肌肉对抗。'
    ],
    tips: [
      '⚠️ 务必与上午的【屈膝练习间隔 3 小时以上】！医院建议“上午屈膝，下午伸膝”。',
      '如果平时仰卧左膝已经能和右膝一样完全贴平伸直，此项可按需轻松维持即可。'
    ]
  },

  // ========= 术后第 5 周（Day 35）起新增 =========
  {
    id: 'stationary_bike',
    name: '固定自行车练习',
    subtitle: '无负荷至轻负荷 · 30分×2次/日',
    category: '有氧与润滑',
    startDay: 35,
    endDay: 120,
    type: 'timer',
    durationSec: 1800,
    target: 2,
    unit: '次/日 (每次30分)',
    image: 'assets/exercises/wall-slide.jpg',
    howTo: [
      '调整固定单车车座高度：当脚踩到最低点时，左膝保持约 15–20° 微屈最保护膝盖。',
      '先从零阻力/无负荷开始匀速慢踩，等适应后再调至极轻负荷。',
      '每次 30 分钟，每日 2 次（初期如累可先从 15 分钟起逐步加量）。'
    ],
    tips: [
      '固定单车是半月板术后极佳的闭链温和运动，既能分泌关节液润滑软骨又能练肌力！',
      '切忌站起来摇车或上大阻力爬坡模式。'
    ]
  },

  // ========= 术后第 6–8 周（Day 42）起新增 =========
  {
    id: 'single_leg_squat_45',
    name: '患侧单腿 45° 半蹲',
    subtitle: '左腿单腿微蹲 45° · 5分×4次/日',
    category: '进阶肌力',
    startDay: 42,
    endDay: 120,
    type: 'timer',
    durationSec: 300,
    target: 4,
    unit: '次/日 (每次5分)',
    image: 'assets/exercises/single-leg-squat.jpg',
    howTo: [
      '手可轻扶墙面或椅背保持平衡，抬起健侧右腿，左腿单腿站立。',
      '左膝缓慢屈曲至约 45° 位置静态保持（酸了可短暂站直歇 10 秒再蹲）。',
      '累计每次 5 分钟，每日 4 次。'
    ],
    tips: [
      '照镜子看左膝盖一定要正对脚尖，绝不能向内塌陷（膝内扣）。',
      '配合这一阶段的 5000 米无痛快走，双腿力量差距会迅速缩小！'
    ]
  },

  // ========= 术后 3 个月（Day 90+）专项强化与重返运动 =========
  {
    id: 'static_squat_30m',
    name: '30分钟静蹲专项（附考核）',
    subtitle: '避开痛点角度 · 蹲至力竭休1分循环 · 累计30分',
    category: '3个月专项',
    startDay: 90,
    endDay: 180,
    type: 'timer',
    durationSec: 1800,
    target: 2,
    unit: '次/日 (1–3次，每次30分)',
    image: 'assets/exercises/wall-squat.jpg',
    howTo: [
      '双脚分开比肩稍宽，身体保持直立不前倾，脚尖方向自然舒适即可。',
      '屈膝下蹲至 30–80°（肌力弱从 30° 起步，强则至 70–80°）；如某个角度疼（如 30° 疼），可越过它蹲到 60° 避开痛点！',
      '每次蹲到坚持不住为止，休息【1 分钟】（不要歇太久），再接着下一轮，循环累计满 30 分钟。',
      '首周防肿痛技巧：第 1 周可从 5–10 分钟起步，每周加 5 分钟，直至满 30 分钟，每日 1–3 次。',
      '🏆 医院考核标准：屈膝 80° 左右蹲马步一口气能坚持 20 分钟，说明肌肉力量够用了！'
    ],
    tips: [
      '完全出自《术后康复运动.pdf》第 3 页专门指南！静态静蹲对关节面磨损微不足道，是最安全的强肌神技。',
      '两次下蹲间歇严格控制在 1 分钟左右，太长会削弱充血训练效果。'
    ],
    doctorTag: 'PDF第3页重点考核'
  },
  {
    id: 'vmo_0_20',
    name: '股四头肌内侧头（VMO）抗阻',
    subtitle: '0–20° 踝挂重物反复伸屈 · 总计 20–30 分',
    category: '3个月专项',
    startDay: 90,
    endDay: 180,
    type: 'timer',
    durationSec: 1500,
    target: 1,
    unit: '次/日 (20–30分)',
    image: 'assets/exercises/prone-curl.jpg',
    howTo: [
      '坐床边，左踝关节挂适当重物（以连续在 0–20° 反复伸屈 3–5 分钟力竭为最佳重量）。',
      '膝盖先完全绷直（0°），再缓慢屈膝至 20°，再缓慢伸直到 0°，如此反复直至坚持不了，休息 1 分钟。',
      '连同中间休息，单次总时长控制在 20–30 分钟。',
      '🏆 考核标准：膝关节伸直绷劲时，大腿内侧头（膝盖内上方）明显比以前鼓起变大。'
    ],
    tips: [
      '太轻（10分钟没感觉）或太重（1分钟撑不住）效果都不理想，精准找到 3–5 分钟力竭的重量。',
      '专项强化内侧头能大幅改善髌骨轨迹、消除上下楼膝前弹响和隐痛。'
    ],
    doctorTag: 'PDF第3页专项'
  },
  {
    id: 'sport_agility',
    name: '跨步 / 蹬踏 / 膝绕环 / 敏捷跳',
    subtitle: '前后侧向跨步 30次×4组 + 渐进跑跳与游泳',
    category: '重返运动',
    startDay: 90,
    endDay: 180,
    type: 'sets',
    target: 4,
    repsText: '跨步30次×4组 + 蹬踏/绕环/跳绳慢跑渐进',
    restSec: 45,
    image: 'assets/exercises/lateral-step.jpg',
    extraImages: [
      { src: 'assets/exercises/step-up.jpg', caption: '蹬踏练习' },
      { src: 'assets/exercises/knee-circles.jpg', caption: '膝绕环练习' },
      { src: 'assets/exercises/step-jump.jpg', caption: '跳上跳下练习' },
      { src: 'assets/exercises/kneeling-flex.jpg', caption: '跪坐练习' }
    ],
    howTo: [
      '前后、侧向跨步练习：逐步增加步幅与负荷，30 次/组，4 组/日。',
      '依次加入跪坐练习、台阶蹬踏练习、膝绕环练习、跳上跳下及侧向跨跳。',
      '有氧回归：游泳、跳绳及慢跑循序渐进，患侧肌力测试达健侧 85% 以上即可完全恢复剧烈运动。'
    ],
    tips: [
      '⚠️ 特别红线：开始游泳时【早期严禁蛙泳】（蛙泳蹬夹对半月板剪切力极大），推荐自由泳！',
      '剧烈运动时可按需佩戴运动护膝加强保护。'
    ]
  }
];

/**
 * 每日体位与通用康复锦囊（随时可查）
 */
export const GOLDEN_TIPS = [
  {
    icon: '🛏️',
    title: '卧床垫高黄金体位',
    text: '双腿常规伸直垫高，让膝盖高于心脏水平以利消肿；足尖朝正上方不要歪向一边，【膝关节下方应空出】，切忌把枕头直接塞在膝盖窝下让膝盖弯着！'
  },
  {
    icon: '🧊',
    title: '冰敷黄金法则',
    text: '每次屈膝练习、站立伸屈或感觉膝盖发热发胀时，立刻垫高冰敷 15–20 分钟。冰袋外务必包一层干毛巾防止冻伤皮肤，切忌热敷！'
  },
  {
    icon: '⏱️',
    title: '屈伸 3 小时隔离原则',
    text: '屈曲练习前后 3 小时内不得进行伸直练习（医院建议：上午练屈膝，下午练伸膝），避免互相干扰效果及过度刺激关节导致积液肿胀。'
  },
  {
    icon: '🚿',
    title: '伤口防水与拆线节奏',
    text: '术后第 4 天（12/13）拆棉花腿改换绷带，拆线前伤口严格避免沾水；术后满 2 周（12/23）拆线拆绷带。如渗液、红肿、发热立即复诊。'
  },
  {
    icon: '🚶',
    title: '走路控制防反跳肿胀',
    text: '医生手写强调“2周以内少走路，3周后逐渐恢复，6–8周后快走”。很多半月板术后患者不是练伤的，而是觉得不疼就走太多走肿的，守住第1周10分/第2周20分/第3周30分红线！'
  },
  {
    icon: '🏊',
    title: '后期运动防坑提醒',
    text: '3 个月后恢复游泳时早期严禁蛙泳（蹬夹伤半月板），推荐自由泳/仰泳；护膝只主张剧烈运动时佩戴，日常不要形成依赖。'
  }
];

/**
 * 辅助：根据术后天数获取当前阶段
 */
export function getPhaseForDay(day) {
  const clamped = Math.max(0, day);
  for (const p of PHASES) {
    if (clamped >= p.startDay && clamped <= p.endDay) return p;
  }
  return PHASES[PHASES.length - 1];
}

/**
 * 辅助：获取指定术后天数应该显示的动作列表
 */
export function getExercisesForDay(day) {
  const d = Math.max(0, day);
  return EXERCISES.filter(ex => d >= ex.startDay && d <= ex.endDay).map(ex => ({
    ...ex,
    isOptional: typeof ex.optionalAfterDay === 'number' && d > ex.optionalAfterDay,
    displaySubtitle: typeof ex.getDynamicSubtitle === 'function' ? ex.getDynamicSubtitle(d) : ex.subtitle,
    alternateHint: typeof ex.getAlternateDayHint === 'function' ? ex.getAlternateDayHint(d) : null
  }));
}

/**
 * 辅助：计算距离下一个医疗节点的天数
 */
export function getUpcomingMilestones(day) {
  return MILESTONES.filter(m => m.day >= day).slice(0, 3);
}
