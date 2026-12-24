/* Âm thanh: hiệu ứng và nhạc nền đều tổng hợp bằng Web Audio, không cần file.
   Muốn thay bằng file thu sẵn: sửa GB.Audio.play để phát file theo tên hiệu ứng. */
window.GB = window.GB || {};

GB.Audio = (function () {
  let ctx = null, master = null, fxGain = null, musicGain = null, timer = null, step = 0, nextT = 0;
  const S = GB.Save;

  function setVolumes() {
    if (!ctx) return;
    fxGain.gain.value = S.setting('soundVol') / 5;
    musicGain.gain.value = S.setting('musicVol') / 5 * 0.6;
  }

  function ensure() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    fxGain = ctx.createGain(); fxGain.connect(master);
    musicGain = ctx.createGain(); musicGain.connect(master);
    setVolumes();
    return true;
  }

  /* Một nốt: tần số f (Hz), dài d (giây), kiểu sóng, âm lượng v, trễ t, trượt tới f2. */
  function tone(f, d, type, v, t, f2, out) {
    const o = ctx.createOscillator(), g = ctx.createGain(), at = ctx.currentTime + (t || 0);
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, at);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + d);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(v || 0.2, at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, at + d);
    o.connect(g); g.connect(out || fxGain);
    o.start(at); o.stop(at + d + 0.05);
  }

  /* Tiếng xì xèo / sột soạt: nhiễu trắng qua bộ lọc. */
  function noise(d, v, kind, freq, t) {
    const n = Math.floor(ctx.sampleRate * d), buf = ctx.createBuffer(1, n, ctx.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; fl.type = kind; fl.frequency.value = freq; g.gain.value = v;
    src.connect(fl); fl.connect(g); g.connect(fxGain);
    src.start(ctx.currentTime + (t || 0));
  }

  const seq = (notes, d, type, v) => notes.forEach((f, i) => tone(f, d * 1.6, type, v, i * d));

  const FX = {
    tap:    () => tone(620, 0.05, 'triangle', 0.12),
    drop:   () => { noise(0.45, 0.16, 'highpass', 3500); tone(180, 0.08, 'sine', 0.12); },   // thả bánh vào bếp
    ding:   () => seq([1175, 1568], 0.09, 'sine', 0.22),                                     // bánh chín
    burn:   () => { tone(220, 0.45, 'sawtooth', 0.12, 0, 70); noise(0.4, 0.1, 'lowpass', 900); },
    pop:    () => tone(480, 0.09, 'sine', 0.2, 0, 900),                                      // ra đĩa, thêm topping
    coin:   () => seq([988, 1319], 0.07, 'square', 0.07),
    happy:  () => seq([784, 988, 1175, 1568], 0.07, 'triangle', 0.16),                       // khách hài lòng
    arrive: () => seq([1047, 784], 0.12, 'sine', 0.14),
    leave:  () => tone(392, 0.45, 'triangle', 0.16, 0, 175),
    trash:  () => { noise(0.22, 0.25, 'lowpass', 700); tone(140, 0.12, 'sine', 0.2, 0.03, 80); },
    magic:  () => { tone(400, 0.5, 'sine', 0.12, 0, 1800); seq([1319, 1568, 2093], 0.09, 'triangle', 0.1); },
    win:    () => seq([523, 659, 784, 1047, 784, 1047], 0.13, 'triangle', 0.2),
    lose:   () => seq([392, 311, 262, 196], 0.2, 'triangle', 0.18),
  };

  /* Rung (điện thoại hỗ trợ mới có): số mili giây cho từng sự kiện. */
  const VIB = { ding: 30, burn: [60, 40, 60], happy: 25, leave: 80, trash: 40, lose: [100, 60, 100], win: [40, 40, 40] };

  /* Nhạc nền: giai điệu ngũ cung lặp lại, 32 nhịp. 0 = nghỉ. */
  const N = { C4: 262, D4: 294, E4: 330, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, G5: 784 };
  const MELODY = [N.E5, 0, N.D5, N.C5, N.A4, 0, N.G4, 0, N.A4, N.C5, N.D5, 0, N.E5, 0, N.D5, 0,
                  N.G5, 0, N.E5, N.D5, N.C5, 0, N.A4, 0, N.G4, N.A4, N.C5, 0, N.D5, 0, N.C5, 0];
  const BASS = [131, 0, 0, 0, 110, 0, 0, 0, 98, 0, 0, 0, 131, 0, 98, 0];
  const STEP = 0.24;

  function schedule() {
    if (!ctx) return;
    while (nextT < ctx.currentTime + 0.3) {
      const t = Math.max(0, nextT - ctx.currentTime);
      const m = MELODY[step % MELODY.length], b = BASS[step % BASS.length];
      if (m) tone(m, STEP * 1.8, 'triangle', 0.1, t, 0, musicGain);
      if (b) tone(b, STEP * 3, 'sine', 0.14, t, 0, musicGain);
      step++; nextT += STEP;
    }
  }

  function syncMusic() {
    setVolumes();
    const want = ctx && S.setting('musicVol') > 0;
    if (want && !timer) { nextT = ctx.currentTime + 0.1; timer = setInterval(schedule, 100); }
    if (!want && timer) { clearInterval(timer); timer = null; }
  }

  /* Trình duyệt chỉ cho phát tiếng sau thao tác đầu tiên của người chơi. */
  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    syncMusic();
  }
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener('visibilitychange', function () {       // ẩn tab thì im
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else ctx.resume();
  });

  return {
    play(name) {
      if (S.setting('vibrate') && navigator.vibrate && VIB[name]) navigator.vibrate(VIB[name]);
      if (ctx && ctx.state === 'running' && S.setting('soundVol') > 0 && FX[name]) FX[name]();
    },
    refresh: syncMusic,
    names: Object.keys(FX),
  };
})();
