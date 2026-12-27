/* Bút vẽ chung: viền nâu đứt nét như vẽ tay, màu phẳng hơi trầm, bóng một lớp, hạt giấy.
   Dùng bởi food.js, icons.js, people.js, scenes.js */
const h2 = v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
const rgb = h => { if (h.length === 4) h = '#' + [...h.slice(1)].map(x => x + x).join(''); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => h2(v + (y[i] - v) * t)).join(''); };
const lite = (c, t) => mix(c, '#fff3d2', t), dark = (c, t) => mix(c, '#5a2a16', t);
const mute = c => c[0] === '#' ? mix(c, '#c79a66', .13) : c;
const INK = '#5a2f1a', BIG = 'M-3000-3000H5000V5000H-3000Z';

let defs = [], seen = {}, seed = 1, nid = 0;
const reset = () => { defs = []; seen = {}; seed = 7; nid = 0; };
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/* Chuyển sắc rất nhẹ cho mảng lớn (tường, quầy, trời) */
function G(c) {
  if (seen[c]) return seen[c];
  const id = 'g' + defs.length, m = mute(c);
  defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${lite(m, .24)}"/><stop offset=".5" stop-color="${m}"/><stop offset="1" stop-color="${dark(m, .13)}"/></linearGradient>`);
  return seen[c] = `url(#${id})`;
}
/* o: p = độ dày mảng bóng 0..3, sw = nét viền (0 = không viền), t = transform, op = độ mờ, flat = giữ nguyên màu, s = màu nét khi hình chỉ có nét */
function P(d, c, o = {}) {
  if (c === 'none') return `<g ${o.t ? `transform="${o.t}"` : ''}>${L(d, INK, o.sw + 8)}${L(d, mute(o.s), o.sw)}</g>`;
  const col = o.flat ? c : mute(c), k = [0, 4, 8, 11][o.p === undefined ? 2 : o.p], id = 'c' + (nid++), sw = o.sw === undefined ? 3.5 : o.sw;
  const w = sw >= 3 ? sw * 1.6 : sw * 1.35, dash = sw >= 2.5 ? `stroke-dasharray="150 ${w * 1.7} 64 ${w * 1.5} 210 ${w * 1.8}" stroke-dashoffset="${nid * 47 % 300}"` : '';
  return `<g ${o.t ? `transform="${o.t}"` : ''} ${o.op ? `opacity="${o.op}"` : ''}><path d="${d}" fill="${col}" fill-rule="evenodd"/>` +
    (k ? `<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})" fill-rule="evenodd"><path d="${BIG}${d}" fill="${mix(col, '#8a3f3a', .42)}" opacity=".5" transform="translate(${-k} ${-k * 1.15})"/><path d="${BIG}${d}" fill="#fff3cf" opacity=".5" transform="translate(${k * .45} ${k * .5})"/></g>` : '') +
    (sw ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${dash}/>` : '') + '</g>';
}
const E = (x, y, rx, ry, c, o) => P(`M${x - rx} ${y}A${rx} ${ry} 0 1 1 ${x + rx} ${y}A${rx} ${ry} 0 1 1 ${x - rx} ${y}Z`, c, o);
const R = (x, y, w, h, r, c, o) => { r = Math.min(r, w / 2, h / 2); return P(r ? `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z`, c, o); };
const L = (d, c, w, o = {}) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o.op ? `opacity="${o.op}"` : ''} ${o.t ? `transform="${o.t}"` : ''} ${o.f ? `filter="url(#${o.f})"` : ''}/>`;
const T = (t, s) => `<g transform="${t}">${s}</g>`;
const put = (x, y, k, s, r = 0) => T(`translate(${x} ${y}) rotate(${r}) scale(${k})`, s);
const shine = (x, y, rx, ry, r = -30, op = .7) => `<ellipse cx="${x}" cy="${y}" rx="${rx * .8}" ry="${ry * .7}" fill="#fffaf0" opacity="${op * .75}" transform="rotate(${r} ${x} ${y})"/>`;
const shadow = (x, y, rx, ry, op = .3) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#5a2f1a" opacity="${op}"/>`;
const smoke = (x, y, c = '#efe6da') => { const d = `M${x} ${y}c-26-22 22-30 0-54s14-26 12-38`; return L(d, INK, 19) + L(d, c, 11); };
/* Quầng sáng mềm, không lộ mép */
const halo = (x, y, rx, ry, c, op = .5) => { const id = 'h' + defs.length; defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".5" stop-color="${c}" stop-opacity="${op * .45}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`); return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`; };
const lotus = (x, y, k, c, o = {}) => put(x, y, k, [-62, 62, -34, 34, 0].map(a => P('M0 12C-22-6-14-38 0-52C14-38 22-6 0 12Z', c, { p: 1, sw: 2.4, t: `rotate(${a})`, ...o })).join(''));
const FILTERS = (w, h) => `<filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter><filter id="soft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="burn" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".24 .2 .08 0 .05 .14 .14 .05 0 .03 .09 .09 .05 0 .025 0 0 0 1 0" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="8"/><feColorMatrix type="matrix" values="0 0 0 0 .78 0 0 0 0 .36 0 0 0 0 .14 3 0 0 0 -1.75" result="e"/><feComposite in="e" in2="b" operator="in" result="e2"/><feMerge><feMergeNode in="b"/><feMergeNode in="e2"/></feMerge></filter>
<filter id="hand" filterUnits="userSpaceOnUse" x="-20" y="-20" width="${w + 40}" height="${h + 40}" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="5" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="2" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 .4 0 0 0 0 .22 0 0 0 0 .1 0 .7 0 0 -.3" result="gg"/><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="3" seed="9" result="p"/><feColorMatrix in="p" type="matrix" values="0 0 0 0 1 0 0 0 0 .9 0 0 0 0 .7 .3 0 0 0 -.12" result="pp"/><feComposite in="gg" in2="d" operator="in" result="g2"/><feComposite in="pp" in2="d" operator="in" result="p2"/><feMerge><feMergeNode in="d"/><feMergeNode in="p2"/><feMergeNode in="g2"/></feMerge></filter>`;
const svg = (w, h, body, scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * scale}" height="${h * scale}"><defs>${FILTERS(w, h)}${defs.join('')}</defs><g filter="url(#hand)"${w > 900 ? ` transform="translate(${-w * .008} ${-h * .008}) scale(1.016)"` : ''}>${body}</g></svg>`;
module.exports = { mix, lite, dark, reset, rnd, G, P, E, R, L, T, put, shine, shadow, smoke, lotus, halo, svg, INK };
