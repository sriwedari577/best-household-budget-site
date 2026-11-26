[![Make.fun competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/sriwedari577/best-household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/sriwedari577/best-household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

# Dompet Rumah — situs anggaran rumah tangga

Situs anggaran rumah tangga berbahasa Indonesia yang berjalan luring dari
file statis, di desktop dan di ponsel. Rute hash, tanpa build step dan
tanpa pustaka:

- `#/` Ringkasan — patokan belanja BPS, donat pangsa, posisi bulan ini.
- `#/perencana` Perencana — anggota rumah tangga, penghasilan, dan persen
  tabungan dihitung ulang langsung dari pangsa BPS.
- `#/kategori` Rincian — 7 kelompok dan 14 komponen makanan BPS, bisa
  dicari, disaring, dan diurutkan.
- `#/catat` Pencatat pengeluaran — tambah/hapus, total dan sisa terhadap
  patokan, tersimpan di peramban.
- `#/tujuan` Tujuan tabungan — buat tujuan, tambah simpanan, lihat progres.
- `#/tagihan` Tagihan & pengingat — tanggal jatuh tempo, centang lunas.
- `#/panduan` Panduan — langkah konkret terikat angka BPS, bisa disaring
  per topik dan ditandai sudah dicoba.

## Menjalankan

```sh
node serve.ts
```

Lalu buka http://localhost:8080 (tambah `--port <nomor>` untuk port lain).
Tidak ada permintaan jaringan saat berjalan: semua skrip, gaya, dan data
adalah file di bawah `app/`, dan catatan tersimpan di `localStorage`
peramban saja.

## Sumber angka

Semua angka patokan berasal dari satu vintage: BPS, *Pengeluaran untuk
Konsumsi Penduduk Indonesia, Maret 2024* (Susenas Maret 2024, Publikasi
No. 04200.24006), Tabel 2.1/2.2 — rata-rata pengeluaran **per kapita per
bulan**, nasional. Total Rp1.500.556 (makanan Rp751.789 / 50,10%; bukan
makanan Rp748.767 / 49,90%). Angka rumah tangga yang ditampilkan adalah
contoh turunan (per kapita × jumlah anggota) dan selalu dilabeli sebagai
contoh, bukan angka yang diterbitkan BPS. Komponen yang dibulatkan BPS
berselisih Rp2 dari total terbitan; situs menampilkan total terbitan dan
memakai pangsa Tabel 2.2 untuk grafik. Kesehatan, pendidikan, dan
transport dalam Susenas tercatat di dalam kelompok "Aneka barang & jasa",
bukan kelompok tersendiri, sehingga tidak dijumlahkan dua kali.

## Penyerahan

`main.ts` (Node 22, pustaka standar saja) menyalin `app/` dan
`screenshots/` ke direktori keluaran dan menulis `dossier.json` dengan
`buildDossier` dari `vendor/makefun-frontend.ts` (salinan kit, tidak
diubah). Lisensi: MIT, lihat `LICENSE`.
