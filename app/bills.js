// Tagihan & pengingat: daftar tagihan tetap dengan tanggal jatuh tempo
// tiap bulan. Menandai "sudah dibayar" mengubah total yang ditampilkan.
// Tombol contoh mengisi tagihan umum yang bisa diubah atau dihapus.

import { rupiah, escapeHtml, tanggalIndo } from './format.js';
import { state, saveState, nextId, billsTotals } from './store.js';

const SAMPLE_BILLS = [
  { name: 'Listrik', amount: 350000, dueDay: 10 },
  { name: 'Air', amount: 85000, dueDay: 15 },
  { name: 'Internet', amount: 300000, dueDay: 5 },
  { name: 'Iuran RT', amount: 50000, dueDay: 20 },
];

function dueLabel(dueDay) {
  const now = new Date();
  const due = new Date(now.getFullYear(), now.getMonth(), Math.min(dueDay, 28));
  const diff = Math.round((due - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  const dateText = tanggalIndo(`${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${String(due.getDate()).padStart(2, '0')}`);
  if (diff === 0) return `Jatuh tempo hari ini (${dateText})`;
  if (diff > 0) return `Jatuh tempo ${diff} hari lagi (${dateText})`;
  return `Lewat ${Math.abs(diff)} hari dari ${dateText} — segera bayar`;
}

export function billsView() {
  return `
<h1>Tagihan & pengingat</h1>
<p class="lede">Tagihan tetap yang jatuh tempo tiap bulan. Centang tagihan yang sudah dibayar — total di bawah berubah seketika. Jumlah contoh bisa Anda ubah sesuai tagihan sebenarnya.</p>
<div class="grid-2">
<section class="card">
  <h2>Tambah tagihan</h2>
  <form id="bill-form" class="form-stack">
    <label>Nama tagihan <input id="bill-name" type="text" required maxlength="60" placeholder="Mis. listrik" autocomplete="off"></label>
    <label>Jumlah (Rp) <input id="bill-amount" type="number" min="1" step="1" required placeholder="250000" inputmode="numeric"></label>
    <label>Tanggal jatuh tempo tiap bulan (1–28) <input id="bill-day" type="number" min="1" max="28" step="1" value="10" inputmode="numeric"></label>
    <p class="form-error" id="bill-error" role="alert" hidden></p>
    <p><button type="submit" class="btn">Simpan tagihan</button> <button type="button" id="bill-sample" class="btn ghost">Isi contoh tagihan</button></p>
  </form>
  <dl class="facts">
    <div><dt>Total tagihan bulan ini</dt><dd data-bill-total></dd></div>
    <div><dt>Sudah dibayar</dt><dd data-bill-paid></dd></div>
    <div><dt>Belum dibayar</dt><dd data-bill-unpaid></dd></div>
  </dl>
</section>
<section class="card">
  <h2>Daftar tagihan</h2>
  <p class="muted small" id="bill-count" aria-live="polite"></p>
  <ul id="bill-list" class="bill-list"></ul>
</section>
</div>`;
}

export function mountBills() {
  const form = document.getElementById('bill-form');
  const nameEl = document.getElementById('bill-name');
  const amountEl = document.getElementById('bill-amount');
  const dayEl = document.getElementById('bill-day');
  const errorEl = document.getElementById('bill-error');
  const listEl = document.getElementById('bill-list');
  const countEl = document.getElementById('bill-count');

  function render() {
    const t = billsTotals();
    document.querySelector('[data-bill-total]').textContent = rupiah(t.total);
    document.querySelector('[data-bill-paid]').textContent = rupiah(t.paid);
    const unpaidEl = document.querySelector('[data-bill-unpaid]');
    unpaidEl.textContent = rupiah(t.unpaid);
    unpaidEl.classList.toggle('over', t.unpaid > 0);
    countEl.textContent = state.bills.length
      ? `${state.bills.length} tagihan · ${state.bills.filter((b) => b.paid).length} sudah dibayar.`
      : 'Belum ada tagihan. Tambahkan lewat formulir, atau isi contoh tagihan untuk mencoba.';
    const sorted = [...state.bills].sort((a, b) => (a.dueDay || 0) - (b.dueDay || 0));
    listEl.innerHTML = sorted
      .map(
        (b) => `<li class="${b.paid ? 'paid' : ''}"><label><input type="checkbox" data-paid="${b.id}" ${b.paid ? 'checked' : ''}> <strong>${escapeHtml(b.name)}</strong> <span class="muted small">${dueLabel(b.dueDay)}</span></label><span class="num">${rupiah(b.amount)}</span><button type="button" class="btn ghost small-btn" data-delete-bill="${b.id}">Hapus</button></li>`,
      )
      .join('');
    listEl.querySelectorAll('[data-paid]').forEach((box) => {
      box.addEventListener('change', () => {
        const bill = state.bills.find((x) => x.id === box.getAttribute('data-paid'));
        if (bill) {
          bill.paid = box.checked;
          saveState();
          render();
        }
      });
    });
    listEl.querySelectorAll('[data-delete-bill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bills = state.bills.filter((x) => x.id !== btn.getAttribute('data-delete-bill'));
        saveState();
        render();
      });
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Math.round(Number(amountEl.value) || 0);
    const day = Math.round(Number(dayEl.value) || 0);
    if (!nameEl.value.trim() || amount <= 0 || day < 1 || day > 28) {
      errorEl.textContent = 'Isi nama, jumlah di atas Rp0, dan tanggal 1–28.';
      errorEl.hidden = false;
      return;
    }
    errorEl.hidden = true;
    state.bills.push({ id: nextId('bill'), name: nameEl.value.trim(), amount, dueDay: day, paid: false });
    saveState();
    form.reset();
    dayEl.value = '10';
    render();
    nameEl.focus();
  });

  document.getElementById('bill-sample').addEventListener('click', () => {
    for (const s of SAMPLE_BILLS) {
      state.bills.push({ id: nextId('bill'), name: s.name, amount: s.amount, dueDay: s.dueDay, paid: false });
    }
    saveState();
    render();
  });

  render();
}
