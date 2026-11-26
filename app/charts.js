// Grafik SVG buatan tangan: donat pangsa belanja dan batang perbandingan.
// Tidak ada pustaka grafik; semua dihitung dari angka yang diberikan.

import { escapeHtml, persen } from './format.js';

export function donutChart(parts, size) {
  const s = size || 220;
  const r = 78;
  const cx = s / 2;
  const cy = s / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const total = parts.reduce((sum, p) => sum + (Number(p.share) || 0), 0) || 1;
  const rings = parts
    .map((p) => {
      const frac = (Number(p.share) || 0) / total;
      const len = frac * circ;
      const dash = `${Math.max(len - 2, 0)} ${circ - Math.max(len - 2, 0)}`;
      const rot = (offset / total) * 360 - 90;
      offset += Number(p.share) || 0;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.color}" stroke-width="26" stroke-dasharray="${dash}" transform="rotate(${rot.toFixed(2)} ${cx} ${cy})"><title>${escapeHtml(p.name)} ${persen(p.share)}</title></circle>`;
    })
    .join('');
  const legend = parts
    .map(
      (p) => `<li><span class="swatch" style="background:${p.color}"></span>${escapeHtml(p.name)} <strong>${persen(p.share)}</strong></li>`,
    )
    .join('');
  return `<div class="donut-wrap"><svg class="donut" viewBox="0 0 ${s} ${s}" role="img" aria-label="Donat pangsa pengeluaran">${rings}<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-big">100%</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-small">total belanja</text></svg><ul class="legend">${legend}</ul></div>`;
}

export function barRows(rows, maxValue) {
  const max = maxValue || Math.max(1, ...rows.map((r) => Number(r.value) || 0));
  return `<ul class="bars">${rows
    .map(
      (r) => `<li><span class="bar-label">${escapeHtml(r.label)}</span><span class="bar-track"><span class="bar-fill" style="width:${(((Number(r.value) || 0) / max) * 100).toFixed(1)}%;background:${r.color || '#1d6b4f'}"></span></span><span class="bar-value">${escapeHtml(r.display)}</span></li>`,
    )
    .join('')}</ul>`;
}
