// Pencatat pengeluaran: tambah, lihat, dan hapus pengeluaran. Total dan
// sisa terhadap patokan dihitung ulang setiap perubahan dan tersimpan
// di peramban. Tombol contoh mengisi tiga pengeluaran yang bisa dihapus.

import { GROUPS, TOTAL_PER_CAPITA, SOURCE_LABEL } from './data.js';
import { rupiah, persen, escapeHtml, todayISO, tanggalIndo } from './format.js';
import { state, saveState, nextId, totalExpenses, expensesByGroup } from './store.js';
import { barRows } from './charts.js';

const SAMPLES = [
  { name: 'Belanja sayur & lauk pasar', group: 'makanan', amount: 85000 },
  { name: 'Token listrik', group: 'perumahan', amount: 100000 },
  { name: 'Bensin motor', group: 'perumahan', amount: 50000 },
];

export function trackerView() {
  const options = GROUPS.map((g) => `<option value="${g.id}">${escapeHtml(g.name)}</option>`).join('');
  return `
<h1>Catat pengeluaran</h1>
<p class="lede">Setiap pengeluaran dicatat dengan nama, kategori, jumlah, dan tanggal. Total dan sisa dihitung dari patokan ${SOURCE_LABEL} untuk rumah tangga <span data-household-label>${state.household}</span> orang (contoh turunan).</p>
<div class="grid-2">
<section class="card">
  <h2>Tambah pengeluaran</h2>
  <form id="expense-form" class="form-stack">
    <label>Nama pengeluaran <input id="ex-name" type="text" required maxlength="80" placeholder="Mis. belanja mingguan pasar" autocomplete="off"></label>
    <label>Kategori <select id="ex-group">${options}</select></label>
    <label>Jumlah (Rp) <input id="ex-amount" type="number" min="1" step="1" required placeholder="50000" inputmode="numeric"></label>
    <label>Tanggal <input id="ex-date" type="date" value="${todayISO()}" required></label>
    <p class="form-error" id="ex-error" role="alert" hidden></p>
    <p><button type="submit" class="btn">Simpan pengeluaran</button> <button type="button" id="ex-sample" class="btn ghost">Isi 3 contoh</button></p>
  </form>
  <dl class="facts">
    <div><dt>Total tercatat</dt><dd data-total></dd></div>
    <div><dt>Patokan contoh (${state.household} orang)</dt><dd data-benchmark></dd></div>
    <div><dt>Sisa dari patokan</dt><dd data-remaining></dd></div>
  </dl>
  <div id="group-bars"></div>
</section>
<section class="card">
  <h2>Daftar pengeluaran</h2>
  <p class="muted small" id="expense-count" aria-live="polite"></p>
  <ul id="expense-list" class="expense-list"></ul>
  <p><button type="button" id="ex-clear" class="btn ghost danger">Hapus semua catatan</button></p>
</section>
</div>`;
}

export function mountTracker() {
  const form = document.getElementById('expense-form');
  const nameEl = document.getElementById('ex-name');
  const groupEl = document.getElementById('ex-group');
  const amountEl = document.getElementById('ex-amount');
  const dateEl = document.getElementById('ex-date');
  const errorEl = document.getElementById('ex-error');
  const listEl = document.getElementById('expense-list');
  const countEl = document.getElementById('expense-count');

  function render() {
    const household = Math.max(1, Number(state.household) || 1);
    const benchmark = TOTAL_PER_CAPITA * household;
    const total = totalExpenses();
    const remaining = benchmark - total;
    document.querySelector('[data-total]').textContent = rupiah(total);
    document.querySelector('[data-benchmark]').textContent = rupiah(benchmark);
    const remEl = document.querySelector('[data-remaining]');
    remEl.textContent = (remaining < 0 ? '−' : '') + rupiah(Math.abs(remaining)) + (remaining < 0 ? ' (melewati patokan)' : '');
    remEl.classList.toggle('over', remaining < 0);
    countEl.textContent = state.expenses.length
      ? `${state.expenses.length} pengeluaran tercatat.`
      : 'Belum ada pengeluaran. Tambahkan yang pertama lewat formulir, atau isi 3 contoh untuk mencoba.';
    const sorted = [...state.expenses].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.created || 0) - (a.created || 0));
    listEl.innerHTML = sorted
      .map(
        (e) => `<li><div><strong>${escapeHtml(e.name)}</strong><span class="muted small"> · ${escapeHtml(GROUPS.find((g) => g.id === e.group)?.name || e.group)} · ${tanggalIndo(e.date)}</span></div><span class="num">${rupiah(e.amount)}</span><button type="button" class="btn ghost small-btn" data-delete="${e.id}">Hapus</button></li>`,
      )
      .join('');
    listEl.querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-delete');
        state.expenses = state.expenses.filter((e) => e.id !== id);
        saveState();
        render();
      });
    });
    const byGroup = expensesByGroup();
    const rows = GROUPS.filter((g) => byGroup[g.id]).map((g) => ({
      label: g.name,
      value: byGroup[g.id],
      display: rupiah(byGroup[g.id]) + ' · ' + persen((byGroup[g.id] / Math.max(total, 1)) * 100, 1),
      color: g.color,
    }));
    document.getElementById('group-bars').innerHTML = rows.length
      ? `<h3>Per kategori tercatat</h3>${barRows(rows)}`
      : '<p class="muted small">Batang per kategori muncul setelah ada pengeluaran tercatat.</p>';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Math.round(Number(amountEl.value) || 0);
    if (!nameEl.value.trim() || amount <= 0 || !dateEl.value) {
      errorEl.textContent = 'Isi nama, jumlah di atas Rp0, dan tanggal yang benar.';
      errorEl.hidden = false;
      return;
    }
    errorEl.hidden = true;
    state.expenses.push({
      id: nextId('ex'),
      name: nameEl.value.trim(),
      group: groupEl.value,
      amount,
      date: dateEl.value,
      created: Date.now(),
    });
    saveState();
    form.reset();
    dateEl.value = todayISO();
    render();
    nameEl.focus();
  });

  document.getElementById('ex-sample').addEventListener('click', () => {
    const today = todayISO();
    for (const s of SAMPLES) {
      state.expenses.push({ id: nextId('ex'), name: s.name, group: s.group, amount: s.amount, date: today, created: Date.now() });
    }
    saveState();
    render();
  });

  document.getElementById('ex-clear').addEventListener('click', () => {
    if (!state.expenses.length) return;
    if (window.confirm('Hapus semua catatan pengeluaran? Tindakan ini tidak bisa dibatalkan.')) {
      state.expenses = [];
      saveState();
      render();
    }
  });

  render();
}
