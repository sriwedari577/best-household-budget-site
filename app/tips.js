// Panduan: langkah-langkah konkret yang terikat pada angka BPS. Setiap
// panduan bisa disaring per topik dan ditandai "sudah dicoba"; centang
// tersimpan di peramban. Tidak ada angka di luar Tabel 2.1/2.2 di sini.

import { escapeHtml } from './format.js';
import { SOURCE_LABEL } from './data.js';
import { state, saveState } from './store.js';

const TIPS = [
  {
    id: 'masak',
    topic: 'Belanja',
    title: 'Masak 4 kali seminggu, ganti makanan jadi',
    body: 'Makanan dan minuman jadi adalah pos makanan terbesar: Rp238.902 per kapita per bulan (15,92% dari total belanja). Satu porsi masakan rumah yang menggantikan satu kali beli jadi, tiga kali seminggu, memangkas pos ini paling cepat.',
    action: 'Pilih 3 menu andalan yang bahannya sama (mis. ayam, telur, sayur sop) dan belanja bahannya sekali seminggu.',
    figure: 'Rp238.902 / orang / bulan untuk makanan & minuman jadi',
  },
  {
    id: 'rokok',
    topic: 'Belanja',
    title: 'Hitung rokok apa adanya, lalu putuskan',
    body: 'Rokok dan tembakau rata-rata Rp94.476 per kapita per bulan — lebih besar dari daging (Rp36.488) dan telur-susu (Rp37.776) digabung, dan hampir sama dengan padi-padian (Rp94.641). Bukan soal larangan: soal melihat angkanya berdampingan.',
    action: 'Catat pengeluaran rokok seminggu di halaman Catat, lalu bandingkan dengan satu kategori makanan di halaman Rincian.',
    figure: 'Rp94.476 / orang / bulan untuk rokok & tembakau',
  },
  {
    id: 'amplop',
    topic: 'Belanja',
    title: 'Pisahkan uang belanja harian dari uang tagihan',
    body: 'Perumahan dan fasilitas rumah tangga adalah pos bukan-makanan terbesar (Rp391.751; 26,11%). Tagihan yang tercampur dengan uang belanja harian adalah penyebab paling umum uang habis sebelum tanggal jatuh tempo.',
    action: 'Begitu gajian, pindahkan jumlah tagihan ke rekening atau amplop terpisah, dan catat di halaman Tagihan.',
    figure: 'Rp391.751 / orang / bulan untuk perumahan & fasilitas',
  },
  {
    id: 'daftar',
    topic: 'Belanja',
    title: 'Belanja dengan daftar, bukan dengan lapar',
    body: 'Sayur (Rp59.988), ikan (Rp57.665), dan buah (Rp40.667) adalah pos segar yang paling mudah membengkak tanpa daftar. Daftar yang ditulis dari stok di kulkas mencegah beli ganda.',
    action: 'Sebelum ke pasar, foto isi kulkas, tulis daftar 10 barang, dan coret yang sudah dibeli di tempat.',
    figure: 'Sayur + ikan + buah: Rp158.320 / orang / bulan',
  },
  {
    id: 'darurat',
    topic: 'Tabungan',
    title: 'Dana darurat dulu, sebelum investasi apa pun',
    body: 'Target awal: 3 bulan patokan belanja rumah tangga Anda. Untuk contoh 4 orang itu 3 × Rp6.002.224 = Rp18.006.672. Angka itu besar — mulailah dari target pertama Rp1.000.000 di halaman Tujuan.',
    action: 'Buat tujuan “dana darurat” dan isi Rp50.000 tiap gajian lewat tombol tambah simpanan.',
    figure: 'Contoh turunan: 4 orang × Rp1.500.556 = Rp6.002.224 / bulan',
  },
  {
    id: 'persen',
    topic: 'Tabungan',
    title: 'Naikkan tabungan 1% tiap gajian',
    body: 'Dari penghasilan Rp6.002.224, tiap 1% adalah sekitar Rp60.000 — nyaris tidak terasa, tetapi 10% adalah Rp600.222 sebulan. Geser penggeser di perencana dan lihat rencana belanja menyesuaikan seketika.',
    action: 'Minggu ini naikkan persen tabungan di perencana dari angka sekarang ke 1 poin lebih tinggi.',
    figure: '1% dari Rp6.002.224 ≈ Rp60.022',
  },
  {
    id: 'pesta',
    topic: 'Rumah tangga',
    title: 'Anggarkan pesta dan upacara jauh-jauh hari',
    body: 'Pesta dan upacara rata-rata Rp28.326 per kapita per bulan (1,89%) — kecil per bulan, tetapi datang sekaligus dan besar. Menabung sedikit tiap bulan mencegah utang saat kondangan tiba.',
    action: 'Buat tujuan “kondangan & upacara” dan isi dari sisa belanja tiap akhir bulan.',
    figure: 'Rp28.326 / orang / bulan untuk pesta & upacara',
  },
  {
    id: 'cek',
    topic: 'Rumah tangga',
    title: 'Cek 10 menit tiap Minggu malam',
    body: 'Buka halaman Catat, bandingkan total tercatat dengan patokan, dan tandai tagihan yang jatuh tempo minggu depan. Sepuluh menit ini menggantikan kejutan akhir bulan.',
    action: 'Pasang pengingat mingguan di ponsel: “Minggu 20.00 — cek Dompet Rumah.”',
    figure: 'Patokan total: Rp1.500.556 / orang / bulan',
  },
];

const TOPICS = ['Semua', 'Belanja', 'Tabungan', 'Rumah tangga'];

export function tipsView() {
  const chips = TOPICS.map(
    (t) => `<button type="button" class="chip${t === activeTopic ? ' active' : ''}" data-topic="${t}">${t}</button>`,
  ).join('');
  return `
<h1>Panduan mengelola uang rumah tangga</h1>
<p class="lede">Delapan langkah konkret, masing-masing terikat pada satu angka ${SOURCE_LABEL}. Tandai langkah yang sudah Anda coba — centang tersimpan di peramban ini.</p>
<section class="card">
  <div class="chips" role="group" aria-label="Saring panduan per topik">${chips}</div>
  <p class="muted small" id="tip-count" aria-live="polite"></p>
  <ul id="tip-list" class="tip-list"></ul>
</section>`;
}

let activeTopic = 'Semua';

export function mountTips() {
  const listEl = document.getElementById('tip-list');
  const countEl = document.getElementById('tip-count');

  function render() {
    const shown = TIPS.filter((t) => activeTopic === 'Semua' || t.topic === activeTopic);
    const done = shown.filter((t) => state.tipsDone[t.id]).length;
    countEl.textContent = `Menampilkan ${shown.length} dari ${TIPS.length} panduan · ${done} sudah dicoba pada tampilan ini.`;
    listEl.innerHTML = shown
      .map(
        (t) => `<li class="${state.tipsDone[t.id] ? 'done' : ''}">
        <label class="tip-check"><input type="checkbox" data-tip="${t.id}" ${state.tipsDone[t.id] ? 'checked' : ''}> <span>Sudah saya coba</span></label>
        <p class="tip-topic">${escapeHtml(t.topic)}</p>
        <h2>${escapeHtml(t.title)}</h2>
        <p>${escapeHtml(t.body)}</p>
        <p class="tip-action"><strong>Langkah minggu ini:</strong> ${escapeHtml(t.action)}</p>
        <p class="muted small">Angka: ${escapeHtml(t.figure)} · ${escapeHtml(SOURCE_LABEL)}</p>
      </li>`,
      )
      .join('');
    listEl.querySelectorAll('[data-tip]').forEach((box) => {
      box.addEventListener('change', () => {
        state.tipsDone[box.getAttribute('data-tip')] = box.checked;
        saveState();
        render();
      });
    });
  }

  document.querySelectorAll('[data-topic]').forEach((chip) => {
    chip.addEventListener('click', () => {
      activeTopic = chip.getAttribute('data-topic');
      document.querySelectorAll('[data-topic]').forEach((c) => c.classList.toggle('active', c === chip));
      render();
    });
  });

  render();
}
