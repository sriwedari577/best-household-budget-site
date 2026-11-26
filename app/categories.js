// Rincian kategori: seluruh 7 kelompok dan 14 komponen makanan BPS dalam
// satu tabel yang bisa dicari, disaring, dan diurutkan. Urutan klik judul
// kolom mengubah urutan; saringan teks dan jenis bekerja bersamaan.

import { GROUPS, FOOD_COMPONENTS, SOURCE_LABEL, SOURCE_DETAIL, TOTAL_PER_CAPITA, FOOD_PER_CAPITA, NONFOOD_PER_CAPITA } from './data.js';
import { rupiah, persen, escapeHtml } from './format.js';
import { state } from './store.js';

export function allRows() {
  const rows = GROUPS.map((g) => ({
    name: g.name,
    amount: g.amount,
    share: g.share,
    kind: g.kind === 'makanan' ? 'Makanan' : 'Bukan makanan',
    level: 'Kelompok',
    groupId: g.id,
  }));
  for (const c of FOOD_COMPONENTS) {
    rows.push({
      name: c.name,
      amount: c.amount,
      share: c.share,
      kind: 'Makanan',
      level: 'Komponen makanan',
      groupId: 'makanan',
    });
  }
  return rows;
}

export function categoriesView() {
  return `
<h1>Rincian kategori belanja</h1>
<p class="lede">Seluruh kelompok dan komponen dari Tabel 2.1 ${SOURCE_LABEL} — 7 kelompok dan 14 komponen makanan, 21 baris. Angka per kapita per bulan. Kolom terakhir adalah contoh turunan untuk rumah tangga <span data-household-label>${state.household}</span> orang (per kapita × anggota), bukan angka BPS.</p>
<section class="card">
  <form class="toolbar" id="filter-form" aria-label="Saring dan urutkan">
    <label>Cari <input id="q" type="search" placeholder="Mis. padi, pakaian, pesta" autocomplete="off"></label>
    <label>Jenis
      <select id="kind-filter">
        <option value="semua">Semua</option>
        <option value="Makanan">Makanan</option>
        <option value="Bukan makanan">Bukan makanan</option>
      </select>
    </label>
    <label>Tingkat
      <select id="level-filter">
        <option value="semua">Semua tingkat</option>
        <option value="Kelompok">Kelompok saja</option>
        <option value="Komponen makanan">Komponen makanan saja</option>
      </select>
    </label>
    <button type="button" id="reset-filter" class="btn ghost">Atur ulang</button>
  </form>
  <p class="muted small" id="row-count" aria-live="polite"></p>
  <div class="table-scroll"><table class="data-table sortable">
    <thead><tr>
      <th><button type="button" data-sort="name">Kategori</button></th>
      <th><button type="button" data-sort="level">Tingkat</button></th>
      <th><button type="button" data-sort="amount">Per kapita / bulan</button></th>
      <th><button type="button" data-sort="share">Pangsa</button></th>
      <th>Contoh rumah tangga</th>
    </tr></thead>
    <tbody id="rows"></tbody>
  </table></div>
  <p class="muted small">${escapeHtml(SOURCE_DETAIL)} Total terbitan: ${rupiah(TOTAL_PER_CAPITA)} (makanan ${rupiah(FOOD_PER_CAPITA)}, bukan makanan ${rupiah(NONFOOD_PER_CAPITA)}). Komponen makanan yang dibulatkan berjumlah Rp751.791 — Rp2 di atas total terbitan; tabel menampilkan total terbitan.</p>
  <p class="muted small">Kesehatan, pendidikan, dan transport dalam Susenas tercatat di dalam kelompok “Aneka barang &amp; jasa” (Rp180.325), bukan sebagai kelompok tersendiri — jadi jangan menjumlahkannya lagi di atas kelompok itu.</p>
</section>`;
}

let sortKey = 'amount';
let sortDir = -1;

export function mountCategories() {
  const rowsEl = document.getElementById('rows');
  const qEl = document.getElementById('q');
  const kindEl = document.getElementById('kind-filter');
  const levelEl = document.getElementById('level-filter');
  const countEl = document.getElementById('row-count');
  const household = Math.max(1, Number(state.household) || 1);

  function render() {
    const q = qEl.value.trim().toLowerCase();
    let rows = allRows().filter(
      (r) =>
        (kindEl.value === 'semua' || r.kind === kindEl.value) &&
        (levelEl.value === 'semua' || r.level === levelEl.value) &&
        (!q || r.name.toLowerCase().includes(q)),
    );
    rows = [...rows].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'string') return sortDir * av.localeCompare(bv, 'id');
      return sortDir * (av - bv);
    });
    rowsEl.innerHTML = rows
      .map(
        (r) => `<tr><td>${escapeHtml(r.name)}</td><td>${r.level}</td><td class="num">${rupiah(r.amount)}</td><td class="num">${persen(r.share)}</td><td class="num">${rupiah(r.amount * household)}</td></tr>`,
      )
      .join('');
    countEl.textContent = rows.length
      ? `Menampilkan ${rows.length} dari 21 baris. Klik judul kolom untuk mengubah urutan.`
      : 'Tidak ada baris yang cocok. Hapus kata kunci atau ubah saringan.';
    document.querySelectorAll('[data-sort]').forEach((btn) => {
      const key = btn.getAttribute('data-sort');
      btn.textContent = btn.textContent.replace(/ [▲▼]$/, '');
      if (key === sortKey) btn.textContent += sortDir === -1 ? ' ▼' : ' ▲';
    });
  }

  document.querySelectorAll('[data-sort]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-sort');
      if (key === sortKey) sortDir = -sortDir;
      else {
        sortKey = key;
        sortDir = key === 'name' || key === 'level' ? 1 : -1;
      }
      render();
    });
  });
  qEl.addEventListener('input', render);
  kindEl.addEventListener('change', render);
  levelEl.addEventListener('change', render);
  document.getElementById('reset-filter').addEventListener('click', () => {
    qEl.value = '';
    kindEl.value = 'semua';
    levelEl.value = 'semua';
    sortKey = 'amount';
    sortDir = -1;
    render();
  });
  document.getElementById('filter-form').addEventListener('submit', (e) => e.preventDefault());
  render();
}
