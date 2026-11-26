// Format angka dan teks aman untuk halaman: rupiah, persen, dan escape HTML.

export function rupiah(n) {
  const v = Math.round(Number(n) || 0);
  return 'Rp' + v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function rupiahShort(n) {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1000000) return 'Rp' + (v / 1000000).toFixed(2).replace('.', ',') + ' jt';
  if (Math.abs(v) >= 1000) return 'Rp' + Math.round(v / 1000) + ' rb';
  return rupiah(v);
}

export function persen(n, digits) {
  const d = digits === undefined ? 2 : digits;
  return (Number(n) || 0).toFixed(d).replace('.', ',') + '%';
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function tanggalIndo(iso) {
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}
