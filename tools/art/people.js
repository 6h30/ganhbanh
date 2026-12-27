/* Khách: 4 nhân vật x 3 vẻ mặt. Khung 300 x 340. */
const { lite, dark, P, E, R, L, T, put, shine } = require('./lib');
const A = {}, SKIN = '#fbcfa6', INK = '#3a1c10', S = { s: '#a8683c' };
/* Khuôn mặt quanh gốc (0,0), bán kính ~72 */
function face(m, o = {}) {
  const sk = o.skin || SKIN, H = o.hair || '#3f241a';
  let s = E(-70, 8, 14, 17, sk, { ...S, p: 1 }) + E(70, 8, 14, 17, sk, { ...S, p: 1 }) + P('M-70-10C-72-66 72-66 70-10C74 42 42 72 0 72S-74 42-70-10Z', sk, { ...S, p: 3 });
  s += E(-42, 27, 16, 10, '#f0714f', { p: 0, sw: 0, op: m === 'angry' ? .65 : .42 }) + E(42, 27, 16, 10, '#f0714f', { p: 0, sw: 0, op: m === 'angry' ? .65 : .42 });
  if (m === 'happy') s += L('M-43 4Q-29-15-15 4M15 4Q29-15 43 4', INK, 6.5) + P('M-26 25Q0 34 26 25Q24 57 0 57T-26 25Z', '#8a1c14', { p: 0, sw: 3, s: '#5a120c' }) + P('M-15 47Q0 37 15 47Q8 55 0 55T-15 47Z', '#f2795a', { p: 0, sw: 0 }) + P('M-20 28Q0 35 20 28L18 34Q0 40-18 34Z', '#fff', { p: 0, sw: 0, flat: 1 }) + L('M-44-23Q-30-33-16-25M16-25Q30-33 44-23', H, 5.5);
  else {
    s += [-29, 29].map(x => (m === 'angry' ? E(x, 2, 12, 11, '#fff', { p: 0, sw: 0, flat: 1 }) : '') + E(x, 2, 8.5, 11.5, INK, { p: 0, sw: 0, flat: 1 }) + E(x - 3, -3, 3, 3.6, '#fff', { p: 0, sw: 0, flat: 1 })).join('');
    s += m === 'angry' ? L('M-48-26L-13-9M48-26L13-9', H, 8) + P('M-20 46Q0 24 20 46Q0 38-20 46Z', '#8a1c14', { p: 0, sw: 4, s: '#6d180f' }) + L('M-6-20V-28M6-20V-28', '#c9744a', 3) : L('M-42-24Q-29-32-17-25M17-25Q29-32 42-24', H, 5.5) + L('M-10 40Q0 46 10 40', '#8a3a20', 5.5);
  }
  return s + L('M-3 17Q0 21 4 17', '#c9774a', 4) + (o.old ? L('M-54 14l-8 3M54 14l8 3M-22 40Q-28 34-26 27M22 40Q28 34 26 27M-20-44Q0-50 20-44', '#cf8d5e', 3) : '');
}
const steamPuff = (x, y) => [-112, 88].map(k => T(`translate(${x + k} ${y - 48})`, P('M0 0C2-14 20-16 24-4C40-6 42 14 28 16H6C-6 14-8 2 0 0Z', '#fffdf6', { p: 1, sw: 2.5, s: '#b9a68a' }))).join('');
const arm = (d, c, w = 34) => L(d, dark(c, .5), w) + L(d, c, w - 7) + L(d, lite(c, .35), 5, { op: .45, t: 'translate(-6 -5)' });
const hand = (x, y, r = 17) => E(x, y, r, r - 1, SKIN, { ...S, p: 2 });
const fist = (x, y) => hand(x, y, 18) + L(`M${x - 8} ${y - 8}v9M${x} ${y - 10}v9M${x + 8} ${y - 8}v9`, '#c9804f', 3);
function arms(m, c, sk) {
  const w = sk ? SKIN : c;
  if (m === 'happy') return [1, -1].map(k => T(k < 0 ? 'translate(300 0) scale(-1 1)' : '', arm('M84 238Q38 262 48 208', c) + (sk ? arm('M44 226L48 204', SKIN, 26) : '') + '')).join('') + fist(49, 194) + fist(251, 194);
  if (m === 'angry') return [1, -1].map(k => T(k < 0 ? 'translate(300 0) scale(-1 1)' : '', arm('M86 236Q14 268 74 314', c))).join('') + hand(84, 316, 15) + hand(216, 316, 15);
  return [1, -1].map(k => T(k < 0 ? 'translate(300 0) scale(-1 1)' : '', arm('M80 238Q50 296 128 296', c))).join('') + hand(138, 296, 16) + hand(160, 297, 16);
}
const torso = (c, x = 0) => P('M150 206C206 206 232 226 238 260L246 380H54L62 260C68 226 94 206 150 206Z', c, { p: 3 });
const HAIR = '#46281c';
const bobBack = P0 => P('M-88 60C-108-20-92-104 0-106S108-20 88 60C74 76 56 66 50 50H-50C-56 66-74 76-88 60Z', HAIR, { p: 3 });
const bangs = () => P('M-76 6C-88-74-48-98 0-98S88-74 76 6C66-10 60-30 56-44C36-30-6-26-26-52C-36-28-60-22-64-12C-70-6-72 0-76 6Z', HAIR, { p: 2 }) + L('M-48-70Q-20-90 20-84', '#a8714c', 6, { op: .5 }) + R(34, -62, 34, 13, 5, '#fbc62c', { p: 1, sw: 2, t: 'rotate(24 50 -56)' });
const girl = m => T('translate(150 124)', bobBack()) + R(130, 184, 40, 34, 10, SKIN, S) + torso('#7cbf8c') + P('M124 208Q150 222 176 208L172 196Q150 206 128 196Z', '#a6dcb0', { p: 1 }) + L('M150 216Q186 236 196 280', '#4a8a5c', 4) + [[156, 222], [176, 240], [189, 262]].map(q => E(q[0], q[1], 5, 5, '#fbc62c', { p: 1, sw: 1.6 })).join('') + put(112, 300, .42, [-58, 58, -30, 30, 0].map(a => `<path d="M0 12C-22-6-14-38 0-52C14-38 22-6 0 12Z" fill="#e6f7df" transform="rotate(${a})"/>`).join('')) + arms(m, '#7cbf8c') + T('translate(150 124)', face(m) + bangs());
const spiky = () => P('M-78 4C-90-40-84-70-66-78C-70-90-60-98-48-94C-40-112-18-112-10-102C4-118 28-112 32-100C50-108 66-96 64-82C86-76 90-40 78 4C72-12 68-26 62-38C44-32 30-40 22-52C8-34-20-34-30-48C-40-32-56-30-64-26C-70-18-74-8-78 4Z', HAIR, { p: 2 }) + L('M-40-74Q-14-94 20-84', '#a8714c', 6, { op: .5 });
const boy = m => R(132, 184, 36, 34, 10, SKIN, S) + P('M58 232C40 236 34 262 36 380H264C266 262 260 236 242 232Z', '#3d5f9a', { p: 2 }) + torso('#fdfaf2') + P('M84 216H106V340H84ZM194 216H216V340H194Z', '#3d5f9a', { p: 1 }) + P('M150 214L104 212L118 240ZM150 214L196 212L182 240Z', '#fff', { p: 1, s: '#a99f8c' }) + P('M112 212Q150 238 188 212L182 226Q150 246 118 226Z', '#e0332a', { p: 1 }) + P('M146 232L118 286L142 280ZM154 232L182 286L158 280Z', '#e0332a', { p: 1 }) + E(150, 232, 12, 10, '#e0332a') + arms(m, '#fdfaf2', 1) + T('translate(150 124)', face(m) + spiky());
const oldHair = () => E(-92, -8, 32, 32, '#c9c6c0', { p: 3 }) + P('M-86 30C-104-60-60-104 0-104S102-60 84 26C60 40-60 44-86 30Z', '#c9c6c0', { p: 3 });
const oldFront = () => P('M-78 8C-90-70-46-98 4-98S88-66 78 8C72-34 44-60 6-62C-30-60-64-36-78 8Z', '#d9d6cf', { p: 2 }) + L('M-58-50Q-30-84 4-86M58-50Q40-74 12-82', '#fff', 5, { op: .7 });
const granny = m => T('translate(126 122)', oldHair()) + T('translate(118 0)', T('translate(110 182) scale(.72)', bobBack())) + R(108, 182, 38, 34, 10, SKIN, S) + P('M128 206C186 206 214 226 220 262L230 380H30L38 262C46 226 70 206 128 206Z', '#8a4a30', { p: 3 }) + [[66, 262], [96, 306], [70, 322], [118, 256], [150, 240], [54, 292]].map(q => put(q[0], q[1], .26, [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-24" rx="15" ry="19" fill="#e8b47c" transform="rotate(${a})"/>`).join('') + '<circle r="9" fill="#8a4a30"/>')).join('') + P('M104 210L128 244L152 210', '#fbe7c8', { p: 1 }) +
  T('translate(126 122)', face(m, { old: 1, hair: '#8f8a82' }) + oldFront()) + P('M186 252C214 240 264 246 272 282L278 380H164Z', '#7cbf8c', { p: 3 }) + T('translate(228 182) scale(.72)', face(m) + bangs()) + arm('M60 280Q90 334 186 324', '#8a4a30', 38) + hand(198, 322, 18) + (m === 'happy' ? arm('M262 280Q292 266 280 240', '#7cbf8c', 24) + hand(280, 230, 13) : arm('M250 282Q262 310 218 304', '#7cbf8c', 24) + hand(212, 303, 12));
const manHair = () => P('M-76 2C-90-60-66-86-46-88C-30-108 40-112 60-88C84-82 88-46 76 2C72-14 70-30 62-42C40-40 0-44-14-62C-24-46-50-40-60-36C-70-28-72-12-76 2Z', '#33201a', { p: 2 }) + L('M-20-80Q10-96 44-80', '#8a6248', 6, { op: .55 });
const man = m => R(130, 184, 40, 36, 10, SKIN, S) + torso('#9cc0ea') + P('M150 214L108 208L120 240ZM150 214L192 208L180 240Z', '#c5dcf6', { p: 1 }) + P('M140 224H160L164 244L172 316L150 336L128 316L136 244Z', '#2f4a86', { p: 1 }) + L('M136 262L166 244M133 288L169 268', '#7f9ad0', 4) + arms(m, '#9cc0ea') + (m === 'neutral' ? '' : '') + T('translate(150 124)', E(0, -42, 72, 48, '#33201a', { p: 0, sw: 0, flat: 1 }) + face(m) + manHair()) + (m === 'angry' ? R(216, 296, 1, 1, 0, '#fff', { p: 0, sw: 0 }) : '');
[girl, boy, granny, man].forEach((f, i) => ['happy', 'neutral', 'angry'].forEach(m => { A[`face.${i}.${m}`] = Object.assign(() => f(m) + (m === 'angry' ? steamPuff(i === 2 ? 126 : 150, 82) : ''), { w: 300, h: 340 }); }));
const head = { girl: m => bobBack() + face(m) + bangs(), boy: m => face(m) + spiky(), old: m => oldHair() + face(m, { old: 1 }) + oldFront() };
A['ui.customers'] = () => T('translate(150 92) scale(.78)', head.boy('happy')) + T('translate(86 196) scale(.8)', head.old('happy')) + T('translate(212 200) scale(.78)', head.girl('happy'));
module.exports = { A, face, bobBack, bangs, girl, SKIN, HAIR, arm, hand };
