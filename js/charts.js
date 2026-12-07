// SVG charts: Writing Task 1 visuals and the progress chart.
import { h, SKILL_HEX } from './ui.js';

const NS = 'http://www.w3.org/2000/svg';
const PALETTE = ['#2F8CFF', '#FF4F79', '#FFAE1A', '#7B4DFF', '#0FBF94', '#4A4578'];

function s(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) el.setAttribute(k, v);
  kids.flat().forEach((k) => { if (k === null || k === undefined) return; el.append(k instanceof Node ? k : document.createTextNode(String(k))); });
  return el;
}
const text = (x, y, str, attrs = {}) => s('text', { x, y, 'font-size': 12, fill: '#4A4578', 'font-family': 'Figtree Variable, system-ui, sans-serif', ...attrs }, str);

function niceMax(v) {
  const p = 10 ** Math.floor(Math.log10(v || 1));
  const m = v / p;
  const nice = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10;
  return nice * p;
}

function legend(svg, series, x, y) {
  let cx = x;
  series.forEach((se, i) => {
    svg.append(s('rect', { x: cx, y: y - 10, width: 12, height: 12, rx: 3, fill: se.color || PALETTE[i % PALETTE.length] }));
    svg.append(text(cx + 17, y, se.name, { 'font-weight': 700 }));
    cx += 22 + se.name.length * 6.6;
  });
}

export function renderTaskChart(chart) {
  const wrap = h('div', { class: 'chart-wrap' });
  if (chart.type === 'table') {
    const table = h('table', { class: 'data-table' },
      h('thead', {}, h('tr', {}, chart.columns.map((c) => h('th', {}, c)))),
      h('tbody', {}, chart.rows.map((r) => h('tr', {}, r.map((cell, i) => h('td', { class: i ? 'n' : '' }, cell))))));
    if (chart.title) wrap.append(h('p', { style: { fontWeight: 800, margin: '0 0 8px' } }, chart.title));
    wrap.append(table);
    return wrap;
  }
  const stackPies = chart.type === 'pie' && window.innerWidth < 600;
  const W = stackPies ? 360 : 640;
  const H = stackPies ? 90 + chart.pies.length * 250 : 360;
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': chart.title || 'chart' });
  if (chart.type === 'pie') svg.style.minWidth = '0';
  svg.append(text(W / 2, 22, chart.title || '', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#1F1A4D' }));

  if (chart.type === 'bar' || chart.type === 'line') {
    const L = 56; const R = 20; const T = 44; const B = 76;
    const pw = W - L - R; const ph = H - T - B;
    const all = chart.series.flatMap((se) => se.values);
    const max = chart.yMax || niceMax(Math.max(...all));
    const steps = 5;
    for (let i = 0; i <= steps; i++) {
      const y = T + ph - (ph * i) / steps;
      svg.append(s('line', { x1: L, x2: W - R, y1: y, y2: y, stroke: '#E3E0F7' }));
      svg.append(text(L - 8, y + 4, +(max * i / steps).toFixed(1), { 'text-anchor': 'end' }));
    }
    if (chart.unit) svg.append(text(14, T + ph / 2, chart.unit, { transform: `rotate(-90 14 ${T + ph / 2})`, 'text-anchor': 'middle', 'font-weight': 700 }));
    const cats = chart.type === 'bar' ? chart.categories : chart.x;
    const n = cats.length;
    if (chart.type === 'bar') {
      const gw = pw / n; const k = chart.series.length; const bw = Math.min(34, (gw * 0.72) / k);
      cats.forEach((c, ci) => {
        const gx = L + gw * ci + (gw - bw * k) / 2;
        chart.series.forEach((se, si) => {
          const v = se.values[ci]; const bh = (v / max) * ph;
          svg.append(s('rect', { x: gx + si * bw, y: T + ph - bh, width: bw - 3, height: bh, rx: 3, fill: PALETTE[si % PALETTE.length] }));
        });
        svg.append(text(L + gw * ci + gw / 2, T + ph + 18, c, { 'text-anchor': 'middle' }));
      });
    } else {
      const xAt = (i) => L + (pw * i) / (n - 1);
      cats.forEach((c, i) => svg.append(text(xAt(i), T + ph + 18, c, { 'text-anchor': 'middle' })));
      chart.series.forEach((se, si) => {
        const col = PALETTE[si % PALETTE.length];
        const d = se.values.map((v, i) => `${i ? 'L' : 'M'}${xAt(i)},${T + ph - (v / max) * ph}`).join(' ');
        svg.append(s('path', { d, fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
        se.values.forEach((v, i) => svg.append(s('circle', { cx: xAt(i), cy: T + ph - (v / max) * ph, r: 4, fill: '#fff', stroke: col, 'stroke-width': 2.5 })));
      });
    }
    if (chart.xLabel) svg.append(text(L + pw / 2, T + ph + 38, chart.xLabel, { 'text-anchor': 'middle', 'font-weight': 700 }));
    legend(svg, chart.series, L, H - 14);
  }

  if (chart.type === 'pie') {
    const k = chart.pies.length; const cw = W / k; const r = stackPies ? 88 : 96;
    const labels = chart.pies[0].slices.map((sl) => sl.label);
    chart.pies.forEach((pie, pi) => {
      const cx = stackPies ? W / 2 : cw * pi + cw / 2;
      const cy = stackPies ? 156 + pi * 250 : 168;
      const sum = pie.slices.reduce((a, b) => a + b.value, 0);
      let a0 = -Math.PI / 2;
      pie.slices.forEach((sl, si) => {
        const a1 = a0 + (sl.value / sum) * Math.PI * 2;
        const large = a1 - a0 > Math.PI ? 1 : 0;
        const d = `M${cx},${cy} L${cx + r * Math.cos(a0)},${cy + r * Math.sin(a0)} A${r},${r} 0 ${large} 1 ${cx + r * Math.cos(a1)},${cy + r * Math.sin(a1)} Z`;
        svg.append(s('path', { d, fill: PALETTE[si % PALETTE.length], stroke: '#fff', 'stroke-width': 2 }));
        const am = (a0 + a1) / 2;
        svg.append(text(cx + r * 0.66 * Math.cos(am), cy + r * 0.66 * Math.sin(am) + 4, `${sl.value}%`, { 'text-anchor': 'middle', fill: '#fff', 'font-weight': 800 }));
        a0 = a1;
      });
      svg.append(text(cx, cy + r + 24, pie.title, { 'text-anchor': 'middle', 'font-weight': 800, fill: '#1F1A4D', 'font-size': 13 }));
    });
    if (stackPies) legend(svg, labels.map((l) => ({ name: l })), 10, 48);
    else legend(svg, labels.map((l) => ({ name: l })), 20, H - 14);
  }
  wrap.append(svg);
  return wrap;
}

/** Plain-text version of a Task 1 chart, sent to the AI grader. */
export function chartSummary(chart) {
  if (!chart) return '';
  if (chart.type === 'table') return `${chart.title}\n${chart.columns.join(' | ')}\n${chart.rows.map((r) => r.join(' | ')).join('\n')}`;
  if (chart.type === 'pie') return `${chart.title}\n${chart.pies.map((p) => `${p.title}: ${p.slices.map((x) => `${x.label} ${x.value}%`).join(', ')}`).join('\n')}`;
  const cats = chart.type === 'bar' ? chart.categories : chart.x;
  return `${chart.title} (${chart.unit || ''})\nCategories: ${cats.join(', ')}\n${chart.series.map((se) => `${se.name}: ${se.values.join(', ')}`).join('\n')}`;
}

/**
 * Progress chart: points = { listening: [{ i, band }], ... }, n = number of slots on x.
 */
export function renderProgressChart(points, target, labels) {
  const W = 640; const H = 260; const L = 34; const R = 14; const T = 14; const B = 30;
  const pw = W - L - R; const ph = H - T - B;
  const yMin = 3.5; const yMax = 9;
  const yAt = (b) => T + ph - ((b - yMin) / (yMax - yMin)) * ph;
  const n = Math.max(2, labels.length);
  const xAt = (i) => L + (pw * i) / (n - 1);
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Band progress' });
  for (let b = 4; b <= 9; b++) {
    svg.append(s('line', { x1: L, x2: W - R, y1: yAt(b), y2: yAt(b), stroke: '#E3E0F7' }));
    svg.append(text(L - 8, yAt(b) + 4, b, { 'text-anchor': 'end' }));
  }
  svg.append(s('line', { x1: L, x2: W - R, y1: yAt(target), y2: yAt(target), stroke: '#0FBF94', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }));
  svg.append(text(W - R, yAt(target) - 6, `${target.toFixed(1)}`, { 'text-anchor': 'end', fill: '#0A9474', 'font-weight': 800 }));
  const step = Math.ceil(labels.length / 6);
  labels.forEach((lb, i) => { if (i % step === 0 || i === labels.length - 1) svg.append(text(xAt(i), H - 8, lb, { 'text-anchor': 'middle', 'font-size': 11 })); });
  Object.entries(points).forEach(([skill, pts]) => {
    if (!pts.length) return;
    const col = SKILL_HEX[skill];
    if (pts.length > 1) svg.append(s('path', { d: pts.map((p, k) => `${k ? 'L' : 'M'}${xAt(p.i)},${yAt(p.band)}`).join(' '), fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
    pts.forEach((p) => svg.append(s('circle', { cx: xAt(p.i), cy: yAt(p.band), r: 4.5, fill: col, stroke: '#fff', 'stroke-width': 2 })));
  });
  return svg;
}
