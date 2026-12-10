/**
 * 轻量音效与安卓震动反馈模块（纯 Web Audio API，零外部音频依赖）
 */
let audioCtx = null;

function ensureContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(type = 'tick', { sound = true, vibrate = true } = {}) {
  if (vibrate && 'vibrate' in navigator) {
    try {
      if (type === 'complete') navigator.vibrate([40, 50, 70]);
      else if (type === 'up') navigator.vibrate(25);
      else if (type === 'down') navigator.vibrate(20);
      else if (type === 'rest') navigator.vibrate(12);
      else navigator.vibrate(18);
    } catch {
      // Ignore if vibration blocked
    }
  }

  if (!sound) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === 'complete') {
    // 愉悦的两音和弦
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.setValueAtTime(659.25, now + 0.11); // E5
    osc.frequency.setValueAtTime(783.99, now + 0.22); // G5
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.start(now);
    osc.stop(now + 0.46);
    return;
  }

  const freqMap = {
    up: 587.33,   // D5 柔和抬升音
    down: 440.0,  // A4 沉稳下踩音
    rest: 349.23, // F4 放松音
    tick: 523.25
  };

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freqMap[type] || 500, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.1, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc.start(now);
  osc.stop(now + 0.18);
}
