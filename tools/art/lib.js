/* Bộ công cụ vẽ hình bằng SVG: màu, khối sáng, viền cùng tông. Dùng bởi food.js, icons.js, people.js, scenes.js */
const h2 = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
const rgb = h => (h.length === 4 ? h = '#' + [...h.slice(1)].map(x => x + x).join('') : 0, [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => h2(v + (y[i] - v) * t)).join(''); };
const lite = (c, t) => mix(c, '#fff6d8', t), dark = (c, t) => mix(c, '#4a1c0a', t);

let defs = [], seen = {}, seed = 1;
const reset = () => { defs = []; seen = {}; seed = 7; };
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/* Chuyển sắc tự động từ một màu: sáng góc trên trái, đậm góc dưới phải */
function G(c, kind) {
  if (c[0] !== '#') return c;
  const k = c + (kind || 'r'); if (seen[k]) return seen[k];
  const id = 'g' + defs.length;
  const s = `<stop offset="0" stop-color="${lite(c, .42)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${dark(c, .32)}"/>`;
  defs.push(kind === 'l' ? `<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1">${s}</linearGradient>` : `<radialGradient id="${id}" cx=".34" cy=".26" r=".85">${s}</radialGradient>`);
  return seen[k] = `url(#${id})`;
}
/* Bộ lọc tạo khối: độ phồng theo viền hình + bóng sáng + chút vân màu nước */
const puff = (n, b, sc, sp) => `<filter id="p${n}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="${b}" result="a"/>
<feDiffuseLighting in="a" surfaceScale="${sc}" diffuseConstant="1.27" lighting-color="#fff8ec" result="df"><feDistantLight azimuth="232" elevation="56"/></feDiffuseLighting>
<feSpecularLighting in="a" surfaceScale="${sc}" specularConstant="${sp}" specularExponent="24" lighting-color="#fffbe8" result="sp"><feDistantLight azimuth="232" elevation="48"/></feSpecularLighting>
<feTurbulence type="fractalNoise" baseFrequency=".05 .09" numOctaves="3" seed="3" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 .45 0 0 0 0 .2 0 0 0 0 .05 0 .3 0 0 -.11" result="nn"/>
<feBlend in="SourceGraphic" in2="df" mode="multiply" result="m"/>
<feMerge result="t"><feMergeNode in="m"/><feMergeNode in="nn"/></feMerge>
<feComposite in="t" in2="sp" operator="arithmetic" k2="1" k3=".75" result="l"/>
<feComposite in="l" in2="SourceAlpha" operator="in"/></filter>`;
const FILTERS = puff(1, 2, 2, .35) + puff(2, 5, 5, .5) + puff(3, 11, 11, .55) +
  `<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter><filter id="soft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="burn" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".26 .22 .08 0 .03 .15 .15 .05 0 .015 .09 .09 .05 0 .012 0 0 0 1 0" result="b"/>
<feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="8"/><feColorMatrix type="matrix" values="0 0 0 0 .72 0 0 0 0 .3 0 0 0 0 .08 3 0 0 0 -1.75" result="e"/><feComposite in="e" in2="b" operator="in" result="e2"/><feMerge><feMergeNode in="b"/><feMergeNode in="e2"/></feMerge></filter>`;
/* o: p = độ phồng 0..3, sw = nét viền, s = màu viền, t = transform, k = kiểu chuyển sắc, op */
const at = (c, o) => `fill="${o.flat ? c : G(c, o.k)}" ${o.sw === 0 ? '' : `stroke="${o.s || dark(c[0] === '#' ? c : '#8a5a2a', .58)}" stroke-width="${o.sw || 3.5}" stroke-linejoin="round" stroke-linecap="round"`} ${(o.p === undefined ? 2 : o.p) ? `filter="url(#p${o.p || 2})"` : ''} ${o.t ? `transform="${o.t}"` : ''} ${o.op ? `opacity="${o.op}"` : ''}`;
const P = (d, c, o = {}) => `<path d="${d}" fill-rule="evenodd" ${at(c, o)}/>`;
const E = (x, y, rx, ry, c, o = {}) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${at(c, o)}/>`;
const R = (x, y, w, h, r, c, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${at(c, o)}/>`;
const L = (d, c, w, o = {}) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o.op ? `opacity="${o.op}"` : ''} ${o.t ? `transform="${o.t}"` : ''} ${o.f ? `filter="url(#${o.f})"` : ''}/>`;
const T = (t, s) => `<g transform="${t}">${s}</g>`;
const put = (x, y, k, s, r = 0) => T(`translate(${x} ${y}) rotate(${r}) scale(${k})`, s);
const shine = (x, y, rx, ry, r = -30, op = .7) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fffdf0" opacity="${op}" transform="rotate(${r} ${x} ${y})" filter="url(#${rx > 14 ? 'soft' : 'none'})"/>`.replace('filter="url(#none)"', '');
const shadow = (x, y, rx, ry, op = .3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#3a1606" opacity="${op}" filter="url(#soft)"/>`;
const smoke = (x, y, c = '#efe9e2') => L(`M${x} ${y}c-26-22 22-30 0-54s14-26 12-38`, c, 13, { op: .85 }) + L(`M${x - 3} ${y - 4}c-24-20 22-30 0-52`, '#fff', 5, { op: .8 });
/* Quầng sáng mềm, không lộ mép */
const halo = (x, y, rx, ry, c, op = .5) => { const id = 'h' + defs.length; defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".5" stop-color="${c}" stop-opacity="${op * .45}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`); return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`; };
const lotus = (x, y, k, c, o = {}) => put(x, y, k, [-62, 62, -34, 34, 0].map(a => P('M0 12C-22-6-14-38 0-52C14-38 22-6 0 12Z', c, { p: 1, sw: 2.5, t: `rotate(${a})`, ...o })).join(''));
const svg = (w, h, body, scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * scale}" height="${h * scale}"><defs>${FILTERS}${defs.join('')}</defs>${body}</svg>`;
module.exports = { mix, lite, dark, reset, rnd, G, P, E, R, L, T, put, shine, shadow, smoke, lotus, halo, svg };
