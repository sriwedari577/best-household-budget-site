// Simpanan lokal: pengeluaran, tujuan tabungan, tagihan, perencana, dan
// centang panduan. Semua tersimpan di localStorage peramban ini saja;
// tidak ada data yang dikirim ke mana pun.

const KEY = 'dompet-rumah-v1';

const DEFAULTS = {
  household: 4,
  income: 6002224,
  savingPercent: 10,
  expenses: [],
  goals: [],
  bills: [],
  tipsDone: {},
  seeded: false,
};

function loadRaw() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (parsed && typeof parsed === 'object') return parsed;
  } catch {
    // Penyimpanan rusak: mulai dari awal dengan nilai bawaan.
  }
  return {};
}

export const state = Object.assign({}, DEFAULTS, loadRaw());

export function saveState() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Penyimpanan penuh atau diblokir: situs tetap jalan untuk sesi ini.
  }
}

export function resetState() {
  Object.assign(state, DEFAULTS, { expenses: [], goals: [], bills: [], tipsDone: {} });
  saveState();
}

export function nextId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
}

export function totalExpenses() {
  return state.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
}

export function expensesByGroup() {
  const totals = {};
  for (const e of state.expenses) totals[e.group] = (totals[e.group] || 0) + (Number(e.amount) || 0);
  return totals;
}

export function billsTotals() {
  const total = state.bills.reduce((s, b) => s + (Number(b.amount) || 0), 0);
  const paid = state.bills.filter((b) => b.paid).reduce((s, b) => s + (Number(b.amount) || 0), 0);
  return { total, paid, unpaid: total - paid, count: state.bills.length };
}

export function goalProgress(goal) {
  const target = Number(goal.target) || 0;
  if (target <= 0) return 0;
  return Math.min(100, ((Number(goal.saved) || 0) / target) * 100);
}
