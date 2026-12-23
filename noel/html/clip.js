// Clip hoạt hình vẽ bằng canvas. Mọi khung hình chỉ phụ thuộc thời gian t (giây).
// Hệ toạ độ: x = 0 ở giữa màn hình, y từ 0 (trên) tới 1000 (dưới).
const $ = id => document.getElementById(id);
const cv = $('stage'), c = cv.getContext('2d');
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;

// Mốc thời gian
const M = { cut1: 7, wiggle: 9, pop: 10.8, bump: 13.2, fall: 13.5, cut2: 15.6, chute: 19.6, cut3: 23,
  snap: 25, land: 25.7, door: 26.4, up: 29.4, cut4: 31.4, love: 35, give: 37.6, end: 44 };

let W = 500, K = 1;
const now = () => performance.now() / 1000;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = k => k * k * (3 - 2 * k);
const back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const rnd = i => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

function resize() {
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = innerWidth * d; cv.height = innerHeight * d;
  K = cv.height / 1000; W = cv.width / K;
}
addEventListener('resize', resize); resize();

// ---------- hàm vẽ cơ bản ----------
function at(x, y, s, r, f) { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1) c.scale(s, s); f(); c.restore(); }
function oval(x, y, rx, ry, col, rot = 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); c.fill(); }
function box(x, y, w, h, r, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill();
}
function line(pts, w, col) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke();
}
function shape(d, col) { c.fillStyle = col; c.fill(new Path2D(d)); }
function stroke(d, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); }
function heart(x, y, s, col, r = 0) { at(x, y, s, r, () => shape('M0 9C-14 -2 -9 -12 -3 -10C-1 -9.4 0 -8 0 -6C0 -8 1 -9.4 3 -10C9 -12 14 -2 0 9Z', col)); }
function bow(x, y, s, r = 0) {
  at(x, y, s, r, () => {
    shape('M0 0C-8 -18 -32 -20 -30 -2C-29 14 -10 12 0 0C10 12 29 14 30 -2C32 -20 8 -18 0 0Z', '#ffd36b');
    shape('M-3 2L-18 26L-8 23L-2 28L2 4ZM3 2L18 26L8 23L2 28L-2 4Z', '#eab543');
    oval(0, 0, 7, 7, '#eab543');
  });
}

// ---------- nhân vật vẽ bằng nét (dùng khi chưa có hình trong img/) ----------
// Góc tay/chân: 0 = thẳng xuống, dương = dang ra ngoài
function person(who, x, y, s, o = {}) {
  const { r = 0, aL = .25, aR = .25, lL = .08, lR = .08, face = 'smile', bowOn = false, half = false, look = 0, blink = false } = o;
  const boy = who === 'anh', skin = '#ffd9bd', hair = boy ? '#2a1c1a' : '#3a221c';
  const top = boy ? '#c8202f' : '#fff3df', dark = boy ? '#a01524' : '#ead8b8';
  at(x, y, s, r, () => {
    c.translate(0, 14);
    const big = f => { c.save(); c.translate(0, -26); c.scale(1.32, 1.32); c.translate(0, 26); f(); c.restore(); };
    if (!boy) big(() => shape('M-46 -70C-56 -20 -50 4 -36 14L36 14C50 4 56 -20 46 -70Z', hair));
    if (!half) for (const [d, a] of [[-1, lL], [1, lR]]) {
      const hx = d * 13, fx = hx + d * sin(a) * 25, fy = 36 + cos(a) * 25;
      line([[hx, 36], [fx, fy]], 22, boy ? '#2c3e63' : '#4a2f3a');
      line([[fx - 3, fy + 6], [fx + d * 7, fy + 6]], 17, boy ? '#6b3f26' : '#c8202f');
    }
    const arm = (d, a) => {
      const hx = d * (26 + sin(a) * 31), hy = -8 + cos(a) * 31;
      line([[d * 23, -8], [hx, hy]], 20, dark); oval(hx + d * sin(a) * 6, hy + cos(a) * 6, 10, 10, boy ? '#ffd9bd' : '#c8202f');
    };
    if (aL < 1.9) arm(-1, aL); if (aR < 1.9) arm(1, aR);
    if (boy) {
      box(-30, -24, 60, 68, 20, top);
      box(-30, 2, 60, 13, 0, '#fff3df');
      for (let i = -2; i < 3; i++) heart(i * 12, 9, .42, '#1f6b45');
    } else {
      shape('M-26 -22L26 -22L40 48Q0 60 -40 48Z', top);
      oval(0, 8, 3.5, 3.5, '#c8202f'); oval(0, 26, 3.5, 3.5, '#c8202f');
    }
    // khăn
    if (!boy) { box(-26, -30, 52, 15, 7, '#1f6b45'); box(8, -22, 14, 36, 5, '#1f6b45'); }

    // đầu (chibi: phóng to)
    big(() => {
      oval(-43, -62, 8, 10, skin); oval(43, -62, 8, 10, skin);
      oval(0, -66, 44, 42, skin);
      if (boy) shape('M-46 -64C-52 -112 -20 -122 4 -116C36 -120 52 -98 46 -64C42 -80 34 -88 22 -90C14 -82 -4 -84 -12 -92C-20 -84 -40 -84 -46 -64Z', hair);
      else {
        shape('M-47 -58C-54 -104 -28 -118 0 -118C28 -118 54 -104 47 -58C44 -76 36 -88 12 -92C-8 -84 -38 -84 -47 -58Z', hair);
        stroke('M-46 -72C-46 -128 46 -128 46 -72', 6, '#c8202f');
        oval(-47, -64, 12, 15, '#fff'); oval(47, -64, 12, 15, '#fff');
      }
      const ey = -60, ex = 19;
      oval(-30, -43, 9, 5.5, '#ff9d92'); oval(30, -43, 9, 5.5, '#ff9d92');
      if (face === 'happy') for (const d of [-1, 1]) stroke(`M${d * ex - 7} ${ey + 2}Q${d * ex} ${ey - 9} ${d * ex + 7} ${ey + 2}`, 4, '#2a1c1a');
      else for (const d of [-1, 1]) {
        if (face === 'scream') { oval(d * ex, ey, 13, 15, '#fff'); oval(d * ex, ey, 4, 4, '#2a1c1a'); }
        else if (blink) line([[d * ex - 8, ey + 2], [d * ex + 8, ey + 2]], 4, '#2a1c1a');
        else { const q = d * ex + look * 2; oval(q, ey, 9, 11.5, '#2a1c1a'); oval(q, ey + 5, 6, 5, '#7a4a38'); oval(q + 3, ey - 4.5, 3.6, 4, '#fff'); oval(q - 3.5, ey + 4, 1.8, 1.8, '#fff'); if (!boy) line([[q + d * 7, ey - 8], [q + d * 12, ey - 12]], 2.5, '#2a1c1a'); }
      }
      if (face === 'scream') { oval(0, -38, 11, 13, '#7d1f28'); oval(0, -31, 6, 5, '#f07a7a'); }
      else if (face === 'wow') oval(0, -41, 5, 6, '#7d1f28');
      else if (face === 'happy') shape('M-11 -47Q0 -44 11 -47Q8 -32 0 -32Q-8 -32 -11 -47Z', '#7d1f28');
      else stroke('M-7 -41Q-3.5 -36 0 -41Q3.5 -36 7 -41', 3, '#7d1f28');
    if (bowOn) bow(0, -116, 1.05, .06);
    });
    // tay giơ cao thì nằm trước đầu
    if (aL >= 1.9) arm(-1, aL); if (aR >= 1.9) arm(1, aR);
  });
}

function santa(x, y, s, t, shock) {
  at(x, y, s, 0, () => {
    oval(0, 0, 40, 44, '#c8202f'); box(-7, -38, 14, 76, 4, '#fff');
    line([[14, -12], [48, -2 + sin(t * 9) * 3]], 20, '#b01828'); oval(54, -2 + sin(t * 9) * 3, 11, 11, '#2f5a3f');
    at(0, -62, 1.32, 0, () => {
      if (shock) c.scale(-1, 1);
      oval(0, 0, 27, 26, '#ffd0b0');
      shape('M-30 -4C-38 34 -14 52 4 50C28 50 38 24 28 -4C22 10 8 6 2 8C-8 4 -22 12 -30 -4Z', '#fff');
      oval(12, -1, 6, 5, '#ef8f7c');
      if (shock) { oval(2, -10, 6, 7, '#fff'); oval(20, -10, 6, 7, '#fff'); oval(3, -10, 2.6, 2.6, '#222'); oval(21, -10, 2.6, 2.6, '#222'); oval(10, 16, 6, 8, '#7d1f28'); }
      else { oval(1, -7, 4.5, 6, '#222'); oval(21, -7, 4.5, 6, '#222'); oval(2.5, -9.5, 1.8, 1.8, '#fff'); oval(22.5, -9.5, 1.8, 1.8, '#fff'); oval(-7, 1, 5, 3, '#ff9d92'); stroke('M2 14Q10 20 18 13', 3, '#a33'); }
      const w = sin(t * 7) * 5;
      shape(`M-28 -20C-28 -58 6 -64 14 -52C2 -50 -26 ${-40 + w} -50 ${-14 + w}C-44 -34 -34 -44 -28 -30Z`, '#c8202f');
      shape('M-28 -22C-26 -54 24 -58 27 -22Z', '#c8202f');
      oval(-50, -12 + w, 9, 9, '#fff'); box(-32, -32, 64, 13, 6, '#fff');
    });
  });
}

function deer(x, y, t, nose) {
  at(x, y, 1, -.06, () => {
    const g = sin(t * 8 + x);
    for (const [lx, p] of [[-30, 0], [-20, 1.6], [24, .8], [33, 2.4]]) {
      const a = sin(t * 8 + x + p) * .7;
      line([[lx, 14], [lx + sin(a) * 20, 28], [lx + sin(a) * 20 - 5, 40]], 11, p % 1.6 ? '#8a5634' : '#75462a');
    }
    oval(0, 4, 46, 23, '#9b643d'); oval(-46, -6, 8, 6, '#f3e3cc'); oval(4, 14, 28, 9, '#c08c62');
    line([[34, -4], [52, -36]], 21, '#9b643d');
    box(28, -20, 28, 9, 4, '#c8202f'); oval(44, -9, 5, 5, '#ffd36b');
    at(56, -50 + g, 1.4, 0, () => {
      line([[-6, -12], [-14, -34], [-26, -42]], 5, '#e2c08e'); line([[-14, -34], [-6, -48]], 5, '#e2c08e');
      line([[4, -13], [8, -36], [22, -46]], 5, '#e2c08e'); line([[8, -36], [-1, -50]], 5, '#e2c08e');
      oval(-16, -8, 11, 5, '#9b643d', .5); oval(2, 0, 19, 15, '#9b643d'); oval(18, 6, 13, 10, '#c08c62');
      oval(5, -4, 4.6, 6, '#222'); oval(6.5, -6.5, 1.9, 1.9, '#fff'); oval(-2, 6, 4.5, 3, '#ff9d92');
      if (nose) { oval(29, 3, 15, 15, 'rgba(255,70,60,.3)'); oval(29, 3, 7, 7, '#ff3b30'); } else oval(29, 3, 5, 5, '#3a241a');
    });
  });
}

function sleighBody() {
    shape('M-122 -72C-100 -70 -96 -40 -80 -38L62 -38C84 -38 80 -66 100 -70C122 -72 122 -44 106 -46C112 -10 90 18 60 20L-70 20C-112 16 -108 -40 -122 -72Z', '#c8202f');
    stroke('M-120 -70C-100 -68 -96 -38 -80 -36L62 -36C84 -36 82 -64 100 -68', 7, '#ffd36b');
    stroke('M-66 -6C-40 -26 -20 12 4 -8C24 -24 36 6 58 -10', 4, '#ffd36b');
    line([[-60, 20], [-64, 42]], 6, '#d9a53d'); line([[46, 20], [50, 42]], 6, '#d9a53d');
    stroke('M-104 42L84 42C116 42 122 16 106 12', 7, '#ffd36b');
}
// Mỗi dáng: vẽ với gốc ở giữa chân, cao h
const boy = (o, h) => at(0, -89 * h / 222, h / 222, 0, () => person('anh', 0, 0, 1, { bowOn: true, ...o }));
const girl = (o, h) => at(0, -89 * h / 222, h / 222, 0, () => person('em', 0, 0, 1, o));
const blinkNow = () => now() % 3.1 < .14;
const VEC = {
  anh_ta: h => boy({ aL: 2.4, aR: 2.4, face: 'happy' }, h),
  anh_vay: h => boy({ aL: 2.3 + sin(now() * 9) * .25, aR: .5, face: 'happy' }, h),
  anh_ngai: h => boy({ aL: .4, aR: .4, look: 1, blink: blinkNow() }, h),
  em_wow: h => girl({ aL: .3, aR: .3, face: 'wow', look: -1 }, h),
  em_mo: h => girl({ aL: 1.5, aR: .4, face: 'wow', look: -1 }, h),
  em_vui: h => girl({ aL: 2.2, aR: 2.2, face: 'happy' }, h),
  em_cuoi: h => girl({ look: -1, blink: blinkNow() }, h),
  noel: () => at(0, -45, 1, 0, () => { santa(36, -62, 1, now(), false); sleighBody(); }),
  noel_so: () => at(0, -45, 1, 0, () => { santa(36, -62, 1, now(), true); sleighBody(); }),
  tuanloc: () => deer(0, -46, now(), true)
};
// ---------- hình trong thư mục img (nếu có thì thay cho nét vẽ) ----------
const IMG = {};
for (const n of ['anh_ta', 'anh_vay', 'anh_ngai', 'em_wow', 'em_vui', 'em_cuoi', 'em_mo', 'noel', 'noel_so', 'tuanloc', 'qua', 'caythong', 'nha', 'thiep', 'banh', 'so2026']) {
  IMG[n] = new Image();
}
// img/list.json: danh sách tên hình đang có, ví dụ ["anh_ta", "qua"]
fetch('img/list.json', { cache: 'no-store' }).then(r => r.json()).then(l => l.forEach(n => { if (IMG[n]) IMG[n].src = `img/${n}.webp`; })).catch(e => console.warn('Không đọc được img/list.json', e));
// h: chiều cao; o.r xoay, o.sq nhún (0 = bình thường)
function sp(n, x, y, h, o = {}) {
  const im = IMG[n], q = o.sq || 0;
  at(x, y, 1, o.r || 0, () => {
    c.scale(1 + q, 1 - q);
    if (!im.naturalWidth) return VEC[n](h);
    const w = h * im.naturalWidth / im.naturalHeight; c.drawImage(im, -w / 2, -h, w, h);
  });
}
// Gói quà: tách nắp và thân từ cùng một hình để mở được. o.face: 'cute' | 'wow' | 'so' | 'nham'
const LID = .49;
function gift(x, y, h, o = {}) {
  const im = IMG.qua, pic = im.naturalWidth > 0;
  const iw = im.naturalWidth, ih = im.naturalHeight, w = pic ? h * iw / ih : h * .97, k = h / 300, q = o.sq || 0, cut = h * LID;
  at(x, y, 1, o.r || 0, () => {
    c.scale(1 + q, 1 - q);
    if (o.mid) c.translate(0, h * .4); // xoay quanh tâm khi đang rơi
    if (o.behind) o.behind(-h + cut, w);
    if (pic) c.drawImage(im, 0, ih * LID, iw, ih * (1 - LID), -w / 2, -h + cut, w, h - cut);
    else at(0, 0, k, 0, () => { box(-130, -168, 260, 168, 14, '#c8202f'); box(-24, -168, 48, 168, 0, '#ffd36b'); for (const d of [-1, 1]) for (const e of [50, 104]) { oval(d * e, -138, 7, 7, '#e0505a'); oval(d * e, -20, 7, 7, '#e0505a'); } });
    if (o.face) at(0, -h * .27, h / 270, 0, () => {
      for (const d of [-1, 1]) {
        if (o.face === 'nham') line([[d * 58 - 11, 0], [d * 58 + 11, 0]], 6, '#3b1d1a');
        else if (o.face === 'so') { oval(d * 58, 0, 19, 21, '#fff'); oval(d * 58, 0, 6, 6, '#3b1d1a'); }
        else { oval(d * 58, 0, 13, 16, '#3b1d1a'); oval(d * 58 + 4, -6, 5, 5.5, '#fff'); }
        oval(d * 88, 24, 13, 8, '#ff9d92');
      }
      if (o.face === 'cute') stroke('M-13 18Q-6.5 27 0 18Q6.5 27 13 18', 5, '#7d1f28');
      else if (o.face === 'so') oval(0, 30, 15, 18, '#7d1f28');
      else oval(0, 24, 9, 11, '#7d1f28');
    });
    if (!o.noLid) at(o.lx || 0, -h + cut - (o.lift || 0), 1, o.lr || 0, () => {
      if (pic) return c.drawImage(im, 0, 0, iw, ih * LID, -w / 2, -cut, w, cut + .6);
      c.scale(k, k); box(-145, -42, 290, 52, 12, '#dd3443'); box(-26, -42, 52, 52, 0, '#ffe08f'); bow(0, -56, 2.4);
    });
  });
}
// Mấy thùng quà khác chất trên xe, không rớt. (x, y): đáy thùng
function parcel(x, y, w, h, col, rib, r) {
  at(x, y, 1, r, () => {
    box(-w / 2 - 4, -h - 4, w + 8, h + 8, 9, '#3b1d1a'); box(-w / 2, -h, w, h, 6, col);
    box(-7, -h, 14, h, 0, rib); box(-w / 2, -h * .66, w, 9, 0, rib); bow(0, -h - 7, w / 110);
  });
}
// Xe trượt: quà to ngồi phía sau (o.gift = false khi đã rớt)
function sleigh(x, y, s, r, t, o = {}) {
  at(x, y, s, r, () => {
    const b1 = sin(t * 8) * 7, b2 = sin(t * 8 + 1.6) * 7;
    line([[90, -40], [185, -45 + b1], [330, -50 + b2]], 3, '#ffd36b');
    sp('tuanloc', 330, 30 + b2, 150, { r: sin(t * 8 + 2) * .07 });
    sp('tuanloc', 195, 30 + b1, 150, { r: sin(t * 8) * .07 });
    parcel(-152, -58, 62, 74, '#1f8a55', '#ffd36b', -.2);
    parcel(-112, -64, 58, 132, '#3f6fd1', '#fff3df', -.09);
    parcel(-8, -62, 68, 116, '#8d4fc4', '#ffd36b', .08);
    parcel(34, -54, 52, 66, '#f08a2c', '#fff3df', .2);
    if (o.gift !== false) gift(-78, -78, 150, { r: -.08 + (o.wig || 0) * sin(t * 26) * .09, sq: (o.wig || 0) * sin(t * 19) * .05, face: o.face, lift: o.lift || 0 });
    sp(o.shock ? 'noel_so' : 'noel', 0, 45, 245);
  });
}

// ---------- bối cảnh ----------
function grad(a, b, m) {
  const g = c.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, a); if (m) g.addColorStop(.6, m); g.addColorStop(1, b);
  c.fillStyle = g; c.fillRect(-W / 2, -20, W, 1040);
}
function stars(t, dy = 0) {
  for (let i = 0; i < 90; i++) {
    const y = ((rnd(i + 200) * 760 + dy) % 1000 + 1000) % 1000;
    c.globalAlpha = .35 + .6 * Math.abs(sin(t * (0.5 + rnd(i)) + i));
    oval((rnd(i) - .5) * W, y, 1 + rnd(i + 50) * 1.8, 1 + rnd(i + 50) * 1.8, '#fff4d6');
  }
  c.globalAlpha = 1;
}
function moon(x, y, r) {
  const g = c.createRadialGradient(x, y, r * .8, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(255,240,200,.45)'); g.addColorStop(1, 'rgba(255,240,200,0)');
  c.fillStyle = g; c.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  oval(x, y, r, r, '#fff1cc'); oval(x - r * .35, y - r * .2, r * .16, r * .14, '#f2dca8'); oval(x + r * .3, y + r * .3, r * .22, r * .19, '#f2dca8'); oval(x + r * .2, y - r * .5, r * .1, r * .09, '#f2dca8');
}
function hills(y, amp, col, k, sh = 0) {
  c.fillStyle = col; c.beginPath(); c.moveTo(-W / 2, 1020);
  for (let x = -W / 2; x <= W / 2 + 12; x += 12) c.lineTo(x, y + sin((x + sh) * k) * amp + sin((x + sh) * k * 2.3 + 1) * amp * .4);
  c.lineTo(W / 2 + 12, 1020); c.fill();
}
function pine(x, y, s, t, lights) {
  at(x, y, s, 0, () => {
    const im = IMG.caythong;
    if (lights && im.naturalWidth) { // hình cây thông, thêm vài đốm đèn nhấp nháy
      const h = 232, w = h * im.naturalWidth / im.naturalHeight; c.drawImage(im, -w / 2, 14 - h, w, h);
      for (let i = 0; i < 9; i++) { c.globalAlpha = Math.max(0, sin(t * 4 + i * 2)) * .8; oval((rnd(i + 9) - .5) * w * (.2 + i * .05), 14 - h * (.74 - i * .065), 4.5, 4.5, '#fff6c9'); }
      c.globalAlpha = 1; return;
    }
    box(-9, -12, 18, 26, 3, '#5a3a28');
    for (let i = 0; i < 3; i++) {
      const w = 74 - i * 18, b = -8 - i * 46;
      shape(`M0 ${b - 82}L${w} ${b}Q${w / 2} ${b + 12} 0 ${b + 4}Q${-w / 2} ${b + 12} ${-w} ${b}Z`, i % 2 ? '#25704b' : '#1c5a3b');
      shape(`M0 ${b - 82}L${w * .4} ${b - 48}Q${w * .15} ${b - 54} 0 ${b - 42}Q${-w * .2} ${b - 56} ${-w * .4} ${b - 48}Z`, '#eef5ff');
    }
    if (lights) {
      const cols = ['#ff5a4f', '#ffd36b', '#7fd1ff', '#ff9ec4'];
      for (let i = 0; i < 13; i++) {
        const row = i < 6 ? 0 : i < 10 ? 1 : 2, n = [6, 4, 3][row], j = i - [0, 6, 10][row], u = (j + .5) / n * 2 - 1, px = u * (56 - row * 15), py = -20 - row * 46 + (1 - u * u) * 8;
        c.globalAlpha = .55 + .45 * sin(t * 4 + i * 2); oval(px, py, 6, 6, cols[i % 4]);
      }
      c.globalAlpha = 1;
      at(0, -186, 1, sin(t * 2) * .1, () => {
        c.fillStyle = '#ffd36b'; c.beginPath();
        for (let i = 0; i < 10; i++) { const q = i % 2 ? 8 : 19, a = i * TAU / 10 - TAU / 4; c.lineTo(cos(a) * q, sin(a) * q); }
        c.fill();
      });
    }
  });
}
function cloud(x, y, s, a = 1) {
  c.globalAlpha = a;
  at(x, y, s, 0, () => { oval(0, 0, 70, 26, '#dbe6ff'); oval(-26, -14, 32, 26, '#dbe6ff'); oval(18, -22, 40, 34, '#dbe6ff'); });
  c.globalAlpha = 1;
}
function snow(t, n = 110, up = 0) {
  for (let i = 0; i < n; i++) {
    const z = .4 + rnd(i + 5) * .9;
    let y = rnd(i + 70) * 1040 + t * 60 * z - up * z; y = ((y % 1040) + 1040) % 1040 - 20;
    c.globalAlpha = .45 + z * .35;
    oval((rnd(i + 33) - .5) * (W + 60) + sin(t * z + i) * 18, y, 3.4 * z, 3.4 * z, '#fff');
  }
  c.globalAlpha = 1;
}
function bubble(x, y, text, k, tail = 1) {
  if (k <= 0) return;
  at(x, y, back(k), 0, () => {
    c.font = '700 30px Mali, "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(text).width + 40;
    shape(`M${-14 * tail - 10} 18L${-30 * tail} 54L${14 * tail + 6} 22Z`, '#fff8ea');
    box(-w / 2, -30, w, 60, 24, '#fff8ea'); c.fillStyle = '#3b1d1a'; c.fillText(text, 0, 2);
  });
}
function confetti(q, x, y, n) { // q: số giây từ lúc nổ
  if (q <= 0 || q > 4) return;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (.12 + .76 * rnd(i + 300)), v = 380 + rnd(i + 90) * 620, dr = 1 - Math.exp(-q * 2);
    at(x + cos(a) * v * dr * .62, y + sin(a) * v * dr * .75 + q * q * 210, 1, q * (rnd(i) - .5) * 16, () => {
      c.scale(1, Math.abs(cos(q * 7 + i)) * .8 + .2); box(-8, -5, 16, 10, 2, ['#ffd36b', '#ff5a4f', '#7fd1ff', '#5fcf8f', '#fff3df'][i % 5]);
    });
  }
}
function puff(x, y, k, n = 16, R = 150) {
  if (k <= 0 || k >= 1) return;
  c.globalAlpha = 1 - k;
  for (let i = 0; i < n; i++) { const a = -Math.PI * (i + .5) / n, q = R * (.5 + rnd(i) * .7) * (1 - (1 - k) ** 3); oval(x + cos(a) * q, y + sin(a) * q + k * k * 60, 18 * (1 - k * .5), 18 * (1 - k * .5), '#fff'); }
  c.globalAlpha = 1;
}

// ---------- các cảnh ----------
function s1(t) { // xe bay ngang mặt trăng
  grad('#0b1740', '#5a5f9e', '#25357a'); stars(t); moon(40, 300, 105);
  hills(740, 26, '#3d4c8c', .008, 100); hills(810, 22, '#6f80bd', .011, 40);
  for (let i = 0; i < 26; i++) { const x = (i - 13) * 84 + rnd(i) * 30; pine(x, 850 + rnd(i + 3) * 26, .45 + rnd(i + 8) * .25, t); }
  hills(878, 16, '#e6eeff', .009, 0);
  if (IMG.so2026.naturalWidth) { // số 2026 lún 1/3 trong đống tuyết
    c.save(); c.translate(0, Math.min(0, 100 - 85000 / innerHeight)); // màn thấp thì nâng lên khỏi phụ đề
    sp('so2026', 0, 850, 136, { r: -.035 });
    shape('M-270 900C-220 840 -185 818 -135 812C-100 788 -55 815 -20 808C20 790 60 818 100 804C140 796 165 815 190 818C225 825 245 860 280 900L280 990L-270 990Z', '#e6eeff');
    for (let i = 0; i < 7; i++) { c.globalAlpha = Math.max(0, sin(t * 3 + i * 1.9)); oval((i - 3) * 55 + rnd(i) * 20, 712 + rnd(i + 4) * 60, 4, 4, '#fff6c9'); }
    c.globalAlpha = 1; c.restore();
  }
  const k = seg(t, .3, 6.9), x = lerp(-W / 2 - 230, W / 2 + 130, k), y = 470 - sin(k * Math.PI) * 180 + sin(t * 3) * 6;
  for (let i = 0; i < 26; i++) {
    const q = k - i * .008; if (q < 0) break;
    c.globalAlpha = (1 - i / 26) * (.5 + .5 * sin(t * 12 + i * 3));
    oval(lerp(-W / 2 - 230, W / 2 + 130, q) - 60, 470 - sin(q * Math.PI) * 180 + 10 + rnd(i) * 26, 3.4, 3.4, '#ffe59a');
  }
  c.globalAlpha = 1;
  sleigh(x, y, .5, -cos(k * Math.PI) * .22, t);
  snow(t);
}
function s2(t) { // cận cảnh: gói quà động đậy
  grad('#101f55', '#7a78b8', '#34468f'); stars(t); moon(-150, 170, 55);
  for (let i = 0; i < 9; i++) { const sp = 90 + rnd(i) * 160, L = W + 400; cloud(L / 2 - ((t * sp + rnd(i + 4) * L) % L), 120 + i * 95, .6 + rnd(i + 2) * .8, .3); }
  const jolt = t > M.bump ? sin((t - M.bump) * 22) * Math.exp(-(t - M.bump) * 3.2) : 0;
  const y = 530 + sin(t * 2.6) * 10 - jolt * 60, r = -.04 - jolt * .16, on = t < M.fall;
  const wig = t > M.wiggle && t < M.pop ? 1 : 0, sneeze = t > M.pop ? Math.exp(-(t - M.pop) * 5) : 0;
  const s = Math.min(1.15, (W - 8) / 585), x0 = -108 * s;
  sleigh(x0, y, s, r, t, { gift: on, wig: wig + sneeze, lift: sneeze * 30, face: t < M.wiggle ? null : t < M.pop ? 'cute' : t < M.pop + .3 ? 'nham' : 'wow', shock: t > M.fall + .35 });
  if (wig) for (let i = 0; i < 3; i++) { const a = -2.3 + i * .5; const gx = x0 - 78 * s, gy = y - 175 * s; line([[gx + cos(a) * 125 * s, gy + sin(a) * 125 * s], [gx + cos(a) * 150 * s, gy + sin(a) * 150 * s]], 6, '#ffe59a'); }
  bubble(-80, y - 350, 'Hắt xì!', seg(t, M.pop, M.pop + .2) * (t < M.bump - .2 ? 1 : 0), 1);
  if (t > M.bump) cloud(60, y + 75 + (t - M.bump) * 300, 1.3, .9);
  if (!on) { const q = t - M.fall; gift(x0 - 78 * s - q * 40, y - 153 * s - q * 470 + q * q * 620, 150 * s + q * 62, { r: -q * 5, mid: true, face: 'so' }); }
  bubble(110, y - 290, 'Hở?!', seg(t, M.fall + .6, M.fall + .9), 1);
  snow(t, 110);
}
function s3(t) { // gói quà rơi tự do rồi bung dù
  const u = t - M.cut2, open = seg(t, M.chute, M.chute + .5), fast = 1 - ease(seg(t, M.chute, M.chute + .9));
  const vT = M.chute - M.cut2, dist = u < vT ? u * 1300 : vT * 1300 + 585 + (u - vT) * 180;
  grad('#14245f', '#8f8cc9', '#3f529f'); stars(t, -dist * .03);
  for (let i = 0; i < 14; i++) { const z = .5 + rnd(i + 6), y = 1200 - ((dist * z + rnd(i) * 1400) % 1400); cloud((rnd(i + 21) - .5) * W * 1.2, y, z * 1.2, .5); }
  if (fast > .05) for (let i = 0; i < 16; i++) { const y = 1100 - ((dist * 1.7 + rnd(i) * 1300) % 1300), x = (rnd(i + 77) - .5) * W; c.globalAlpha = .4 * fast; line([[x, y], [x, y + 130]], 4, '#fff'); }
  c.globalAlpha = 1;
  if (!open) { gift(sin(t * 3) * 40, 460 + sin(t * 5) * 24, 290, { r: u * 3.4, mid: true, face: 'so' }); bubble(110, 215, 'Á á á á!', seg(u, .5, .8), 1); }
  else at(0, 160, 1, sin((t - M.chute) * 2) * .13, () => parachute(0, 510 - 60 * (1 - back(open)), 1.25, open, t, t < M.chute + 1.2 ? 'wow' : 'cute'));
  snow(t, 90, dist * 1.1);
}
// (x, y): đáy gói quà
function parachute(x, y, s, k, t, face, empty) {
  at(x, y, s, 0, () => {
    const e = Math.max(.05, back(k));
    for (const d of [-120, -45, 45, 120]) line([[d * e, -200 - 130 * e], [empty ? 0 : Math.sign(d) * 70, -110]], 2.5, '#fff3df');
    at(0, -200 - 125 * e, e, 0, () => {
      const cols = ['#c8202f', '#fff3df', '#c8202f', '#fff3df', '#c8202f'];
      for (let i = 0; i < 5; i++) { const a = -125 + i * 50, b = a + 50; shape(`M0 -110C${a * .75} -110 ${a} -50 ${a} 0Q${(a + b) / 2} -20 ${b} 0C${b} -50 ${b * .75} -110 0 -110Z`, cols[i]); }
    });
    if (!empty) gift(0, 0, 210, { face });
  });
}
function house(x, y, t) {
  at(x, y, 1, 0, () => {
    const im = IMG.nha;
    if (im.naturalWidth) {
      const w = 310, h = w * im.naturalHeight / im.naturalWidth, top = 10 - h;
      c.drawImage(im, -w / 2, top, w, h);
      // bảng tên nhà
      c.fillStyle = '#8c1c28'; c.font = '700 25px Mali, "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('DLUSSO', w * .008, top + h * .525);
      const o = ease(seg(t, M.door, M.door + .5));
      if (o > 0) { c.globalAlpha = o; box(-w * .075, top + h * .645, w * .15, h * .315, 4, '#ffcf70'); c.globalAlpha = 1; }
      return;
    }
    box(-120, -190, 240, 200, 4, '#a5523f');
    for (let r = 0; r < 6; r++) for (let q = 0; q < 5; q++) box(-114 + q * 48 + (r % 2) * 14, -180 + r * 32, 30, 10, 3, '#b8644f');
    box(62, -330, 42, 90, 3, '#8a4334'); box(56, -340, 54, 18, 8, '#fff');
    shape('M-158 -180L0 -310L158 -180Z', '#6c3a35'); shape('M-168 -176C-150 -200 -20 -322 0 -324C20 -322 150 -200 168 -176C150 -160 130 -186 108 -172C80 -160 60 -192 30 -178C0 -164 -20 -190 -52 -176C-80 -162 -100 -190 -124 -174C-140 -160 -156 -164 -168 -176Z', '#fff');
    // cửa sổ
    box(36, -132, 64, 62, 5, '#fff3df'); box(41, -127, 54, 52, 3, '#ffd77a'); box(66, -127, 4, 52, 0, '#fff3df'); box(41, -103, 54, 4, 0, '#fff3df');
    // cửa chính
    const o = ease(seg(t, M.door, M.door + .5));
    box(-86, -128, 84, 138, 6, '#fff3df'); box(-79, -121, 70, 131, 4, '#ffcf70');
    const w = 70 * (1 - o * .8); box(-79, -121, w, 131, 4, '#1f6b45');
    if (o < .5) { c.strokeStyle = '#7ec08f'; c.lineWidth = 8; c.beginPath(); c.arc(-44, -78, 15, 0, TAU); c.stroke(); bow(-44, -63, .4); oval(-18, -52, 4, 4, '#ffd36b'); }
    // đèn mái
    for (let i = 0; i < 12; i++) { c.globalAlpha = .5 + .5 * sin(t * 5 + i * 1.7); oval(-132 + i * 24, -160 + sin(i * 1.4) * 5, 6, 6, ['#ff5a4f', '#ffd36b', '#7fd1ff'][i % 3]); }
    c.globalAlpha = 1;
  });
}
function s4(t) { // gói quà rớt trước nhà em, mở ra là anh
  grad('#0f1c4d', '#6b6cae', '#2b3c82'); stars(t); moon(-150, 150, 48);
  hills(650, 24, '#7485c4', .009, 60); hills(700, 16, '#c3d0f2', .012, 10);
  const hx = IMG.nha.naturalWidth ? 92 : 112; pine(-W / 2 + 40, 735, .8, t); if (W > 700) { pine(-330, 740, 1.1, t); pine(400, 745, 1.2, t); pine(-520, 760, .9, t); }
  house(hx, 720, t); pine(-168, 760, 1.05, t, true);
  hills(735, 8, '#f3f7ff', .012, 0);
  const px = -92, gy = 806, G = 215;
  // em bước ra
  const w = ease(seg(t, M.door + .4, M.up - 1.1));
  if (t > M.door + .3) {
    const st = w > 0 && w < 1 ? sin(t * 13) : 0, hop = t > M.up + .3 ? Math.abs(sin((t - M.up) * 6)) * 12 : 0;
    const n = t < M.up - 1 ? 'em_wow' : t < M.up ? 'em_mo' : t < M.up + .5 ? 'em_wow' : 'em_vui';
    sp(n, lerp(IMG.nha.naturalWidth ? hx : hx - 44, 130, w), lerp(728, 806, w) - Math.abs(st) * 8 - hop, lerp(140, 190, w), { r: st * .05 });
  }
  if (t < M.snap) { const k = seg(t, M.cut3, M.snap); parachute(px + sin(t * 2.2) * 26 * (1 - k), lerp(140, 470, k), .8, 1, t, 'cute'); }
  else if (t < M.land) {
    const q = seg(t, M.snap, M.land);
    parachute(px + q * 90, 470 - q * 160, .8, 1, t, '', true);
    gift(px, lerp(470, gy, q * q), lerp(168, G, q), { face: 'so', r: sin(q * 9) * .1 });
  } else if (t < M.up) {
    const a = t - M.land, near = seg(t, M.up - 1, M.up);
    oval(px, gy, 125, 16, 'rgba(90,110,170,.28)');
    gift(px, gy, G, { sq: Math.exp(-a * 5) * cos(a * 24) * .28 + near * sin(t * 18) * .03, r: near * sin(t * 30) * .05, face: a < .9 ? 'nham' : 'cute', lift: near * (10 + 8 * sin(t * 20)) });
  } else {
    const a = t - M.up, q = back(seg(a, 0, .5));
    oval(px, gy, 125, 16, 'rgba(90,110,170,.28)');
    gift(px, gy, G, { sq: Math.exp(-a * 5) * cos(a * 24) * -.12, noLid: a > 1.4, lift: a * 900 - a * a * 200, lx: -a * 90, lr: -a * 6,
      behind: (top, gw) => { c.save(); c.beginPath(); c.rect(-300, -900, 600, 900 + top + 14); c.clip(); sp('anh_ta', 0, lerp(40, -44, q) - Math.abs(sin(a * 5)) * 8, 225); c.restore(); } });
    confetti(a, px, 660, 90);
  }
  puff(px, gy - 10, seg(t, M.land, M.land + .9), 18, 190);
  bubble(92, 480, 'Quà ai đây ta?', seg(t, M.up - 2.2, M.up - 1.9) * (t < M.up - .2 ? 1 : 0), 1);
  bubble(-60, 440, 'Ta-daaa!', seg(t, M.up + .5, M.up + .8), 1);
  snow(t);
}
function s5(t) { // hai đứa
  grad('#1b1f55', '#a35f7e', '#54407f');
  for (let i = 0; i < 26; i++) { c.globalAlpha = .12 + .16 * Math.abs(sin(t * .8 + i)); const r = 14 + rnd(i) * 34; oval((rnd(i + 12) - .5) * W, rnd(i + 40) * 760, r, r, ['#ffd36b', '#ff8f7f', '#ffc4d8', '#9fd8ff'][i % 4]); }
  c.globalAlpha = 1;
  const sd = Math.min(W / 2 - 40, 330); pine(-sd, 790, 1.7, t, true); pine(sd, 790, 1.7, t, true);
  hills(735, 10, '#f3f7ff', .01, 0);
  const on = t > M.love, u = t - M.love, amp = t < M.end ? 26 : 8;
  const j1 = on ? Math.abs(sin(u * 4)) * amp : 0, j2 = on ? Math.abs(sin(u * 4 + .7)) * amp : 0, br = sin(t * 3) * .012;
  oval(-104, 792, 80, 12, 'rgba(90,110,170,.28)'); oval(106, 792, 80, 12, 'rgba(90,110,170,.28)');
  sp(on ? 'em_vui' : 'em_cuoi', 106, 792 - j2, 290, { sq: br });
  sp(on ? 'anh_vay' : 'anh_ngai', -104, 792 - j1, 300, { sq: -br });
  at(-104, 792 - j1, 1, on ? sin(u * 8) * .05 : -.04, () => {
    box(-50, -84, 100, 50, 6, '#8b5a2f'); box(-47, -81, 94, 44, 5, '#e0aa70');
    c.fillStyle = '#3b1d1a'; c.font = '700 18px Mali, "Segoe UI", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('HÀNG', 0, -69); c.fillText('DỄ VỠ', 0, -48);
  });
  confetti(u * .8, 0, 470, 60);
  if (t > M.give) { // thiệp và bánh: hiện to giữa trời, rồi bay vào tay em
    const a = ease(seg(t, M.give, M.give + .9)), b = ease(seg(t, M.give + 3.4, M.give + 4.4)), bob = sin(t * 3) * 5 * (1 - b);
    const fly = (n, from, show, hold, r) => {
      const p = [0, 1, 2].map(i => lerp(lerp(from[i], show[i], a), hold[i], b));
      if (IMG[n].naturalWidth) sp(n, p[0], p[1] + bob, p[2], { r: r * (1 - b * .5) + (1 - a) * .6 });
    };
    fly('thiep', [-104, 700, 20], [0, 325, 270], [186, 688, 118], .05);
    fly('banh', [-104, 720, 12], [0, 472, 142], [100, 748, 76], -.04);
    confetti(t - M.give - 4.4, 106, 640, 40);
  }
  snow(t, 90);
}
// Gói quà mở đầu: mỗi lần nhấn lắc mạnh hơn, nắp hé dần, lần cuối bung ra
const TAPS = 5, LEAD = 1.3;
let taps = 0, tapAt = -9;
function giftBox(t, sinceTap, b) {
  const open = b >= 0, e = Math.exp(-sinceTap * 4), n = taps;
  const idle = n ? n * .006 * sin(t * 24) : (t % 2.6 > 2 ? sin(t * 30) * .03 : 0);
  const rot = open ? 0 : idle + sin(sinceTap * 34) * e * (.05 + n * .025), sq = open ? -.12 * Math.exp(-b * 6) * cos(b * 26) : sin(sinceTap * 20) * e * .07;
  const lift = open ? 0 : n * 7 + e * n * 7;
  oval(0, 792, 175, 22, 'rgba(30,45,100,.35)');
  const H = 300 * (1 + n * .03), top = -H * (1 - LID);
  at(0, 790, 1, rot, () => {
    if (n || open) { // ánh sáng hắt ra từ khe nắp
      const h = open ? 900 : 60 + n * 45, g = c.createLinearGradient(0, top, 0, top - h);
      g.addColorStop(0, `rgba(255,226,130,${open ? .9 * (1 - b / LEAD * .5) : .25 + n * .12})`); g.addColorStop(1, 'rgba(255,226,130,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(-125, top); c.lineTo(-125 - h * .35, top - h); c.lineTo(125 + h * .35, top - h); c.lineTo(125, top); c.fill();
    }
    gift(0, 0, H, { sq, face: open ? null : e > .25 && n ? 'nham' : n > 2 ? 'wow' : 'cute', lift: open ? b * 1500 - b * b * 500 : lift, lr: open ? b * 7 : (n % 2 ? 1 : -1) * n * .018 });
  });
}
function cover(t, b = -1) {
  grad('#0b1740', '#5a5f9e', '#25357a'); stars(t); moon(0, 330, 80);
  hills(720, 24, '#4a5a9c', .008, 100); pine(-W / 2 + 50, 780, 1, t); pine(W / 2 - 50, 780, 1, t);
  hills(765, 14, '#c3d0f2', .01, 0);
  giftBox(t, t - tapAt, b);
  if (b >= 0) confetti(b, 0, 590, 130);
  snow(t);
}

const CUTS = [[0, s1], [M.cut1, s2], [M.cut2, s3], [M.cut3, s4], [M.cut4, s5]];
function draw(t) {
  c.setTransform(K, 0, 0, K, cv.width / 2, 0);
  c.globalAlpha = 1;
  if (t === null) return cover(now());
  let sc = () => cover(now(), t + LEAD); for (const [a, f] of CUTS) if (t >= a) sc = f;
  sc(t);
  for (const [a] of CUTS) { // chuyển cảnh kiểu khép vòng tròn
    const d = Math.abs(t - a); if (d > .4) continue;
    const R = Math.hypot(W / 2, 550) * ease(d / .4);
    c.fillStyle = '#7c1420'; c.beginPath(); c.rect(-W / 2 - 5, -5, W + 10, 1010); c.arc(0, 460, R, 0, TAU, true); c.fill();
  }
}

// ---------- phụ đề ----------
const CAP = [
  [.6, 6.5, 'Đêm Giáng sinh, ông già Noel chở quà đi khắp nơi…'],
  [7.5, 10.5, 'Khoan. Gói quà to kia… đang động đậy?'],
  [11.2, 13, 'Quà gì mà biết hắt xì?'],
  [13.7, 15.3, 'Ê ê ê! Rớt kìa!'],
  [16.1, 19.3, 'Rớt mất gói quà to nhất rồiiii!'],
  [20.1, 22.6, 'Phù… may mà quà có kèm dù.'],
  [23.5, 25.5, 'Ủa, nhà ai quen quen…'],
  [26, 28.4, 'Giao hàng hơi mạnh tay xíu.'],
  [31.9, 34.7, 'Năm nay ông già Noel hết quà xịn rồi…'],
  [35.1, 37.4, 'Nên em nhận đỡ anh nha!'],
  [38, 43.7, 'Kèm thiệp với bánh người tuyết cho em nè!']
];
let capNow = null;
function caption(t) {
  const h = CAP.find(q => t >= q[0] && t < q[1]) || null;
  if (h === capNow) return; capNow = h;
  if (h) $('caption').textContent = h[2];
  $('caption').classList.toggle('on', !!h);
}

// ---------- điều khiển ----------
let clock = null, ended = false;
const frozen = new URLSearchParams(location.search).get('t'); // ?t=12 để xem đúng một khung
function finish() { ended = true; $('skip').hidden = true; $('letter').hidden = false; $('letter').scrollTop = 0; }
function play(lead = 0) {
  ended = false; $('letter').hidden = true; $('cover').classList.add('off'); $('cover').inert = true; $('mute').hidden = false;
  resetLetter(); $('skip').hidden = false;
  let song = null; try { song = Music.start(M, lead); } catch (e) { console.warn('Không phát được nhạc', e); }
  let useWall = !song, pos = -lead, last = performance.now(), still = 0;
  clock = () => {
    const n = performance.now(), dt = Math.min((n - last) / 1000, .25); last = n; // ẩn tab thì clip đứng lại, không trôi
    const s = useWall ? null : song();
    if (s !== null && s > pos) { pos = s; still = 0; }
    // Âm thanh bị chặn hoặc bị ngắt giữa chừng (có cuộc gọi) thì clip vẫn chạy tiếp, chỉ là không có nhạc
    else if (!useWall && (still += dt) > 1.2) useWall = true;
    if (useWall) pos += dt;
    return pos;
  };
}
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function loop() {
  const t = frozen !== null ? +frozen : clock ? clock() : null;
  draw(t); caption(t ?? -9);
  if (clock && !ended && t >= M.end) finish();
  // Máy đặt giảm chuyển động: đọc thư thì nền đứng yên
  if (ended && calm.matches) setTimeout(loop, 1000); else requestAnimationFrame(loop);
}
document.addEventListener('visibilitychange', () => Music.sleep(document.hidden));
const HINT = ['Nhấn vào gói quà đi', 'Ủa, có gì nhúc nhích?', 'Nhấn nữa coi…', 'Nó sắp bung rồi!', 'Một cái nữa thôi!'];
$('gift').onclick = () => {
  if (clock) return;
  taps++; tapAt = now();
  if (taps >= TAPS) return play(LEAD);
  try { Music.tap(taps); } catch (e) { console.warn(e); }
  $('hint').textContent = HINT[taps];
};
$('again').onclick = () => play();
$('skip').onclick = () => { if (clock && !ended) { Music.stop(); clock = () => M.end; } };
let muted = false;
$('mute').onclick = () => { muted = !muted; Music.mute(muted); $('mute').textContent = muted ? 'Bật tiếng' : 'Tắt tiếng'; $('mute').setAttribute('aria-pressed', muted); };

const NO = ['Trả hàng', 'Chắc chưa?', 'Hết hạn trả rồi', 'Shop đóng cửa', 'Bấm nút đỏ kìa']; let noes = 0;
$('no').onclick = () => {
  noes++; $('no').textContent = NO[Math.min(noes, NO.length - 1)];
  $('no').style.transform = `translate(${(noes % 2 ? 1 : -1) * 14}px,${noes % 2 ? 10 : -10}px) scale(${Math.max(.7, 1 - noes * .08)}) rotate(${noes % 2 ? 5 : -5}deg)`;
  $('yes').style.scale = Math.min(1.3, 1 + noes * .08);
};
function resetLetter() {
  noes = 0; $('choices').hidden = false; $('done').hidden = true;
  $('no').textContent = NO[0]; $('no').style.transform = ''; $('yes').style.scale = '';
}
$('yes').onclick = () => { $('choices').hidden = true; $('done').hidden = false; };

// ---------- lời nhắn + ảnh đôi ----------
fetch('config.json', { cache: 'no-store' }).then(r => r.json()).then(g => {
  if (g.tenEm) {
    document.querySelector('#cover .ten').textContent = g.tenEm;
    document.title = `Có một món quà gửi đến ${g.tenEm}`;
    CAP.at(-1)[2] = `Kèm thiệp với bánh người tuyết cho ${g.tenEm} nè!`;
  }
  if (g.tieuDeThu) $('lTitle').textContent = g.tieuDeThu;
  $('lSign').textContent = g.kyTen || '';
  // bánh người tuyết: mỗi bé một câu. img/beN.webp là từng bé cắt từ img/banh.webp (đã xoá miệng)
  const seen = new Set(); let typing = 0;
  const say = (text, x) => { // khung thoại trên đầu bé bánh, chữ chạy ra như đang nói
    const m = $('cakeMsg'), left = clamp(x - 33, 0, 34), letters = Array.from(text);
    m.style.setProperty('--left', `${left}%`); m.style.setProperty('--tail', `${(x - left) / .66}%`);
    const shown = document.createElement('span'), rest = document.createElement('span'); rest.style.visibility = 'hidden';
    m.replaceChildren(shown, rest); // chữ chưa nói vẫn giữ chỗ để khung không nhảy
    m.hidden = true; void m.offsetWidth; m.hidden = false;
    let n = 0; clearInterval(typing);
    const step = () => { shown.textContent = letters.slice(0, ++n).join(''); rest.textContent = letters.slice(n).join(''); if (n >= letters.length) clearInterval(typing); };
    step(); typing = setInterval(step, 35);
  };
  // [mép trái, tâm, miệng ngang, miệng dọc] tính theo %
  [[4.21, 12, 50.2, 48.6], [19.43, 27.3, 52.8, 48], [34.59, 42.4, 49.1, 47.3], [49.82, 57.7, 49.5, 48.6], [65.05, 72.9, 52.8, 48], [80.2, 88, 49.8, 48.6]].slice(0, (g.banh || []).length).forEach(([left, x, mx, my], i) => {
    const b = Object.assign(document.createElement('button'), { type: 'button' });
    b.setAttribute('aria-label', `Bánh số ${i + 1}`); b.style.left = `${left}%`;
    const mouth = document.createElement('i'); mouth.style.left = `${mx}%`; mouth.style.top = `${my}%`;
    b.append(Object.assign(document.createElement('img'), { src: `img/be${i + 1}.webp`, alt: '' }), mouth);
    b.onclick = () => {
      document.querySelectorAll('#cakes button').forEach(e => e.classList.remove('on'));
      void b.offsetWidth; b.classList.add('on'); seen.add(i);
      say(g.banh[i], x);
      if (seen.size === g.banh.length) document.querySelector('#cakes .tip').textContent = 'Nghe đủ sáu bé rồi đó!';
    };
    document.querySelector('#cakes .box').append(b); $('cakes').hidden = false;
  });
  $('lBody').replaceChildren(...(g.loiNhan || []).map(s => Object.assign(document.createElement('p'), { textContent: s })));
}).catch(e => console.error('Không đọc được config.json', e));
$('photoImg').onload = () => { $('photo').hidden = false; };
$('photoImg').src = 'photos/doi.jpg';
if (frozen !== null) { $('cover').hidden = true; if (+frozen >= M.end) finish(); }
loop();
