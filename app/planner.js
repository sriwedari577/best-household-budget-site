// Perencana anggaran: jumlah anggota, penghasilan, dan persen tabungan
// dihitung ulang langsung dari pangsa BPS. Dua kolom dibedakan jelas:
// patokan BPS untuk rumah tangga sebesar itu (contoh turunan) dan rencana
// dari penghasilan yang dimasukkan sendiri.

import { GROUPS, SOURCE_LABEL, TOTAL_PER_CAPITA } from './data.js';
import { rupiah, persen } from './format.js';
import { state, saveState } from './store.js';

export function plannerView() {
  const rows = GROUPS.map(
    (g) => `<tr><td>${g.name}</td><td class="num">${persen(g.share)}</td><td class="num" data-benchmark="${g.id}">${rupiah(g.amount * state.household)}</td><td class="num" data-plan="${g.id}"></td></tr>`,
  ).join('');
  return `
<h1>Perencana anggaran bulanan</h1>
<p class="lede">Ubah angka di bawah — tabel dan ringkasan dihitung ulang seketika dari pangsa ${SOURCE_LABEL}. Patokan BPS adalah rata-rata per kapita; kolom patokan adalah contoh turunan (per kapita × anggota rumah tangga), bukan angka rumah tangga yang diterbitkan BPS.</p>
<section class="card">
  <form id="planner-form" class="form-grid" aria-label="Masukan perencana">
    <label>Anggota rumah tangga
      <input id="in-household" type="number" min="1" max="12" step="1" value="${state.household}" inputmode="numeric">
    </label>
    <label>Penghasilan sebulan (Rp)
      <input id="in-income" type="text" value="${formatGrouped(state.income)}" inputmode="numeric" autocomplete="off">
    </label>
    <label>Target tabungan: <output id="out-saving-pct">${state.savingPercent}%</output>
      <input id="in-saving" type="range" min="0" max="30" step="1" value="${state.savingPercent}">
    </label>
  </form>
  <dl class="facts" aria-label="Ringkasan rencana">
    <div><dt>Patokan BPS, contoh <span data-household-label>${state.household}</span> orang</dt><dd data-benchmark-total>${rupiah(TOTAL_PER_CAPITA * state.household)}</dd></div>
    <div><dt>Tabungan yang disisihkan</dt><dd data-saving-amount></dd></div>
    <div><dt>Sisa penghasilan untuk belanja</dt><dd data-spendable></dd></div>
    <div><dt>Selisih rencana belanja vs patokan</dt><dd data-gap></dd></div>
  </dl>
  <p class="muted small" data-plan-note></p>
</section>
<section class="card">
  <h2>Rencana per kelompok</h2>
  <div class="table-scroll"><table class="data-table">
    <thead><tr><th>Kelompok</th><th>Pangsa BPS</th><th>Patokan (contoh turunan)</th><th>Rencana dari penghasilan Anda</th></tr></thead>
    <tbody>${rows}</tbody>
  </table></div>
  <p class="muted small">Rencana = (penghasilan − tabungan) × pangsa BPS tiap kelompok. Pangsa dari Tabel 2.2; tiap rencana dibulatkan ke rupiah terdekat, jadi jumlahnya bisa berselisih beberapa rupiah dari sisa penghasilan karena pembulatan.</p>
</section>
<section class="card">
  <h2>Cara membaca hasil ini</h2>
  <ul>
    <li>Jika rencana belanja di bawah patokan, Anda hidup di bawah rata-rata nasional untuk ukuran rumah tangga ini — ruang tabungan Anda lebih besar.</li>
    <li>Jika rencana belanja di atas patokan, periksa dua kelompok terbesar dulu: makanan dan perumahan. Keduanya hampir tiga perempat total belanja nasional.</li>
    <li>Naikkan persen tabungan satu poin tiap gajian sampai mencapai 20% — perubahan kecil yang tidak terasa, tetapi terkumpul.</li>
  </ul>
  <p><a class="btn" href="#/catat">Catat pengeluaran nyata &rarr;</a> <a class="btn ghost" href="#/tujuan">Tentukan tujuan tabungan &rarr;</a></p>
</section>`;
}

// Tampilan ribuan untuk input penghasilan: nilai numeriknya tetap sama,
// hanya tampilannya yang memakai pemisah ribuan (7.500.000).
function formatGrouped(n) {
  const v = Math.max(0, Math.round(Number(n) || 0));
  return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function parseGrouped(s) {
  const digits = String(s ?? '').replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

export function mountPlanner() {
  const householdInput = document.getElementById('in-household');
  const incomeInput = document.getElementById('in-income');
  const savingInput = document.getElementById('in-saving');
  const pctOut = document.getElementById('out-saving-pct');

  function recompute() {
    const household = Math.min(12, Math.max(1, Math.round(Number(householdInput.value) || 1)));
    const income = Math.min(999999999999, Math.max(0, parseGrouped(incomeInput.value)));
    const savingPct = Math.min(30, Math.max(0, Number(savingInput.value) || 0));
    state.household = household;
    state.income = income;
    state.savingPercent = savingPct;
    saveState();
    householdInput.value = String(household);
    incomeInput.value = incomeInput.value.trim() === '' ? '' : formatGrouped(income);
    pctOut.textContent = savingPct + '%';
    const benchmarkTotal = TOTAL_PER_CAPITA * household;
    const savingAmount = Math.round((income * savingPct) / 100);
    const spendable = income - savingAmount;
    const gap = spendable - benchmarkTotal;
    document.querySelector('[data-household-label]').textContent = household;
    document.querySelector('[data-benchmark-total]').textContent = rupiah(benchmarkTotal);
    document.querySelector('[data-saving-amount]').textContent = rupiah(savingAmount);
    document.querySelector('[data-spendable]').textContent = rupiah(spendable);
    const gapEl = document.querySelector('[data-gap]');
    gapEl.textContent = (gap < 0 ? '−' : '+') + rupiah(Math.abs(gap));
    gapEl.classList.toggle('over', gap < 0);
    document.querySelector('[data-plan-note]').textContent =
      gap < 0
        ? 'Rencana belanja Anda di bawah patokan BPS untuk rumah tangga sebesar ini. Itu kabar baik — selama kebutuhan pokok terpenuhi.'
        : 'Rencana belanja Anda di atas patokan BPS untuk rumah tangga sebesar ini. Bandingkan dengan catatan nyata di halaman Catat sebelum menambah pos baru.';
    for (const g of GROUPS) {
      const bench = document.querySelector(`[data-benchmark="${g.id}"]`);
      const plan = document.querySelector(`[data-plan="${g.id}"]`);
      if (bench) bench.textContent = rupiah(g.amount * household);
      if (plan) plan.textContent = rupiah(Math.round((spendable * g.share) / 100));
    }
  }

  householdInput.addEventListener('input', recompute);
  incomeInput.addEventListener('input', recompute);
  savingInput.addEventListener('input', recompute);
  recompute();
}
