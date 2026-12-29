import { dbClient, DEFAULT_COPY, DEFAULT_MASTER_FRONT, DEFAULT_HELP_VISIBILITY } from './supabase-client.js';
import { GRADIENT_THEMES, PLAIN_THEMES, FONTS } from './themes.js';
import { CURRENCIES, formatPrice, processImageFile } from './config.js';
import { downloadA4ReportPDF } from './pdf-report.js';
import { state, reloadApp, applyLiveSettings, applyLiveDB, showToast, shareProductLink, wirePasswordEyes, isFeatureOn, isSuperAdmin, canEditFrontendSizes } from './app.js';
import { adminAlerts, VOICE_TEMPLATES } from './notifications.js';

let activeTab = 'reports';
let editingCatId = null;
let editingProdId = null;
let prodImagesDraft = [];
let prodCoverDraft = '';
let activeChatSession = '';
let adminChatImg = '';
let editingPartnerIdx = null;
let editingHeroIdx = null;
let editingSaleIdx = null;
const ANIMS_15 = [
  'anim-fade-up', 'anim-fade-down', 'anim-slide-left', 'anim-slide-right',
  'anim-zoom-in', 'anim-zoom-out', 'anim-scale-up', 'anim-bounce-pop',
  'anim-elastic-pop', 'anim-flip-in', 'anim-rotate-in', 'anim-roll-in',
  'anim-swing-in', 'anim-blur-in', 'anim-float-gentle'
];

const TABS = [
  { id: 'reports', label: 'Reports & PDF', icon: 'bar-chart-3', feat: 'reports' },
  { id: 'categories', label: 'Categories', icon: 'folder-tree' },
  { id: 'products', label: 'Products', icon: 'package' },
  { id: 'featured', label: 'Featured Order', icon: 'star' },
  { id: 'unfeatured', label: 'Unfeatured', icon: 'sparkles' },
  { id: 'orders', label: 'Orders', icon: 'shopping-bag' },
  { id: 'traffic', label: 'Live Traffic', icon: 'activity', feat: 'traffic' },
  { id: 'users', label: 'Users', icon: 'users' },
  { id: 'chat', label: 'Live Chat', icon: 'message-square', feat: 'chat' },
  { id: 'reviews', label: 'Reviews', icon: 'message-circle', feat: 'reviews' },
  { id: 'banners', label: 'Banners & Offer', icon: 'image' },
  { id: 'partners', label: 'Partner Deals', icon: 'handshake', feat: 'partner_deals' },
  { id: 'sections', label: 'Section Order', icon: 'arrow-up-down' },
  { id: 'themes', label: '40 Themes & Fonts', icon: 'palette', feat: 'themes' },
  { id: 'css', label: 'CSS & Slider', icon: 'sliders' },
  { id: 'brain', label: 'Central Brain', icon: 'cpu' },
  { id: 'backup', label: 'Backup & Restore', icon: 'hard-drive' },
  { id: 'secret', label: 'Secret Room & Demo', icon: 'lock' },
  { id: 'help', label: 'Help & Guide', icon: 'help-circle' }
];

export function navigateAdminTo(tab, sessionId = '') {
  activeTab = tab || 'chat';
  if (sessionId) activeChatSession = sessionId;
  openAdminPanel();
}

export function openAdminPanel() {
  if (!state.isAdmin) { showToast('Admin access only', 'error'); return; }
  document.getElementById('admin-panel').classList.remove('hidden');
  document.getElementById('admin-db-mode').textContent = dbClient.isSupabase ? 'Supabase Live Connected' : 'Local Mode';
  const ovBar = document.getElementById('super-overview-bar');
  if (ovBar) {
    if (state.isSuperOverview && state.assignedStore) {
      ovBar.classList.remove('hidden');
      const lbl = document.getElementById('super-overview-label');
      if (lbl) lbl.textContent = `👑 Superadmin Store Overview: ${state.assignedStore.store_name} (slug: ${state.assignedStore.slug})`;
      const exitBtn = document.getElementById('btn-exit-overview');
      if (exitBtn) exitBtn.onclick = () => {
        sessionStorage.removeItem('ls_super_overview');
        window.location.href = `${window.location.origin}${window.location.pathname}`;
      };
    } else {
      ovBar.classList.add('hidden');
    }
  }
  adminAlerts.unlockAudioAndPermissions();
  renderAdminSidebar();
  renderAdminTab();
}

export function refreshAdminIfOpen() {
  const panel = document.getElementById('admin-panel');
  if (!panel || panel.classList.contains('hidden')) return;
  const activeEl = document.activeElement;
  if (activeEl && panel.contains(activeEl) && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName)) return;
  renderAdminTab();
}

document.getElementById('btn-close-admin')?.addEventListener('click', () => document.getElementById('admin-panel').classList.add('hidden'));

function renderAdminSidebar() {
  const nav = document.getElementById('admin-sidebar-nav');
  const visibleTabs = TABS.filter(t => (!t.feat || isFeatureOn(t.feat)) && (!t.superOnly || isSuperAdmin()));
  nav.innerHTML = visibleTabs.map(t => `
    <button class="admin-tab-btn flex items-center gap-2.5 px-3 py-2 rounded-xl whitespace-nowrap transition ${activeTab === t.id ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-300 hover:bg-slate-800'}" data-tab="${t.id}">
      <i data-lucide="${t.icon}" class="w-4 h-4 shrink-0"></i><span>${t.label}</span>
    </button>
  `).join('');
  nav.querySelectorAll('.admin-tab-btn').forEach(btn => btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab; renderAdminSidebar(); renderAdminTab(); if (window.lucide) window.lucide.createIcons();
  }));
}

function renderAdminTab() {
  const main = document.getElementById('admin-main-content');
  if ((activeTab === 'assign_store' || activeTab === 'master_front') && !isSuperAdmin()) {
    activeTab = 'reports';
  }
  const map = {
    reports: renderReportsTab, categories: renderCategoriesTab, products: renderProductsTab,
    featured: renderFeaturedTab, unfeatured: renderUnfeaturedTab, orders: renderOrdersTab,
    traffic: renderTrafficTab, users: renderUsersTab, chat: renderChatTab,
    reviews: renderReviewsTab, banners: renderBannersTab, partners: renderPartnersTab, sections: renderSectionsTab,
    themes: renderThemesTab, css: renderCssTab, brain: renderBrainTab,
    master_front: renderMasterFrontTab, assign_store: renderAssignStoreTab, backup: renderBackupTab, secret: renderSecretTab, help: renderHelpTab
  };
  (map[activeTab] || renderReportsTab)(main);
  wirePasswordEyes(main);
  if (window.lucide) window.lucide.createIcons();
}

function renderReportsTab(el) {
  const orders = state.db.orders || []; const s = state.db.settings;
  const rev = orders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const subsCount = Array.isArray(s.subscribers) ? s.subscribers.length : 0;

  const reportOptions = [
    { val: 'all', label: '📊 All-in-One Complete Store Master Report (All Modules)', show: true },
    { val: 'orders', label: '🛍 Orders History & Delivered Sales Report', show: true },
    { val: 'products', label: '📦 Products & Inventory Stock Report', show: true },
    { val: 'traffic', label: '🌍 Live Geo Traffic & Visitors Report', show: isFeatureOn('traffic') },
    { val: 'customers', label: `👥 Customers & VIP Subscribers Report (${subsCount} Subscribers)`, show: isFeatureOn('users_crud') },
    { val: 'reviews', label: '⭐ Customer Reviews & Ratings Report', show: isFeatureOn('reviews') }
  ].filter(r => r.show);

  el.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
      <h2 class="font-heading text-2xl font-bold">Store Reports & Multi-Module A4 PDF</h2>
      <div class="flex flex-wrap gap-2 items-center">
        <select id="sel-voice-tpl" class="px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-xs font-semibold">
          ${VOICE_TEMPLATES.map(v => `<option value="${v.id}" ${adminAlerts.templateId === v.id ? 'selected' : ''}>🎵 ${v.name}</option>`).join('')}
        </select>
        <button id="btn-test-voice" class="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">🔊 Test</button>
        <button id="btn-toggle-screen-mute" class="px-3.5 py-2 rounded-xl text-xs font-bold ${adminAlerts.screenMuted ? 'bg-rose-600 text-white' : 'bg-sky-600 text-white'}" title="Mute on-screen popups while keeping sound active">${adminAlerts.screenMuted ? '🔕 Screen Popups: MUTED' : '🔔 Screen Popups: ON'}</button>
        <button id="btn-toggle-voice-alerts" class="px-3.5 py-2 rounded-xl text-xs font-bold ${adminAlerts.soundEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-800'}" title="Turn Voice & Ringtone sound ON/OFF">${adminAlerts.soundEnabled ? '🔊 Sound & Voice: ON' : '🔇 Sound & Voice: OFF'}</button>
      </div>
    </div>
    <div class="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border"><div class="text-xs text-slate-500">Revenue (Delivered)</div><div class="text-xl font-extrabold text-emerald-600">${formatPrice(rev, s)}</div></div>
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border"><div class="text-xs text-slate-500">Total Orders</div><div class="text-xl font-extrabold">${orders.length}</div></div>
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border"><div class="text-xs text-slate-500">Products</div><div class="text-xl font-extrabold">${state.db.products.length}</div></div>
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border"><div class="text-xs text-slate-500">Customers</div><div class="text-xl font-extrabold">${state.db.customers.length}</div></div>
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border"><div class="text-xs text-slate-500">VIP Subscribers</div><div class="text-xl font-extrabold" style="color:var(--primary)">${subsCount}</div></div>
    </div>
    <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-4 max-w-4xl">
      <h3 class="font-bold text-base">Generate & Download A4 PDF Report</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="sm:col-span-2">
          <label class="text-xs font-bold text-slate-500">Report Type (All or Single Module)</label>
          <select id="rep-type" class="w-full mt-1 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm font-semibold">
            ${reportOptions.map(r => `<option value="${r.val}">${r.label}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-500">Date Range</label>
          <select id="rep-mode" class="w-full mt-1 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm">
            <option value="all">All Time</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
        <div class="grid grid-cols-2 gap-1.5">
          <div><label class="text-[11px] font-bold text-slate-500">From</label><input id="rep-start" type="date" class="w-full mt-1 px-2 py-2 rounded-xl border bg-transparent text-xs" /></div>
          <div><label class="text-[11px] font-bold text-slate-500">To</label><input id="rep-end" type="date" class="w-full mt-1 px-2 py-2 rounded-xl border bg-transparent text-xs" /></div>
        </div>
      </div>
      <button id="btn-dl-pdf" class="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-sm shadow transition">📄 Download Selected A4 PDF Report</button>
    </div>
  `;
  document.getElementById('sel-voice-tpl').addEventListener('change', (e) => { adminAlerts.setTemplate(e.target.value); adminAlerts.speakAction('Voice template selected'); });
  document.getElementById('btn-test-voice').addEventListener('click', () => { adminAlerts.unlockAudioAndPermissions(); adminAlerts.speakAction('Testing notification sound and voice'); });
  document.getElementById('btn-toggle-screen-mute')?.addEventListener('click', () => {
    adminAlerts.setScreenMuted(!adminAlerts.screenMuted);
    if (adminAlerts.soundEnabled) {
      adminAlerts.unlockAudioAndPermissions();
      adminAlerts.speakAction(adminAlerts.screenMuted ? 'Screen popups muted, sound remains active' : 'Screen popups enabled');
    }
    renderAdminTab();
  });
  document.getElementById('btn-toggle-voice-alerts')?.addEventListener('click', () => {
    adminAlerts.setSoundEnabled(!adminAlerts.soundEnabled);
    if (adminAlerts.soundEnabled) {
      adminAlerts.unlockAudioAndPermissions();
      adminAlerts.speakAction('Sound and voice alerts enabled');
    }
    renderAdminTab();
  });
  document.getElementById('btn-dl-pdf').addEventListener('click', () => {
    const rType = document.getElementById('rep-type').value;
    adminAlerts.speakAction(`Downloading ${rType} PDF report`);
    downloadA4ReportPDF(state.db, {
      reportType: rType,
      mode: document.getElementById('rep-mode').value,
      startDate: document.getElementById('rep-start').value,
      endDate: document.getElementById('rep-end').value
    });
  });
}

function renderCategoriesTab(el) {
  const cats = state.db.categories || [];
  const editObj = editingCatId ? cats.find(c => c.id === editingCatId) : null;
  const l1 = cats.filter(c => c.level === 1);
  const l2 = cats.filter(c => c.level === 2);
  const l3 = cats.filter(c => c.level === 3);

  el.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h2 class="font-heading text-2xl font-bold">Categories & Assignment (3 Levels)</h2>
      <button id="btn-del-all-cats" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold">Delete All Categories</button>
    </div>
    <form id="form-cat" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 mb-6">
      <input id="cat-name" required placeholder="Category Name" value="${editObj?.name || ''}" class="px-3 py-2 rounded-xl border bg-transparent text-sm" />
      <select id="cat-level" class="px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm">
        <option value="1" ${editObj?.level === 1 ? 'selected' : ''}>Level 1 (Main)</option>
        <option value="2" ${editObj?.level === 2 ? 'selected' : ''}>Level 2 (Subcategory)</option>
        <option value="3" ${editObj?.level === 3 ? 'selected' : ''}>Level 3 (Circle Brand)</option>
      </select>
      <select id="cat-parent" class="px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm">
        <option value="">No Parent (Main)</option>
        ${[...l1, ...l2].map(p => `<option value="${p.id}" ${editObj?.parent_id === p.id ? 'selected' : ''}>L${p.level}: ${p.name}</option>`).join('')}
      </select>
      <input id="cat-max" type="number" min="1" placeholder="Max Products" value="${editObj?.max_products || 50}" class="px-3 py-2 rounded-xl border bg-transparent text-sm" />
      <div class="flex gap-1 items-center"><input id="cat-img" placeholder="Image URL" value="${editObj?.image_url || ''}" class="w-full px-2.5 py-2 rounded-xl border bg-transparent text-xs" /><label class="px-2.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer shrink-0">Choose File<input id="cat-img-file" type="file" accept="image/*" class="hidden" /></label></div>
      <div class="flex gap-2"><button type="submit" class="flex-1 py-2 rounded-xl text-white font-semibold text-sm" style="background:var(--primary)">${editObj ? 'Update' : 'Add'}</button>${editObj ? `<button type="button" id="cat-cancel-edit" class="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs">Cancel</button>` : ''}</div>
    </form>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      ${[{ title: 'Level 1 (Main Categories)', list: l1 }, { title: 'Level 2 (Subcategories)', list: l2 }, { title: 'Level 3 (3rd Level Circles)', list: l3 }].map(grp => `
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2">
          <h3 class="font-bold text-sm border-b pb-2">${grp.title} (${grp.list.length})</h3>
          ${grp.list.map(c => {
            const parent = cats.find(x => x.id === c.parent_id);
            return `<div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between gap-2 text-xs"><div><b>${c.name}</b><div class="text-[10px] text-slate-400">${parent ? `Under: ${parent.name}` : 'Main'}</div></div><div class="flex gap-1"><button class="cat-edit px-2 py-1 rounded bg-white dark:bg-slate-700 font-semibold" data-id="${c.id}">Edit</button><button class="cat-del px-2 py-1 rounded bg-rose-100 text-rose-700 font-semibold" data-id="${c.id}">Del</button></div></div>`;
          }).join('') || '<p class="text-xs text-slate-400">Empty</p>'}
        </div>
      `).join('')}
    </div>
  `;
  document.getElementById('cat-img-file').addEventListener('change', async (e) => { if (e.target.files[0]) document.getElementById('cat-img').value = await processImageFile(e.target.files[0], 1080); });
  document.getElementById('cat-cancel-edit')?.addEventListener('click', () => { editingCatId = null; renderAdminTab(); });
  document.getElementById('form-cat').addEventListener('submit', async (e) => {
    e.preventDefault();
    await dbClient.saveCategory({ id: editingCatId, name: document.getElementById('cat-name').value.trim(), level: Number(document.getElementById('cat-level').value), parent_id: document.getElementById('cat-parent').value || null, max_products: Number(document.getElementById('cat-max').value || 50), image_url: document.getElementById('cat-img').value.trim() });
    editingCatId = null; applyLiveDB(dbClient.getLocal()); adminAlerts.speakAction('Category saved successfully'); showToast('Category saved!', 'success');
  });
  document.getElementById('btn-del-all-cats').addEventListener('click', async () => { if (!confirm('Delete ALL categories?')) return; await dbClient.deleteAllCategories(); adminAlerts.speakAction('All categories deleted'); await reloadApp(); });
  el.querySelectorAll('.cat-edit').forEach(b => b.addEventListener('click', () => { editingCatId = b.dataset.id; renderAdminTab(); }));
  el.querySelectorAll('.cat-del').forEach(b => b.addEventListener('click', () => { const p = dbClient.deleteCategory(b.dataset.id); applyLiveDB(dbClient.getLocal()); adminAlerts.speakAction('Category deleted'); p.catch(() => {}); }));
}

let prodFormDraft = null;

function ensureProdDraft(editObj) {
  if (prodFormDraft && prodFormDraft.editId === (editObj?.id || null)) return prodFormDraft;
  prodFormDraft = {
    editId: editObj?.id || null,
    name: editObj?.name || '',
    actual_price: editObj?.actual_price || '',
    sale_price: editObj?.sale_price || '',
    cat_level1: editObj?.cat_level1 || '',
    cat_level2: editObj?.cat_level2 || '',
    cat_level3: editObj?.cat_level3 || '',
    quantity: editObj?.quantity ?? 10,
    rating: editObj?.rating || 4.8,
    buy_now_link: editObj?.buy_now_link || '',
    is_featured: Boolean(editObj?.is_featured),
    is_weekly_offer: Boolean(editObj?.is_weekly_offer),
    sizes_enabled: editObj ? (Array.isArray(editObj.sizes) && editObj.sizes.length > 0) : false,
    sizes: Array.isArray(editObj?.sizes) && editObj.sizes.length ? editObj.sizes.join(', ') : '',
    delivery_info: editObj?.delivery_info || 'Nationwide Cash on Delivery in 2-4 working days. 7-day easy size exchange.',
    description: editObj?.description || '',
    images: editObj ? [...(editObj.images || [])] : [],
    cover: editObj ? (editObj.cover_image || (editObj.images || [])[0] || '') : '',
    colors: editObj && Array.isArray(editObj.color_variants) ? editObj.color_variants.map(c => ({ ...c })) : []
  };
  return prodFormDraft;
}

function captureProdDomIntoDraft() {
  if (!prodFormDraft) return;
  const g = (id) => document.getElementById(id);
  if (g('p-name')) prodFormDraft.name = g('p-name').value;
  if (g('p-actual')) prodFormDraft.actual_price = g('p-actual').value;
  if (g('p-sale')) prodFormDraft.sale_price = g('p-sale').value;
  if (g('p-c1')) prodFormDraft.cat_level1 = g('p-c1').value;
  if (g('p-c2')) prodFormDraft.cat_level2 = g('p-c2').value;
  if (g('p-c3')) prodFormDraft.cat_level3 = g('p-c3').value;
  if (g('p-qty')) prodFormDraft.quantity = g('p-qty').value;
  if (g('p-rating')) prodFormDraft.rating = g('p-rating').value;
  if (g('p-buy-link')) prodFormDraft.buy_now_link = g('p-buy-link').value;
  if (g('p-feat')) prodFormDraft.is_featured = g('p-feat').checked;
  if (g('p-wo')) prodFormDraft.is_weekly_offer = g('p-wo').checked;
  if (g('p-sizes-enable')) prodFormDraft.sizes_enabled = g('p-sizes-enable').checked;
  if (g('p-sizes')) prodFormDraft.sizes = g('p-sizes').value;
  if (g('p-deliv')) prodFormDraft.delivery_info = g('p-deliv').value;
  if (g('p-desc')) prodFormDraft.description = g('p-desc').value;
}

function renderProductsTab(el) {
  const prods = state.db.products || [];
  const cats = state.db.categories || [];
  const editObj = editingProdId ? prods.find(p => p.id === editingProdId) : null;
  const draft = ensureProdDraft(editObj);
  const l1 = cats.filter(c => c.level === 1);
  const esc = (v) => String(v ?? '').replace(/"/g, '&quot;');

  el.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div>
        <h2 class="font-heading text-2xl font-bold">Products Manager</h2>
        <p class="text-xs text-slate-500">Draft stays saved even if you switch tabs or upload images until you click Save or Clear Form.</p>
      </div>
      <div class="flex gap-2">
        <button type="button" id="btn-clear-prod-draft" class="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800">↺ Clear Form Draft</button>
        <button id="btn-del-all-prods" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold">Delete All Products</button>
      </div>
    </div>

    <form id="form-prod" class="p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-4 mb-6">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Product Title * <span class="font-normal text-slate-400">(Shown on card & page)</span></label>
          <input id="p-name" required placeholder="e.g. Men's Blue 2 Piece Tracksuit Set" value="${esc(draft.name)}" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Original / Actual Price * <span class="font-normal text-slate-400">(Cut price)</span></label>
          <input id="p-actual" required type="number" placeholder="e.g. 5990" value="${esc(draft.actual_price)}" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Discounted Sale Price * <span class="font-normal text-slate-400">(Customer pays)</span></label>
          <input id="p-sale" required type="number" placeholder="e.g. 3499" value="${esc(draft.sale_price)}" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm" />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Main Category (Level 1)</label>
          <select id="p-c1" class="w-full mt-1 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm"><option value="">Select Main Category (L1)</option>${l1.map(c => `<option value="${c.id}" ${draft.cat_level1 === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Subcategory (Level 2)</label>
          <select id="p-c2" class="w-full mt-1 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm"><option value="">Select Subcategory (L2)</option></select>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Circle Category (Level 3)</label>
          <select id="p-c3" class="w-full mt-1 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm"><option value="">Select 3rd Level (L3)</option></select>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Stock Qty * <span class="font-normal text-slate-400">(0 = Sold Out)</span></label>
          <input id="p-qty" required type="number" min="0" placeholder="10" value="${esc(draft.quantity)}" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Star Rating <span class="font-normal text-slate-400">(1.0 to 5.0)</span></label>
          <input id="p-rating" type="number" step="0.1" min="1" max="5" placeholder="4.8" value="${esc(draft.rating)}" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm" />
        </div>
        <div>
          <div class="flex items-center justify-between gap-2">
            <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Available Sizes</label>
            <label class="flex items-center gap-1.5 text-[11px] font-bold cursor-pointer select-none px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70">
              <input id="p-sizes-enable" type="checkbox" ${draft.sizes_enabled ? 'checked' : ''} />
              <span>Enable</span>
            </label>
          </div>
          <input id="p-sizes" placeholder="S, M, L, XL" value="${esc(draft.sizes)}" ${draft.sizes_enabled ? '' : 'disabled'} class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm disabled:opacity-45 disabled:cursor-not-allowed" />
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Affiliate Link <span class="font-normal text-slate-400">(Optional)</span></label>
          <input id="p-buy-link" placeholder="https://..." value="${esc(draft.buy_now_link)}" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm" />
        </div>
        <div class="flex flex-col justify-end gap-1.5">
          <label class="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer"><input id="p-feat" type="checkbox" ${draft.is_featured ? 'checked' : ''} /> Featured Bestseller</label>
          <label class="flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-xl border cursor-pointer"><input id="p-wo" type="checkbox" ${draft.is_weekly_offer ? 'checked' : ''} /> Weekly Offer</label>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Line-by-Line Product Description & Key Features <span class="font-normal text-slate-400">(Press Enter for each bullet line)</span></label>
          <textarea id="p-desc" rows="4" placeholder="Upgrade your style with premium fabric.&#10;Key Features:&#10;• Fabric: 100% Cotton Fleece&#10;• Fit: True to size athletic fit" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm">${draft.description || ''}</textarea>
        </div>
        <div>
          <label class="text-xs font-bold text-slate-700 dark:text-slate-200">Delivery & Returns Info <span class="font-normal text-slate-400">(Shown in product accordion)</span></label>
          <textarea id="p-deliv" rows="4" placeholder="Nationwide Cash on Delivery in 2-4 working days. 7-day easy size exchange." class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm">${draft.delivery_info || ''}</textarea>
        </div>
      </div>

      <!-- Product Images Gallery -->
      <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
        <div class="text-xs font-bold">1. Product Gallery Images (Max 6 images • Click any thumbnail to set as MAIN COVER)</div>
        <div class="flex flex-wrap gap-2">
          <input id="p-img-url" placeholder="Paste Image URL" class="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border bg-white dark:bg-slate-900 text-xs" />
          <button type="button" id="p-add-url-btn" class="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-semibold">Add URL</button>
          <label class="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer">Choose File<input id="p-img-file" type="file" accept="image/*" multiple class="hidden" /></label>
        </div>
        <div class="flex flex-wrap gap-2 pt-2">
          ${draft.images.map((img, i) => `
            <div class="relative cursor-pointer p-1 rounded-xl border-2 ${draft.cover === img ? 'border-emerald-500' : 'border-transparent'}" data-cover="${img}">
              <img src="${img}" class="w-16 h-16 rounded-lg object-cover" />
              ${draft.cover === img ? `<span class="absolute bottom-1 left-1 px-1 bg-emerald-600 text-white text-[9px] rounded font-bold">COVER</span>` : ''}
              <button type="button" class="p-rem-img absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px]" data-idx="${i}">×</button>
            </div>
          `).join('') || '<span class="text-xs text-slate-400">No images uploaded yet.</span>'}
        </div>
      </div>

      <!-- Color Circles & Linked Color Photo -->
      <div class="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200/70 dark:border-indigo-900 space-y-2.5">
        <div class="text-xs font-bold text-indigo-800 dark:text-indigo-300">2. Color Swatch Circles & Linked Color Image (When customer clicks a color circle, that exact photo opens!)</div>
        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
          <div class="sm:col-span-3">
            <input id="p-col-name" placeholder="Color Name (e.g. Navy Blue)" class="w-full px-3 py-1.5 rounded-lg border bg-white dark:bg-slate-900 text-xs" />
          </div>
          <div class="sm:col-span-2 flex items-center gap-2">
            <input id="p-col-hex" type="color" value="#1e3a8a" class="w-10 h-8 rounded cursor-pointer border" title="Pick Color Circle Shade" />
            <span class="text-[11px] text-slate-500">Circle Color</span>
          </div>
          <div class="sm:col-span-5 flex gap-1">
            <input id="p-col-img" placeholder="Image URL for this color" class="flex-1 px-3 py-1.5 rounded-lg border bg-white dark:bg-slate-900 text-xs" />
            <label class="px-2.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer shrink-0">File<input id="p-col-file" type="file" accept="image/*" class="hidden" /></label>
          </div>
          <div class="sm:col-span-2">
            <button type="button" id="p-add-col-btn" class="w-full py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold">+ Add Color</button>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 pt-1">
          ${draft.colors.map((cv, ci) => `
            <div class="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border text-xs shadow-sm">
              <span class="w-5 h-5 rounded-full border border-slate-300 shrink-0" style="background:${cv.hex}"></span>
              <span class="font-bold">${cv.name}</span>
              ${cv.image ? `<img src="${cv.image}" class="w-7 h-7 rounded object-cover border" />` : ''}
              <button type="button" class="p-rem-col text-rose-600 font-extrabold px-1" data-cidx="${ci}">×</button>
            </div>
          `).join('') || '<span class="text-xs text-slate-400">Optional: Add colors above so circular swatches appear on product cards & product page.</span>'}
        </div>
      </div>

      <div class="flex gap-2">
        <button type="submit" class="px-6 py-2.5 rounded-xl text-white font-bold text-sm shadow" style="background:var(--primary)">${editObj ? 'Update Product' : 'Save & Publish Product'}</button>
        ${editObj ? `<button type="button" id="p-cancel-edit" class="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-sm font-bold">Cancel Edit</button>` : ''}
      </div>
    </form>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">${prods.map(p => `<div class="p-3 rounded-xl bg-white dark:bg-slate-900 border flex items-center gap-3"><img src="${p.cover_image || ''}" class="w-16 h-16 rounded-xl object-cover bg-slate-100 shrink-0" /><div class="flex-1 min-w-0"><div class="font-bold text-sm truncate">${p.name}</div><div class="text-xs text-slate-500">Sale: ${formatPrice(p.sale_price, state.db.settings)} • Stock: <b>${p.quantity}</b> • Sold: ${p.sold_count || 0}</div><div class="flex flex-wrap gap-1.5 mt-2"><button class="p-share-btn px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[11px] font-semibold" data-id="${p.id}">🔗 Share</button><button class="p-edit-btn px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold" data-id="${p.id}">Edit</button><button class="p-del-btn px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[11px] font-semibold" data-id="${p.id}">Delete</button></div></div></div>`).join('')}</div>
  `;

  // Save typed input live into draft on every keystroke/change so switching tabs never loses anything!
  el.querySelectorAll('#form-prod input, #form-prod select, #form-prod textarea').forEach(inp => {
    inp.addEventListener('input', captureProdDomIntoDraft);
    inp.addEventListener('change', captureProdDomIntoDraft);
  });

  // Cascading Category Dropdowns (L1 -> L2 -> L3)
  const c1Sel = document.getElementById('p-c1');
  const c2Sel = document.getElementById('p-c2');
  const c3Sel = document.getElementById('p-c3');
  const populateL2 = (selectedL2 = '') => {
    const pid = c1Sel.value;
    const list2 = cats.filter(c => c.level === 2 && (!pid || c.parent_id === pid));
    c2Sel.innerHTML = `<option value="">Select Subcategory (L2)</option>` + list2.map(c => `<option value="${c.id}" ${selectedL2 === c.id ? 'selected' : ''}>${c.name}</option>`).join('');
    populateL3(draft.cat_level3 || '');
  };
  const populateL3 = (selectedL3 = '') => {
    const pid = c2Sel.value;
    const list3 = cats.filter(c => c.level === 3 && (!pid || c.parent_id === pid));
    c3Sel.innerHTML = `<option value="">Select 3rd Level (L3)</option>` + list3.map(c => `<option value="${c.id}" ${selectedL3 === c.id ? 'selected' : ''}>${c.name}</option>`).join('');
  };
  c1Sel.addEventListener('change', () => { captureProdDomIntoDraft(); populateL2(); });
  c2Sel.addEventListener('change', () => { captureProdDomIntoDraft(); populateL3(); });
  populateL2(draft.cat_level2 || '');

  document.getElementById('p-add-url-btn').addEventListener('click', () => {
    captureProdDomIntoDraft();
    const u = document.getElementById('p-img-url').value.trim();
    if (!u || draft.images.length >= 6) return;
    draft.images.push(u);
    if (!draft.cover) draft.cover = u;
    renderAdminTab();
  });
  document.getElementById('p-img-file').addEventListener('change', async (e) => {
    captureProdDomIntoDraft();
    for (const f of e.target.files) {
      if (draft.images.length >= 6) break;
      const u = await processImageFile(f, 1080);
      draft.images.push(u);
      if (!draft.cover) draft.cover = u;
    }
    renderAdminTab();
  });
  document.getElementById('p-col-file').addEventListener('change', async (e) => {
    if (e.target.files[0]) {
      document.getElementById('p-col-img').value = await processImageFile(e.target.files[0], 1080);
    }
  });
  document.getElementById('p-add-col-btn').addEventListener('click', () => {
    captureProdDomIntoDraft();
    const cname = document.getElementById('p-col-name').value.trim();
    const chex = document.getElementById('p-col-hex').value;
    const cimg = document.getElementById('p-col-img').value.trim() || draft.cover || draft.images[0] || '';
    if (!cname) { showToast('Enter a color name first', 'error'); return; }
    draft.colors.push({ name: cname, hex: chex, image: cimg });
    if (cimg && !draft.images.includes(cimg) && draft.images.length < 6) {
      draft.images.push(cimg);
      if (!draft.cover) draft.cover = cimg;
    }
    renderAdminTab();
  });
  el.querySelectorAll('.p-rem-col').forEach(b => b.addEventListener('click', () => {
    captureProdDomIntoDraft();
    draft.colors.splice(Number(b.dataset.cidx), 1);
    renderAdminTab();
  }));
  el.querySelectorAll('[data-cover]').forEach(d => d.addEventListener('click', (e) => {
    if (!e.target.closest('.p-rem-img')) {
      captureProdDomIntoDraft();
      draft.cover = d.dataset.cover;
      renderAdminTab();
    }
  }));
  el.querySelectorAll('.p-rem-img').forEach(b => b.addEventListener('click', () => {
    captureProdDomIntoDraft();
    draft.images.splice(Number(b.dataset.idx), 1);
    if (!draft.images.includes(draft.cover)) draft.cover = draft.images[0] || '';
    renderAdminTab();
  }));
  document.getElementById('btn-clear-prod-draft').addEventListener('click', () => {
    editingProdId = null;
    prodFormDraft = null;
    renderAdminTab();
    showToast('Product form cleared', 'info');
  });
  document.getElementById('p-cancel-edit')?.addEventListener('click', () => {
    editingProdId = null;
    prodFormDraft = null;
    renderAdminTab();
  });
  document.getElementById('p-sizes-enable')?.addEventListener('change', (ev) => {
    const inp = document.getElementById('p-sizes');
    const on = ev.target.checked;
    prodFormDraft.sizes_enabled = on;
    if (inp) {
      inp.disabled = !on;
      if (on && !inp.value.trim()) { inp.value = 'S, M, L, XL'; prodFormDraft.sizes = inp.value; }
      if (on) inp.focus();
    }
  });
  document.getElementById('btn-del-all-prods').addEventListener('click', () => { if (!confirm('Delete ALL products?')) return; const p = dbClient.deleteAllProducts(); applyLiveDB(dbClient.getLocal()); adminAlerts.speakAction('All products deleted'); showToast('All products deleted!', 'info'); p.catch(() => {}); });
  document.getElementById('form-prod').addEventListener('submit', async (e) => {
    e.preventDefault();
    captureProdDomIntoDraft();
    await dbClient.saveProduct({
      id: editingProdId,
      name: draft.name.trim(),
      actual_price: Number(draft.actual_price),
      sale_price: Number(draft.sale_price),
      cat_level1: draft.cat_level1 || null,
      cat_level2: draft.cat_level2 || null,
      cat_level3: draft.cat_level3 || null,
      quantity: Number(draft.quantity),
      rating: Number(draft.rating),
      sizes_enabled: Boolean(draft.sizes_enabled),
      sizes: draft.sizes_enabled ? draft.sizes : [],
      delivery_info: draft.delivery_info.trim(),
      buy_now_link: draft.buy_now_link.trim(),
      is_featured: Boolean(draft.is_featured),
      is_weekly_offer: Boolean(draft.is_weekly_offer),
      description: draft.description.trim(),
      cover_image: draft.cover || draft.images[0] || '',
      images: draft.images,
      color_variants: draft.colors
    });
    adminAlerts.speakAction(editingProdId ? 'Product updated successfully' : 'Product added successfully');
    editingProdId = null;
    prodFormDraft = null;
    showToast('Product saved!', 'success');
    applyLiveDB(dbClient.getLocal());
  });
  el.querySelectorAll('.p-share-btn').forEach(b => b.addEventListener('click', () => shareProductLink(b.dataset.id)));
  el.querySelectorAll('.p-edit-btn').forEach(b => b.addEventListener('click', () => {
    editingProdId = b.dataset.id;
    prodFormDraft = null;
    renderAdminTab();
  }));
  el.querySelectorAll('.p-del-btn').forEach(b => b.addEventListener('click', () => { const p = dbClient.deleteProduct(b.dataset.id); applyLiveDB(dbClient.getLocal()); adminAlerts.speakAction('Product deleted'); showToast('Product deleted!', 'info'); p.catch(() => {}); }));
}

function renderFeaturedTab(el) {
  let feat = (state.db.products || []).filter(p => p.is_featured);
  const order = [...(state.db.settings.featured_order || [])];
  feat.sort((a, b) => (order.indexOf(a.id) === -1 ? 999 : order.indexOf(a.id)) - (order.indexOf(b.id) === -1 ? 999 : order.indexOf(b.id)));
  const ids = feat.map(p => p.id);

  el.innerHTML = `
    <h2 class="font-heading text-2xl font-bold mb-2">Featured Products (Order)</h2>
    <p class="text-xs text-slate-500 mb-4">Use ↑ ↓ to change storefront display order, then click Save Featured Order.</p>
    <div class="space-y-2.5 max-w-2xl mb-4">
      ${feat.map((p, idx) => `<div class="p-3 rounded-2xl bg-white dark:bg-slate-900 border flex items-center justify-between gap-3"><div class="flex items-center gap-3"><img src="${p.cover_image}" class="w-12 h-12 rounded-xl object-cover" /><span class="font-bold text-sm">${p.name}</span></div><div class="flex gap-1.5"><button class="f-up px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button><button class="f-dn px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold" data-idx="${idx}" ${idx === feat.length - 1 ? 'disabled' : ''}>↓</button><button class="f-un px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-700 text-xs font-bold" data-id="${p.id}">Unfeature</button></div></div>`).join('') || '<p class="text-sm text-slate-400">No featured products.</p>'}
    </div>
    <button id="btn-save-feat-order" class="px-5 py-2.5 rounded-xl text-white font-bold text-sm" style="background:var(--primary)">Save Featured Order</button>
  `;
  el.querySelectorAll('.f-up').forEach(b => b.addEventListener('click', async () => { const i = Number(b.dataset.idx); [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]]; await dbClient.updateSettings({ featured_order: ids }); renderAdminTab(); }));
  el.querySelectorAll('.f-dn').forEach(b => b.addEventListener('click', async () => { const i = Number(b.dataset.idx); [ids[i + 1], ids[i]] = [ids[i], ids[i + 1]]; await dbClient.updateSettings({ featured_order: ids }); renderAdminTab(); }));
  el.querySelectorAll('.f-un').forEach(b => b.addEventListener('click', async () => { const p = feat.find(x => x.id === b.dataset.id); if (p) { await dbClient.saveProduct({ ...p, is_featured: false }); adminAlerts.speakAction('Product unfeatured'); await reloadApp(); } }));
  document.getElementById('btn-save-feat-order').addEventListener('click', async () => { await dbClient.updateSettings({ featured_order: ids }); adminAlerts.speakAction('Featured order saved'); showToast('Featured order saved!', 'success'); await reloadApp(); });
}

function renderUnfeaturedTab(el) {
  const prods = (state.db.products || []).filter(p => !p.is_featured);
  el.innerHTML = `
    <h2 class="font-heading text-2xl font-bold mb-2">Unfeatured Products (${prods.length})</h2>
    <p class="text-xs text-slate-500 mb-4">Reorder unfeatured catalog products (Move ↑ / ↓) or promote any product to Featured.</p>
    <div class="space-y-2.5">${prods.map((p, idx) => `
      <div class="p-3 rounded-2xl bg-white dark:bg-slate-900 border flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <span class="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center justify-center">${idx + 1}</span>
          <img src="${p.cover_image}" class="w-11 h-11 rounded-xl object-cover" />
          <div>
            <div class="font-bold text-sm">${p.name}</div>
            <div class="text-xs text-slate-500">${formatPrice(p.sale_price, state.db.settings)} • Stock: ${p.quantity}</div>
          </div>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" class="uf-up px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
          <button type="button" class="uf-dn px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold" data-idx="${idx}" ${idx === prods.length - 1 ? 'disabled' : ''}>↓</button>
          <button type="button" class="uf-promote px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-bold" data-id="${p.id}">★ Feature</button>
        </div>
      </div>
    `).join('') || '<p class="text-xs text-slate-400">All products are currently featured.</p>'}</div>
  `;
  const swapOrder = async (i, j) => {
    if (j < 0 || j >= prods.length) return;
    const a = prods[i], b = prods[j];
    const tA = a.created_at || new Date().toISOString();
    const tB = b.created_at || new Date(Date.now() - 1000).toISOString();
    await Promise.all([
      dbClient.saveProduct({ ...a, created_at: tB }),
      dbClient.saveProduct({ ...b, created_at: tA })
    ]);
    adminAlerts.speakAction('Unfeatured product order updated');
    showToast('Product order updated!', 'success');
    await reloadApp();
  };
  el.querySelectorAll('.uf-up').forEach(b => b.addEventListener('click', () => swapOrder(Number(b.dataset.idx), Number(b.dataset.idx) - 1)));
  el.querySelectorAll('.uf-dn').forEach(b => b.addEventListener('click', () => swapOrder(Number(b.dataset.idx), Number(b.dataset.idx) + 1)));
  el.querySelectorAll('.uf-promote').forEach(b => b.addEventListener('click', async () => {
    const p = prods.find(x => x.id === b.dataset.id);
    if (!p) return;
    await dbClient.saveProduct({ ...p, is_featured: true });
    adminAlerts.speakAction('Product promoted to featured');
    showToast('Moved to Featured!', 'success');
    await reloadApp();
  }));
}

function getStatusClass(st) {
  const v = String(st || 'Pending').toLowerCase();
  if (v === 'delivered') return 'st-delivered';
  if (v === 'confirmed') return 'st-confirmed';
  if (v === 'on the way') return 'st-way';
  if (v === 'returned' || v === 'cancelled') return 'st-returned';
  return 'st-pending';
}

function parseItemMeta(item) {
  let color = item.color || '';
  let size = item.size || '';
  const nm = String(item.name || '');
  if (!color && !size) {
    const m = nm.match(/\(([^)]+)\)$/);
    if (m) {
      const parts = m[1].split('/').map(x => x.trim());
      if (parts.length >= 2) { color = parts[0]; size = parts[1]; }
      else if (parts.length === 1) { size = parts[0]; }
    }
  }
  return {
    title: item.base_name || nm.replace(/\s*\([^)]+\)$/, ''),
    color: color || 'Default',
    colorHex: item.colorHex || '',
    size: size || '',
    qty: Number(item.qty || 1),
    price: Number(item.price || 0),
    image: item.image || ''
  };
}

function renderOrdersTab(el) {
  const orders = state.db.orders || []; const s = state.db.settings;
  const deliveredRev = orders.filter(o => o.status === 'Delivered').reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const deliveredCount = orders.filter(o => o.status === 'Delivered').length;
  const pendingCount = orders.filter(o => o.status === 'Pending').length;

  el.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div>
        <h2 class="font-heading text-2xl font-bold">Orders Management (${orders.length})</h2>
        <p class="text-xs text-slate-500 mt-0.5">Delivered: <b class="text-emerald-600">${deliveredCount}</b> (${formatPrice(deliveredRev, s)}) • Pending: <b class="text-amber-600">${pendingCount}</b></p>
      </div>
      <div class="flex gap-2">
        <button type="button" id="ord-refresh" class="px-3.5 py-2 rounded-xl border bg-white dark:bg-slate-900 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition">↻ Refresh</button>
        <button type="button" id="ord-del-all" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition">Delete All Orders</button>
      </div>
    </div>
    <input id="ord-search" placeholder="Search by Order ID, Customer Name, Phone or Status..." class="w-full mb-4 px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400" />
    <div class="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 uppercase text-[11px] tracking-wider">
          <tr>
            <th class="p-3.5">Order ID</th>
            <th class="p-3.5">Customer & Contact</th>
            <th class="p-3.5">Items (Color / Size / Qty)</th>
            <th class="p-3.5">Total</th>
            <th class="p-3.5">Order Status</th>
            <th class="p-3.5">Date</th>
            <th class="p-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody id="ord-tbody">${orders.map(o => {
          const parsedItems = (o.items || []).map(parseItemMeta);
          return `
          <tr class="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition ord-row" data-search="${(o.id + ' ' + o.customer_name + ' ' + o.phone1 + ' ' + o.status).toLowerCase()}">
            <td class="p-3.5">
              <div class="font-extrabold text-slate-900 dark:text-white">${o.id}</div>
              <span class="inline-block mt-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${o.order_via === 'whatsapp' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}">${o.order_via || 'web'}</span>
            </td>
            <td class="p-3.5">
              <div class="font-bold text-slate-900 dark:text-white">${o.customer_name || 'Guest'}</div>
              <div class="text-[11px] text-slate-500">${o.phone1 || '-'}${o.phone2 ? ` / ${o.phone2}` : ''}</div>
              ${o.customer_email ? `<div class="text-[10px] text-slate-400">${o.customer_email}</div>` : ''}
            </td>
            <td class="p-3.5 text-slate-600 dark:text-slate-300 max-w-[260px]">
              ${parsedItems.map(im => `<div class="truncate"><b>${im.title}</b> <span class="text-[10px] text-slate-500">(${[im.color, im.size, `Qty: ${im.qty}`].filter(Boolean).join(' • ')})</span></div>`).join('') || '-'}
            </td>
            <td class="p-3.5 font-extrabold text-sm whitespace-nowrap" style="color:var(--primary)">${formatPrice(o.total_amount, s)}</td>
            <td class="p-3.5">
              <div class="flex items-center gap-2">
                <select id="st-${o.id}" class="status-select ${getStatusClass(o.status)}">
                  ${['Pending', 'Confirmed', 'On The Way', 'Delivered', 'Returned'].map(st => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                </select>
                <button type="button" class="ord-apply px-3 py-1.5 rounded-full text-white text-[11px] font-bold shadow-sm hover:opacity-90 transition" style="background:var(--primary)" data-id="${o.id}">✓ Apply</button>
              </div>
            </td>
            <td class="p-3.5 text-slate-400 whitespace-nowrap">${new Date(o.created_at).toLocaleString()}</td>
            <td class="p-3.5 text-right whitespace-nowrap">
              <div class="inline-flex gap-1.5">
                <button type="button" class="ord-view px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition" data-id="${o.id}">Full Details</button>
                <button type="button" class="ord-del px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition" data-id="${o.id}">Delete</button>
              </div>
            </td>
          </tr>
        `; }).join('') || '<tr><td colspan="7" class="p-6 text-center text-slate-400">No orders yet.</td></tr>'}</tbody>
      </table>
    </div>
    <div id="ord-detail-box" class="mt-4"></div>
  `;

  document.getElementById('ord-search')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    el.querySelectorAll('.ord-row').forEach(r => r.style.display = r.dataset.search.includes(q) ? '' : 'none');
  });
  el.querySelectorAll('.status-select').forEach(sel => sel.addEventListener('change', () => {
    sel.className = `status-select ${getStatusClass(sel.value)}`;
  }));
  document.getElementById('ord-refresh')?.addEventListener('click', reloadApp);
  document.getElementById('ord-del-all')?.addEventListener('click', () => { if (!confirm('Delete ALL orders?')) return; const p = dbClient.deleteAllOrders(); applyLiveDB(dbClient.getLocal()); adminAlerts.speakAction('All orders deleted'); showToast('All orders deleted!', 'info'); p.catch(() => {}); });
  el.querySelectorAll('.ord-apply').forEach(b => b.addEventListener('click', async () => {
    const st = document.getElementById(`st-${b.dataset.id}`).value;
    const o = await dbClient.updateOrderStatus(b.dataset.id, st);
    if (o) await dbClient.sendNotification({ target_id: o.customer_id || o.visitor_tag, title: `Order ${o.id} Update`, message: `Your order status is now: ${st}` });
    applyLiveDB(dbClient.getLocal()); adminAlerts.speakAction(`Order status updated to ${st}`); showToast(`Order marked ${st}!`, 'success');
  }));
  el.querySelectorAll('.ord-view').forEach(b => b.addEventListener('click', () => {
    const o = orders.find(x => x.id === b.dataset.id); if (!o) return;
    const parsedItems = (o.items || []).map(parseItemMeta);
    const totalQty = parsedItems.reduce((sum, x) => sum + x.qty, 0);
    const box = document.getElementById('ord-detail-box');
    box.innerHTML = `
      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 space-y-4 text-xs shadow-md" style="border-color:var(--primary)">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b">
          <div>
            <div class="text-base font-extrabold">Order ${o.id} — <span class="px-2 py-0.5 rounded-full text-[11px] ${getStatusClass(o.status)}">${o.status}</span></div>
            <div class="text-slate-500 mt-0.5">Placed: ${new Date(o.created_at).toLocaleString()} • Channel: <b class="uppercase">${o.order_via || 'web'}</b></div>
          </div>
          <div class="text-right">
            <div class="text-xs text-slate-400">Grand Total (${totalQty} items)</div>
            <div class="text-lg font-black" style="color:var(--primary)">${formatPrice(o.total_amount, s)}</div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
          <div><div class="text-[10px] uppercase text-slate-400 font-bold">Customer</div><div class="font-bold text-sm">${o.customer_name || 'Guest'}</div><div>${o.customer_email || 'No email'}</div></div>
          <div><div class="text-[10px] uppercase text-slate-400 font-bold">Phone Numbers</div><div class="font-bold">${o.phone1 || '-'}</div>${o.phone2 ? `<div>Alt: ${o.phone2}</div>` : ''}</div>
          <div><div class="text-[10px] uppercase text-slate-400 font-bold">Delivery Address</div><div class="font-semibold">${o.address || '-'}</div>${o.note ? `<div class="text-amber-600 mt-1">Note: ${o.note}</div>` : ''}</div>
        </div>

        <div class="space-y-2">
          <div class="font-bold uppercase text-[11px] text-slate-400">Ordered Products Breakdown</div>
          <div class="divide-y rounded-xl border overflow-hidden">
            ${parsedItems.map(im => `
              <div class="p-3 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900">
                <div class="flex items-center gap-3 min-w-0">
                  ${im.image ? `<img src="${im.image}" class="w-12 h-12 rounded-xl object-cover border shrink-0" />` : ''}
                  <div class="min-w-0">
                    <div class="font-bold text-sm truncate">${im.title}</div>
                    <div class="flex flex-wrap items-center gap-2 mt-1 text-[11px]">
                      <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                        ${im.colorHex ? `<span class="w-2.5 h-2.5 rounded-full border" style="background:${im.colorHex}"></span>` : ''}
                        Color: <b>${im.color}</b>
                      </span>
                      ${im.size ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">Size: <b>${im.size}</b></span>` : ''}
                      <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">Qty: ${im.qty}</span>
                    </div>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-[11px] text-slate-400">${formatPrice(im.price, s)} × ${im.qty}</div>
                  <div class="font-extrabold text-sm">${formatPrice(im.price * im.qty, s)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="flex flex-wrap gap-2 pt-2">
          <input id="ord-custom-msg" placeholder="Send direct notification to customer..." class="flex-1 px-3 py-2 rounded-xl border bg-transparent" />
          <button type="button" id="ord-send-msg" class="px-4 py-2 rounded-xl text-white font-bold" style="background:var(--primary)">Send Alert</button>
        </div>
      </div>
    `;
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    document.getElementById('ord-send-msg')?.addEventListener('click', async () => {
      const m = document.getElementById('ord-custom-msg').value.trim(); if (!m) return;
      await dbClient.sendNotification({ target_id: o.customer_id || o.visitor_tag, title: `Order ${o.id}`, message: m });
      adminAlerts.speakAction('Notification sent to customer'); showToast('Notification sent!', 'success');
      document.getElementById('ord-custom-msg').value = '';
    });
  }));
  el.querySelectorAll('.ord-del').forEach(b => b.addEventListener('click', () => { const id = b.dataset.id; const p = dbClient.deleteOrder(id); applyLiveDB(dbClient.getLocal()); adminAlerts.speakAction('Order deleted'); showToast('Order deleted!', 'info'); p.catch(() => {}); }));
}

function renderTrafficTab(el) {
  const logs = state.db.traffic_logs || [];
  const todayStr = new Date().toDateString();
  const todayCount = logs.filter(l => new Date(l.visited_at).toDateString() === todayStr).length;
  const countries = [...new Set(logs.map(l => l.country).filter(c => c && c !== 'Unknown'))];
  const onlineNow = logs.filter(l => (Date.now() - new Date(l.visited_at).getTime()) < 300000).length;

  el.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h2 class="font-heading text-2xl font-bold">Live Traffic Analytics</h2>
      <div class="flex gap-2"><button id="tr-pdf" class="px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs font-bold">Export Traffic PDF</button><button id="tr-ref" class="px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs font-bold">Refresh</button><button id="tr-clr" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold">Clear Traffic History</button></div>
    </div>
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border"><div class="text-xs text-slate-500">Online Now</div><div class="text-xl font-extrabold text-emerald-600">${onlineNow}</div></div>
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border"><div class="text-xs text-slate-500">Today</div><div class="text-xl font-extrabold">${todayCount}</div></div>
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border"><div class="text-xs text-slate-500">Total Visitors</div><div class="text-xl font-extrabold">${logs.length}</div></div>
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border"><div class="text-xs text-slate-500">Countries</div><div class="text-xl font-extrabold">${countries.length || 1}</div></div>
    </div>
    <div class="rounded-2xl bg-white dark:bg-slate-900 border overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="bg-slate-50 dark:bg-slate-800"><tr><th class="p-3">Status</th><th class="p-3">Location & IP</th><th class="p-3">Device / Browser</th><th class="p-3">Source</th><th class="p-3">Time</th><th class="p-3">Action</th></tr></thead>
        <tbody>${logs.slice(0, 50).map((l, i) => {
          const isOnline = (Date.now() - new Date(l.visited_at).getTime()) < 300000;
          return `<tr class="border-t border-slate-100 dark:border-slate-800"><td class="p-3"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isOnline ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}">${isOnline ? 'ONLINE' : 'AWAY'}</span></td><td class="p-3"><b>${l.city || 'Unknown'}, ${l.country || 'Unknown'}</b><div class="text-[11px] text-slate-400">${l.ip_address || '0.0.0.0'}</div></td><td class="p-3">${l.device_type} • ${l.browser || 'Chrome'} • ${l.os || 'OS'}</td><td class="p-3">${l.referrer_source}</td><td class="p-3 text-slate-400">${new Date(l.visited_at).toLocaleString()}</td><td class="p-3"><button class="tr-view px-3 py-1 rounded-lg text-white text-xs font-bold" style="background:var(--primary)" data-idx="${i}">👁 View</button></td></tr>`;
        }).join('') || '<tr><td colspan="6" class="p-4 text-center text-slate-400">No traffic logs.</td></tr>'}</tbody>
      </table>
    </div>
    <div id="tr-single-modal" class="mt-4"></div>
  `;
  document.getElementById('tr-ref').addEventListener('click', reloadApp);
  document.getElementById('tr-clr').addEventListener('click', async () => { if (!confirm('Clear all traffic history?')) return; await dbClient.clearTraffic(); adminAlerts.speakAction('Traffic history cleared'); await reloadApp(); });
  document.getElementById('tr-pdf').addEventListener('click', () => {
    if (!window.jspdf) return;
    const { jsPDF } = window.jspdf; const doc = new jsPDF();
    doc.text('Live Traffic Report', 14, 15);
    logs.slice(0, 35).forEach((l, i) => doc.text(`${l.visitor_tag} | ${l.city}, ${l.country} | ${l.ip_address} | ${l.device_type}`, 14, 25 + i * 7));
    doc.save('traffic-report.pdf');
    adminAlerts.speakAction('Traffic PDF exported');
  });
  el.querySelectorAll('.tr-view').forEach(b => b.addEventListener('click', () => {
    const l = logs[Number(b.dataset.idx)]; if (!l) return;
    document.getElementById('tr-single-modal').innerHTML = `
      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-[var(--primary)] space-y-3 text-xs">
        <div class="flex justify-between font-bold text-sm"><span>Visitor: ${l.visitor_tag}</span><button onclick="this.closest('#tr-single-modal').innerHTML=''" class="text-rose-500">Close ✕</button></div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800"><div class="text-slate-400">LOCATION</div><b>${l.city}, ${l.country}</b></div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800"><div class="text-slate-400">IP ADDRESS</div><b>${l.ip_address || '0.0.0.0'}</b></div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800"><div class="text-slate-400">DEVICE / BROWSER</div><b>${l.device_type} • ${l.browser} (${l.os})</b></div>
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800"><div class="text-slate-400">REFERRER</div><b>${l.referrer_source}</b></div>
        </div>
        <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800"><b>Landing Page:</b> ${l.landing_page || '/'} • <b>Time:</b> ${new Date(l.visited_at).toLocaleString()}</div>
      </div>
    `;
  }));
}

function renderUsersTab(el) {
  const custs = state.db.customers || [];
  el.innerHTML = `
    <h2 class="font-heading text-2xl font-bold mb-4">Users Management (${custs.length})</h2>
    <input id="usr-search" placeholder="Search users..." class="w-full mb-4 px-4 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-sm" />
    <div class="rounded-2xl bg-white dark:bg-slate-900 border overflow-x-auto">
      <table class="w-full text-left text-xs">
        <thead class="bg-slate-50 dark:bg-slate-800"><tr><th class="p-3">Name</th><th class="p-3">Email</th><th class="p-3">Phone</th><th class="p-3">Role</th><th class="p-3">Status</th><th class="p-3">Actions</th></tr></thead>
        <tbody>${custs.map(c => `
          <tr class="border-t border-slate-100 dark:border-slate-800 usr-row" data-search="${(c.name + c.email + c.phone).toLowerCase()}">
            <td class="p-3 font-bold">${c.name}</td><td class="p-3">${c.email}</td><td class="p-3">${c.phone || '-'}</td>
            <td class="p-3"><span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold uppercase">${c.role || 'CUSTOMER'}</span></td>
            <td class="p-3"><span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold">${c.status || 'ACTIVE'}</span></td>
            <td class="p-3 flex flex-wrap gap-1.5"><button class="u-view px-2.5 py-1 rounded border" data-id="${c.id}">View</button><button class="u-reset px-2.5 py-1 rounded text-white font-bold" style="background:var(--primary)" data-id="${c.id}">Reset PW</button><button class="u-del px-2.5 py-1 rounded bg-rose-600 text-white font-bold" data-id="${c.id}">Delete</button></td>
          </tr>
        `).join('') || '<tr><td colspan="6" class="p-4 text-center text-slate-400">No users yet.</td></tr>'}</tbody>
      </table>
    </div>
  `;
  document.getElementById('usr-search').addEventListener('input', (e) => { const q = e.target.value.toLowerCase(); el.querySelectorAll('.usr-row').forEach(r => r.style.display = r.dataset.search.includes(q) ? '' : 'none'); });
  el.querySelectorAll('.u-view').forEach(b => b.addEventListener('click', () => { const c = custs.find(x => x.id === b.dataset.id); if (c) alert(`Name: ${c.name}\nEmail: ${c.email}\nPassword: ${c.password_hash}\nTotal Spend: ${c.total_spend}`); }));
  el.querySelectorAll('.u-reset').forEach(b => b.addEventListener('click', async () => { const c = custs.find(x => x.id === b.dataset.id); const np = prompt('Enter new password for ' + c.name); if (!np) return; await dbClient.saveCustomer({ ...c, password_hash: np }); adminAlerts.speakAction('User password updated'); showToast('Password updated!', 'success'); await reloadApp(); }));
  el.querySelectorAll('.u-del').forEach(b => b.addEventListener('click', async () => { if (!confirm('Delete user?')) return; await dbClient.deleteCustomer(b.dataset.id); adminAlerts.speakAction('User deleted'); await reloadApp(); }));
}

function renderChatTab(el) {
  const msgs = state.db.chat_messages || [];
  const sessions = [...new Set([...msgs.map(m => m.session_id), ...(state.db.traffic_logs || []).map(t => t.visitor_tag)])];
  if (!activeChatSession && sessions.length) activeChatSession = sessions[0];
  const currentMsgs = msgs.filter(m => m.session_id === activeChatSession);
  el.innerHTML = `
    <h2 class="font-heading text-2xl font-bold mb-4">Live Chat Support Inbox</h2>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 h-[520px]">
      <div class="rounded-2xl bg-white dark:bg-slate-900 border p-3 overflow-y-auto space-y-1.5"><div class="text-xs font-bold uppercase text-slate-400 mb-2">Customers & Visitors</div>${sessions.map(sid => `<button class="chat-sess-btn w-full text-left px-3 py-2 rounded-xl text-xs font-semibold ${activeChatSession === sid ? 'text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}" style="${activeChatSession === sid ? 'background:var(--primary)' : ''}" data-sid="${sid}">${sid}</button>`).join('')}</div>
      <div class="md:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border flex flex-col overflow-hidden"><div class="p-3 border-b font-bold text-sm">Chatting with: ${activeChatSession || 'None'}</div><div class="flex-1 overflow-y-auto p-4 space-y-2.5 bg-slate-50 dark:bg-slate-950">${currentMsgs.map(m => `<div class="flex flex-col ${m.sender_role === 'admin' ? 'items-end' : 'items-start'}"><span class="text-[10px] text-slate-400">${m.sender_name}</span><div class="max-w-[75%] px-3 py-2 rounded-xl text-xs ${m.sender_role === 'admin' ? 'text-white' : 'bg-white dark:bg-slate-800 border'}" style="${m.sender_role === 'admin' ? 'background:var(--primary)' : ''}">${m.image_url ? `<img src="${m.image_url}" class="w-40 rounded-lg mb-1" />` : ''}${m.message || ''}</div></div>`).join('')}</div><div class="p-3 border-t flex items-center gap-2"><label class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"><i data-lucide="image" class="w-4 h-4"></i><input id="adm-chat-file" type="file" accept="image/*" class="hidden" /></label><input id="adm-chat-input" placeholder="Reply..." class="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm" /><button id="adm-chat-send" class="px-4 py-2 rounded-xl text-white text-sm font-semibold" style="background:var(--primary)">Send</button></div></div>
    </div>
  `;
  el.querySelectorAll('.chat-sess-btn').forEach(b => b.addEventListener('click', () => { activeChatSession = b.dataset.sid; renderAdminTab(); }));
  document.getElementById('adm-chat-file').addEventListener('change', async (e) => { if (e.target.files[0]) { adminChatImg = await processImageFile(e.target.files[0], 1080); showToast('Image attached', 'info'); } });
  const sendAdminChat = async () => {
    const inp = document.getElementById('adm-chat-input');
    const txt = (inp?.value || '').trim();
    if (!activeChatSession || (!txt && !adminChatImg)) return;
    if (inp) inp.value = '';
    await dbClient.sendChatMessage({ session_id: activeChatSession, sender_role: 'admin', sender_name: 'Admin Support', message: txt, image_url: adminChatImg });
    adminChatImg = '';
    applyLiveDB(dbClient.getLocal());
    adminAlerts.speakAction('Reply sent');
  };
  document.getElementById('adm-chat-send')?.addEventListener('click', sendAdminChat);
  document.getElementById('adm-chat-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAdminChat(); }
  });
}

function renderReviewsTab(el) {
  const prods = state.db.products || []; const revs = state.db.reviews || [];
  el.innerHTML = `
    <h2 class="font-heading text-2xl font-bold mb-4">Reviews Manager</h2>
    <form id="form-adm-rev" class="p-5 rounded-2xl bg-white dark:bg-slate-900 border grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
      <select id="ar-prod" required class="px-3 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-sm">${prods.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}</select>
      <input id="ar-name" required placeholder="Reviewer Name" class="px-3 py-2.5 rounded-xl border bg-transparent text-sm" />
      <select id="ar-stars" class="px-3 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-sm"><option value="5">★★★★★ (5 Stars)</option><option value="4">★★★★ (4 Stars)</option><option value="3">★★★ (3 Stars)</option><option value="2">★★ (2 Stars)</option><option value="1">★ (1 Star)</option></select>
      <div class="flex gap-2 items-center"><input id="ar-img" placeholder="Review Image URL" class="flex-1 px-3 py-2.5 rounded-xl border bg-transparent text-xs" /><label class="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer shrink-0">Choose File<input id="ar-file" type="file" accept="image/*" class="hidden" /></label></div>
      <textarea id="ar-msg" required rows="2" placeholder="Write review message..." class="sm:col-span-2 px-3 py-2.5 rounded-xl border bg-transparent text-sm"></textarea>
      <button type="submit" class="sm:col-span-2 py-2.5 rounded-xl text-white font-bold text-sm" style="background:var(--primary)">Publish Review</button>
    </form>
    <div class="space-y-2">${revs.map(r => `<div class="p-3 rounded-xl bg-white dark:bg-slate-900 border text-xs flex justify-between"><div><b>${r.reviewer_name}</b> (${'★'.repeat(r.rating)}): ${r.message}</div>${r.image_url ? `<img src="${r.image_url}" class="w-10 h-10 rounded object-cover" />` : ''}</div>`).join('')}</div>
  `;
  document.getElementById('ar-file').addEventListener('change', async (e) => { if (e.target.files[0]) { document.getElementById('ar-img').value = await processImageFile(e.target.files[0], 1080); showToast('Image selected!', 'success'); } });
  document.getElementById('form-adm-rev').addEventListener('submit', async (e) => { e.preventDefault(); await dbClient.saveReview({ product_id: document.getElementById('ar-prod').value, reviewer_name: document.getElementById('ar-name').value.trim(), rating: document.getElementById('ar-stars').value, message: document.getElementById('ar-msg').value.trim(), image_url: document.getElementById('ar-img').value.trim(), is_admin_review: true }); adminAlerts.speakAction('Review published successfully'); showToast('Review published!', 'success'); await reloadApp(); });
}

function renderBannersTab(el) {
  const s = state.db.settings;
  const slides = [...(s.hero_slides || [])];
  const sales = [...(s.sale_banners || (s.sale_banner?.title ? [s.sale_banner] : []))];
  const ab = s.announcement_bar || {}; const wo = s.weekly_offer || {}; const hs = s.hero_settings || {};
  const editHero = (editingHeroIdx !== null && slides[editingHeroIdx]) ? slides[editingHeroIdx] : null;
  const editSale = (editingSaleIdx !== null && sales[editingSaleIdx]) ? sales[editingSaleIdx] : null;
  const esc = (v) => String(v ?? '').replace(/"/g, '&quot;');

  el.innerHTML = `
    <h2 class="font-heading text-2xl font-bold mb-4">Announcement, Weekly Offer, Multi-Hero & Multi-Sale Banners</h2>
    <div class="space-y-5">
      <form id="form-ann-bar" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-3">
        <div class="flex justify-between"><h3 class="font-bold text-sm">Top Announcement Bar</h3><label class="text-xs font-bold"><input id="ab-en" type="checkbox" ${ab.enabled !== false ? 'checked' : ''} /> Enabled</label></div>
        <input id="ab-txt" value="${esc(ab.text)}" class="w-full px-3 py-2 rounded-xl border bg-transparent text-sm" />
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs"><div>BG<input id="ab-bg" type="color" value="${ab.bg_color || '#0f766e'}" class="w-full h-9 rounded mt-1" /></div><div>Text<input id="ab-fg" type="color" value="${ab.text_color || '#ffffff'}" class="w-full h-9 rounded mt-1" /></div><div>Opacity<input id="ab-op" type="range" min="0.2" max="1" step="0.05" value="${ab.opacity ?? 1}" class="w-full mt-2" /></div><div>Speed (sec)<input id="ab-spd" type="number" min="6" max="60" value="${ab.speed || 22}" class="w-full px-2 py-1.5 rounded border mt-1 bg-transparent" /></div></div>
        <button type="submit" class="px-5 py-2 rounded-xl text-white font-bold text-xs" style="background:var(--primary)">Save Announcement</button>
      </form>

      <form id="form-wo-edit" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-3">
        <div class="flex justify-between"><h3 class="font-bold text-sm">Weekly Offer Timer</h3><label class="text-xs font-bold"><input id="wo-en" type="checkbox" ${wo.enabled !== false ? 'checked' : ''} /> Enabled</label></div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3"><input id="wo-title" value="${esc(wo.title || 'WEEKLY OFFER')}" class="px-3 py-2 rounded-xl border bg-transparent text-sm" /><input id="wo-end" type="datetime-local" value="${(wo.end_time || '2026-12-31T23:59').slice(0, 16)}" class="px-3 py-2 rounded-xl border bg-transparent text-sm" /><input id="wo-sub" value="${esc(wo.subtitle || 'Or Till The Stock Last')}" class="px-3 py-2 rounded-xl border bg-transparent text-sm" /></div>
        <button type="submit" class="px-5 py-2 rounded-xl text-white font-bold text-xs" style="background:var(--primary)">Save Weekly Offer</button>
      </form>

      <!-- Multi Hero Banners (Add, Edit/Update & Delete) -->
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-3">
        <div class="flex flex-wrap justify-between items-center gap-2"><h3 class="font-bold text-sm">Hero Banners (${slides.length}) ${editHero ? '— Editing Slide' : ''}</h3><div class="flex items-center gap-2 text-xs">Interval (s): <input id="hs-int" type="number" min="2" max="30" value="${hs.interval_sec || 5}" class="w-16 px-2 py-1 rounded border bg-transparent" /><button type="button" id="hs-int-save" class="px-3 py-1 rounded bg-slate-200 dark:bg-slate-800 font-bold">Save</button></div></div>
        <form id="form-add-hero" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input id="hs-title" required placeholder="Hero Title" value="${esc(editHero?.title)}" class="px-3 py-2 rounded-xl border bg-transparent text-xs" />
          <input id="hs-sub" placeholder="Subtitle" value="${esc(editHero?.subtitle)}" class="px-3 py-2 rounded-xl border bg-transparent text-xs" />
          <div class="flex gap-1"><input id="hs-img" required placeholder="Hero Image URL" value="${esc(editHero?.image)}" class="flex-1 px-3 py-2 rounded-xl border bg-transparent text-xs" /><label class="px-3 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer shrink-0">Choose File<input id="hs-file" type="file" accept="image/*" class="hidden" /></label></div>
          <div class="flex gap-2">
            <button type="submit" class="flex-1 py-2 rounded-xl text-white font-bold text-xs" style="background:var(--primary)">${editHero ? 'Update Hero Banner' : '+ Add Hero Banner'}</button>
            ${editHero ? `<button type="button" id="hs-cancel-edit" class="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">Cancel</button>` : ''}
          </div>
        </form>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${slides.map((sl, i) => `<div class="p-2 rounded-xl border flex items-center justify-between gap-2 text-xs"><div class="flex items-center gap-2 min-w-0"><img src="${sl.image}" class="w-14 h-10 rounded object-cover shrink-0" /><span class="font-bold truncate">${sl.title}</span></div><div class="flex gap-1.5 shrink-0"><button type="button" class="hs-edit px-2 py-1 rounded bg-amber-100 text-amber-800 font-bold" data-idx="${i}">Edit</button><button type="button" class="hs-del px-2 py-1 rounded bg-rose-100 text-rose-700 font-bold" data-idx="${i}">Del</button></div></div>`).join('')}</div>
      </div>

      <!-- Multi Sale Banners (Add, Edit/Update & Delete) -->
      <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-3">
        <h3 class="font-bold text-sm">Sale Banners (${sales.length}) ${editSale ? '— Editing Sale Banner' : ''}</h3>
        <form id="form-add-sale" class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input id="sb-title" required placeholder="Sale Banner Title" value="${esc(editSale?.title)}" class="px-3 py-2 rounded-xl border bg-transparent text-xs" />
          <input id="sb-sub" placeholder="Sale Subtitle" value="${esc(editSale?.subtitle)}" class="px-3 py-2 rounded-xl border bg-transparent text-xs" />
          <div class="flex gap-1"><input id="sb-img" placeholder="Sale Image URL" value="${esc(editSale?.image)}" class="flex-1 px-3 py-2 rounded-xl border bg-transparent text-xs" /><label class="px-3 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer shrink-0">Choose File<input id="sb-file" type="file" accept="image/*" class="hidden" /></label></div>
          <div class="flex gap-2">
            <button type="submit" class="flex-1 py-2 rounded-xl text-white font-bold text-xs" style="background:var(--primary)">${editSale ? 'Update Sale Banner' : '+ Add Sale Banner'}</button>
            ${editSale ? `<button type="button" id="sb-cancel-edit" class="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">Cancel</button>` : ''}
          </div>
        </form>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${sales.map((sb, i) => `<div class="p-2 rounded-xl border flex items-center justify-between gap-2 text-xs"><div class="flex items-center gap-2 min-w-0">${sb.image ? `<img src="${sb.image}" class="w-14 h-10 rounded object-cover shrink-0" />` : ''}<span class="font-bold truncate">${sb.title}</span></div><div class="flex gap-1.5 shrink-0"><button type="button" class="sb-edit px-2 py-1 rounded bg-amber-100 text-amber-800 font-bold" data-idx="${i}">Edit</button><button type="button" class="sb-del px-2 py-1 rounded bg-rose-100 text-rose-700 font-bold" data-idx="${i}">Del</button></div></div>`).join('')}</div>
      </div>
    </div>
  `;

  document.getElementById('form-ann-bar').addEventListener('submit', async (e) => { e.preventDefault(); await dbClient.updateSettings({ announcement_bar: { enabled: document.getElementById('ab-en').checked, text: document.getElementById('ab-txt').value, bg_color: document.getElementById('ab-bg').value, text_color: document.getElementById('ab-fg').value, opacity: Number(document.getElementById('ab-op').value), speed: Number(document.getElementById('ab-spd').value || 22) } }); adminAlerts.speakAction('Announcement bar updated'); showToast('Announcement saved!', 'success'); await reloadApp(); });
  document.getElementById('form-wo-edit').addEventListener('submit', async (e) => { e.preventDefault(); await dbClient.updateSettings({ weekly_offer: { enabled: document.getElementById('wo-en').checked, title: document.getElementById('wo-title').value, end_time: document.getElementById('wo-end').value, subtitle: document.getElementById('wo-sub').value } }); adminAlerts.speakAction('Weekly offer updated'); showToast('Weekly offer saved!', 'success'); await reloadApp(); });
  document.getElementById('hs-file').addEventListener('change', async (e) => { if (e.target.files[0]) document.getElementById('hs-img').value = await processImageFile(e.target.files[0], 1080); });
  document.getElementById('sb-file').addEventListener('change', async (e) => { if (e.target.files[0]) document.getElementById('sb-img').value = await processImageFile(e.target.files[0], 1080); });
  document.getElementById('hs-int-save').addEventListener('click', async () => { await dbClient.updateSettings({ hero_settings: { ...hs, interval_sec: Number(document.getElementById('hs-int').value || 5) } }); adminAlerts.speakAction('Hero timing saved'); showToast('Hero timing saved!', 'success'); await reloadApp(); });
  document.getElementById('hs-cancel-edit')?.addEventListener('click', () => { editingHeroIdx = null; renderAdminTab(); });
  document.getElementById('sb-cancel-edit')?.addEventListener('click', () => { editingSaleIdx = null; renderAdminTab(); });
  document.getElementById('form-add-hero').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nextSlide = { title: document.getElementById('hs-title').value, subtitle: document.getElementById('hs-sub').value, cta: 'Shop Now', image: document.getElementById('hs-img').value };
    if (editingHeroIdx !== null && slides[editingHeroIdx]) slides[editingHeroIdx] = nextSlide; else slides.push(nextSlide);
    editingHeroIdx = null;
    await dbClient.updateSettings({ hero_slides: slides });
    applyLiveDB(dbClient.getLocal()); adminAlerts.speakAction('Hero banner saved'); showToast('Hero banner saved live!', 'success');
  });
  el.querySelectorAll('.hs-edit').forEach(b => b.addEventListener('click', () => { editingHeroIdx = Number(b.dataset.idx); renderAdminTab(); }));
  el.querySelectorAll('.hs-del').forEach(b => b.addEventListener('click', () => { slides.splice(Number(b.dataset.idx), 1); editingHeroIdx = null; applyLiveSettings({ hero_slides: slides }); dbClient.updateSettings({ hero_slides: slides }); adminAlerts.speakAction('Hero banner removed'); showToast('Hero banner deleted', 'info'); }));
  document.getElementById('form-add-sale').addEventListener('submit', async (e) => {
    e.preventDefault();
    const nextSale = { title: document.getElementById('sb-title').value, subtitle: document.getElementById('sb-sub').value, badge: 'SALE', cta: 'Shop Deal', image: document.getElementById('sb-img').value };
    if (editingSaleIdx !== null && sales[editingSaleIdx]) sales[editingSaleIdx] = nextSale; else sales.push(nextSale);
    editingSaleIdx = null;
    await dbClient.updateSettings({ sale_banners: sales });
    applyLiveDB(dbClient.getLocal()); adminAlerts.speakAction('Sale banner saved'); showToast('Sale banner saved live!', 'success');
  });
  el.querySelectorAll('.sb-edit').forEach(b => b.addEventListener('click', () => { editingSaleIdx = Number(b.dataset.idx); renderAdminTab(); }));
  el.querySelectorAll('.sb-del').forEach(b => b.addEventListener('click', () => { sales.splice(Number(b.dataset.idx), 1); editingSaleIdx = null; applyLiveSettings({ sale_banners: sales }); dbClient.updateSettings({ sale_banners: sales }); adminAlerts.speakAction('Sale banner removed'); showToast('Sale banner deleted', 'info'); }));
}

function renderPartnersTab(el) {
  const s = state.db.settings;
  const deals = [...(s.partner_deals || [])];
  const editObj = (editingPartnerIdx !== null && deals[editingPartnerIdx]) ? deals[editingPartnerIdx] : null;

  el.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <h2 class="font-heading text-2xl font-bold">Partner Deals / Partner Products (${deals.length})</h2>
      ${deals.length ? `<button id="btn-del-all-partners" class="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold">Delete All Partner Deals</button>` : ''}
    </div>
    <form id="form-partner-deal" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-3 mb-6 max-w-3xl">
      <div class="font-bold text-sm">${editObj ? `Edit Partner Deal: ${editObj.name}` : '+ Add New Partner Deal'}</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input id="pd-name" required placeholder="Partner / Brand Name (e.g. Nike Official)" value="${editObj?.name || ''}" class="px-3 py-2 rounded-xl border bg-transparent text-sm" />
        <input id="pd-offer" required placeholder="Offer / Tagline (e.g. Up to 25% Off Running)" value="${editObj?.offer || ''}" class="px-3 py-2 rounded-xl border bg-transparent text-sm" />
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input id="pd-link" placeholder="Redirect Link (https://... or #sec-catalog)" value="${editObj?.link || ''}" class="px-3 py-2 rounded-xl border bg-transparent text-sm" />
        <div class="flex gap-1.5 items-center">
          <input id="pd-img" required placeholder="Banner Image URL" value="${editObj?.image || ''}" class="flex-1 px-3 py-2 rounded-xl border bg-transparent text-xs" />
          <label class="px-3 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer shrink-0">Choose File<input id="pd-file" type="file" accept="image/*" class="hidden" /></label>
        </div>
      </div>
      <div class="flex gap-2">
        <button type="submit" class="px-6 py-2 rounded-xl text-white font-bold text-sm" style="background:var(--primary)">${editObj ? 'Update Partner Deal' : '+ Add Partner Deal'}</button>
        ${editObj ? `<button type="button" id="pd-cancel-edit" class="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">Cancel</button>` : ''}
      </div>
    </form>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      ${deals.map((d, i) => `
        <div class="rounded-2xl bg-white dark:bg-slate-900 border overflow-hidden flex flex-col">
          <div class="relative h-36 bg-slate-100 dark:bg-slate-800">
            ${d.image ? `<img src="${d.image}" alt="${d.name}" class="w-full h-full object-cover" />` : ''}
            <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"></div>
            <div class="absolute bottom-3 left-3 right-3 text-white">
              <div class="text-[11px] font-bold uppercase text-amber-300 truncate">${d.name}</div>
              <div class="font-bold text-sm truncate">${d.offer}</div>
            </div>
          </div>
          <div class="p-3 flex items-center justify-between gap-2 text-xs">
            <span class="text-slate-400 truncate flex-1">${d.link || '#sec-catalog'}</span>
            <div class="flex gap-1.5 shrink-0">
              <button class="pd-edit px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold" data-idx="${i}">Edit</button>
              <button class="pd-del px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 font-bold" data-idx="${i}">Delete</button>
            </div>
          </div>
        </div>
      `).join('') || '<p class="text-sm text-slate-400 col-span-full">No partner deals yet. Add one above!</p>'}
    </div>
  `;

  document.getElementById('pd-file').addEventListener('change', async (e) => {
    if (e.target.files[0]) document.getElementById('pd-img').value = await processImageFile(e.target.files[0], 1080);
  });
  document.getElementById('pd-cancel-edit')?.addEventListener('click', () => { editingPartnerIdx = null; renderAdminTab(); });
  document.getElementById('btn-del-all-partners')?.addEventListener('click', async () => {
    if (!confirm('Delete ALL partner deals?')) return;
    editingPartnerIdx = null;
    await dbClient.updateSettings({ partner_deals: [] });
    adminAlerts.speakAction('All partner deals deleted');
    showToast('All partner deals deleted', 'info');
    await reloadApp();
  });
  document.getElementById('form-partner-deal').addEventListener('submit', async (e) => {
    e.preventDefault();
    const item = {
      name: document.getElementById('pd-name').value.trim(),
      offer: document.getElementById('pd-offer').value.trim(),
      link: document.getElementById('pd-link').value.trim() || '#sec-catalog',
      image: document.getElementById('pd-img').value.trim()
    };
    if (editingPartnerIdx !== null && deals[editingPartnerIdx]) {
      deals[editingPartnerIdx] = item;
      adminAlerts.speakAction('Partner deal updated');
    } else {
      deals.push(item);
      adminAlerts.speakAction('Partner deal added');
    }
    editingPartnerIdx = null;
    await dbClient.updateSettings({ partner_deals: deals });
    showToast('Partner deals saved!', 'success');
    await reloadApp();
  });
  el.querySelectorAll('.pd-edit').forEach(b => b.addEventListener('click', () => {
    editingPartnerIdx = Number(b.dataset.idx);
    renderAdminTab();
  }));
  el.querySelectorAll('.pd-del').forEach(b => b.addEventListener('click', async () => {
    if (!confirm('Delete this partner deal?')) return;
    deals.splice(Number(b.dataset.idx), 1);
    if (editingPartnerIdx === Number(b.dataset.idx)) editingPartnerIdx = null;
    await dbClient.updateSettings({ partner_deals: deals });
    adminAlerts.speakAction('Partner deal removed');
    showToast('Partner deal removed', 'info');
    await reloadApp();
  }));
}

function renderSectionsTab(el) {
  const s = state.db.settings;
  const defaultSections = ['hero', 'categories', 'main_categories', 'weekly_offer', 'featured_products', 'catalog', 'affiliate_products', 'partners', 'reviews_wall', 'faq', 'sale_banner'];
  const order = [...(s.sections_order || defaultSections)];
  const customs = [...(s.custom_sections || [])];
  const faqs = [...(s.faq_items || [])];
  const missingBuiltins = defaultSections.filter(k => !order.includes(k));

  el.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
      <h2 class="font-heading text-2xl font-bold">Section Order, Advanced Builder & FAQ Manager</h2>
      ${missingBuiltins.length ? `<button id="sec-restore-all" class="px-3.5 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">+ Restore Removed Built-in Sections (${missingBuiltins.length})</button>` : ''}
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      <!-- Left: Section Order with Move Up/Down & Delete ANY Section -->
      <div class="space-y-2">
        <h3 class="font-bold text-sm">Active Storefront Sections (Move ↑↓ or Delete Any Section)</h3>
        ${order.map((sec, idx) => {
          const cs = customs.find(x => x.id === sec);
          return `
            <div class="p-3 rounded-xl bg-white dark:bg-slate-900 border flex items-center justify-between gap-2">
              <span class="font-bold text-xs uppercase">${cs ? `Custom: ${cs.title}` : sec.replace(/_/g, ' ')}</span>
              <div class="flex gap-1.5">
                <button class="sec-up px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                <button class="sec-dn px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold" data-idx="${idx}" ${idx === order.length - 1 ? 'disabled' : ''}>↓</button>
                <button class="sec-del px-2.5 py-1 rounded bg-rose-100 text-rose-700 text-xs font-bold" data-idx="${idx}" data-id="${sec}">Del</button>
              </div>
            </div>
          `;
        }).join('') || '<p class="text-xs text-slate-400">No sections active. Click Restore above.</p>'}
      </div>

      <!-- Right: Advanced Custom Section Builder (Dropdowns, Rolling Buttons, Toggle On/Off) -->
      <form id="form-new-sec" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-3 h-fit">
        <h3 class="font-bold text-sm">+ Add Advanced Custom Section (Buttons, Dropdown & Toggle)</h3>
        <input id="cs-title" required placeholder="Section Title *" class="w-full px-3 py-2 rounded-xl border bg-transparent text-sm" />
        <input id="cs-sub" placeholder="Subtitle / Description" class="w-full px-3 py-2 rounded-xl border bg-transparent text-sm" />
        <div class="grid grid-cols-2 gap-2">
          <input id="cs-badge" placeholder="Badge (e.g. FLASH OFFER)" class="px-3 py-2 rounded-xl border bg-transparent text-xs" />
          <input id="cs-cta" placeholder="Button Text (e.g. Shop Now)" class="px-3 py-2 rounded-xl border bg-transparent text-xs" />
        </div>
        <div class="grid grid-cols-3 gap-2">
          <input id="cs-link" placeholder="Button Link (#sec-catalog)" class="px-3 py-2 rounded-xl border bg-transparent text-xs" />
          <select id="cs-btn-style" class="px-2 py-2 rounded-xl border bg-white dark:bg-slate-900 text-xs font-semibold">
            <option value="normal">Normal Button</option>
            <option value="rolling">Rolling Animated Button</option>
            <option value="pill">Pill Rounded Button</option>
          </select>
          <input id="cs-bg" type="color" value="#0f766e" class="w-full h-9 rounded-xl" title="Section Background Color" />
        </div>
        <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
          <div class="flex items-center justify-between text-xs font-bold">
            <span>Live Status Toggle Pill (On / Off)</span>
            <label class="flex items-center gap-1.5 cursor-pointer"><input id="cs-tog-on" type="checkbox" checked /> Enabled</label>
          </div>
          <input id="cs-tog-lbl" placeholder="Toggle Status Label (e.g. Express Delivery Active)" class="w-full px-3 py-1.5 rounded-lg border bg-white dark:bg-slate-900 text-xs" />
        </div>
        <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
          <div class="text-xs font-bold">Interactive Dropdown Menu (Optional)</div>
          <input id="cs-dd-lbl" placeholder="Dropdown Placeholder (e.g. Quick Jump Category)" class="w-full px-3 py-1.5 rounded-lg border bg-white dark:bg-slate-900 text-xs" />
          <input id="cs-dd-opts" placeholder="Options: Men|#sec-catalog, Women|#sec-featured, Deals|#sec-weekly-offer" class="w-full px-3 py-1.5 rounded-lg border bg-white dark:bg-slate-900 text-xs" />
        </div>
        <div class="flex gap-2">
          <input id="cs-img" placeholder="Background Image URL" class="flex-1 px-3 py-2 rounded-xl border bg-transparent text-xs" />
          <label class="px-3 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer">Choose File<input id="cs-file" type="file" accept="image/*" class="hidden" /></label>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl text-white font-bold text-sm" style="background:var(--primary)">Create & Add Custom Section</button>
      </form>
    </div>

    <!-- FAQ Section Manager -->
    <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-heading font-bold text-lg">Frequently Asked Questions (FAQ) Manager (${faqs.length})</h3>
      </div>
      <form id="form-add-faq" class="grid grid-cols-1 md:grid-cols-12 gap-3">
        <input id="faq-q" required placeholder="Question (e.g. How do I place an order?)" class="md:col-span-5 px-3 py-2 rounded-xl border bg-transparent text-xs" />
        <input id="faq-a" required placeholder="Answer (e.g. Click any product, select color & size, and order via Web or WhatsApp.)" class="md:col-span-5 px-3 py-2 rounded-xl border bg-transparent text-xs" />
        <button type="submit" class="md:col-span-2 py-2 rounded-xl text-white font-bold text-xs" style="background:var(--primary)">+ Add FAQ</button>
      </form>
      <div class="space-y-2">
        ${faqs.map((f, i) => `
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border flex items-start justify-between gap-3 text-xs">
            <div>
              <div class="font-bold text-slate-900 dark:text-white">Q: ${f.q}</div>
              <div class="text-slate-500 mt-0.5">A: ${f.a}</div>
            </div>
            <button type="button" class="faq-del px-2.5 py-1 rounded-lg bg-rose-100 text-rose-700 font-bold shrink-0" data-idx="${i}">Delete</button>
          </div>
        `).join('') || '<p class="text-xs text-slate-400">No FAQs added yet.</p>'}
      </div>
    </div>
  `;

  document.getElementById('sec-restore-all')?.addEventListener('click', async () => {
    const restored = [...order, ...missingBuiltins];
    applyLiveSettings({ sections_order: restored });
    await dbClient.updateSettings({ sections_order: restored });
    showToast('Built-in sections restored!', 'success');
  });

  document.getElementById('cs-file').addEventListener('change', async (e) => { if (e.target.files[0]) document.getElementById('cs-img').value = await processImageFile(e.target.files[0], 1080); });
  document.getElementById('form-new-sec').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = 'custom_' + Date.now();
    customs.push({
      id,
      title: document.getElementById('cs-title').value,
      subtitle: document.getElementById('cs-sub').value,
      badge: document.getElementById('cs-badge').value,
      cta_text: document.getElementById('cs-cta').value,
      cta_link: document.getElementById('cs-link').value,
      cta_style: document.getElementById('cs-btn-style').value,
      toggle_enabled: document.getElementById('cs-tog-on').checked,
      toggle_label: document.getElementById('cs-tog-lbl').value.trim(),
      dropdown_label: document.getElementById('cs-dd-lbl').value.trim(),
      dropdown_options: document.getElementById('cs-dd-opts').value.trim(),
      bg_color: document.getElementById('cs-bg').value,
      image: document.getElementById('cs-img').value
    });
    order.push(id);
    applyLiveSettings({ custom_sections: customs, sections_order: order });
    await dbClient.updateSettings({ custom_sections: customs, sections_order: order });
    adminAlerts.speakAction('New custom section added');
    showToast('Custom section added live!', 'success');
  });

  el.querySelectorAll('.sec-up').forEach(b => b.addEventListener('click', async () => {
    const i = Number(b.dataset.idx);
    [order[i - 1], order[i]] = [order[i], order[i - 1]];
    applyLiveSettings({ sections_order: order });
    await dbClient.updateSettings({ sections_order: order });
    adminAlerts.speakAction('Section moved up');
  }));
  el.querySelectorAll('.sec-dn').forEach(b => b.addEventListener('click', async () => {
    const i = Number(b.dataset.idx);
    [order[i + 1], order[i]] = [order[i], order[i + 1]];
    applyLiveSettings({ sections_order: order });
    await dbClient.updateSettings({ sections_order: order });
    adminAlerts.speakAction('Section moved down');
  }));
  el.querySelectorAll('.sec-del').forEach(b => b.addEventListener('click', async () => {
    const id = b.dataset.id;
    const nextOrder = order.filter((_, idx) => idx !== Number(b.dataset.idx));
    const nextCustoms = customs.filter(x => x.id !== id);
    applyLiveSettings({ custom_sections: nextCustoms, sections_order: nextOrder });
    await dbClient.updateSettings({ custom_sections: nextCustoms, sections_order: nextOrder });
    adminAlerts.speakAction('Section removed');
    showToast('Section removed from storefront!', 'info');
  }));

  document.getElementById('form-add-faq').addEventListener('submit', async (e) => {
    e.preventDefault();
    faqs.push({ q: document.getElementById('faq-q').value.trim(), a: document.getElementById('faq-a').value.trim() });
    applyLiveSettings({ faq_items: faqs });
    await dbClient.updateSettings({ faq_items: faqs });
    adminAlerts.speakAction('FAQ added');
    showToast('FAQ added!', 'success');
  });
  el.querySelectorAll('.faq-del').forEach(b => b.addEventListener('click', async () => {
    faqs.splice(Number(b.dataset.idx), 1);
    applyLiveSettings({ faq_items: faqs });
    await dbClient.updateSettings({ faq_items: faqs });
    adminAlerts.speakAction('FAQ deleted');
  }));
}

function renderThemesTab(el) {
  const s = state.db.settings;
  const customThemes = Array.isArray(s.custom_themes) ? s.custom_themes : [];
  const customFonts = Array.isArray(s.custom_fonts) ? s.custom_fonts : [];
  const allFonts = [...FONTS, ...customFonts];
  const card = (t, isCustom = false, cidx = -1) => `
    <div class="relative group">
      <button type="button" class="theme-pick w-full p-2.5 rounded-2xl bg-white dark:bg-slate-900 border-2 ${s.theme_id === t.id ? 'border-amber-500 ring-2 ring-amber-400/40' : 'border-slate-200 dark:border-slate-800'} text-left transition" data-tid="${t.id}">
        <div class="h-10 rounded-xl mb-1.5" style="background:${t.gradient}"></div>
        <div class="flex gap-1 mb-1"><span class="w-3 h-3 rounded-full" style="background:${t.primary}"></span><span class="w-3 h-3 rounded-full" style="background:${t.secondary}"></span><span class="w-3 h-3 rounded-full" style="background:${t.accent}"></span></div>
        <div class="font-bold text-xs truncate">${t.name}</div>
      </button>
      ${isCustom ? `<button type="button" class="del-custom-theme absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold shadow" data-cidx="${cidx}" title="Delete Theme">×</button>` : ''}
    </div>`;

  el.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
      <h2 class="font-heading text-2xl font-bold">60 Multi-Color Themes & Custom Fonts</h2>
      <div class="flex flex-wrap gap-2">
        <button type="button" id="btn-restore-front-defaults" class="px-3.5 py-2 rounded-xl bg-rose-100 text-rose-700 hover:bg-rose-200 text-xs font-bold">↺ Restore Storefront Defaults</button>
        <button type="button" id="adm-dark-toggle" class="px-4 py-2 rounded-xl bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950 text-xs font-bold">Toggle ${s.dark_mode ? 'Light' : 'Dark'} Mode</button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
      <form id="form-add-custom-theme" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2.5">
        <div class="text-xs font-extrabold uppercase text-indigo-600">+ Add Custom 4-Color Gradient Theme</div>
        <input id="ct-name" required placeholder="Theme Name (e.g. Brand Royal 4D)" class="w-full px-3 py-1.5 rounded-xl border bg-transparent text-xs" />
        <div class="grid grid-cols-4 gap-2 text-[11px]">
          <label class="font-semibold">Color 1<input id="ct-c1" type="color" value="#0f766e" class="w-full h-8 rounded mt-0.5" /></label>
          <label class="font-semibold">Color 2<input id="ct-c2" type="color" value="#0284c7" class="w-full h-8 rounded mt-0.5" /></label>
          <label class="font-semibold">Color 3<input id="ct-c3" type="color" value="#6366f1" class="w-full h-8 rounded mt-0.5" /></label>
          <label class="font-semibold">Color 4<input id="ct-c4" type="color" value="#f59e0b" class="w-full h-8 rounded mt-0.5" /></label>
        </div>
        <button type="submit" class="px-4 py-1.5 rounded-xl text-white text-xs font-bold" style="background:var(--primary)">Save & Add Theme</button>
      </form>

      <form id="form-add-custom-font" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2.5">
        <div class="text-xs font-extrabold uppercase text-emerald-600">+ Add Custom Google Font</div>
        <p class="text-[11px] text-slate-500">Enter any Google Font name (e.g. <b>Cairo</b>, <b>Amiri</b>, <b>Syne</b>, <b>Bricolage Grotesque</b>) to add it to your live font library.</p>
        <div class="flex gap-2">
          <input id="cf-name" required placeholder="Google Font Name" class="flex-1 px-3 py-1.5 rounded-xl border bg-transparent text-xs" />
          <button type="submit" class="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">+ Add Font</button>
        </div>
      </form>
    </div>

    <h3 class="font-bold text-sm uppercase text-slate-400 mb-2">${allFonts.length} Live Fonts (Click for Instant Update)</h3>
    <div class="flex flex-wrap gap-2 mb-6">${allFonts.map(f => `<button type="button" class="font-pick px-3 py-1.5 rounded-xl text-xs font-semibold border ${s.font_family === f ? 'bg-amber-500 text-slate-950 font-bold' : 'bg-white dark:bg-slate-900'}" style="font-family:'${f}',sans-serif" data-font="${f}">${f}</button>`).join('')}</div>

    ${customThemes.length ? `<h3 class="font-bold text-sm uppercase text-indigo-500 mb-2">Your Custom Themes (${customThemes.length})</h3><div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 mb-6">${customThemes.map((t, i) => card(t, true, i)).join('')}</div>` : ''}

    <h3 class="font-bold text-sm uppercase text-slate-400 mb-2">40 Multi-Color & 4-Color Gradient Themes</h3>
    <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3 mb-6">${GRADIENT_THEMES.map(t => card(t)).join('')}</div>

    <h3 class="font-bold text-sm uppercase text-slate-400 mb-2">20 5-Color Plain Contrast Themes</h3>
    <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">${PLAIN_THEMES.map(t => card(t)).join('')}</div>
  `;

  document.getElementById('btn-restore-front-defaults')?.addEventListener('click', async () => {
    if (!confirm('Restore storefront theme, font, dark mode, hero height, circle size, and layout back to factory defaults?')) return;
    const defPatch = {
      theme_id: 'g1',
      font_family: 'Plus Jakarta Sans',
      dark_mode: false,
      cat_settings: { circle_size: 96, scroll_speed: 28, scroll_direction: 'left' },
      hero_settings: { interval_sec: 5, height_desktop: 520, height_mobile: 340 },
      layout_settings: { catalog_cols: 4, container_width: '1640px', card_density: 'normal' }
    };
    applyLiveSettings(defPatch);
    await dbClient.updateSettings(defPatch);
    adminAlerts.speakAction('Storefront restored to default theme and sizes');
    showToast('Storefront defaults restored live!', 'success');
    renderAdminTab();
  });

  document.getElementById('form-add-custom-theme')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('ct-name').value.trim();
    const c1 = document.getElementById('ct-c1').value;
    const c2 = document.getElementById('ct-c2').value;
    const c3 = document.getElementById('ct-c3').value;
    const c4 = document.getElementById('ct-c4').value;
    const newT = {
      id: 'ct_' + Date.now(),
      name,
      primary: c1,
      secondary: c2,
      accent: c4,
      bg: '#f8fafc',
      gradient: `linear-gradient(135deg,${c1} 0%,${c2} 35%,${c3} 70%,${c4} 100%)`,
      footer: `linear-gradient(135deg,${c1},${c2},${c3},${c4})`
    };
    const nextList = [...customThemes, newT];
    applyLiveSettings({ custom_themes: nextList, theme_id: newT.id });
    await dbClient.updateSettings({ custom_themes: nextList, theme_id: newT.id });
    adminAlerts.speakAction(`Custom theme ${name} applied`);
    showToast(`Theme "${name}" added & applied live!`, 'success');
    renderAdminTab();
  });

  el.querySelectorAll('.del-custom-theme').forEach(b => b.addEventListener('click', async () => {
    const nextList = [...customThemes];
    nextList.splice(Number(b.dataset.cidx), 1);
    applyLiveSettings({ custom_themes: nextList });
    await dbClient.updateSettings({ custom_themes: nextList });
    showToast('Custom theme deleted', 'info');
    renderAdminTab();
  }));

  document.getElementById('form-add-custom-font')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fn = document.getElementById('cf-name').value.trim();
    if (!fn) return;
    const nextFonts = [...new Set([...customFonts, fn])];
    applyLiveSettings({ custom_fonts: nextFonts, font_family: fn });
    await dbClient.updateSettings({ custom_fonts: nextFonts, font_family: fn });
    adminAlerts.speakAction(`Font ${fn} added and applied`);
    showToast(`Font "${fn}" added & applied live!`, 'success');
    renderAdminTab();
  });

  document.getElementById('adm-dark-toggle').addEventListener('click', async () => {
    const nextDark = !state.db.settings.dark_mode;
    applyLiveSettings({ dark_mode: nextDark });
    adminAlerts.speakAction('Display mode switched');
    await dbClient.updateSettings({ dark_mode: nextDark });
    renderAdminTab();
  });
  el.querySelectorAll('.font-pick').forEach(b => b.addEventListener('click', async () => {
    const fn = b.dataset.font;
    applyLiveSettings({ font_family: fn });
    adminAlerts.speakAction(`Font changed to ${fn}`);
    showToast(`Font: ${fn}`, 'success');
    await dbClient.updateSettings({ font_family: fn });
    renderAdminTab();
  }));
  el.querySelectorAll('.theme-pick').forEach(b => b.addEventListener('click', async () => {
    const tid = b.dataset.tid;
    applyLiveSettings({ theme_id: tid });
    adminAlerts.speakAction('Store theme updated live');
    showToast('Theme updated live across entire store!', 'success');
    await dbClient.updateSettings({ theme_id: tid });
    renderAdminTab();
  }));
}

function renderCssTab(el) {
  const s = state.db.settings;
  const c = { ...DEFAULT_COPY, ...(s.copy_settings || {}) };
  const cs = s.cat_settings || {};
  const hs = s.hero_settings || {};
  const ls = s.layout_settings || {};
  const mf = state.masterFront || DEFAULT_MASTER_FRONT;
  const canEditSizes = canEditFrontendSizes();
  const secAnims = s.section_animations || {};
  const order = s.sections_order || ['hero', 'categories', 'main_categories', 'weekly_offer', 'featured_products', 'catalog', 'affiliate_products', 'partners', 'sale_banner'];
  const esc = (v) => String(v ?? '').replace(/"/g, '&quot;');

  const curCircleSize = canEditSizes ? (cs.circle_size || 96) : (mf.cat_circle_size || 96);
  const curHeroDesk = canEditSizes ? (hs.height_desktop || 520) : (mf.hero_height_desktop || 520);
  const curHeroMob = canEditSizes ? (hs.height_mobile || 340) : (mf.hero_height_mobile || 340);
  const curCols = canEditSizes ? (ls.catalog_cols || 4) : (mf.catalog_cols || 4);
  const curWidth = canEditSizes ? (ls.container_width || '1640px') : (mf.container_width || '1640px');
  const disAttr = canEditSizes ? '' : 'disabled';

  el.innerHTML = `
    <h2 class="font-heading text-2xl font-bold mb-4">CSS Animations, Sizes & Pre-Filled Store Text Customizer</h2>
    <form id="form-css-copy" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-5 max-w-4xl">
      <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-bold uppercase text-slate-500">Storefront Dimensions & Category Slider</div>
          ${!canEditSizes ? `<span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">🔒 Sizes Controlled by Master Front (Upgrade to Plan 5 to unlock)</span>` : `<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold">✓ Full Size Control Unlocked</span>`}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div><label class="text-xs font-bold">Circle Size (px)</label><input id="cs-size" type="number" min="56" max="150" value="${curCircleSize}" ${disAttr} class="w-full mt-1 px-3 py-1.5 rounded-lg border bg-transparent text-sm disabled:opacity-50" /></div>
          <div><label class="text-xs font-bold">Scroll Speed (sec)</label><input id="cs-speed" type="number" min="6" max="80" value="${cs.scroll_speed || 28}" class="w-full mt-1 px-3 py-1.5 rounded-lg border bg-transparent text-sm" /></div>
          <div><label class="text-xs font-bold">Scroll Direction</label><select id="cs-dir" class="w-full mt-1 px-3 py-1.5 rounded-lg border bg-white dark:bg-slate-900 text-sm"><option value="left" ${cs.scroll_direction !== 'right' ? 'selected' : ''}>Right → Left</option><option value="right" ${cs.scroll_direction === 'right' ? 'selected' : ''}>Left → Right</option></select></div>
          <div><label class="text-xs font-bold">Hero Height Desktop (px)</label><input id="ly-hero-d" type="number" min="340" max="760" value="${curHeroDesk}" ${disAttr} class="w-full mt-1 px-3 py-1.5 rounded-lg border bg-transparent text-sm disabled:opacity-50" /></div>
          <div><label class="text-xs font-bold">Hero Height Mobile (px)</label><input id="ly-hero-m" type="number" min="220" max="520" value="${curHeroMob}" ${disAttr} class="w-full mt-1 px-3 py-1.5 rounded-lg border bg-transparent text-sm disabled:opacity-50" /></div>
          <div><label class="text-xs font-bold">Product Catalog Columns</label><select id="ly-cols" ${disAttr} class="w-full mt-1 px-3 py-1.5 rounded-lg border bg-white dark:bg-slate-900 text-sm disabled:opacity-50">${[3, 4, 5, 6].map(n => `<option value="${n}" ${Number(curCols) === n ? 'selected' : ''}>${n} Columns</option>`).join('')}</select></div>
        </div>
        <div class="max-w-xs">
          <label class="text-xs font-bold">Desktop Store Width</label>
          <select id="ly-width" ${disAttr} class="w-full mt-1 px-3 py-1.5 rounded-lg border bg-white dark:bg-slate-900 text-sm disabled:opacity-50">
            <option value="1440px" ${curWidth === '1440px' ? 'selected' : ''}>Wide (1440px)</option>
            <option value="1640px" ${curWidth === '1640px' ? 'selected' : ''}>Extra Wide — 100% Zoom Fit (1640px)</option>
            <option value="1840px" ${curWidth === '1840px' ? 'selected' : ''}>Ultra Wide (1840px)</option>
            <option value="100%" ${curWidth === '100%' ? 'selected' : ''}>Full Edge-to-Edge (100%)</option>
          </select>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
        <div class="text-xs font-bold uppercase text-slate-500">Per-Section Animation (15 Animations)</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${order.map(sec => `
            <div class="flex items-center justify-between gap-2 text-xs">
              <span class="font-bold uppercase truncate">${sec.replace(/_/g, ' ')}</span>
              <select class="sec-anim-sel px-2 py-1.5 rounded-lg border bg-white dark:bg-slate-900" data-sec="${sec}">
                ${ANIMS_15.map(a => `<option value="${a}" ${(secAnims[sec] || s.animation_style || 'anim-fade-up') === a ? 'selected' : ''}>${a.replace('anim-', '')}</option>`).join('')}
              </select>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Header & Navigation (Pre-filled) -->
      <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2.5">
        <div class="text-xs font-bold uppercase text-slate-500">Header, Search & Side Menu (Click any field to edit)</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div><label class="text-[11px] font-semibold text-slate-500">Search Placeholder</label><input id="cp-search-ph" value="${esc(c.search_placeholder)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Sign In Button Text</label><input id="cp-signin-btn" value="${esc(c.signin_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Side Menu Heading</label><input id="cp-menu-h" value="${esc(c.menu_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Show All Products Button</label><input id="cp-show-all" value="${esc(c.show_all_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
        </div>
      </div>

      <!-- Hero Section (Pre-filled) -->
      <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2.5">
        <div class="text-xs font-bold uppercase text-slate-500">Hero Section (Badge, Heading, Subheading & Button)</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div><label class="text-[11px] font-semibold text-slate-500">Hero Badge</label><input id="cp-hero-badge" value="${esc(c.hero_badge)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Hero Button Text</label><input id="cp-hero-btn" value="${esc(c.hero_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Hero Heading</label><input id="cp-hero" value="${esc(c.hero_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Hero Subheading</label><input id="cp-hero-sub" value="${esc(c.hero_subheading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
        </div>
      </div>

      <!-- Section Headings & Subheadings (Pre-filled) -->
      <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2.5">
        <div class="text-xs font-bold uppercase text-slate-500">Storefront Section Headings & Subheadings</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div><label class="text-[11px] font-semibold text-slate-500">Categories Heading</label><input id="cp-cat-h" value="${esc(c.categories_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Categories Subheading</label><input id="cp-cat-sub" value="${esc(c.categories_subheading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Main Category 'View All' Button</label><input id="cp-view-all" value="${esc(c.view_all_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Weekly Offer 'Valid Till' Label</label><input id="cp-wo-valid" value="${esc(c.weekly_valid_label)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Featured Products Heading</label><input id="cp-feat-h" value="${esc(c.featured_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Catalog Heading</label><input id="cp-pro-h" value="${esc(c.catalog_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Catalog Subheading</label><input id="cp-pro-sub" value="${esc(c.catalog_subheading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Affiliate Products Heading</label><input id="cp-aff-h" value="${esc(c.affiliate_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Partner Deals Heading</label><input id="cp-part-h" value="${esc(c.partners_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
        </div>
      </div>

      <!-- Product Card, Modal & Buttons (Pre-filled) -->
      <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2.5">
        <div class="text-xs font-bold uppercase text-slate-500">Product Cards, Badges, Buttons & Reviews</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          <div><label class="text-[11px] font-semibold text-slate-500">Buy Now Button</label><input id="cp-buy-btn" value="${esc(c.buy_now_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Buy Now (Partner) Button</label><input id="cp-buy-partner" value="${esc(c.buy_now_partner_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Add to Cart Button</label><input id="cp-atc-btn" value="${esc(c.add_to_cart_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Featured Badge Text</label><input id="cp-feat-badge" value="${esc(c.featured_badge)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Out of Stock Label</label><input id="cp-oos-lbl" value="${esc(c.out_of_stock_label)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Unavailable Button</label><input id="cp-unavail-btn" value="${esc(c.unavailable_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Reviews Heading</label><input id="cp-rev-h" value="${esc(c.reviews_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Submit Review Button</label><input id="cp-rev-btn" value="${esc(c.submit_review_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
        </div>
      </div>

      <!-- Cart & Checkout (Pre-filled) -->
      <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2.5">
        <div class="text-xs font-bold uppercase text-slate-500">Cart & Checkout Buttons / Headings</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          <div><label class="text-[11px] font-semibold text-slate-500">Cart Heading</label><input id="cp-cart-h" value="${esc(c.cart_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Checkout Button</label><input id="cp-chk-btn" value="${esc(c.checkout_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Checkout Modal Heading</label><input id="cp-chk-h" value="${esc(c.checkout_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Order via Web Button</label><input id="cp-web-ord" value="${esc(c.web_order_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Order via WhatsApp Button</label><input id="cp-wa-ord" value="${esc(c.wa_order_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
        </div>
      </div>

      <!-- Contact Us & Footer (Pre-filled) -->
      <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2.5">
        <div class="text-xs font-bold uppercase text-slate-500">Contact Us & Footer</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div><label class="text-[11px] font-semibold text-slate-500">Contact Badge</label><input id="cp-ct-badge" value="${esc(c.contact_badge)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Contact Heading</label><input id="cp-ct-h" value="${esc(c.contact_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Contact Subheading</label><input id="cp-ct-sub" value="${esc(c.contact_subheading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Contact Send Button</label><input id="cp-ct-btn" value="${esc(c.contact_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Footer Quick Links Heading</label><input id="cp-fq-h" value="${esc(c.footer_quick_links_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Footer Customer Care Heading</label><input id="cp-fc-h" value="${esc(c.footer_care_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Newsletter Heading</label><input id="cp-nl-h" value="${esc(c.newsletter_heading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Newsletter Subheading</label><input id="cp-nl-sub" value="${esc(c.newsletter_subheading)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          <div><label class="text-[11px] font-semibold text-slate-500">Newsletter Join Button</label><input id="cp-nl-btn" value="${esc(c.newsletter_btn)}" class="w-full mt-0.5 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
        </div>
        <div><label class="text-[11px] font-semibold text-slate-500">Footer About Copy</label><textarea id="cp-foot" rows="2" class="w-full mt-0.5 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-xs">${c.footer_text || ''}</textarea></div>
        <div class="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2">
          <div class="text-[11px] font-extrabold uppercase text-slate-500">Footer Social Links (Right Next to Each Icon)</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div class="flex items-center gap-2"><span class="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 text-xs font-extrabold" title="Facebook">f</span><input id="soc-fb" value="${esc((s.social_links || {}).facebook)}" placeholder="Facebook URL (https://facebook.com/...)" class="flex-1 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
            <div class="flex items-center gap-2"><span class="w-8 h-8 rounded-full bg-pink-600 text-white flex items-center justify-center shrink-0 text-xs font-extrabold" title="Instagram">IG</span><input id="soc-ig" value="${esc((s.social_links || {}).instagram)}" placeholder="Instagram URL (https://instagram.com/...)" class="flex-1 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
            <div class="flex items-center gap-2"><span class="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0 text-xs font-extrabold" title="TikTok">TT</span><input id="soc-tt" value="${esc((s.social_links || {}).tiktok)}" placeholder="TikTok URL (https://tiktok.com/@...)" class="flex-1 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
            <div class="flex items-center gap-2"><span class="w-8 h-8 rounded-full bg-red-600 text-white flex items-center justify-center shrink-0 text-xs font-extrabold" title="YouTube">YT</span><input id="soc-yt" value="${esc((s.social_links || {}).youtube)}" placeholder="YouTube URL (https://youtube.com/@...)" class="flex-1 px-3 py-1.5 rounded-xl border bg-white dark:bg-slate-900 text-xs" /></div>
          </div>
        </div>
      </div>

      <button type="submit" class="px-6 py-2.5 rounded-xl text-white font-bold text-sm" style="background:var(--primary)">Apply All Animations & Custom Text</button>
    </form>
  `;
  document.getElementById('form-css-copy').addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = (id) => document.getElementById(id)?.value || '';
    const newSecAnims = {};
    el.querySelectorAll('.sec-anim-sel').forEach(sel => { newSecAnims[sel.dataset.sec] = sel.value; });
    const patch = {
      section_animations: newSecAnims,
      cat_settings: {
        ...cs,
        circle_size: canEditSizes ? Number(val('cs-size') || 96) : (cs.circle_size || 96),
        scroll_speed: Number(val('cs-speed') || 28),
        scroll_direction: val('cs-dir')
      },
      copy_settings: {
        ...c,
        search_placeholder: val('cp-search-ph'),
        signin_btn: val('cp-signin-btn'),
        menu_heading: val('cp-menu-h'),
        show_all_btn: val('cp-show-all'),
        hero_badge: val('cp-hero-badge'),
        hero_heading: val('cp-hero'),
        hero_subheading: val('cp-hero-sub'),
        hero_btn: val('cp-hero-btn'),
        categories_heading: val('cp-cat-h'),
        categories_subheading: val('cp-cat-sub'),
        view_all_btn: val('cp-view-all'),
        weekly_valid_label: val('cp-wo-valid'),
        featured_heading: val('cp-feat-h'),
        catalog_heading: val('cp-pro-h'),
        catalog_subheading: val('cp-pro-sub'),
        affiliate_heading: val('cp-aff-h'),
        partners_heading: val('cp-part-h'),
        buy_now_btn: val('cp-buy-btn'),
        buy_now_partner_btn: val('cp-buy-partner'),
        add_to_cart_btn: val('cp-atc-btn'),
        featured_badge: val('cp-feat-badge'),
        out_of_stock_label: val('cp-oos-lbl'),
        unavailable_btn: val('cp-unavail-btn'),
        reviews_heading: val('cp-rev-h'),
        submit_review_btn: val('cp-rev-btn'),
        cart_heading: val('cp-cart-h'),
        checkout_btn: val('cp-chk-btn'),
        checkout_heading: val('cp-chk-h'),
        web_order_btn: val('cp-web-ord'),
        wa_order_btn: val('cp-wa-ord'),
        contact_badge: val('cp-ct-badge'),
        contact_heading: val('cp-ct-h'),
        contact_subheading: val('cp-ct-sub'),
        contact_btn: val('cp-ct-btn'),
        footer_quick_links_heading: val('cp-fq-h'),
        footer_care_heading: val('cp-fc-h'),
        newsletter_heading: val('cp-nl-h'),
        newsletter_subheading: val('cp-nl-sub'),
        newsletter_btn: val('cp-nl-btn'),
        footer_text: val('cp-foot')
      },
      social_links: {
        facebook: val('soc-fb').trim(),
        instagram: val('soc-ig').trim(),
        tiktok: val('soc-tt').trim(),
        youtube: val('soc-yt').trim()
      }
    };
    if (canEditSizes) {
      patch.hero_settings = { ...hs, height_desktop: Number(val('ly-hero-d') || 520), height_mobile: Number(val('ly-hero-m') || 340) };
      patch.layout_settings = { ...ls, catalog_cols: Number(val('ly-cols') || 4), container_width: val('ly-width') || '1640px' };
    }
    applyLiveSettings(patch);
    adminAlerts.speakAction('Section animations and store text updated');
    showToast('All settings applied live!', 'success');
    await dbClient.updateSettings(patch);
  });
}

function renderBrainTab(el) {
  const s = state.db.settings; const ci = s.contact_info || {};
  const sbCfg = dbClient.getSavedConnection();
  const customDomain = s.extra_data?.custom_domain || '';
  el.innerHTML = `
    <h2 class="font-heading text-2xl font-bold mb-4">Central Brain — Store, Database & Domain</h2>
    <div class="grid grid-cols-1 xl:grid-cols-2 gap-5 max-w-6xl">
      <form id="form-brain" class="p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-3">
        <div class="font-bold text-sm text-indigo-600 dark:text-indigo-400">1. Store Identity, Currency & WhatsApp</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input id="br-name" value="${s.store_name}" placeholder="Store Name" class="px-3 py-2 rounded-xl border bg-transparent text-sm" />
          <select id="br-curr" class="px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm">${CURRENCIES.map(c => `<option value="${c.code}" ${s.currency === c.code ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
        </div>
        <div class="flex gap-2">
          <input id="br-logo" value="${s.logo_url || ''}" placeholder="Logo URL" class="flex-1 px-3 py-2 rounded-xl border bg-transparent text-sm" />
          <label class="px-3 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold cursor-pointer">Choose File<input id="br-logo-file" type="file" accept="image/*" class="hidden" /></label>
        </div>
        <input id="br-wa" value="${s.whatsapp_number}" placeholder="WhatsApp Number (e.g. 923001234567)" class="w-full px-3 py-2 rounded-xl border bg-transparent text-sm" />
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input id="br-cphone" value="${ci.phone || ''}" placeholder="Contact Phone" class="px-3 py-2 rounded-xl border bg-transparent text-xs" />
          <input id="br-cemail" value="${ci.email || ''}" placeholder="Contact Email" class="px-3 py-2 rounded-xl border bg-transparent text-xs" />
          <input id="br-caddr" value="${ci.address || ''}" placeholder="Address" class="px-3 py-2 rounded-xl border bg-transparent text-xs" />
        </div>
        <textarea id="br-wa-tpl" rows="4" class="w-full px-3 py-2 rounded-xl border bg-transparent text-xs font-mono">${s.whatsapp_template}</textarea>
        <button type="submit" class="px-6 py-2.5 rounded-xl text-white font-bold text-sm" style="background:var(--primary)">Save Store Settings</button>
      </form>

      <div class="space-y-5">
        <form id="form-sa-db" class="p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="font-bold text-sm text-emerald-600 dark:text-emerald-400">2. Own Supabase Database Connection</div>
            <span id="sa-db-status" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${dbClient.isSupabase ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${dbClient.isSupabase ? '🔒 Locked & Connected' : '🟡 Not Connected'}</span>
          </div>
          <p class="text-xs text-slate-500">Once connected, this database link stays <b>permanently locked</b> even if you Clear Store Data or Restore Backup. Click <b>Edit Connection</b> to change it. <i>(For all customer devices, also set URL &amp; Key in <code>js/config.js</code>.)</i></p>
          <input id="sa-sb-url" value="${sbCfg.url || ''}" ${sbCfg.url ? 'readonly' : ''} placeholder="Supabase Project URL (https://xxxx.supabase.co)" class="w-full px-3 py-2 rounded-xl border bg-transparent text-xs font-mono ${sbCfg.url ? 'opacity-70 cursor-not-allowed' : ''}" />
          <input id="sa-sb-key" value="${sbCfg.anonKey || ''}" ${sbCfg.url ? 'readonly' : ''} placeholder="Supabase Legacy Anon Key (eyJ...)" class="w-full px-3 py-2 rounded-xl border bg-transparent text-xs font-mono ${sbCfg.url ? 'opacity-70 cursor-not-allowed' : ''}" />
          <div class="flex flex-wrap gap-2">
            ${sbCfg.url ? `<button type="button" id="btn-sa-edit-db" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold">🔓 Edit Connection</button>` : ''}
            <button type="button" id="btn-sa-test-db" class="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800">🔌 Test Connection</button>
            <button type="submit" id="btn-sa-save-db" ${sbCfg.url ? 'disabled' : ''} class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow disabled:opacity-45 disabled:cursor-not-allowed">Save &amp; Connect Supabase</button>
          </div>
        </form>

        <form id="form-sa-domain" class="p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-3">
          <div class="font-bold text-sm text-sky-600 dark:text-sky-400">3. Custom Domain & Vercel DNS Guide</div>
          <input id="sa-domain-inp" value="${customDomain}" placeholder="Your Custom Domain (e.g. yourbrand.com)" class="w-full px-3 py-2 rounded-xl border bg-transparent text-xs font-mono" />
          <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
            <div><b>Step 1:</b> In Vercel → Project Settings → Domains → Add your domain.</div>
            <div><b>Step 2 (DNS):</b> A Record <code>@</code> → <code>76.76.21.21</code> &bull; CNAME <code>www</code> → <code>cname.vercel-dns.com</code></div>
          </div>
          <button type="submit" class="px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-bold text-xs">Save Custom Domain</button>
        </form>
      </div>
    </div>
  `;
  document.getElementById('br-logo-file').addEventListener('change', async (e) => { if (e.target.files[0]) document.getElementById('br-logo').value = await processImageFile(e.target.files[0], 512); });
  document.getElementById('form-brain').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
    try {
      const curr = CURRENCIES.find(c => c.code === document.getElementById('br-curr').value) || CURRENCIES[0];
      const brainPatch = {
        store_name: document.getElementById('br-name').value.trim() || state.db.settings.store_name,
        logo_url: document.getElementById('br-logo').value.trim(),
        currency: curr.code,
        currency_symbol: curr.symbol,
        exchange_rate: curr.rate,
        whatsapp_number: document.getElementById('br-wa').value.trim(),
        whatsapp_template: document.getElementById('br-wa-tpl').value,
        contact_info: {
          phone: document.getElementById('br-cphone').value,
          email: document.getElementById('br-cemail').value,
          address: document.getElementById('br-caddr').value
        }
      };
      applyLiveSettings(brainPatch);
      const saved = await dbClient.updateSettings(brainPatch);
      adminAlerts.speakAction('Central brain settings saved');
      if (saved && saved._lastSyncError) {
        showToast('Updated live (DB note: ' + saved._lastSyncError + ')', 'info');
      } else {
        showToast('Central Brain saved live!', 'success');
      }
    } catch (err) {
      showToast('Central Brain updated live!', 'success');
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = 'Save Store Settings'; }
    }
  });
  document.getElementById('btn-sa-edit-db')?.addEventListener('click', () => {
    const u = document.getElementById('sa-sb-url');
    const k = document.getElementById('sa-sb-key');
    const sv = document.getElementById('btn-sa-save-db');
    const st = document.getElementById('sa-db-status');
    if (u) { u.readOnly = false; u.classList.remove('opacity-70', 'cursor-not-allowed'); u.focus(); }
    if (k) { k.readOnly = false; k.classList.remove('opacity-70', 'cursor-not-allowed'); }
    if (sv) sv.disabled = false;
    if (st) st.textContent = '✏️ Editing Unlocked';
    showToast('Database fields unlocked for editing', 'info');
  });
  document.getElementById('btn-sa-test-db')?.addEventListener('click', async () => {
    const badge = document.getElementById('sa-db-status');
    const url = document.getElementById('sa-sb-url').value.trim();
    const key = document.getElementById('sa-sb-key').value.trim();
    if (badge) badge.textContent = '⏳ Testing...';
    const res = await dbClient.testSupabaseConnection(url, key);
    if (badge) {
      badge.className = `px-2.5 py-0.5 rounded-full text-[11px] font-bold ${res.connected ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`;
      badge.textContent = res.connected ? '🟢 Connected' : '🔴 ' + res.label;
    }
    showToast(res.label, res.connected ? 'success' : 'error');
  });
  document.getElementById('form-sa-db')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const url = document.getElementById('sa-sb-url').value.trim();
    const key = document.getElementById('sa-sb-key').value.trim();
    const res = await dbClient.testSupabaseConnection(url, key);
    if (!res.connected) { showToast(res.label, 'error'); return; }
    dbClient.saveConnection(url, key);
    adminAlerts.speakAction('Supabase database connected and locked');
    showToast('Supabase connected & locked! Reloading...', 'success');
    await reloadApp();
    renderAdminTab();
  });
  document.getElementById('form-sa-domain')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dom = document.getElementById('sa-domain-inp').value.trim();
    const nextExtra = { ...(state.db.settings.extra_data || {}), custom_domain: dom };
    applyLiveSettings({ extra_data: nextExtra });
    await dbClient.updateSettings({ extra_data: nextExtra });
    showToast('Custom domain saved!', 'success');
  });
}

const ADMIN_CATALOG_FEATURES = [
  { key: 'categories_crud', label: '3-Level Categories Manager', plan: 1 },
  { key: 'products_crud', label: 'Products, Colors & Sizes Manager', plan: 1 },
  { key: 'featured_products', label: 'Featured Products & Reorder', plan: 2 },
  { key: 'unfeatured_tab', label: 'Unfeatured Products Tab', plan: 2 },
  { key: 'affiliate', label: 'Affiliate / Buy Link Products', plan: 2 },
  { key: 'partner_deals', label: 'Partner Deals Manager', plan: 2 },
  { key: 'multi_currency', label: 'Multi-Currency Switcher', plan: 3 },
  { key: 'image_1080', label: '1080px Browser Uploader', plan: 4 },
  { key: 'demo_loader', label: 'Complete Demo Generator', plan: 5 },
  { key: 'secret_room', label: 'Secret Room Credentials', plan: 5 }
];

const ORDERS_SALES_FEATURES = [
  { key: 'cart_checkout', label: 'Shopping Bag & Web Checkout', plan: 1 },
  { key: 'whatsapp_order', label: 'Order via WhatsApp', plan: 1 },
  { key: 'orders_notify', label: 'Orders Status & Bell Notify', plan: 2 },
  { key: 'track_order', label: 'Live Order Tracking', plan: 2 },
  { key: 'reports', label: 'Multi-Module A4 PDF Reports', plan: 3 },
  { key: 'traffic', label: 'Live Geo Traffic (IP/City)', plan: 3 },
  { key: 'traffic_pdf', label: 'Export Traffic PDF', plan: 3 }
];

const CUSTOMER_SUPPORT_FEATURES = [
  { key: 'contact_us', label: 'Contact Us Form & Info', plan: 1 },
  { key: 'newsletter', label: 'Footer Newsletter & Subscribers', plan: 1 },
  { key: 'wishlist', label: 'Customer Wishlist', plan: 2 },
  { key: 'reviews', label: 'Reviews & Customer Wall', plan: 2 },
  { key: 'users_crud', label: 'Customers View / Reset / Delete', plan: 2 },
  { key: 'chat', label: 'Pro Live Chat + Quick Qs', plan: 3 },
  { key: 'chat_images', label: 'Chat Image Attachments', plan: 3 },
  { key: 'voice_alerts', label: '20 Voice & Ring Templates', plan: 3 },
  { key: 'bg_push', label: 'Background Push Alerts', plan: 3 },
  { key: 'share_links', label: 'Product Share Deep-Links', plan: 4 }
];

const FRONTEND_CONTROL_FEATURES = [
  { key: 'hero_slider', label: 'Hero Slider Banners', plan: 1 },
  { key: 'top_categories', label: 'Top 3rd-Level Circles', plan: 1 },
  { key: 'main_categories', label: 'Main Category Hover Cards', plan: 1 },
  { key: 'catalog', label: 'Product Catalog Grid', plan: 1 },
  { key: 'hamburger_menu', label: '3-Level Hamburger Menu', plan: 1 },
  { key: 'desktop_mega_menu', label: 'Desktop Mega-Menu', plan: 1 },
  { key: 'product_modal', label: 'Full-Page Product View', plan: 1 },
  { key: 'stock_badges', label: 'Stock & Sold Out Badges', plan: 1 },
  { key: 'search_bar', label: 'Live Product Search', plan: 1 },
  { key: 'announcement_bar', label: 'Top Announcement Bar', plan: 2 },
  { key: 'weekly_offer', label: 'Weekly Offer Countdown', plan: 2 },
  { key: 'sale_banners', label: 'Multi Sale Banners', plan: 2 },
  { key: 'dark_mode', label: 'Dark / Light Mode Toggle', plan: 2 },
  { key: 'themes', label: '40 Multi-Color Themes', plan: 4 },
  { key: 'fonts_40', label: '40 Live Google Fonts', plan: 4 },
  { key: 'section_order', label: 'Section Reorder, Delete & FAQ', plan: 4 },
  { key: 'custom_sections', label: 'Advanced Custom Section Builder', plan: 4 },
  { key: 'css_animations', label: '15 Per-Section Animations', plan: 4 },
  { key: 'frontend_size_control', label: '🔓 Override Master Front Sizes (Category/Hero/Catalog)', plan: 5 }
];

const ALL_PLAN_FEATURES = [...ADMIN_CATALOG_FEATURES, ...ORDERS_SALES_FEATURES, ...CUSTOMER_SUPPORT_FEATURES, ...FRONTEND_CONTROL_FEATURES];

function renderMasterFrontTab(el) {
  if (!isSuperAdmin()) {
    el.innerHTML = '<div class="p-6 rounded-2xl bg-rose-50 text-rose-700 font-bold">Access Denied: Superadmin Only.</div>';
    return;
  }
  const mf = { ...DEFAULT_MASTER_FRONT, ...(state.masterFront || state.db.settings.master_front || {}) };
  const stores = state.db.assigned_stores || [];

  el.innerHTML = `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div>
        <h2 class="font-heading text-2xl font-bold">Master Front — Global Storefront Size & Lock Control</h2>
        <p class="text-xs text-slate-500 mt-0.5">Set Category, Hero, and Product Catalog sizes from one place for ALL assigned stores. Assigned store admins cannot reduce or edit these sizes unless you grant Plan 5 / Frontend Size Access.</p>
      </div>
      <span class="px-3 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">👑 Superadmin Global Master</span>
    </div>

    <form id="form-master-front" class="p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-5 max-w-4xl">
      <div class="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="font-bold text-sm text-amber-900 dark:text-amber-300">Lock Frontend Sizes Across All Assigned Stores</div>
          <div class="text-xs text-amber-800/80 dark:text-amber-200/70">When ON, assigned store owners cannot change Category size, Hero height, Catalog columns, or Container width unless given Plan 5 access.</div>
        </div>
        <label class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border text-xs font-extrabold cursor-pointer">
          <input id="mf-lock" type="checkbox" ${mf.lock_assigned !== false ? 'checked' : ''} />
          <span>${mf.lock_assigned !== false ? '🔒 Locked for Assigned Stores' : '🔓 Unlocked'}</span>
        </label>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border">
          <label class="text-xs font-bold uppercase text-slate-500">Category Circle Size (px)</label>
          <input id="mf-cat-size" type="number" min="56" max="150" value="${mf.cat_circle_size || 96}" class="w-full mt-1.5 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm font-bold" />
          <div class="text-[11px] text-slate-400 mt-1">Default: 96px (Applies to all stores)</div>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border">
          <label class="text-xs font-bold uppercase text-slate-500">Category Slider Speed (sec)</label>
          <input id="mf-cat-speed" type="number" min="6" max="80" value="${mf.cat_scroll_speed || 28}" class="w-full mt-1.5 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm font-bold" />
          <div class="text-[11px] text-slate-400 mt-1">Lower = faster marquee</div>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border">
          <label class="text-xs font-bold uppercase text-slate-500">Hero Height Desktop (px)</label>
          <input id="mf-hero-d" type="number" min="340" max="760" value="${mf.hero_height_desktop || 520}" class="w-full mt-1.5 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm font-bold" />
          <div class="text-[11px] text-slate-400 mt-1">Default: 520px</div>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border">
          <label class="text-xs font-bold uppercase text-slate-500">Hero Height Mobile (px)</label>
          <input id="mf-hero-m" type="number" min="220" max="520" value="${mf.hero_height_mobile || 340}" class="w-full mt-1.5 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm font-bold" />
          <div class="text-[11px] text-slate-400 mt-1">Default: 340px</div>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border">
          <label class="text-xs font-bold uppercase text-slate-500">Product Catalog Columns</label>
          <select id="mf-cols" class="w-full mt-1.5 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm font-bold">
            ${[3, 4, 5, 6].map(n => `<option value="${n}" ${Number(mf.catalog_cols || 4) === n ? 'selected' : ''}>${n} Products Per Row (Desktop)</option>`).join('')}
          </select>
          <div class="text-[11px] text-slate-400 mt-1">Mobile stays 2-col responsive</div>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border">
          <label class="text-xs font-bold uppercase text-slate-500">Storefront Container Width</label>
          <select id="mf-width" class="w-full mt-1.5 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm font-bold">
            <option value="1440px" ${mf.container_width === '1440px' ? 'selected' : ''}>Wide (1440px)</option>
            <option value="1640px" ${(mf.container_width || '1640px') === '1640px' ? 'selected' : ''}>Extra Wide — 100% Zoom Fit (1640px)</option>
            <option value="1840px" ${mf.container_width === '1840px' ? 'selected' : ''}>Ultra Wide (1840px)</option>
            <option value="100%" ${mf.container_width === '100%' ? 'selected' : ''}>Full Edge-to-Edge (100%)</option>
          </select>
          <div class="text-[11px] text-slate-400 mt-1">Eliminates extra side empty space</div>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div class="text-xs text-slate-500">Currently syncing across <b>${stores.length}</b> assigned store(s).</div>
        <button type="submit" class="px-6 py-2.5 rounded-xl text-white font-bold text-sm shadow" style="background:var(--primary)">Save & Apply Master Front Globally</button>
      </div>
    </form>
  `;

  document.getElementById('form-master-front').addEventListener('submit', async (e) => {
    e.preventDefault();
    const mfPayload = {
      lock_assigned: document.getElementById('mf-lock').checked,
      cat_circle_size: Number(document.getElementById('mf-cat-size').value || 96),
      cat_scroll_speed: Number(document.getElementById('mf-cat-speed').value || 28),
      hero_height_desktop: Number(document.getElementById('mf-hero-d').value || 520),
      hero_height_mobile: Number(document.getElementById('mf-hero-m').value || 340),
      catalog_cols: Number(document.getElementById('mf-cols').value || 4),
      container_width: document.getElementById('mf-width').value || '1640px'
    };
    state.masterFront = mfPayload;
    applyLiveSettings({
      master_front: mfPayload,
      cat_settings: { ...(state.db.settings.cat_settings || {}), circle_size: mfPayload.cat_circle_size, scroll_speed: mfPayload.cat_scroll_speed },
      hero_settings: { ...(state.db.settings.hero_settings || {}), height_desktop: mfPayload.hero_height_desktop, height_mobile: mfPayload.hero_height_mobile },
      layout_settings: { ...(state.db.settings.layout_settings || {}), catalog_cols: mfPayload.catalog_cols, container_width: mfPayload.container_width }
    });
    adminAlerts.speakAction('Master front global layout saved');
    showToast('Master Front applied live to main & all assigned stores!', 'success');
    await dbClient.saveMasterFront(mfPayload);
  });
}

let editingAssignedId = null;
const storeConnCache = {};

function renderAssignStoreTab(el) {
  if (!isSuperAdmin()) {
    el.innerHTML = '<div class="p-6 rounded-2xl bg-rose-50 text-rose-700 font-bold">Access Denied: Superadmin Only.</div>';
    return;
  }
  const stores = state.db.assigned_stores || [];
  const editObj = editingAssignedId ? stores.find(s => s.id === editingAssignedId) : null;
  const fMap = editObj?.features || {};

  el.innerHTML = `
    <h2 class="font-heading text-2xl font-bold mb-1">Assign Store SaaS Control (Superadmin Only)</h2>
    <p class="text-xs text-slate-500 mb-4">Assign isolated stores on client Gmail Supabase, choose from 5 structured Plans, separate Admin vs Frontend Control permissions, verify live Supabase connection, and open Set Store Overview anytime.</p>

    <form id="form-assign-store" class="p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-4 mb-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-bold text-sm">${editObj ? `Updating Store: ${editObj.store_name}` : 'Create & Assign New Store'}</span>
        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" class="plan-btn px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold" data-plan="1">Plan 1 (Starter)</button>
          <button type="button" class="plan-btn px-2.5 py-1.5 rounded-xl bg-sky-100 text-sky-800 text-xs font-bold" data-plan="2">Plan 2 (Growth)</button>
          <button type="button" class="plan-btn px-2.5 py-1.5 rounded-xl bg-indigo-100 text-indigo-800 text-xs font-bold" data-plan="3">Plan 3 (Pro)</button>
          <button type="button" class="plan-btn px-2.5 py-1.5 rounded-xl bg-purple-100 text-purple-800 text-xs font-bold" data-plan="4">Plan 4 (Business)</button>
          <button type="button" class="plan-btn px-2.5 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold" data-plan="5">Plan 5 (Enterprise All)</button>
          ${(state.db.settings.custom_plans || []).map((cp, ci) => `
            <span class="inline-flex items-center rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold overflow-hidden">
              <button type="button" class="custom-plan-btn px-2.5 py-1.5 hover:bg-emerald-200 transition" data-cidx="${ci}">${cp.name}</button>
              <button type="button" class="custom-plan-del px-1.5 py-1.5 text-rose-600 hover:bg-rose-100" data-cidx="${ci}" title="Delete Plan">×</button>
            </span>
          `).join('')}
          <button type="button" id="btn-add-custom-plan" class="px-2.5 py-1.5 rounded-xl border border-dashed border-emerald-500 text-emerald-700 dark:text-emerald-400 text-xs font-bold hover:bg-emerald-50">+ Add Plan</button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <input id="as-name" required placeholder="Store Name" value="${editObj?.store_name || ''}" class="px-3 py-2 rounded-xl border bg-transparent text-sm" />
        <input id="as-slug" required placeholder="URL Slug (e.g. alishoes)" value="${editObj?.slug || ''}" ${editObj ? 'readonly' : ''} class="px-3 py-2 rounded-xl border bg-transparent text-sm" />
        <input id="as-email" required type="email" placeholder="Owner Email" value="${editObj?.owner_email || ''}" class="px-3 py-2 rounded-xl border bg-transparent text-sm" />
        <div class="relative"><input id="as-pass" required type="password" placeholder="Owner Password" value="${editObj?.owner_password || ''}" class="w-full px-3 py-2 pr-10 rounded-xl border bg-transparent text-sm" /><button type="button" class="pw-eye-btn absolute right-3 top-1/2 -translate-y-1/2 text-sm" data-target="as-pass">👁</button></div>
      </div>

      <div class="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-900 space-y-3">
        <div class="text-xs font-extrabold uppercase text-indigo-700 dark:text-indigo-300">Deployment & Hosting Mode (Choose 1 of 3)</div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <label class="flex items-start gap-2 p-2.5 rounded-xl border bg-white dark:bg-slate-900 cursor-pointer">
            <input type="radio" name="as-deploy-mode" value="slug_supabase" class="mt-0.5" ${(!editObj?.deploy_mode || editObj.deploy_mode === 'slug_supabase') ? 'checked' : ''} />
            <div><div class="font-bold">1. Slug + Supabase</div><div class="text-[10px] text-slate-500">Free Vercel Hub URL (<code>/?store=slug</code>) + Client Supabase</div></div>
          </label>
          <label class="flex items-start gap-2 p-2.5 rounded-xl border bg-white dark:bg-slate-900 cursor-pointer">
            <input type="radio" name="as-deploy-mode" value="domain_supabase" class="mt-0.5" ${editObj?.deploy_mode === 'domain_supabase' ? 'checked' : ''} />
            <div><div class="font-bold">2. Domain + Supabase</div><div class="text-[10px] text-slate-500">Client's <code>.com/.pk</code> on Your Vercel + Client Supabase</div></div>
          </label>
          <label class="flex items-start gap-2 p-2.5 rounded-xl border bg-white dark:bg-slate-900 cursor-pointer">
            <input type="radio" name="as-deploy-mode" value="domain_hosting" class="mt-0.5" ${editObj?.deploy_mode === 'domain_hosting' ? 'checked' : ''} />
            <div><div class="font-bold">3. Domain + Client Hosting</div><div class="text-[10px] text-slate-500">Client's Own Hosting (cPanel/VPS/Vercel) + Export <code>config.js</code></div></div>
          </label>
        </div>
        <div id="as-domain-wrap" class="${(!editObj?.deploy_mode || editObj.deploy_mode === 'slug_supabase') ? 'hidden' : ''} grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <input id="as-custom-domain" placeholder="Client Custom Domain (e.g. alishoes.com)" value="${editObj?.custom_domain || ''}" class="px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-xs font-mono" />
          <div id="as-domain-hint" class="p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border text-[11px] text-slate-600 dark:text-slate-300">
            <b>DNS for Vercel:</b> A Record <code>@</code> → <code>76.76.21.21</code> &bull; CNAME <code>www</code> → <code>cname.vercel-dns.com</code>
          </div>
        </div>
      </div>

      <div class="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="text-xs font-bold text-emerald-700 dark:text-emerald-400">Client's Own Gmail Supabase Connection</div>
          <div class="flex items-center gap-2">
            <span id="as-conn-badge" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${editObj?.supabase_url ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}">${editObj?.supabase_url ? '⏳ Ready to Verify' : '🟡 Shared Master DB'}</span>
            <button type="button" id="btn-test-client-sb" class="px-3 py-1 rounded-lg bg-slate-900 text-white dark:bg-emerald-600 text-[11px] font-bold">🔌 Test Connection</button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input id="as-sb-url" placeholder="Client Supabase URL (https://xxxx.supabase.co)" value="${editObj?.supabase_url || ''}" class="px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-xs" />
          <input id="as-sb-key" placeholder="Client Supabase Legacy Anon Key (eyJ...)" value="${editObj?.supabase_anon_key || ''}" class="px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-xs" />
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border space-y-2">
          <div class="text-xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400">1. Admin & Catalog Management (${ADMIN_CATALOG_FEATURES.length})</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto text-xs">
            ${ADMIN_CATALOG_FEATURES.map((f, idx) => {
              const checked = editObj ? (fMap[f.key] !== false) : true;
              return `<label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" class="as-feat" data-plan="${f.plan}" value="${f.key}" ${checked ? 'checked' : ''} /><span class="truncate">${idx + 1}. ${f.label} <span class="text-[10px] text-slate-400">(P${f.plan})</span></span></label>`;
            }).join('')}
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border space-y-2">
          <div class="text-xs font-extrabold uppercase text-emerald-600 dark:text-emerald-400">2. Orders, Sales & Reports (${ORDERS_SALES_FEATURES.length})</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto text-xs">
            ${ORDERS_SALES_FEATURES.map((f, idx) => {
              const checked = editObj ? (fMap[f.key] !== false) : true;
              return `<label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" class="as-feat" data-plan="${f.plan}" value="${f.key}" ${checked ? 'checked' : ''} /><span class="truncate">${idx + 1}. ${f.label} <span class="text-[10px] text-slate-400">(P${f.plan})</span></span></label>`;
            }).join('')}
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border space-y-2">
          <div class="text-xs font-extrabold uppercase text-sky-600 dark:text-sky-400">3. Customer & Support Features (${CUSTOMER_SUPPORT_FEATURES.length})</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto text-xs">
            ${CUSTOMER_SUPPORT_FEATURES.map((f, idx) => {
              const checked = editObj ? (fMap[f.key] !== false) : true;
              return `<label class="flex items-center gap-1.5 cursor-pointer"><input type="checkbox" class="as-feat" data-plan="${f.plan}" value="${f.key}" ${checked ? 'checked' : ''} /><span class="truncate">${idx + 1}. ${f.label} <span class="text-[10px] text-slate-400">(P${f.plan})</span></span></label>`;
            }).join('')}
          </div>
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border space-y-2">
          <div class="text-xs font-extrabold uppercase text-amber-600 dark:text-amber-400">4. Frontend Design & Size Control (${FRONTEND_CONTROL_FEATURES.length})</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto text-xs">
            ${FRONTEND_CONTROL_FEATURES.map((f, idx) => {
              const checked = editObj ? (fMap[f.key] !== false) : (f.key !== 'frontend_size_control');
              return `<label class="flex items-center gap-1.5 cursor-pointer ${f.key === 'frontend_size_control' ? 'col-span-full font-bold text-amber-700 dark:text-amber-300 bg-amber-100/60 dark:bg-amber-900/30 px-2 py-1 rounded-lg' : ''}"><input type="checkbox" class="as-feat" data-plan="${f.plan}" value="${f.key}" ${checked ? 'checked' : ''} /><span class="truncate">${idx + 1}. ${f.label} <span class="text-[10px] text-slate-400">(P${f.plan})</span></span></label>`;
            }).join('')}
          </div>
        </div>
      </div>

      <input id="as-plan-name" type="hidden" value="${editObj?.plan_name || 'Plan 5 (Enterprise All)'}" />
      <div class="flex gap-2">
        <button type="submit" class="px-6 py-2.5 rounded-xl text-white font-bold text-sm" style="background:var(--primary)">${editObj ? 'Update Assigned Store & Features' : 'Create & Assign Store'}</button>
        ${editObj ? `<button type="button" id="as-cancel-edit" class="px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold">Cancel Edit</button>` : ''}
      </div>
    </form>

    <div class="space-y-2.5">${stores.map(st => {
      const url = `${window.location.origin}/?store=${st.slug}`;
      const onCount = Object.values(st.features || {}).filter(v => v !== false).length || ALL_PLAN_FEATURES.length;
      const conn = storeConnCache[st.slug];
      const connBadge = !st.supabase_url
        ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-bold">🟡 Shared Master DB</span>`
        : conn?.status === 'connected'
          ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">🟢 Supabase Connected</span>`
          : conn?.status === 'unconnected'
            ? `<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">🔴 Unconnected</span>`
            : `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">⏳ Checking Supabase...</span>`;

      const modeLabel = st.deploy_mode === 'domain_hosting'
        ? '🖥️ Domain + Hosting'
        : st.deploy_mode === 'domain_supabase'
          ? '🌐 Domain + Supabase'
          : '🔗 Slug + Supabase';
      const primaryUrl = st.custom_domain ? `https://${st.custom_domain}` : url;
      return `<div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border flex flex-wrap items-center justify-between gap-3 text-xs shadow-sm">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-bold text-sm">${st.store_name}</span>
            <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">${st.plan_name || 'Custom'} • ${onCount}/${ALL_PLAN_FEATURES.length}</span>
            <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold">${modeLabel}</span>
            ${connBadge}
          </div>
          <div class="text-slate-500">${st.owner_email} • Slug: <b>${st.slug}</b>${st.custom_domain ? ` • Domain: <b class="text-indigo-600">${st.custom_domain}</b>` : ''}</div>
          <div class="text-indigo-500 font-mono text-[11px]">${primaryUrl}${st.custom_domain ? ` <span class="text-slate-400">(${url})</span>` : ''}</div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="as-overview px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm transition" data-slug="${st.slug}">👁 Set Store Overview</button>
          <button class="as-copy px-3 py-1.5 rounded-xl bg-indigo-100 text-indigo-700 font-bold" data-url="${primaryUrl}">Copy Link</button>
          <button class="as-export-cfg px-3 py-1.5 rounded-xl bg-sky-100 text-sky-900 font-bold" data-id="${st.id}" title="Download pre-configured js/config.js for client's own hosting">📦 Export config.js</button>
          <button class="as-edit px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-bold" data-id="${st.id}">Update / Features</button>
          <button class="as-del px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 font-bold" data-id="${st.id}">Remove</button>
        </div>
      </div>`;
    }).join('') || '<p class="text-xs text-slate-400">No assigned stores yet.</p>'}</div>
  `;

  // Auto-verify Supabase connection status for all assigned stores with custom URLs
  stores.forEach(async (st) => {
    if (st.supabase_url && !storeConnCache[st.slug]) {
      storeConnCache[st.slug] = await dbClient.testSupabaseConnection(st.supabase_url, st.supabase_anon_key);
      if (activeTab === 'assign_store') renderAdminTab();
    }
  });

  const runLiveConnCheck = async () => {
    const badge = document.getElementById('as-conn-badge');
    const u = document.getElementById('as-sb-url').value.trim();
    const k = document.getElementById('as-sb-key').value.trim();
    if (badge) { badge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800'; badge.textContent = '⏳ Testing...'; }
    const res = await dbClient.testSupabaseConnection(u, k);
    if (badge) {
      if (res.status === 'connected') {
        badge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700';
        badge.textContent = '🟢 ' + res.label;
      } else if (res.status === 'shared') {
        badge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
        badge.textContent = '🟡 ' + res.label;
      } else {
        badge.className = 'px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700';
        badge.textContent = '🔴 ' + res.label;
      }
    }
    return res;
  };

  if (editObj?.supabase_url) runLiveConnCheck();
  document.getElementById('btn-test-client-sb').addEventListener('click', runLiveConnCheck);

  el.querySelectorAll('.plan-btn').forEach(btn => btn.addEventListener('click', () => {
    const pNum = Number(btn.dataset.plan);
    document.getElementById('as-plan-name').value = btn.textContent.trim();
    el.querySelectorAll('.as-feat').forEach(cb => { cb.checked = Number(cb.dataset.plan) <= pNum; });
    adminAlerts.speakAction(`Plan ${pNum} selected`);
  }));

  el.querySelectorAll('.custom-plan-btn').forEach(btn => btn.addEventListener('click', () => {
    const list = state.db.settings.custom_plans || [];
    const cp = list[Number(btn.dataset.cidx)];
    if (!cp) return;
    document.getElementById('as-plan-name').value = cp.name;
    el.querySelectorAll('.as-feat').forEach(cb => { cb.checked = Boolean(cp.features?.[cb.value]); });
    adminAlerts.speakAction(`${cp.name} selected`);
    showToast(`Applied custom plan: ${cp.name}`, 'success');
  }));

  el.querySelectorAll('.custom-plan-del').forEach(btn => btn.addEventListener('click', async () => {
    const list = [...(state.db.settings.custom_plans || [])];
    list.splice(Number(btn.dataset.cidx), 1);
    applyLiveSettings({ custom_plans: list });
    await dbClient.updateSettings({ custom_plans: list });
    showToast('Custom plan removed', 'info');
    renderAdminTab();
  }));

  document.getElementById('btn-add-custom-plan')?.addEventListener('click', async () => {
    const planName = prompt('Enter New Custom Plan Name (e.g. Gold VIP Plan):');
    if (!planName || !planName.trim()) return;
    const feats = {};
    el.querySelectorAll('.as-feat').forEach(cb => { feats[cb.value] = cb.checked; });
    const list = [...(state.db.settings.custom_plans || []), { name: planName.trim(), features: feats }];
    applyLiveSettings({ custom_plans: list });
    await dbClient.updateSettings({ custom_plans: list });
    adminAlerts.speakAction('New custom plan saved');
    showToast(`Saved "${planName.trim()}"! Now available in top plan bar.`, 'success');
    renderAdminTab();
  });

  document.getElementById('as-cancel-edit')?.addEventListener('click', () => { editingAssignedId = null; renderAdminTab(); });

  document.getElementById('form-assign-store').addEventListener('submit', async (e) => {
    e.preventDefault();
    const connRes = await runLiveConnCheck();
    const slugVal = document.getElementById('as-slug').value.trim().toLowerCase().replace(/[^a-z0-9-]/g, '');
    storeConnCache[slugVal] = connRes;
    const feats = {};
    el.querySelectorAll('.as-feat').forEach(cb => { feats[cb.value] = cb.checked; });
    const selectedMode = el.querySelector('input[name="as-deploy-mode"]:checked')?.value || 'slug_supabase';
    const customDomainVal = (document.getElementById('as-custom-domain')?.value || '').trim();
    await dbClient.saveAssignedStore({
      id: editingAssignedId,
      store_name: document.getElementById('as-name').value.trim(),
      slug: slugVal,
      owner_email: document.getElementById('as-email').value.trim(),
      owner_password: document.getElementById('as-pass').value,
      supabase_url: document.getElementById('as-sb-url').value.trim(),
      supabase_anon_key: document.getElementById('as-sb-key').value.trim(),
      deploy_mode: selectedMode,
      custom_domain: selectedMode === 'slug_supabase' ? '' : customDomainVal,
      plan_name: document.getElementById('as-plan-name').value,
      features: feats
    });
    adminAlerts.speakAction(editingAssignedId ? 'Assigned store updated' : 'New store assigned');
    editingAssignedId = null;
    showToast(`Store saved! (${connRes.label})`, connRes.connected ? 'success' : 'error');
    await reloadApp();
  });

  el.querySelectorAll('.as-overview').forEach(b => b.addEventListener('click', () => {
    const sl = b.dataset.slug;
    sessionStorage.setItem('ls_super_overview', sl);
    window.location.href = `${window.location.origin}${window.location.pathname}?store=${encodeURIComponent(sl)}&overview=1`;
  }));
  const updateDeployHint = () => {
    const mode = el.querySelector('input[name="as-deploy-mode"]:checked')?.value || 'slug_supabase';
    const wrap = document.getElementById('as-domain-wrap');
    const hint = document.getElementById('as-domain-hint');
    if (wrap) wrap.classList.toggle('hidden', mode === 'slug_supabase');
    if (hint) {
      hint.innerHTML = mode === 'domain_hosting'
        ? '<b>Client Hosting Mode:</b> Save store, then click <b>📦 Export config.js</b> and replace <code>js/config.js</code> inside the project before uploading to client cPanel / VPS / Vercel.'
        : '<b>DNS for Vercel:</b> A Record <code>@</code> → <code>76.76.21.21</code> &bull; CNAME <code>www</code> → <code>cname.vercel-dns.com</code> (Add domain in Vercel → Settings → Domains)';
    }
  };
  el.querySelectorAll('input[name="as-deploy-mode"]').forEach(r => r.addEventListener('change', updateDeployHint));
  updateDeployHint();

  el.querySelectorAll('.as-export-cfg').forEach(b => b.addEventListener('click', () => {
    const st = stores.find(x => x.id === b.dataset.id);
    if (!st) return;
    const cfgContent = `// Auto-generated Client Hosting Config for ${st.store_name} (${st.slug})
// Master Hub controls Plan, Features & Active Status; Client data stays on Client Supabase.
export const SUPABASE_CONFIG = {
  url: '${SUPABASE_CONFIG.url}',
  anonKey: '${SUPABASE_CONFIG.anonKey}'
};

export const LOCKED_STORE_SLUG = '${st.slug}';
export const SUPERADMIN_EMAIL = '${SUPERADMIN_EMAIL}';

export const CURRENCIES = [
  { code: 'PKR', symbol: 'Rs.', rate: 1, label: 'PKR (Rs.)' },
  { code: 'USD', symbol: '$', rate: 0.0036, label: 'USD ($)' },
  { code: 'EUR', symbol: '€', rate: 0.0033, label: 'EUR (€)' },
  { code: 'GBP', symbol: '£', rate: 0.0028, label: 'GBP (£)' },
  { code: 'AED', symbol: 'AED ', rate: 0.0132, label: 'AED' },
  { code: 'SAR', symbol: 'SAR ', rate: 0.0135, label: 'SAR' }
];

export function processImageFile(file, maxDim = 1080) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('No file selected'));
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) { height = Math.round((height * maxDim) / width); width = maxDim; }
          else { width = Math.round((width * maxDim) / height); height = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', 0.85));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function formatPrice(amount, settings) {
  const rate = Number(settings?.exchange_rate || 1);
  const symbol = settings?.currency_symbol || 'Rs.';
  const converted = Number(amount || 0) * rate;
  if (settings?.currency === 'PKR') return symbol + ' ' + Math.round(converted).toLocaleString();
  return symbol + converted.toFixed(2);
}
`;
    const blob = new Blob([cfgContent], { type: 'application/javascript' });
    const dlUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = dlUrl; a.download = `config-${st.slug}.js`;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(dlUrl);
    showToast(`Downloaded config-${st.slug}.js! Rename to js/config.js for client hosting.`, 'success');
  }));

  el.querySelectorAll('.as-copy').forEach(b => b.addEventListener('click', () => { navigator.clipboard?.writeText(b.dataset.url); showToast('Store link copied!', 'success'); }));
  el.querySelectorAll('.as-edit').forEach(b => b.addEventListener('click', () => { editingAssignedId = b.dataset.id; renderAdminTab(); }));
  el.querySelectorAll('.as-del').forEach(b => b.addEventListener('click', async () => { if (!confirm('Remove assigned store?')) return; await dbClient.deleteAssignedStore(b.dataset.id); adminAlerts.speakAction('Assigned store removed'); await reloadApp(); }));
}

function renderBackupTab(el) {
  const s = state.db.settings;
  const superMode = isSuperAdmin();
  const slug = s.id || 'main';
  const assigned = state.db.assigned_stores || [];

  el.innerHTML = `
    <div class="max-w-4xl space-y-5">
      <div>
        <h2 class="font-heading text-2xl font-bold">Supabase Backup & Restore (Zero Data Mixing)</h2>
        <p class="text-xs text-slate-500 mt-1">Create isolated 1-file JSON backups directly from Supabase. ${superMode ? 'As Superadmin, you can back up your Master store, any single Client store separately, or ALL stores together in one cleanly separated personal archive.' : `Back up or restore all Supabase data for <b>${s.store_name || slug}</b> in 1 click.`}</p>
      </div>

      ${superMode ? `
        <div class="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-3">
          <div class="text-xs font-extrabold uppercase text-indigo-700 dark:text-indigo-300">Superadmin Backup Scope</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select id="bk-scope-select" class="px-3 py-2.5 rounded-xl border bg-white dark:bg-slate-900 text-xs font-bold">
              <option value="main">🏠 Master Store Only (main)</option>
              <option value="ALL_STORES">🌐 ALL Stores Combined (Master + Every Client Store — Separated)</option>
              ${assigned.map(st => `<option value="client:${st.slug}">🏪 Client Store Only: ${st.store_name} (${st.slug})</option>`).join('')}
            </select>
            <button type="button" id="btn-download-backup" class="py-2.5 px-4 rounded-xl text-white font-bold text-xs shadow" style="background:var(--primary)">⬇ Download 1-File Supabase Backup (.json)</button>
          </div>
        </div>
      ` : `
        <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-3">
          <div class="font-bold text-sm">⬇ Download Full Store Backup</div>
          <p class="text-xs text-slate-500">Exports Settings, Themes, Categories, Products, Orders, Customers, Reviews, Chat, Notifications & Traffic directly from Supabase.</p>
          <button type="button" id="btn-download-backup" class="px-6 py-2.5 rounded-xl text-white font-bold text-xs shadow" style="background:var(--primary)">Download 1-File Supabase Backup (.json)</button>
        </div>
      `}

      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-3">
        <div class="font-bold text-sm">⬆ Restore From Backup File (Auto-Downloads Safety Backup First)</div>
        <p class="text-xs text-slate-500">Upload any <code>.json</code> backup file (including single-store backups exported from MultiStore Hub Superadmin). All products, categories, settings, orders &amp; customers migrate cleanly into this standalone store, and a safety backup downloads first.</p>
        <label class="inline-block px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 font-bold text-xs cursor-pointer shadow">
          Choose Backup File & Restore to Supabase
          <input id="inp-restore-backup" type="file" accept=".json,application/json" class="hidden" />
        </label>
      </div>

      <div id="backup-status-box" class="hidden p-3.5 rounded-xl text-xs font-semibold border"></div>
    </div>
  `;

  const setStatus = (msg, ok = true) => {
    const box = document.getElementById('backup-status-box');
    if (!box) return;
    box.className = `p-3.5 rounded-xl text-xs font-semibold border ${ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300' : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/30 dark:text-rose-300'}`;
    box.textContent = msg;
    box.classList.remove('hidden');
  };

  const triggerDownload = (obj, filename) => {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  };

  document.getElementById('btn-download-backup')?.addEventListener('click', async () => {
    const btn = document.getElementById('btn-download-backup');
    const scope = superMode ? (document.getElementById('bk-scope-select')?.value || 'main') : slug;
    if (btn) { btn.disabled = true; btn.textContent = 'Exporting from Supabase...'; }
    try {
      const stamp = new Date().toISOString().slice(0, 10);
      if (superMode && scope === 'ALL_STORES') {
        const archive = await dbClient.exportAllStoresArchive(assigned);
        triggerDownload(archive, `MultiStoreByKads-ALL-STORES-${stamp}.json`);
        adminAlerts.speakAction('All stores backup archive downloaded');
        showToast('All-stores backup downloaded!', 'success');
        setStatus(`Archive downloaded with ${Object.keys(archive.stores || {}).length} isolated stores (no data mixed).`, true);
      } else if (superMode && scope.startsWith('client:')) {
        const targetSlug = scope.replace('client:', '');
        const stObj = assigned.find(x => x.slug === targetSlug);
        const payload = await dbClient.exportSingleStoreByConfig(stObj);
        triggerDownload(payload, `MultiStoreByKads-${targetSlug}-backup-${stamp}.json`);
        adminAlerts.speakAction(`Backup downloaded for ${stObj?.store_name || targetSlug}`);
        showToast(`Client backup downloaded (${targetSlug})!`, 'success');
        setStatus(`Isolated backup downloaded for client "${targetSlug}" (${payload.data.products.length} products, ${payload.data.orders.length} orders).`, true);
      } else {
        const payload = await dbClient.exportFullBackup(superMode);
        triggerDownload(payload, `MultiStoreByKads-${slug}-backup-${stamp}.json`);
        adminAlerts.speakAction('Full Supabase backup downloaded');
        showToast('Backup file downloaded!', 'success');
        setStatus(`Backup downloaded for "${slug}" (${payload.data.products.length} products, ${payload.data.orders.length} orders).`, true);
      }
    } catch (err) {
      showToast('Backup failed', 'error');
      setStatus('Backup error: ' + (err?.message || 'Unknown error'), false);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '⬇ Download 1-File Supabase Backup (.json)'; }
    }
  });

  document.getElementById('inp-restore-backup')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatus('Creating automatic safety backup before restore...', true);
    try {
      const safety = await dbClient.exportFullBackup(superMode);
      triggerDownload(safety, `SAFETY-BACKUP-${slug}-${Date.now()}.json`);
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.type === 'ALL_STORES_ARCHIVE' && parsed.stores) {
        setStatus('This is a multi-store archive. Please export the single Client Store backup (.json) from Superadmin and upload that file here.', false);
        showToast('Please upload a single-store backup file', 'error');
        return;
      }
      if (false) {
        const count = await dbClient.restoreAllStoresArchive(parsed, assigned);
        adminAlerts.speakAction('All stores archive restored');
        showToast(`Restored ${count} store(s) cleanly!`, 'success');
        setStatus(`Restored ${count} isolated store(s) from Superadmin archive.`, true);
        await reloadApp();
      } else {
        const nextDb = await dbClient.restoreFullBackup(parsed, superMode);
        applyLiveDB(nextDb);
        adminAlerts.speakAction('Store backup restored successfully');
        showToast('Backup restored live to Supabase!', 'success');
        setStatus(`Restored successfully! ${nextDb.products.length} products and ${nextDb.orders.length} orders are now live.`, true);
      }
    } catch (err) {
      showToast('Restore failed', 'error');
      setStatus('Restore failed: ' + (err?.message || 'Invalid JSON file'), false);
    } finally {
      e.target.value = '';
    }
  });
}

function renderSecretTab(el) {
  const s = state.db.settings; const custs = state.db.customers || [];
  el.innerHTML = `
    <h2 class="font-heading text-2xl font-bold mb-4">Secret Room & Demo Data</h2>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form id="form-sec-admin" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-3">
        <h3 class="font-bold text-sm">Change Store Admin Credentials</h3>
        <input id="sec-adm-email" type="email" required value="${s.admin_email || 'admin@mystore.com'}" class="w-full px-3 py-2 rounded-xl border bg-transparent text-sm" />
        <div class="relative">
          <input id="sec-adm-pass" type="password" required minlength="4" placeholder="Enter new Admin password" value="${s.admin_password || ''}" class="w-full px-3 py-2 pr-10 rounded-xl border bg-transparent text-sm" />
          <button type="button" class="pw-eye-btn absolute right-3 top-1/2 -translate-y-1/2 text-sm" data-target="sec-adm-pass">👁</button>
        </div>
        <button type="submit" class="px-4 py-2 rounded-xl text-white font-bold text-xs" style="background:var(--primary)">Update Admin Login</button>
      </form>
      <form id="form-sec-user" class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-3"><h3 class="font-bold text-sm">Change Customer Password</h3><select id="sec-u-id" class="w-full px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-sm">${custs.map(c => `<option value="${c.id}">${c.name} (${c.email})</option>`).join('')}</select><div class="relative"><input id="sec-u-pass" type="password" required placeholder="New Password" class="w-full px-3 py-2 pr-10 rounded-xl border bg-transparent text-sm" /><button type="button" class="pw-eye-btn absolute right-3 top-1/2 -translate-y-1/2 text-sm" data-target="sec-u-pass">👁</button></div><button type="submit" class="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">Update User Password</button></form>
      <div class="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-900 border space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-bold text-base">Custom Demo Data Generator & Reset</h3>
          <button type="button" id="btn-auto-demo" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">⚡ Auto-Set Recommended</button>
        </div>
        <div class="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800">
          <label class="text-xs font-extrabold uppercase text-indigo-700 dark:text-indigo-300">Select Business Niche / Store Type for Demo Data</label>
          <select id="dm-niche" class="w-full mt-1.5 px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-xs font-bold">
            <option value="fashion">1. 👕 Fashion & Clothing Brand</option>
            <option value="shoes">2. 👟 Shoes & Footwear Store</option>
            <option value="laptops">3. 💻 Laptops & Electronics Store</option>
            <option value="stationery">4. 📚 Stationery & Books Store</option>
            <option value="medical">5. 💊 Medical & Pharmacy Store</option>
            <option value="autoparts">6. 🚗 Auto Spare Parts Store</option>
            <option value="icecream">7. 🍦 Ice Cream & Gelato Parlor</option>
            <option value="bakery">8. 🎂 Bakery & Cake Shop</option>
            <option value="cosmetics">9. 💄 Cosmetics & Skincare Brand</option>
            <option value="perfumes">10. 🧴 Perfumes & Fragrances</option>
            <option value="jewelry">11. 💍 Jewelry & Luxury Watches</option>
            <option value="mobiles">12. 📱 Mobile Phones & Accessories</option>
            <option value="furniture">13. 🛋️ Furniture & Home Decor</option>
            <option value="grocery">14. 🍯 Grocery & Organic Mart</option>
            <option value="sports">15. 🏋️ Sports & Gym Gear</option>
            <option value="toys">16. 🧸 Kids & Toys Store</option>
            <option value="pets">17. 🐾 Pet Supplies & Food</option>
            <option value="kitchen">18. 🍳 Kitchen & Home Appliances</option>
            <option value="eyewear">19. 🕶️ Eyewear & Sunglasses</option>
            <option value="cafe">20. 🍔 Fast Food & Cafe</option>
          </select>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <div><label class="font-bold">Categories (3-Level)</label><input id="dm-cats" type="number" min="1" max="15" value="4" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent" /></div>
          <div><label class="font-bold">Products + Colors</label><input id="dm-prods" type="number" min="1" max="50" value="10" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent" /></div>
          <div><label class="font-bold">Hero Banners</label><input id="dm-hero" type="number" min="1" max="10" value="3" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent" /></div>
          <div><label class="font-bold">Sale Banners</label><input id="dm-sale" type="number" min="1" max="10" value="2" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent" /></div>
          <div><label class="font-bold">Partner Deals</label><input id="dm-partners" type="number" min="0" max="12" value="3" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent" /></div>
          <div><label class="font-bold">Custom Sections</label><input id="dm-customs" type="number" min="0" max="8" value="1" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent" /></div>
          <div><label class="font-bold">FAQ Questions</label><input id="dm-faqs" type="number" min="0" max="15" value="4" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent" /></div>
          <div><label class="font-bold">Orders (Mixed Status)</label><input id="dm-ords" type="number" min="0" max="25" value="4" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent" /></div>
          <div><label class="font-bold">Customer Reviews</label><input id="dm-revs" type="number" min="0" max="30" value="6" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent" /></div>
          <div><label class="font-bold">VIP Subscribers</label><input id="dm-subs" type="number" min="0" max="100" value="15" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent" /></div>
        </div>
        <div class="flex flex-wrap gap-3">
          <button id="btn-load-demo" class="px-5 py-2.5 rounded-xl text-white font-bold text-sm" style="background:var(--primary)">Load Custom Demo Data</button>
          <button id="btn-clear-db" class="px-5 py-2.5 rounded-xl bg-rose-600 text-white font-bold text-sm">Clear All Store Data</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('form-sec-admin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const newEmail = document.getElementById('sec-adm-email').value.trim().toLowerCase();
    const newPass = document.getElementById('sec-adm-pass').value;
    if (!newPass) { showToast('Please enter a password', 'error'); return; }
    if (isSuperAdmin()) {
      const res = await dbClient.updateSuperAdminPassword(newPass);
      if (!res.ok) { showToast(res.error || 'Failed to update Superadmin password', 'error'); return; }
      document.getElementById('sec-adm-pass').value = '';
      adminAlerts.speakAction('Superadmin password updated');
      showToast('Superadmin password updated live on Supabase Auth!', 'success');
      return;
    }
    applyLiveSettings({ admin_email: newEmail, admin_password: newPass });
    const saved = await dbClient.updateSettings({ admin_email: newEmail, admin_password: newPass });
    if (saved && saved._lastSyncError) {
      showToast('DB sync error: ' + saved._lastSyncError, 'error');
      return;
    }
    adminAlerts.speakAction('Admin credentials changed successfully');
    showToast('Store Admin login updated!', 'success');
  });
  document.getElementById('form-sec-user').addEventListener('submit', async (e) => { e.preventDefault(); const cust = custs.find(c => c.id === document.getElementById('sec-u-id').value); if (!cust) return; await dbClient.saveCustomer({ ...cust, password_hash: document.getElementById('sec-u-pass').value }); adminAlerts.speakAction('Customer password changed'); showToast('Updated!', 'success'); await reloadApp(); });
  document.getElementById('btn-auto-demo').addEventListener('click', () => {
    document.getElementById('dm-cats').value = 5; document.getElementById('dm-prods').value = 12;
    document.getElementById('dm-hero').value = 3; document.getElementById('dm-sale').value = 2;
    document.getElementById('dm-partners').value = 3; document.getElementById('dm-customs').value = 1;
    document.getElementById('dm-faqs').value = 4; document.getElementById('dm-ords').value = 5;
    document.getElementById('dm-revs').value = 8; document.getElementById('dm-subs').value = 24;
    adminAlerts.speakAction('Recommended quantities set for all sections');
  });
  document.getElementById('btn-load-demo').addEventListener('click', () => {
    const btn = document.getElementById('btn-load-demo');
    if (btn) { btn.disabled = true; btn.textContent = '⚡ Applying Live...'; }
    const counts = {
      businessType: document.getElementById('dm-niche')?.value || 'fashion',
      catsCount: Number(document.getElementById('dm-cats').value || 4),
      prodsCount: Number(document.getElementById('dm-prods').value || 10),
      heroCount: Number(document.getElementById('dm-hero').value || 3),
      saleCount: Number(document.getElementById('dm-sale').value || 2),
      partnerCount: Number(document.getElementById('dm-partners').value || 3),
      customCount: Number(document.getElementById('dm-customs').value || 1),
      faqCount: Number(document.getElementById('dm-faqs').value || 4),
      ordersCount: Number(document.getElementById('dm-ords').value || 4),
      reviewsCount: Number(document.getElementById('dm-revs').value || 6),
      subsCount: Number(document.getElementById('dm-subs').value || 15)
    };
    dbClient.loadDemoData(counts).then((nextDb) => {
      applyLiveDB(nextDb);
      adminAlerts.speakAction(`Loaded complete store demo with ${counts.prodsCount} products, banners, copy and animations`);
      showToast('Full Store Demo applied live in background!', 'success');
    }).finally(() => {
      const b = document.getElementById('btn-load-demo');
      if (b) { b.disabled = false; b.textContent = 'Load Custom Demo Data'; }
    });
  });
  document.getElementById('btn-clear-db').addEventListener('click', async () => {
    if (!confirm('Clear ALL store data?')) return;
    const emptyDb = await dbClient.clearAllData();
    applyLiveDB(emptyDb);
    adminAlerts.speakAction('All store data cleared');
    alert('Store data cleared!\n\nNew Reset Admin Login:\nEmail: reset.admin@store.pk\nPassword: Reset@2026#Kads');
    showToast('All store data cleared!', 'info');
  });
}

function renderHelpTab(el) {
  const superMode = isSuperAdmin();
  const vis = { ...DEFAULT_HELP_VISIBILITY, ...(state.masterFront?.help_visibility || {}) };
  const canSee = (key) => key !== 'superadmin_checklist';

  const HELP_KEYS = [
    { key: 'image_sizes', label: '1. Exact Recommended Image Sizes Table' },
    { key: 'reports_voice', label: '2. Reports, PDF & Voice/Mute Controls' },
    { key: 'catalog_products', label: '3. Categories & Products (Colors/Sizes)' },
    { key: 'orders_delivery', label: '4. Orders & Delivery Stock Rule' },
    { key: 'themes_fonts', label: '5. 60 Themes, Custom Fonts & CSS' },
    { key: 'chat_banners', label: '6. Live Chat, Banners & Sections' },
    { key: 'backup_demo', label: '7. Backup, Restore & 20-Niche Demo' },
    { key: 'superadmin_checklist', label: '8. Superadmin Client Onboarding & Hosting Guide' }
  ];

  el.innerHTML = `
    <div class="max-w-5xl space-y-6">
      <div class="p-5 rounded-2xl text-white shadow-md" style="background:var(--hero-gradient)">
        <h2 class="font-heading text-2xl font-extrabold">Store Owner Help & Complete Guide</h2>
        <p class="text-xs opacity-90 mt-1">Recommended image dimensions, tab instructions, and best practices for fast live performance.</p>
      </div>

      ${superMode ? `
      <div class="p-4 rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-700 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div class="text-xs font-extrabold uppercase text-amber-900 dark:text-amber-300">👑 Superadmin Help & Guide Visibility Control</div>
            <div class="text-[11px] text-slate-600 dark:text-slate-300">Select which sections are visible to your clients in their Help & Guide tab (Superadmin always sees all sections).</div>
          </div>
          <button type="button" id="btn-save-help-vis" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold shadow-sm">Save Client Visibility</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          ${HELP_KEYS.map(h => `
            <label class="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border cursor-pointer">
              <input type="checkbox" class="help-vis-cb" value="${h.key}" ${vis[h.key] !== false ? 'checked' : ''} />
              <span class="font-semibold truncate">${h.label}</span>
            </label>
          `).join('')}
        </div>
      </div>` : ''}

      ${canSee('image_sizes') ? `
      <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border overflow-x-auto">
        <h3 class="font-bold text-base mb-3">1. Exact Recommended Image Sizes (Upload Guide)</h3>
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr class="border-b bg-slate-50 dark:bg-slate-800/70 text-slate-500">
              <th class="p-2.5">Placement</th>
              <th class="p-2.5">Best Size (px)</th>
              <th class="p-2.5">Aspect Ratio</th>
              <th class="p-2.5">Format & Tip</th>
              <th class="p-2.5">Admin Tab</th>
            </tr>
          </thead>
          <tbody class="divide-y">
            <tr><td class="p-2.5 font-bold">Store Logo</td><td class="p-2.5">400 × 400 px</td><td class="p-2.5">1:1 Square</td><td class="p-2.5">PNG/WebP with transparent background</td><td class="p-2.5">Central Brain</td></tr>
            <tr><td class="p-2.5 font-bold">Hero Slider Banners</td><td class="p-2.5">1600 × 650 px</td><td class="p-2.5">16:6 Wide</td><td class="p-2.5">Keep main text centered; auto-crops cleanly on mobile</td><td class="p-2.5">Banners & Offer</td></tr>
            <tr><td class="p-2.5 font-bold">Sale / Flash Banners</td><td class="p-2.5">1400 × 500 px</td><td class="p-2.5">16:6 Wide</td><td class="p-2.5">High-contrast background for readability</td><td class="p-2.5">Banners & Offer</td></tr>
            <tr><td class="p-2.5 font-bold">Product Cover & Gallery</td><td class="p-2.5">1080 × 1080 px</td><td class="p-2.5">1:1 Square</td><td class="p-2.5">Up to 6 gallery photos + linked Color Swatch images</td><td class="p-2.5">Products</td></tr>
            <tr><td class="p-2.5 font-bold">Category Circles & Cards</td><td class="p-2.5">600 × 600 px</td><td class="p-2.5">1:1 Square</td><td class="p-2.5">Centered subject looks best inside circular rings</td><td class="p-2.5">Categories</td></tr>
            <tr><td class="p-2.5 font-bold">Partner Deal Cards</td><td class="p-2.5">800 × 500 px</td><td class="p-2.5">16:10 Landscape</td><td class="p-2.5">Brand logo or promo visual with external/internal link</td><td class="p-2.5">Partner Deals</td></tr>
            <tr><td class="p-2.5 font-bold">Custom Section Banner</td><td class="p-2.5">1200 × 600 px</td><td class="p-2.5">2:1 Wide</td><td class="p-2.5">Used in Split Image+Text or Full Banner custom blocks</td><td class="p-2.5">Section Order</td></tr>
          </tbody>
        </table>
      </div>` : ''}

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        ${canSee('reports_voice') ? `
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2">
          <div class="font-bold text-sm text-indigo-600">📊 Reports, PDF & Notification Controls</div>
          <p class="text-slate-600 dark:text-slate-300">Download A4 PDF reports for the full store or individual modules. Use <b>Screen Popups: MUTED</b> to hide on-screen banners while keeping sound alerts active, or turn <b>Sound & Voice: OFF</b> to silence audio completely.</p>
        </div>` : ''}

        ${canSee('catalog_products') ? `
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2">
          <div class="font-bold text-sm text-indigo-600">🗂 Categories & Products (Colors/Sizes)</div>
          <p class="text-slate-600 dark:text-slate-300">Create 3-level categories (Main → Sub → 3rd-Level). In <b>Products</b>, add sizes and circular <b>Color Variants</b> linked to individual product photos. Use <b>Featured Order</b> and <b>Unfeatured</b> tabs to sort positions with ↑ / ↓.</p>
        </div>` : ''}

        ${canSee('orders_delivery') ? `
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2">
          <div class="font-bold text-sm text-indigo-600">🛍 Orders & Delivery Stock Rule</div>
          <p class="text-slate-600 dark:text-slate-300">Click <b>Full Details</b> on any order to view customer phone, address, and itemized Color, Size & Quantity. Stock and Delivered Revenue update automatically when an order is marked <b>Delivered</b>.</p>
        </div>` : ''}

        ${canSee('themes_fonts') ? `
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2">
          <div class="font-bold text-sm text-indigo-600">🎨 60 Themes, Custom Fonts & CSS</div>
          <p class="text-slate-600 dark:text-slate-300">Pick from 60 themes (including 4-color gradients) or create custom themes and Google Fonts. Theme changes live-update the Announcement Bar, Header, Footer Cards, and Buttons. Click <b>Restore Storefront Defaults</b> anytime.</p>
        </div>` : ''}

        ${canSee('chat_banners') ? `
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2">
          <div class="font-bold text-sm text-indigo-600">💬 Live Chat, Banners & Sections</div>
          <p class="text-slate-600 dark:text-slate-300">Press <b>Enter</b> on desktop to send chat replies instantly. Add, Edit, or Delete Hero and Sale banners in <b>Banners & Offer</b>, and reorder homepage sections or FAQs in <b>Section Order</b>.</p>
        </div>` : ''}

        ${canSee('backup_demo') ? `
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2">
          <div class="font-bold text-sm text-indigo-600">💾 Backup, Restore & 20-Niche Demo</div>
          <p class="text-slate-600 dark:text-slate-300">Use <b>Backup & Restore</b> for 1-file JSON backups directly from Supabase. In <b>Secret Room & Demo</b>, choose from 20 business niches to load matching categories, products, hero & sale banners, FAQs, and copy.</p>
        </div>` : ''}
      </div>

      ${canSee('superadmin_checklist') ? `
      <div class="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 space-y-2 text-xs">
        <div class="font-bold text-sm text-emerald-800 dark:text-emerald-300">👑 Superadmin Checklist: 3 Client Deployment Modes</div>
        <ol class="list-decimal pl-5 space-y-1 text-slate-700 dark:text-slate-300">
          <li><b>Mode 1 (Slug + Supabase):</b> Run <code>supabase/schema.sql</code> on client's Supabase → Enter URL & Anon Key in <b>Assign Store</b> → Share <code>/?store=slug</code>.</li>
          <li><b>Mode 2 (Domain + Supabase):</b> Select Mode 2, enter client's domain (e.g. <code>alishoes.com</code>), add domain in Vercel → Settings → Domains, and point DNS (A <code>@</code> → <code>76.76.21.21</code>, CNAME <code>www</code> → <code>cname.vercel-dns.com</code>).</li>
          <li><b>Mode 3 (Domain + Client Hosting):</b> Select Mode 3, save store, click <b>📦 Export config.js</b>, replace <code>js/config.js</code> inside the project folder, and upload to client's cPanel / VPS / Vercel.</li>
        </ol>
      </div>` : ''}
    </div>
  `;

  document.getElementById('btn-save-help-vis')?.addEventListener('click', async () => {
    const nextVis = {};
    el.querySelectorAll('.help-vis-cb').forEach(cb => { nextVis[cb.value] = cb.checked; });
    const nextMf = { ...(state.masterFront || DEFAULT_MASTER_FRONT), help_visibility: nextVis };
    state.masterFront = await dbClient.saveMasterFront(nextMf);
    adminAlerts.speakAction('Client help and guide visibility saved');
    showToast('Help & Guide visibility updated for all clients!', 'success');
    renderAdminTab();
  });
}
