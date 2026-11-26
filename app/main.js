// Perute hash Dompet Rumah: satu halaman untuk tiap alat anggaran.
// Setiap rute punya tautan di navigasi dan kode di baliknya; rute yang
// tidak dikenal menampilkan halaman ringkasan beserta pesan singkat.

import { dashboardView, mountDashboard } from './dashboard.js';
import { plannerView, mountPlanner } from './planner.js';
import { categoriesView, mountCategories } from './categories.js';
import { trackerView, mountTracker } from './tracker.js';
import { goalsView, mountGoals } from './goals.js';
import { billsView, mountBills } from './bills.js';
import { tipsView, mountTips } from './tips.js';
import { escapeHtml } from './format.js';

const ROUTES = {
  '': { title: 'Ringkasan', view: dashboardView, mount: mountDashboard },
  perencana: { title: 'Perencana anggaran', view: plannerView, mount: mountPlanner },
  kategori: { title: 'Rincian kategori', view: categoriesView, mount: mountCategories },
  catat: { title: 'Catat pengeluaran', view: trackerView, mount: mountTracker },
  tujuan: { title: 'Target tabungan', view: goalsView, mount: mountGoals },
  tagihan: { title: 'Tagihan & pengingat', view: billsView, mount: mountBills },
  panduan: { title: 'Panduan', view: tipsView, mount: mountTips },
};

const app = document.getElementById('app');
const navLinks = [...document.querySelectorAll('.main-nav a')];

function routeName() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('?')[0].split('/')[0];
}

function render() {
  window.__shotReady = false;
  const name = routeName();
  const route = ROUTES[name];
  if (route) {
    document.title = `${route.title} | Dompet Rumah`;
    app.innerHTML = route.view();
    route.mount();
  } else {
    document.title = 'Halaman tidak ditemukan | Dompet Rumah';
    app.innerHTML = `<h1>Halaman tidak ditemukan</h1><p>Tidak ada bagian bernama “${escapeHtml(name)}”. <a href="#/">Kembali ke ringkasan</a>.</p>`;
  }
  for (const link of navLinks) {
    const target = link.getAttribute('href').replace(/^#\/?/, '');
    const active = target === name || (target === '' && (name === '' || !ROUTES[name]));
    link.setAttribute('aria-current', active ? 'page' : 'false');
    link.classList.toggle('active', active);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
