// Tujuan tabungan: buat tujuan, tambah simpanan, lihat progres, hapus.
// Progres dihitung dari jumlah tersimpan terhadap target; semua tersimpan
// di peramban.

import { rupiah, persen, escapeHtml } from './format.js';
import { state, saveState, nextId, goalProgress } from './store.js';

export function goalsView() {
  return `
<h1>Target & tujuan tabungan</h1>
<p class="lede">Satu tujuan dalam satu waktu lebih mudah tercapai daripada lima sekaligus. Mulai dari dana darurat: tiga bulan patokan belanja rumah tangga Anda, lalu tujuan berikutnya.</p>
<div class="grid-2">
<section class="card">
  <h2>Buat tujuan baru</h2>
  <form id="goal-form" class="form-stack">
    <label>Nama tujuan <input id="goal-name" type="text" required maxlength="60" placeholder="Mis. dana darurat" autocomplete="off"></label>
    <label>Target (Rp) <input id="goal-target" type="number" min="1" step="1" required placeholder="3000000" inputmode="numeric"></label>
    <label>Sudah terkumpul (Rp) <input id="goal-saved" type="number" min="0" step="1" value="0" inputmode="numeric"></label>
    <p class="form-error" id="goal-error" role="alert" hidden></p>
    <p><button type="submit" class="btn">Simpan tujuan</button></p>
  </form>
  <p class="muted small">Saran: dana darurat 3 × patokan bulanan rumah tangga Anda. Hitung patokan Anda di <a href="#/perencana">perencana</a>.</p>
</section>
<section class="card">
  <h2>Tujuan Anda</h2>
  <p class="muted small" id="goal-summary" aria-live="polite"></p>
  <ul id="goal-list" class="goal-list"></ul>
</section>
</div>`;
}

export function mountGoals() {
  const form = document.getElementById('goal-form');
  const nameEl = document.getElementById('goal-name');
  const targetEl = document.getElementById('goal-target');
  const savedEl = document.getElementById('goal-saved');
  const errorEl = document.getElementById('goal-error');
  const listEl = document.getElementById('goal-list');
  const summaryEl = document.getElementById('goal-summary');

  function render() {
    const totalTarget = state.goals.reduce((s, g) => s + (Number(g.target) || 0), 0);
    const totalSaved = state.goals.reduce((s, g) => s + (Number(g.saved) || 0), 0);
    summaryEl.textContent = state.goals.length
      ? `${state.goals.length} tujuan · terkumpul ${rupiah(totalSaved)} dari target ${rupiah(totalTarget)}.`
      : 'Belum ada tujuan. Buat yang pertama lewat formulir di samping.';
    listEl.innerHTML = state.goals
      .map((g) => {
        const pct = goalProgress(g);
        const left = Math.max(0, (Number(g.target) || 0) - (Number(g.saved) || 0));
        return `<li>
        <div class="goal-head"><strong>${escapeHtml(g.name)}</strong><span>${rupiah(g.saved)} dari ${rupiah(g.target)}</span></div>
        <span class="bar-track"><span class="bar-fill" style="width:${pct.toFixed(1)}%"></span></span>
        <p class="muted small">${persen(pct, 1)} tercapai · ${left === 0 ? 'Tujuan tercapai!' : 'sisa ' + rupiah(left)}</p>
        <form class="add-saving" data-goal="${g.id}">
          <label>Tambah simpanan (Rp) <input type="number" min="1" step="1" required placeholder="100000" inputmode="numeric"></label>
          <button type="submit" class="btn small-btn">Tambah</button>
          <button type="button" class="btn ghost small-btn" data-delete-goal="${g.id}">Hapus tujuan</button>
        </form>
      </li>`;
      })
      .join('');
    listEl.querySelectorAll('.add-saving').forEach((f) => {
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const goal = state.goals.find((g) => g.id === f.getAttribute('data-goal'));
        const input = f.querySelector('input');
        const add = Math.round(Number(input.value) || 0);
        if (goal && add > 0) {
          goal.saved = (Number(goal.saved) || 0) + add;
          saveState();
          render();
        }
      });
    });
    listEl.querySelectorAll('[data-delete-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.goals = state.goals.filter((g) => g.id !== btn.getAttribute('data-delete-goal'));
        saveState();
        render();
      });
    });
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const target = Math.round(Number(targetEl.value) || 0);
    const saved = Math.max(0, Math.round(Number(savedEl.value) || 0));
    if (!nameEl.value.trim() || target <= 0) {
      errorEl.textContent = 'Isi nama tujuan dan target di atas Rp0.';
      errorEl.hidden = false;
      return;
    }
    errorEl.hidden = true;
    state.goals.push({ id: nextId('goal'), name: nameEl.value.trim(), target, saved });
    saveState();
    form.reset();
    savedEl.value = '0';
    render();
    nameEl.focus();
  });

  render();
}
