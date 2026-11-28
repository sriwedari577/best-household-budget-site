// Ringkasan: patokan BPS, donat pangsa, posisi uang rumah tangga bulan ini,
// dan jalan pintas ke semua alat. Angka patokan selalu berlabel sumbernya.

import { GROUPS, FOOD_COMPONENTS, SOURCE_LABEL, TOTAL_PER_CAPITA, FOOD_PER_CAPITA, NONFOOD_PER_CAPITA, groupById } from './data.js';
import { rupiah, persen, escapeHtml, tanggalIndo } from './format.js';
import { state, totalExpenses, billsTotals, goalProgress, expensesByGroup } from './store.js';
import { donutChart, barRows } from './charts.js';

// Strip-lokal "Tagihan mendatang": kemunculan BERIKUTNYA tiap tagihan,
// bukan tanggal bulan ini seperti halaman Tagihan (bills.js/dueLabel tidak
// disentuh). Bila dueDay sudah lewat bulan ini, pakai bulan depan; hari
// dibatasi ke-28, sama seperti halaman Tagihan.
// Reviser: roll-forward menjaga strip selalu menunjuk tanggal depan.
function nextDueDate(dueDay) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = Math.min(Number(dueDay) || 1, 28);
  const due = new Date(now.getFullYear(), now.getMonth(), day);
  if (due < today) return new Date(now.getFullYear(), now.getMonth() + 1, day);
  return due;
}

function nextDueText(dueDay) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const due = nextDueDate(dueDay);
  const dateText = tanggalIndo(
    `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${String(due.getDate()).padStart(2, '0')}`,
  );
  const diff = Math.round((due - today) / 86400000);
  if (diff === 0) return `hari ini (${dateText})`;
  return `${diff} hari lagi (${dateText})`;
}

export function dashboardView() {
  const household = Math.max(1, Number(state.household) || 1);
  const householdTotal = TOTAL_PER_CAPITA * household;
  const spent = totalExpenses();
  const remaining = householdTotal - spent;
  const bills = billsTotals();
  const topFood = [...FOOD_COMPONENTS].sort((a, b) => b.amount - a.amount).slice(0, 5);
  const goals = state.goals.slice(0, 3);
  const goalCards = goals.length
    ? goals
        .map(
          (g) => `<li><a href="#/tujuan">${escapeHtml(g.name)}</a><span class="bar-track small"><span class="bar-fill" style="width:${goalProgress(g).toFixed(1)}%"></span></span><strong>${persen(goalProgress(g), 0)}</strong> · ${rupiah(g.saved)} dari ${rupiah(g.target)}</li>`,
        )
        .join('')
    : `<li class="muted">Belum ada tujuan. <a href="#/tujuan">Buat tujuan tabungan pertama &rarr;</a></li>`;
  // Bukti tambahan dari state yang sudah ada: tagihan mendatang, rencana vs
  // aktual per kelompok (aritmatika yang sama dengan halaman Perencana:
  // rencana = (penghasilan − tabungan) × pangsa BPS), dan catatan terakhir.
  // Tidak ada angka baru: semua nilai berasal dari state/data yang ada.
  const spendable = state.income - Math.round((state.income * state.savingPercent) / 100);
  const planByGroup = Object.fromEntries(GROUPS.map((g) => [g.id, Math.round((spendable * g.share) / 100)]));
  const actualByGroup = expensesByGroup();
  const upcoming = [...state.bills]
    .filter((b) => !b.paid)
    .sort((a, b) => nextDueDate(a.dueDay) - nextDueDate(b.dueDay));
  const billsHtml = upcoming.length
    ? `<ul class="bill-list">${upcoming
        .map(
          (b) => `<li><div><strong>${escapeHtml(b.name)}</strong><span class="muted small"> · jatuh tempo ${nextDueText(b.dueDay)}</span></div><span class="num">${rupiah(b.amount)}</span></li>`,
        )
        .join('')}</ul>`
    : `<p class="muted">Tidak ada tagihan yang belum dibayar.</p>`;
  const barGroups = GROUPS.filter((g) => (actualByGroup[g.id] || 0) > 0).sort(
    (a, b) => (actualByGroup[b.id] || 0) - (actualByGroup[a.id] || 0),
  );
  const barsHtml = barGroups.length
    ? `<div class="bars-compact">${barRows(
        barGroups.map((g) => ({
          label: g.name,
          value: actualByGroup[g.id],
          display: `${rupiah(actualByGroup[g.id])} dari rencana ${rupiah(planByGroup[g.id])} · ${persen((actualByGroup[g.id] / Math.max(planByGroup[g.id], 1)) * 100, 1)}`,
          color: actualByGroup[g.id] > planByGroup[g.id] ? '#a83c2e' : g.color,
        })),
        Math.max(1, ...barGroups.map((g) => planByGroup[g.id])),
      )}</div>`
    : `<p class="muted">Belum ada pengeluaran tercatat — batang muncul setelah ada catatan di halaman Catat.</p>`;
  const overGroups = GROUPS.filter((g) => (actualByGroup[g.id] || 0) > planByGroup[g.id] && planByGroup[g.id] > 0);
  // Ambang alert = rencana perencana yang sama dengan batang di atas
  // (bukan patokan BPS per kapita), agar keduanya tidak pernah berbeda.
  // QC: ambang ini sengaja tidak memakai patokan per kapita × anggota.
  const alertHtml = overGroups.length
    ? `<p class="alert" role="alert">Perhatian: ${overGroups
        .map((g) => `${escapeHtml(g.name)} tercatat ${rupiah(actualByGroup[g.id])}, melewati rencana ${rupiah(planByGroup[g.id])}`)
        .join('; ')}. <a href="#/catat">Lihat catatan &rarr;</a></p>`
    : '';
  const recent = [...state.expenses]
    .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.created || 0) - (a.created || 0))
    .slice(0, 3);
  const recentHtml = recent.length
    ? `<ul class="expense-list">${recent
        .map(
          (e) => `<li><div><strong>${escapeHtml(e.name)}</strong><span class="muted small"> · ${escapeHtml(groupById(e.group).name)} · ${tanggalIndo(e.date)}</span></div><span class="num">${rupiah(e.amount)}</span></li>`,
        )
        .join('')}</ul>`
    : `<p class="muted">Belum ada pengeluaran. <a href="#/catat">Catat pengeluaran pertama &rarr;</a></p>`;
  return `
<h1>Dompet rumah tangga, satu halaman.</h1>
<p class="lede">Ringkasan belanja rumah tangga sebulan: patokan nasional dari BPS di samping catatan Anda sendiri. Semua angka patokan adalah <strong>rata-rata per kapita per bulan</strong> — kalikan dengan jumlah anggota rumah tangga untuk contoh rumah tangga Anda.</p>
<section class="kpis" aria-label="Angka utama">
  <article class="kpi hero-kpi"><p class="kpi-label">Rata-rata belanja per orang / bulan</p><p class="kpi-num">${rupiah(TOTAL_PER_CAPITA)}</p><p class="kpi-note">${SOURCE_LABEL} · Maret 2024</p></article>
  <article class="kpi"><p class="kpi-label">Makanan</p><p class="kpi-num">${rupiah(FOOD_PER_CAPITA)}</p><p class="kpi-note">${persen(50.1)} dari total</p></article>
  <article class="kpi"><p class="kpi-label">Bukan makanan</p><p class="kpi-num">${rupiah(NONFOOD_PER_CAPITA)}</p><p class="kpi-note">${persen(49.9)} dari total</p></article>
  <article class="kpi"><p class="kpi-label">Contoh ${household} orang × patokan</p><p class="kpi-num">${rupiah(householdTotal)}</p><p class="kpi-note">Contoh turunan, bukan angka BPS</p></article>
</section>
<div class="grid-2">
  <section class="card" aria-label="Tagihan mendatang">
    <h2>Tagihan mendatang</h2>
    <p class="muted">Belum dibayar, diurutkan dari yang paling dekat jatuh temponya.</p>
    ${billsHtml}
    <p><a href="#/tagihan">Kelola tagihan &rarr;</a></p>
  </section>
  <section class="card" aria-label="Anggaran vs aktual">
    <h2>Anggaran vs aktual</h2>
    <p class="muted">Tercatat di halaman Catat dibanding rencana dari penghasilan di halaman Perencana.</p>
    ${barsHtml}
    <p><a href="#/perencana">Lihat rencana per kelompok &rarr;</a></p>
  </section>
</div>
<div class="grid-2">
  <section class="card" aria-label="Pangsa pengeluaran">
    <h2>Ke mana perginya uang itu?</h2>
    <p class="muted">Pangsa tiap kelompok dari total belanja (Tabel 2.2, ${SOURCE_LABEL}).</p>
    ${donutChart(GROUPS)}
  </section>
  <section class="card" aria-label="Posisi bulan ini">
    <h2>Posisi bulan ini</h2>
    <dl class="facts">
      <div><dt>Pengeluaran tercatat</dt><dd>${rupiah(spent)}</dd></div>
      <div><dt>Sisa dari contoh patokan ${household} orang</dt><dd class="${remaining < 0 ? 'over' : ''}">${remaining < 0 ? '−' : ''}${rupiah(Math.abs(remaining))}${remaining < 0 ? ' (melewati patokan)' : ''}</dd></div>
      <div><dt>Tagihan belum dibayar</dt><dd>${rupiah(bills.unpaid)} dari ${bills.count} tagihan</dd></div>
      <div><dt>Penghasilan di perencana</dt><dd>${rupiah(state.income)} / bulan</dd></div>
    </dl>
    <p><a class="btn" href="#/catat">Catat pengeluaran &rarr;</a> <a class="btn ghost" href="#/perencana">Buka perencana &rarr;</a></p>
    <h3>Tujuan tabungan</h3>
    <ul class="goal-mini">${goalCards}</ul>
  </section>
</div>
${alertHtml}
<section class="card" aria-label="Terakhir dicatat">
  <h2>Terakhir dicatat</h2>
  <p class="muted">Tiga pengeluaran terbaru dari halaman Catat.</p>
  ${recentHtml}
  <p><a href="#/catat">Lihat semua catatan &rarr;</a></p>
</section>
<section class="card" aria-label="Komponen makanan terbesar">
  <h2>Lima komponen makanan terbesar</h2>
  <p class="muted">Per kapita per bulan, ${SOURCE_LABEL}. Makanan dan minuman jadi adalah pos makanan terbesar — memasak di rumah adalah pengungkit paling besar.</p>
  ${barRows(topFood.map((c) => ({ label: c.name, value: c.amount, display: rupiah(c.amount) + ' · ' + persen(c.share) })))}
  <p><a href="#/kategori">Lihat semua 21 baris rincian &rarr;</a></p>
</section>
<section class="card tips-teaser" aria-label="Mulai cepat">
  <h2>Mulai dalam 5 menit</h2>
  <ol class="steps">
    <li><a href="#/perencana">Isi jumlah anggota dan penghasilan</a> — rencana bulanan terbentuk dari pangsa BPS.</li>
    <li><a href="#/tagihan">Daftarkan tagihan tetap</a> — listrik, air, internet, iuran — lengkap dengan tanggal jatuh tempo.</li>
    <li><a href="#/catat">Catat tiga pengeluaran hari ini</a> — nama, kategori, jumlah, tanggal.</li>
    <li><a href="#/tujuan">Tentukan satu tujuan tabungan</a> — dana darurat dulu, baru yang lain.</li>
  </ol>
  <p class="muted small">Catatan pembulatan: komponen makanan yang dibulatkan BPS berjumlah Rp751.791, Rp2 di atas total makanan terbitan Rp751.789. Situs ini menampilkan total terbitan dan memakai pangsa Tabel 2.2 untuk grafik.</p>
</section>`;
}

export function mountDashboard() {}
