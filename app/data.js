// Patokan belanja: angka resmi BPS, satu vintage saja.
// Sumber: BPS, "Pengeluaran untuk Konsumsi Penduduk Indonesia, Maret 2024"
// (Susenas Maret 2024), Publikasi No. 04200.24006, Tabel 2.1 dan 2.2.
// Satuan: rata-rata pengeluaran PER KAPITA PER BULAN, nasional
// (perkotaan + perdesaan), rupiah. Ini BUKAN total rumah tangga.
// Total dan pangsa di bawah adalah angka yang diterbitkan BPS apa adanya:
// komponen-komponen yang dibulatkan BPS berselisih Rp1-Rp2 dari total
// terbitan, jadi jangan pernah memaksa jumlahnya pas dari komponen.

export const SOURCE_LABEL = 'BPS, Susenas Maret 2024';
export const SOURCE_DETAIL =
  'BPS, Pengeluaran untuk Konsumsi Penduduk Indonesia, Maret 2024 (Publikasi No. 04200.24006), Tabel 2.1/2.2.';

export const TOTAL_PER_CAPITA = 1500556;
export const FOOD_PER_CAPITA = 751789;
export const NONFOOD_PER_CAPITA = 748767;

// Tujuh kelompok Tabel 2.1. Pangsa dari Tabel 2.2 (dipakai untuk donat).
export const GROUPS = [
  { id: 'makanan', name: 'Makanan', amount: 751789, share: 50.1, kind: 'makanan', color: '#1d6b4f' },
  { id: 'perumahan', name: 'Perumahan & fasilitas rumah tangga', amount: 391751, share: 26.11, kind: 'bukan-makanan', color: '#e8a33d' },
  { id: 'aneka', name: 'Aneka barang & jasa', amount: 180325, share: 12.02, kind: 'bukan-makanan', color: '#3e7fa8' },
  { id: 'pajak', name: 'Pajak, pungutan & asuransi', amount: 60362, share: 4.02, kind: 'bukan-makanan', color: '#7a6bb5' },
  { id: 'tahan-lama', name: 'Barang tahan lama', amount: 52545, share: 3.5, kind: 'bukan-makanan', color: '#c05b4d' },
  { id: 'pakaian', name: 'Pakaian, alas kaki & tutup kepala', amount: 35457, share: 2.36, kind: 'bukan-makanan', color: '#4d9b8a' },
  { id: 'pesta', name: 'Pesta & upacara', amount: 28326, share: 1.89, kind: 'bukan-makanan', color: '#a8875a' },
];

// Empat belas komponen makanan Tabel 2.1. Jumlahnya (Rp751.791) berselisih
// Rp2 dari total makanan terbitan karena pembulatan BPS; tampilkan total
// terbitan Rp751.789, bukan jumlah komponen.
export const FOOD_COMPONENTS = [
  { id: 'jadi', name: 'Makanan & minuman jadi', amount: 238902, share: 15.92 },
  { id: 'padi', name: 'Padi-padian', amount: 94641, share: 6.31 },
  { id: 'rokok', name: 'Rokok & tembakau', amount: 94476, share: 6.3 },
  { id: 'sayur', name: 'Sayur-sayuran', amount: 59988, share: 4.0 },
  { id: 'ikan', name: 'Ikan, udang, cumi & kerang', amount: 57665, share: 3.84 },
  { id: 'buah', name: 'Buah-buahan', amount: 40667, share: 2.71 },
  { id: 'telur', name: 'Telur & susu', amount: 37776, share: 2.52 },
  { id: 'daging', name: 'Daging', amount: 36488, share: 2.43 },
  { id: 'minuman', name: 'Bahan minuman', amount: 21071, share: 1.4 },
  { id: 'minyak', name: 'Minyak & kelapa', amount: 18283, share: 1.22 },
  { id: 'bumbu', name: 'Bumbu-bumbuan', amount: 15174, share: 1.01 },
  { id: 'kacang', name: 'Kacang-kacangan', amount: 14716, share: 0.98 },
  { id: 'lainnya', name: 'Bahan makanan lainnya', amount: 13402, share: 0.89 },
  { id: 'umbi', name: 'Umbi-umbian', amount: 8542, share: 0.57 },
];

export function groupById(id) {
  return GROUPS.find((g) => g.id === id) || GROUPS[0];
}
