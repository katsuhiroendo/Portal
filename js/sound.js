/*
 * BGM（森の標本室と同じつくり）
 * - 1曲をループ再生。音量は WebAudio の GainNode で（iOS は audio.volume を無視するため）
 * - ブラウザの自動再生制限のため、最初のタップ／キー操作で鳴らしはじめる
 * - 右上の「♪ 音あり／音なし」で切り替え、設定はこの端末に記憶する
 * - タブが隠れたら止め、診断へ移るときはフェードアウトしてから移動する
 *
 * Music: 「涙の結晶」 BGMer（フリーBGM）
 */
(() => {
  const SRC = 'audio/namida.mp3';
  const LEVEL = 0.5;
  const KEY = 'kokoro-portal:sound';

  let enabled = true;
  try { enabled = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* noop */ }

  let ctx = null, el = null, gain = null, started = false;
  const btn = document.getElementById('soundBtn');

  const sync = () => { if (btn) btn.setAttribute('aria-pressed', String(enabled)); };

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!el) {
      el = new Audio(SRC);
      el.loop = true;
      el.preload = 'auto';
      if (ctx && location.protocol.startsWith('http')) {
        gain = ctx.createGain();
        gain.gain.value = 0;
        ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
      } else {
        el.volume = 0;
      }
    }
  }

  function ramp(to, sec) {
    if (!el) return;
    if (gain && ctx) {
      const t = ctx.currentTime, g = gain.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.linearRampToValueAtTime(to, t + sec);
    } else {
      const from = el.volume, steps = Math.max(1, Math.round(sec * 30));
      let i = 0;
      const timer = setInterval(() => {
        i += 1;
        el.volume = Math.min(1, Math.max(0, from + (to - from) * (i / steps)));
        if (i >= steps) clearInterval(timer);
      }, 1000 / 30);
    }
  }

  function play() {
    if (!enabled) return;
    ensure();
    started = true;
    el.play().then(() => ramp(LEVEL, 2.4)).catch(() => { started = false; });
  }

  function stop(sec = 0.8) {
    if (!el) return;
    ramp(0, sec);
    setTimeout(() => { if (!enabled || document.hidden) el.pause(); }, sec * 1000 + 80);
  }

  // 最初の操作で鳴らしはじめる（ボタン自体を押したときは切り替えのほうで扱う）
  const kick = (e) => {
    if (started || (btn && btn.contains(e.target))) return;
    play();
  };
  addEventListener('pointerdown', kick, true);
  addEventListener('keydown', kick, true);

  if (btn) {
    btn.addEventListener('click', () => {
      enabled = !enabled;
      try { localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch (e) { /* noop */ }
      sync();
      if (enabled) play(); else stop();
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (!el || !started) return;
    if (document.hidden) el.pause();
    else if (enabled) el.play().then(() => ramp(LEVEL, 1.2)).catch(() => {});
  });
  // 診断から「戻る」で帰ってきたとき（bfcache）に音を戻す
  addEventListener('pageshow', (e) => {
    if (e.persisted && el && started && enabled) el.play().then(() => ramp(LEVEL, 1.2)).catch(() => {});
  });

  // 診断をひらくときは、音をそっと消してから移動する
  document.querySelectorAll('.app-card a[href]').forEach((a) => {
    a.addEventListener('click', (e) => {
      if (!el || el.paused || !enabled) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      ramp(0, 0.6);
      setTimeout(() => { location.href = a.href; }, 650);
    });
  });

  sync();
})();
