// Nhạc tự tổng hợp: Jingle Bells và Silent Night (đều thuộc phạm vi công cộng).
const Music = (() => {
  let ac = null, master = null, tune = null, muted = false;
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const hz = n => 440 * 2 ** ((N[n[0]] + 12 * (+n[1] + 1) - 69) / 12);

  function tone(out, f, at, len, vol, type = 'sine') {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    o.connect(g).connect(out); o.start(at); o.stop(at + len + 0.02);
  }
  function bell(n, at, len, vol) {
    const f = hz(n) * 2;
    tone(tune, f, at, Math.max(0.7, len * 1.6), vol);
    tone(tune, f * 2, at, 0.45, vol * 0.35);
    tone(tune, f * 3.01, at, 0.2, vol * 0.18);
  }
  let noiseBuf;
  function noise(at, len, vol, type, f, out = master) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    s.connect(b).connect(g).connect(out); s.start(at); s.stop(at + len);
  }
  function slide(f1, f2, at, len, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(f1, at); o.frequency.exponentialRampToValueAtTime(f2, at + len);
    g.gain.setValueAtTime(vol, at); g.gain.linearRampToValueAtTime(0, at + len);
    o.connect(g).connect(master); o.start(at); o.stop(at + len);
  }

  const JA = 'E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 ';
  const JINGLE = JA + 'E4 1 D4 1 D4 1 E4 1 D4 2 G4 2 ' + JA + 'G4 1 G4 1 F4 1 D4 1 C4 4';
  const CH = { C: ['C3', 'E4', 'G4'], F: ['F3', 'F4', 'A4'], G: ['G3', 'D4', 'G4'], D: ['D3', 'D4', 'A4'] };
  const SILENT = 'G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 ' +
    'A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 ' +
    'D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1 G4 1 E4 1 G4 1.5 F4 .5 D4 1 C4 6';

  function song(str, at, beat, vol) {
    const p = str.trim().split(/\s+/);
    for (let i = 0; i < p.length; i += 2) { bell(p[i], at, p[i + 1] * beat, vol); at += p[i + 1] * beat; }
    return at;
  }

  // marks: mốc thời gian (giây) của các hành động trong clip
  function start(marks, lead = 0) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (ac && ac.state !== 'closed') ac.close();
    ac = new AC(); ac.resume();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ac.destination);
    tune = ac.createGain(); tune.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    const t0 = ac.currentTime + 0.05 + lead, beat = 0.3;
    if (lead) { // quà bung nắp
      const b = ac.currentTime + 0.02;
      noise(b, 0.5, 0.8, 'lowpass', 500); noise(b, 0.7, 0.25, 'highpass', 3000); slide(250, 1500, b, 0.5, 0.2);
      ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) => bell(n, b + 0.15 + i * 0.07, 0.6, 0.12));
    }
    for (let r = 0; r < 2; r++) {
      const s = t0 + r * 64 * beat;
      song(JINGLE, s, beat, 0.2);
      [...'CCCCFCDGCCCCFCGC'].forEach((k, bar) => {
        const b = s + bar * 4 * beat, [lo, m, h] = CH[k];
        for (const q of [0, 2]) {
          tone(tune, hz(lo), b + q * beat, 0.35, 0.2, 'triangle');
          tone(tune, hz(m), b + (q + 1) * beat, 0.18, 0.05, 'triangle');
          tone(tune, hz(h), b + (q + 1) * beat, 0.18, 0.05, 'triangle');
        }
        for (let q = 0; q < 4; q++) noise(b + q * beat, 0.07, 0.05, 'highpass', 7000, tune);
      });
    }
    song(JA.split(' E4 4')[0] + ' E4 4', t0 + 128 * beat, beat, 0.2); // nối thêm đoạn trao quà cuối clip
    // Nhỏ nhạc lại lúc rơi
    tune.gain.setValueAtTime(1, t0 + marks.fall);
    tune.gain.linearRampToValueAtTime(0.3, t0 + marks.fall + 0.3);
    tune.gain.setValueAtTime(0.3, t0 + marks.chute);
    tune.gain.linearRampToValueAtTime(1, t0 + marks.chute + 0.6);

    slide(300, 900, t0 + marks.pop, 0.18, 0.25);
    noise(t0 + marks.bump, 0.3, 0.5, 'lowpass', 300);
    slide(1500, 260, t0 + marks.fall + 0.2, marks.chute - marks.fall - 0.4, 0.09);
    noise(t0 + marks.chute, 0.35, 0.4, 'bandpass', 700);
    slide(900, 200, t0 + marks.snap, marks.land - marks.snap, 0.12);
    noise(t0 + marks.land, 0.5, 0.9, 'lowpass', 220);
    slide(300, 1000, t0 + marks.up, 0.2, 0.25);
    ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => bell(n, t0 + marks.love + i * 0.1, 0.8, 0.12));
    song(SILENT, t0 + marks.end + 0.8, 0.5, 0.17);

    const mine = ac;
    return () => mine.state === 'closed' ? null : mine.currentTime - t0;
  }
  function tap(n) { // tiếng nhấn quà, càng lúc càng cao
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!ac) { ac = new AC(); master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination); }
    ac.resume(); const a = ac.currentTime + 0.01;
    slide(200 + n * 90, 420 + n * 170, a, 0.14, 0.4); tone(master, 90, a, 0.2, 0.5, 'triangle');
  }
  return {
    start, tap,
    get state() { return ac ? ac.state : 'none'; },
    mute(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.8; },
    stop() { if (ac && ac.state !== 'closed') ac.close(); },
    sleep(s) { if (ac && ac.state !== 'closed') s ? ac.suspend() : ac.resume(); }
  };
})();
