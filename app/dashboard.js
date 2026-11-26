// Ringkasan: patokan BPS, donat pangsa, posisi uang rumah tangga bulan ini,
// dan jalan pintas ke semua alat. Angka patokan selalu berlabel sumbernya.

import { GROUPS, FOOD_COMPONENTS, SOURCE_LABEL, TOTAL_PER_CAPITA, FOOD_PER_CAPITA, NONFOOD_PER_CAPITA } from './data.js';
import { rupiah, persen, escapeHtml } from './format.js';
import { state, totalExpenses, billsTotals, goalProgress } from './store.js';
import { donutChart, barRows } from './charts.js';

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
