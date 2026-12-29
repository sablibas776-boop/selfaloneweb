import { dbClient, getStoreSlug, DEFAULT_COPY, DEFAULT_MASTER_FRONT } from './supabase-client.js';
import { applyTheme } from './themes.js';
import { formatPrice, processImageFile } from './config.js';
import { openAdminPanel, refreshAdminIfOpen, navigateAdminTo } from './admin.js';
import { adminAlerts } from './notifications.js';

export const state = {
  db: null,
  user: JSON.parse(sessionStorage.getItem(`ls_current_user_${getStoreSlug()}`) || 'null'),
  isAdmin: sessionStorage.getItem(`ls_is_admin_${getStoreSlug()}`) === 'true',
  isSuperOverview: false,
  assignedStore: null,
  masterFront: { ...DEFAULT_MASTER_FRONT },
  visitorTag: '',
  cart: JSON.parse(sessionStorage.getItem('ls_cart') || '[]'),
  wishlist: JSON.parse(sessionStorage.getItem('ls_wishlist') || '[]'),
  selectedCategoryId: null,
  searchQuery: '',
  heroIndex: 0,
  activeProductId: null,
  selectedColorIdx: 0,
  selectedSize: '',
  checkoutMode: 'cart',
  buyNowProduct: null,
  chatPendingImage: ''
};

let heroTimer = null;
let countdownTimer = null;

export function showToast(msg, type = 'info') {
  if (adminAlerts?.screenMuted) return;
  const box = document.getElementById('toast-box');
  if (!box) return;
  const el = document.createElement('div');
  const colors = type === 'error' ? 'bg-rose-600' : type === 'success' ? 'bg-emerald-600' : 'bg-slate-900 dark:bg-slate-700';
  el.className = `${colors} text-white px-4 py-2.5 rounded-xl shadow-lg text-sm font-medium anim-fade-up`;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

export function wirePasswordEyes(root = document) {
  root.querySelectorAll('.pw-eye-btn').forEach(btn => {
    btn.onclick = () => {
      const inp = document.getElementById(btn.dataset.target);
      if (!inp) return;
      inp.type = inp.type === 'password' ? 'text' : 'password';
      btn.textContent = inp.type === 'password' ? '👁' : '🙈';
    };
  });
}

function initVisitorTag() {
  let tag = sessionStorage.getItem('ls_visitor_tag');
  if (!tag) {
    let counter = Number(sessionStorage.getItem('ls_visitor_counter') || '0') + 1;
    sessionStorage.setItem('ls_visitor_counter', String(counter));
    tag = `Visitor ${counter}`;
    sessionStorage.setItem('ls_visitor_tag', tag);
  }
  state.visitorTag = tag;
}

async function detectTrafficAndGeo() {
  const ref = document.referrer || '';
  const ua = navigator.userAgent || '';
  const device = /Mobi|Android|iPhone|iPad/i.test(ua) ? 'Mobile' : 'Desktop';
  const browser = ua.includes('Edg') ? 'Edge' : ua.includes('Chrome') ? 'Chrome' : ua.includes('Firefox') ? 'Firefox' : ua.includes('Safari') ? 'Safari' : 'Browser';
  const os = ua.includes('Win') ? 'Windows' : ua.includes('Android') ? 'Android' : ua.includes('iPhone') || ua.includes('iPad') ? 'iOS' : ua.includes('Mac') ? 'macOS' : 'Linux';
  let source = 'Direct';
  if (ref.includes('facebook') || ref.includes('fb.')) source = 'Facebook';
  else if (ref.includes('instagram')) source = 'Instagram';
  else if (ref.includes('tiktok')) source = 'TikTok';
  else if (ref.includes('youtube')) source = 'YouTube';
  else if (ref.includes('google')) source = 'Google Search';
  else if (ref) { try { source = new URL(ref).hostname; } catch { source = 'Referral'; } }

  let country = 'Unknown', city = 'Unknown', ip = '0.0.0.0';
  try {
    const res = await fetch('https://ipwho.is/', { signal: AbortSignal.timeout(2500) });
    if (res.ok) {
      const geo = await res.json();
      if (geo.success !== false) {
        country = geo.country || 'Unknown';
        city = geo.city || 'Unknown';
        ip = geo.ip || '0.0.0.0';
      }
    }
  } catch {}
  return { source, ref, device, browser, os, country, city, ip };
}

async function syncAssignedStoreFromMaster() {
  let slug = getStoreSlug();
  let remote = null;
  if (slug === 'main') {
    const byDom = await dbClient.fetchAssignedStoreByDomain(window.location.hostname);
    if (byDom && byDom.is_active !== false) {
      window.__RESOLVED_STORE_SLUG = byDom.slug;
      dbClient.slug = byDom.slug;
      slug = byDom.slug;
      remote = byDom;
      state.user = JSON.parse(sessionStorage.getItem(`ls_current_user_${slug}`) || 'null');
      state.isAdmin = sessionStorage.getItem(`ls_is_admin_${slug}`) === 'true';
    } else {
      state.assignedStore = null;
      return;
    }
  } else {
    remote = await dbClient.fetchAssignedStoreConfig(slug);
  }
  const localMatch = (state.db?.assigned_stores || []).find(s => s.slug === slug);
  const found = remote || localMatch || null;
  state.assignedStore = (found && found.is_active !== false) ? found : null;
  if (state.assignedStore?.supabase_url && state.assignedStore?.supabase_anon_key) {
    dbClient.switchProject(state.assignedStore.supabase_url, state.assignedStore.supabase_anon_key);
  }
}

function resolveAssignedStore() {
  const slug = getStoreSlug();
  if (slug === 'main') { state.assignedStore = null; return; }
  if (!state.assignedStore && state.db?.assigned_stores) {
    const found = state.db.assigned_stores.find(s => s.slug === slug && s.is_active !== false);
    state.assignedStore = found || null;
  }
}

export function isSuperAdmin() {
  return false;
}

export function isFeatureOn(key) {
  if (key === 'assign_store' || key === 'master_front') return false;
  return true;
}

export function canEditFrontendSizes() {
  return true;
}

function renderAllUI() {
  resolveAssignedStore();
  const s = state.db.settings;
  applyTheme(s.theme_id, s.dark_mode, s.font_family || 'Plus Jakarta Sans', s.custom_themes || []);
  applyDynamicVars(s);
  renderAnnouncementBar(s);
  renderNavbar();
  renderDesktopMegaNav();
  renderStorefront();
  renderHamburgerTree();
  renderNotifications();
  renderCart();
  renderWishlistBadge();
  renderChatMessages();
  renderContactInfo(s);
  refreshAdminIfOpen();
  if (window.lucide) window.lucide.createIcons();
}

export function applyLiveSettings(patch) {
  if (!state.db) state.db = dbClient.getLocal();
  state.db.settings = { ...state.db.settings, ...patch, updated_at: new Date().toISOString() };
  dbClient.markMutated();
  dbClient.saveLocal(state.db);
  renderAllUI();
}

export function applyLiveDB(nextDb) {
  state.db = nextDb;
  dbClient.markMutated();
  dbClient.saveLocal(state.db);
  renderAllUI();
}

export async function reloadApp() {
  state.db = await dbClient.loadAll();
  renderAllUI();
}

function applyDynamicVars(s) {
  const root = document.documentElement;
  const cs = s.cat_settings || {};
  const hs = s.hero_settings || {};
  const ls = s.layout_settings || {};
  const mf = state.masterFront || DEFAULT_MASTER_FRONT;
  const lockedByMaster = Boolean(state.assignedStore && mf.lock_assigned !== false && state.assignedStore.features?.frontend_size_control !== true);

  const circleSize = lockedByMaster ? (mf.cat_circle_size || 96) : (cs.circle_size || 96);
  const heroDesktop = lockedByMaster ? (mf.hero_height_desktop || 520) : (hs.height_desktop || 520);
  const heroMobile = lockedByMaster ? (mf.hero_height_mobile || 340) : (hs.height_mobile || 340);
  const catalogCols = lockedByMaster ? (mf.catalog_cols || 4) : (ls.catalog_cols || 4);
  const containerW = lockedByMaster ? (mf.container_width || '1640px') : (ls.container_width || '1640px');

  root.style.setProperty('--cat-size', `${circleSize}px`);
  root.style.setProperty('--cat-speed', `${cs.scroll_speed || 28}s`);
  root.style.setProperty('--cat-dir', cs.scroll_direction === 'right' ? 'reverse' : 'normal');
  root.style.setProperty('--hero-h-desktop', `${heroDesktop}px`);
  root.style.setProperty('--hero-h-mobile', `${heroMobile}px`);
  root.style.setProperty('--catalog-cols', `${catalogCols}`);
  root.style.setProperty('--container-max', containerW);
  const ab = s.announcement_bar || {};
  root.style.setProperty('--ann-speed', `${ab.speed || 22}s`);
}

function renderAnnouncementBar(s) {
  const bar = document.getElementById('announcement-bar');
  const track = document.getElementById('announcement-track');
  const ab = s.announcement_bar || {};
  if (!ab.enabled || !ab.text) { bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');
  const useCustomAnnBg = ab.use_custom_bg && ab.bg_color;
  bar.style.background = useCustomAnnBg ? ab.bg_color : 'var(--ann-bg, var(--hero-gradient))';
  bar.style.color = ab.text_color || '#ffffff';
  bar.style.opacity = ab.opacity ?? 1;
  track.innerHTML = `<span>${ab.text}</span>`.repeat(6);
}

function renderNavbar() {
  const s = state.db.settings;
  const slug = getStoreSlug();
  const displayName = state.assignedStore
    ? ((s.store_name && s.store_name !== slug.toUpperCase() && s.store_name !== 'MultiStoreByKads' && s.store_name !== 'CozyCarry PK') ? s.store_name : state.assignedStore.store_name)
    : (s.store_name || 'My Online Store');
  document.title = displayName;
  document.getElementById('nav-store-name').textContent = displayName;
  document.getElementById('footer-brand').textContent = displayName;
  document.getElementById('footer-brand-copy').textContent = displayName;
  const wm = document.getElementById('footer-watermark-text');
  if (wm) wm.textContent = displayName.toLowerCase().replace(/\s+/g, '');
  const fEmb = document.getElementById('footer-emblem-letter');
  if (fEmb) fEmb.textContent = displayName.charAt(0).toUpperCase();
  const fLogo = document.getElementById('footer-logo-img');
  const fLogoFb = document.getElementById('footer-logo-fb');
  if (fLogo && fLogoFb) {
    if (s.logo_url) { fLogo.src = s.logo_url; fLogo.classList.remove('hidden'); fLogoFb.classList.add('hidden'); }
    else { fLogo.classList.add('hidden'); fLogoFb.classList.remove('hidden'); fLogoFb.textContent = displayName.charAt(0).toUpperCase(); }
  }
  const subBadge = document.getElementById('subscriber-count-badge');
  if (subBadge) {
    const subTotal = Array.isArray(s.subscribers) ? s.subscribers.length : 0;
    subBadge.textContent = `👥 ${subTotal.toLocaleString()} Subscribers`;
  }
  const cp = s.copy_settings || {};
  document.getElementById('footer-copy').textContent = cp.footer_text || '';
  document.getElementById('footer-year').textContent = new Date().getFullYear();
  const setTxt = (id, val) => { const el = document.getElementById(id); if (el && val) el.textContent = val; };
  const gSearch = document.getElementById('global-search');
  if (gSearch && cp.search_placeholder) gSearch.placeholder = cp.search_placeholder;
  const mSearch = document.getElementById('mobile-search');
  if (mSearch && cp.search_placeholder) mSearch.placeholder = cp.search_placeholder;
  setTxt('drawer-menu-heading', cp.menu_heading || 'Menu & Categories');
  setTxt('btn-reset-cat-filter', cp.show_all_btn || 'Show All Products');
  setTxt('contact-badge', cp.contact_badge || 'Get In Touch');
  setTxt('contact-heading', cp.contact_heading || 'Contact Us');
  setTxt('contact-subheading', cp.contact_subheading || 'Have a question about an order or product? Reach out anytime.');
  setTxt('btn-contact-send', cp.contact_btn || 'Send Message');
  setTxt('footer-quick-links-heading', cp.footer_quick_links_heading || 'Quick Links');
  setTxt('footer-care-heading', cp.footer_care_heading || 'Customer Care');
  setTxt('newsletter-heading', cp.newsletter_heading || 'Newsletter');
  setTxt('newsletter-subheading', cp.newsletter_subheading || 'Subscribe for weekly deals & flash sales.');
  setTxt('btn-newsletter-join', cp.newsletter_btn || 'Join');
  setTxt('cart-heading', cp.cart_heading || 'Your Cart');
  setTxt('btn-cart-checkout', cp.checkout_btn || 'Proceed to Checkout');
  setTxt('checkout-heading', cp.checkout_heading || 'Complete Your Order');
  const webOrdBtn = document.getElementById('btn-submit-web-order');
  if (webOrdBtn) webOrdBtn.innerHTML = `<i data-lucide="globe" class="w-4 h-4"></i> ${cp.web_order_btn || 'Order via Web'}`;
  const waOrdBtn = document.getElementById('btn-submit-wa-order');
  if (waOrdBtn) waOrdBtn.innerHTML = `<i data-lucide="message-circle" class="w-4 h-4"></i> ${cp.wa_order_btn || 'Order via WhatsApp'}`;

  const logoImg = document.getElementById('nav-logo');
  const logoFallback = document.getElementById('nav-logo-fallback');
  if (s.logo_url) { logoImg.src = s.logo_url; logoImg.classList.remove('hidden'); logoFallback.classList.add('hidden'); }
  else { logoImg.classList.add('hidden'); logoFallback.classList.remove('hidden'); logoFallback.textContent = displayName.charAt(0).toUpperCase(); }

  const authBtn = document.getElementById('btn-auth-open');
  const adminBtn = document.getElementById('btn-open-admin');

  if (state.isAdmin) {
    authBtn.classList.add('hidden');
    authBtn.classList.remove('inline-flex');
    adminBtn.classList.remove('hidden');
    adminBtn.classList.add('inline-flex');
  } else if (state.user) {
    authBtn.classList.remove('hidden');
    authBtn.classList.add('inline-flex');
    authBtn.textContent = state.user.name.split(' ')[0];
    adminBtn.classList.add('hidden');
    adminBtn.classList.remove('inline-flex', 'sm:inline-flex');
  } else {
    authBtn.classList.remove('hidden');
    authBtn.classList.add('inline-flex');
    authBtn.textContent = cp.signin_btn || 'Sign In';
    adminBtn.classList.add('hidden');
    adminBtn.classList.remove('inline-flex', 'sm:inline-flex');
  }

  const chatToggle = document.getElementById('btn-chat-toggle');
  if (chatToggle) chatToggle.style.display = isFeatureOn('chat') ? 'flex' : 'none';
  const wishBtn = document.getElementById('btn-wishlist'); if (wishBtn) wishBtn.style.display = isFeatureOn('wishlist') ? '' : 'none';
  const trkBtn = document.getElementById('btn-track-order'); if (trkBtn) trkBtn.style.display = isFeatureOn('track_order') ? '' : 'none';
  const dmBtn = document.getElementById('btn-theme-toggle'); if (dmBtn) dmBtn.style.display = isFeatureOn('dark_mode') ? '' : 'none';
  const secContact = document.getElementById('sec-contact'); if (secContact) secContact.style.display = isFeatureOn('contact_us') ? '' : 'none';
  const waBtn = document.getElementById('btn-submit-wa-order'); if (waBtn) waBtn.style.display = isFeatureOn('whatsapp_order') ? 'flex' : 'none';
  document.getElementById('chat-store-title').textContent = `${displayName} Support`;
  const cLogo = document.getElementById('chat-store-logo'); const cFb = document.getElementById('chat-store-logo-fb');
  if (s.logo_url) { cLogo.src = s.logo_url; cLogo.classList.remove('hidden'); cFb.classList.add('hidden'); }
  else { cLogo.classList.add('hidden'); cFb.classList.remove('hidden'); cFb.textContent = displayName.charAt(0).toUpperCase(); }
  document.getElementById('chat-identity-label').innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span> ${state.user ? state.user.name : state.visitorTag} • Online`;

  const slinks = s.social_links || {};
  const applySoc = (id, url) => {
    const el = document.getElementById(id);
    if (!el) return;
    const clean = (url || '').trim();
    if (clean) {
      el.href = clean.startsWith('http') ? clean : `https://${clean}`;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    } else {
      el.href = '#sec-contact';
      el.removeAttribute('target');
      el.removeAttribute('rel');
    }
  };
  applySoc('footer-soc-fb', slinks.facebook);
  applySoc('footer-soc-ig', slinks.instagram);
  applySoc('footer-soc-tt', slinks.tiktok);
  applySoc('footer-soc-yt', slinks.youtube);
}

function renderContactInfo(s) {
  const ci = s.contact_info || {};
  document.getElementById('contact-phone').textContent = ci.phone || '(021) 11-11-COZY';
  document.getElementById('contact-email').textContent = ci.email || 'support@cozycarry.pk';
  document.getElementById('contact-address').textContent = ci.address || 'Main Boulevard, Faisalabad';
}

function renderDesktopMegaNav() {
  const nav = document.getElementById('desktop-mega-nav');
  const cats = state.db.categories || [];
  const l1 = cats.filter(c => c.level === 1);
  if (!l1.length) { nav.innerHTML = ''; return; }
  nav.innerHTML = `
    <div class="max-w-7xl mx-auto px-6 flex items-center justify-center gap-6 h-11 text-xs font-bold uppercase tracking-wide">
      <button class="mega-cat-pick hover:text-[var(--primary)] transition ${!state.selectedCategoryId ? 'text-[var(--primary)]' : ''}" data-cat-id="">All</button>
      ${l1.map(c1 => {
        const l2 = cats.filter(c => c.level === 2 && c.parent_id === c1.id);
        const featProd = (state.db.products || []).find(p => p.cat_level1 === c1.id);
        return `
          <div class="nav-cat-item relative h-full flex items-center">
            <button class="mega-cat-pick hover:text-[var(--primary)] transition py-2 ${state.selectedCategoryId === c1.id ? 'text-[var(--primary)]' : ''}" data-cat-id="${c1.id}">${c1.name}</button>
            ${l2.length ? `
              <div class="mega-menu fixed left-0 right-0 top-[108px] mx-auto max-w-[1440px] bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/70 dark:border-slate-800/70 shadow-2xl rounded-b-2xl p-6 z-50 grid grid-cols-4 gap-6 normal-case font-normal">
                <div class="col-span-3 grid grid-cols-3 gap-5">
                  ${l2.map(c2 => {
                    const l3 = cats.filter(c => c.level === 3 && c.parent_id === c2.id);
                    return `<div><button class="mega-cat-pick font-heading font-bold text-xs uppercase tracking-wider mb-2 hover:text-[var(--primary)] block" data-cat-id="${c2.id}">${c2.name}</button><ul class="space-y-1.5">${l3.map(c3 => `<li><button class="mega-cat-pick text-xs text-slate-600 dark:text-slate-300 hover:text-[var(--primary)] transition" data-cat-id="${c3.id}">${c3.name}</button></li>`).join('')}</ul></div>`;
                  }).join('')}
                </div>
                ${featProd ? `<div class="border-l border-slate-200 dark:border-slate-800 pl-5 flex flex-col items-center text-center"><div class="text-[11px] font-bold uppercase text-slate-400 mb-2">${featProd.name}</div><img src="${featProd.cover_image}" class="w-28 h-28 rounded-xl object-cover mb-2" /><div class="text-xs font-bold mb-2" style="color:var(--primary)">${formatPrice(featProd.sale_price, state.db.settings)}</div><button class="mega-prod-open text-xs font-bold underline" data-prod-id="${featProd.id}">SHOP NOW</button></div>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
  nav.querySelectorAll('.mega-cat-pick').forEach(b => b.addEventListener('click', () => { state.selectedCategoryId = b.dataset.catId || null; renderStorefront(); renderDesktopMegaNav(); if (window.lucide) window.lucide.createIcons(); document.getElementById('sec-catalog')?.scrollIntoView({ behavior: 'smooth' }); }));
  nav.querySelectorAll('.mega-prod-open').forEach(b => b.addEventListener('click', () => openProductModal(b.dataset.prodId)));
}

function renderStorefront() {
  const container = document.getElementById('storefront-sections');
  const pdp = document.getElementById('product-detail-page');
  if (state.activeProductId) {
    container.classList.add('hidden');
    if (pdp) {
      pdp.classList.remove('hidden');
      renderProductDetailPage(state.activeProductId);
    }
    return;
  }
  if (pdp) pdp.classList.add('hidden');
  container.classList.remove('hidden');

  const s = state.db.settings;
  const order = Array.isArray(s.sections_order) ? s.sections_order : ['hero', 'categories', 'main_categories', 'weekly_offer', 'featured_products', 'catalog', 'affiliate_products', 'partners', 'reviews_wall', 'faq', 'sale_banner'];
  const defaultAnim = s.animation_style || 'anim-fade-up';
  const secAnims = s.section_animations || {};
  const animFor = (k) => secAnims[k] || defaultAnim;

  const builders = {
    hero: (a) => (isFeatureOn('hero_slider') ? buildHeroSection(a) : ''),
    categories: (a) => (isFeatureOn('top_categories') ? buildCategoriesSection(a) : ''),
    main_categories: (a) => (isFeatureOn('main_categories') ? buildMainCategoriesSection(a) : ''),
    weekly_offer: (a) => (isFeatureOn('weekly_offer') ? buildWeeklyOfferSection(a) : ''),
    featured_products: (a) => (isFeatureOn('featured_products') ? buildFeaturedProductsSection(a) : ''),
    catalog: buildCatalogSection,
    affiliate_products: (a) => (isFeatureOn('affiliate') ? buildAffiliateSection(a) : ''),
    partners: (a) => (isFeatureOn('partner_deals') ? buildPartnersSection(a) : ''),
    reviews_wall: (a) => (isFeatureOn('reviews') ? buildReviewsWallSection(a) : ''),
    faq: (a) => buildFaqSection(a),
    sale_banner: (a) => (isFeatureOn('sale_banners') ? buildSaleBannerSection(a) : '')
  };

  const customSecs = s.custom_sections || [];
  container.innerHTML = order.map(key => {
    if (builders[key]) return builders[key](animFor(key));
    const cs = customSecs.find(x => x.id === key);
    if (cs) return buildCustomSection(cs, animFor(key));
    return '';
  }).join('');
  attachHeroEvents();
  attachStorefrontCardEvents();
  startWeeklyCountdown();
}

function buildHeroSection(anim) {
  const slides = state.db.settings.hero_slides || [];
  if (!slides.length) return '';
  const active = slides[state.heroIndex % slides.length];
  const hs = state.db.settings.hero_settings || {};
  const useAnim = anim || hs.animation || 'anim-fade-up';
  return `
    <section id="sec-hero" class="relative w-full overflow-hidden ${useAnim}">
      <div class="relative hero-banner-box w-full flex items-center" style="background: var(--hero-gradient)">
        <img src="${active.image}" alt="${active.title}" class="hero-slide absolute inset-0 w-full h-full object-cover opacity-55" />
        <div class="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/45 to-transparent"></div>
        <div class="relative z-10 store-container px-4 sm:px-8 lg:px-10 w-full text-white">
          <span class="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 bg-white/15 backdrop-blur-md border border-white/20">${state.db.settings.copy_settings?.hero_badge || 'New Collection'}</span>
          <h1 class="font-heading text-3xl sm:text-5xl lg:text-6xl font-extrabold max-w-2xl leading-tight mb-3">${state.db.settings.copy_settings?.hero_heading || active.title}</h1>
          <p class="text-sm sm:text-lg text-slate-200 max-w-xl mb-6">${state.db.settings.copy_settings?.hero_subheading || active.subtitle || ''}</p>
          <a href="#sec-catalog" class="inline-block px-6 py-3 rounded-xl font-semibold text-sm text-white shadow-lg transition hover:scale-105" style="background: var(--primary)">${state.db.settings.copy_settings?.hero_btn || active.cta || 'Shop Now'}</a>
        </div>
        ${slides.length > 1 ? `
          <button id="hero-prev" class="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 text-white hover:bg-black/70"><i data-lucide="chevron-left" class="w-5 h-5"></i></button>
          <button id="hero-next" class="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/40 text-white hover:bg-black/70"><i data-lucide="chevron-right" class="w-5 h-5"></i></button>
        ` : ''}
      </div>
    </section>
  `;
}

function buildCategoriesSection(anim) {
  const cats = state.db.categories || [];
  const l3 = cats.filter(c => c.level === 3);
  const circleCats = l3.length ? l3 : cats;
  const copy = state.db.settings.copy_settings || {};
  return `
    <section id="sec-categories" class="store-container px-3 sm:px-6 lg:px-8 py-8 w-full ${anim}">
      <div class="flex items-end justify-between mb-5">
        <div class="mx-auto text-center">
          <h2 class="font-heading text-xl sm:text-2xl font-bold">${copy.categories_heading || 'Top Categories'}</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">${copy.categories_subheading || 'Explore trending 3rd-level collections'}</p>
        </div>
        ${state.selectedCategoryId ? `<button id="btn-clear-cat" class="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800">Clear Filter</button>` : ''}
      </div>
      ${circleCats.length ? `
        <div class="relative flex items-center">
          <button id="cat-arrow-left" class="hidden sm:flex shrink-0 w-9 h-9 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow items-center justify-center mr-2 hover:scale-105 transition" style="color:var(--primary)"><i data-lucide="chevron-left" class="w-5 h-5"></i></button>
          <div id="cat-scroll-container" class="flex-1 overflow-x-auto scroll-smooth py-2 no-scrollbar">
            <div class="marquee-track gap-6 px-2">
              ${[...circleCats, ...circleCats].map(c => `
                <button class="cat-filter-btn shrink-0 flex flex-col items-center gap-2 group" data-cat-id="${c.id}">
                  <div class="cat-circle-ring ${state.selectedCategoryId === c.id ? 'ring-2 ring-amber-400' : ''}">
                    <div class="cat-circle-inner rounded-full overflow-hidden bg-white dark:bg-slate-800 flex items-center justify-center">
                      ${c.image_url ? `<img src="${c.image_url}" alt="${c.name}" class="w-full h-full object-cover" />` : `<span class="font-bold text-lg">${c.name.charAt(0)}</span>`}
                    </div>
                  </div>
                  <span class="text-xs sm:text-sm font-semibold text-center max-w-[100px] truncate group-hover:text-[var(--primary)]">${c.name}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <button id="cat-arrow-right" class="hidden sm:flex shrink-0 w-9 h-9 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow items-center justify-center ml-2 hover:scale-105 transition" style="color:var(--primary)"><i data-lucide="chevron-right" class="w-5 h-5"></i></button>
        </div>
      ` : '<p class="text-sm text-slate-400 text-center">No categories yet.</p>'}
    </section>
  `;
}

function buildMainCategoriesSection(anim) {
  const cats = state.db.categories || [];
  const l1 = cats.filter(c => c.level === 1);
  if (!l1.length) return '';
  return `
    <section id="sec-main-categories" class="store-container px-3 sm:px-6 lg:px-8 pb-8 w-full ${anim}">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        ${l1.map(c1 => {
          const l2 = cats.filter(c => c.level === 2 && c.parent_id === c1.id);
          return `
            <div class="main-cat-card relative h-64 sm:h-72 rounded-2xl overflow-hidden shadow-md cursor-pointer group bg-slate-900">
              <img src="${c1.image_url || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&q=80'}" alt="${c1.name}" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent"></div>
              <div class="absolute bottom-4 left-5 z-10 text-white font-heading text-2xl sm:text-3xl font-extrabold uppercase tracking-wide">${c1.name}</div>
              <div class="subcat-drawer absolute inset-y-0 right-0 w-3/4 p-5 flex flex-col justify-center gap-2 z-20 text-right overflow-y-auto">
                ${l2.map(sub => `<button class="cat-filter-btn text-xs sm:text-sm font-semibold text-white/90 hover:text-amber-300 transition truncate" data-cat-id="${sub.id}">${sub.name}</button>`).join('')}
                <button class="cat-filter-btn text-xs font-bold text-amber-300 underline mt-1" data-cat-id="${c1.id}">${state.db.settings.copy_settings?.view_all_btn || 'View All'}</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

function buildWeeklyOfferSection(anim) {
  const wo = state.db.settings.weekly_offer || {};
  if (!wo.enabled) return '';
  const prods = (state.db.products || []).filter(p => p.is_weekly_offer);
  if (!prods.length) return '';
  return `
    <section id="sec-weekly-offer" class="store-container px-3 sm:px-6 lg:px-8 py-8 w-full ${anim}">
      <div class="text-center mb-6">
        <h2 class="font-heading text-2xl sm:text-3xl font-extrabold uppercase tracking-wide">${wo.title || 'WEEKLY OFFER'}</h2>
        <div class="text-xs font-bold text-slate-500 mt-2 mb-2">${state.db.settings.copy_settings?.weekly_valid_label || 'Valid Till'}</div>
        <div id="weekly-countdown" class="flex items-center justify-center gap-2 text-white font-bold text-xs sm:text-sm"></div>
        <div class="text-xs font-semibold text-slate-500 mt-2">${wo.subtitle || 'Or Till The Stock Last'}</div>
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
        ${prods.map(p => renderProductCard(p)).join('')}
      </div>
    </section>
  `;
}

function startWeeklyCountdown() {
  if (countdownTimer) clearInterval(countdownTimer);
  const el = document.getElementById('weekly-countdown');
  if (!el) return;
  const target = new Date(state.db.settings.weekly_offer?.end_time || '2026-12-31T23:59:59').getTime();
  const tick = () => {
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    el.innerHTML = [
      `${d}d`, `${h}h`, `${m}m`, `${s}s`
    ].map(v => `<span class="w-10 h-10 rounded-full flex items-center justify-center shadow" style="background:var(--primary)">${v}</span>`).join('<span class="text-slate-500">:</span>');
  };
  tick();
  countdownTimer = setInterval(tick, 1000);
}

function renderProductCard(p) {
  const s = state.db.settings;
  const outOfStock = Number(p.quantity) <= 0;
  const discount = p.actual_price > p.sale_price ? Math.round(((p.actual_price - p.sale_price) / p.actual_price) * 100) : 0;
  const altImg = (p.images && p.images[1]) ? p.images[1] : p.cover_image;
  const wished = state.wishlist.includes(p.id);
  const prodReviews = (state.db.reviews || []).filter(r => r.product_id === p.id);
  const sizes = Array.isArray(p.sizes) ? p.sizes.map(x => String(x).trim()).filter(Boolean) : [];
  const colors = Array.isArray(p.color_variants) ? p.color_variants : [];

  return `
    <article class="product-card rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer group" data-prod-id="${p.id}">
      <div class="relative aspect-[4/5] bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <img id="card-img-${p.id}" src="${p.cover_image || (p.images && p.images[0]) || ''}" alt="${p.name}" class="w-full h-full object-cover transition duration-500 group-hover:scale-105 ${outOfStock ? 'opacity-50 grayscale' : ''}" />
        ${altImg && !outOfStock ? `<img src="${altImg}" alt="${p.name}" class="card-hover-alt absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition duration-500" />` : ''}
        ${discount > 0 && !outOfStock ? `<span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-600 text-white shadow">-${discount}% OFF</span>` : ''}
        ${p.is_featured ? `<span class="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950">${s.copy_settings?.featured_badge || 'FEATURED'}</span>` : ''}
        <div class="hover-actions absolute right-2.5 top-10 flex flex-col gap-1.5 z-10">
          <button class="btn-wish w-8 h-8 rounded-full bg-white text-slate-900 shadow flex items-center justify-center ${wished ? 'text-rose-600' : ''}" data-prod-id="${p.id}" title="Wishlist"><i data-lucide="heart" class="w-4 h-4"></i></button>
          <button class="btn-share-prod w-8 h-8 rounded-full bg-white text-slate-900 shadow flex items-center justify-center" data-prod-id="${p.id}" title="Copy Product Link"><i data-lucide="share-2" class="w-4 h-4"></i></button>
        </div>
        ${!outOfStock ? `
          <div class="quick-add-bar absolute inset-x-3 bottom-3 z-10">
            <button class="btn-add-cart w-full py-2.5 rounded-xl bg-slate-950/95 hover:bg-slate-900 text-white text-xs font-extrabold uppercase tracking-wider shadow-lg transition" data-prod-id="${p.id}">${s.copy_settings?.quick_add_btn || 'QUICK ADD'}</button>
          </div>
        ` : `<div class="absolute inset-0 bg-black/50 flex items-center justify-center"><span class="px-3 py-1 rounded-full bg-rose-600 text-white text-xs font-bold uppercase">${s.copy_settings?.out_of_stock_label || 'Out of Stock'}</span></div>`}
      </div>
      <div class="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-2">
        <div>
          <h3 class="font-heading font-bold text-xs sm:text-sm line-clamp-2 group-hover:text-[var(--primary)] transition">${p.name}</h3>
          <div class="flex items-center gap-1.5 text-amber-500 text-xs font-semibold mt-1">
            <span>★★★★★</span>
            <span class="text-slate-700 dark:text-slate-300 font-bold">${p.rating || '4.8'}</span>
            <span class="text-slate-400 font-normal">· ${prodReviews.length || p.sold_count || 1} review${(prodReviews.length || 1) === 1 ? '' : 's'}</span>
          </div>
        </div>
        <div class="space-y-2">
          <div class="flex items-baseline gap-2 flex-wrap">
            <span class="font-extrabold text-sm sm:text-base" style="color: var(--primary)">${formatPrice(p.sale_price || p.actual_price, s)}</span>
            ${p.actual_price > p.sale_price ? `<span class="text-xs line-through text-slate-400">${formatPrice(p.actual_price, s)}</span>` : ''}
          </div>
          ${colors.length ? `
            <div class="flex items-center gap-1.5 pt-0.5">
              ${colors.map((cv, ci) => `<button type="button" class="card-color-dot w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600 shadow-sm hover:scale-125 transition" style="background:${cv.hex || '#0f172a'}" title="${cv.name || 'Color ' + (ci + 1)}" data-prod-id="${p.id}" data-img="${cv.image || p.cover_image || ''}" data-cidx="${ci}"></button>`).join('')}
            </div>
          ` : ''}
          ${sizes.length ? `
          <div class="flex flex-wrap gap-1 pt-0.5">
            ${sizes.slice(0, 5).map(sz => `<span class="px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300">${sz}</span>`).join('')}
          </div>` : ''}
        </div>
      </div>
    </article>
  `;
}

function buildFeaturedProductsSection(anim) {
  let feat = (state.db.products || []).filter(p => p.is_featured);
  const order = state.db.settings.featured_order || [];
  if (order.length) {
    feat = [...feat].sort((a, b) => {
      const ia = order.indexOf(a.id); const ib = order.indexOf(b.id);
      return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
    });
  }
  if (!feat.length) return '';
  return `
    <section id="sec-featured" class="store-container px-3 sm:px-6 lg:px-8 py-6 w-full ${anim}">
      <h2 class="font-heading text-xl sm:text-2xl font-extrabold mb-5">${state.db.settings.copy_settings?.featured_heading || '⭐ Featured Products'}</h2>
      <div class="catalog-grid gap-3 sm:gap-5">${feat.map(renderProductCard).join('')}</div>
    </section>
  `;
}

function buildCatalogSection(anim) {
  const copy = state.db.settings.copy_settings || {};
  let prods = state.db.products || [];
  if (state.selectedCategoryId) {
    prods = prods.filter(p => p.cat_level1 === state.selectedCategoryId || p.cat_level2 === state.selectedCategoryId || p.cat_level3 === state.selectedCategoryId);
  }
  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    prods = prods.filter(p => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
  }
  return `
    <section id="sec-catalog" class="store-container px-3 sm:px-6 lg:px-8 py-6 sm:py-10 w-full ${anim}">
      <div class="flex flex-wrap items-end justify-between gap-2 mb-6">
        <div>
          <h2 class="font-heading text-xl sm:text-3xl font-extrabold">${copy.catalog_heading || 'All Products'}</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">${copy.catalog_subheading || 'Handpicked quality products'}</p>
        </div>
        <span class="text-xs font-semibold text-slate-500">${prods.length} Products</span>
      </div>
      <div class="catalog-grid gap-3 sm:gap-5">
        ${prods.map(renderProductCard).join('') || `<div class="col-span-full py-12 text-center text-slate-400">No products found.</div>`}
      </div>
    </section>
  `;
}

function buildAffiliateSection(anim) {
  const aff = (state.db.products || []).filter(p => p.buy_now_link && p.buy_now_link.trim());
  if (!aff.length) return '';
  return `
    <section id="sec-affiliate" class="store-container px-3 sm:px-6 lg:px-8 py-6 w-full ${anim}">
      <h2 class="font-heading text-xl sm:text-2xl font-extrabold mb-5">${state.db.settings.copy_settings?.affiliate_heading || '🔗 Affiliate & Partner Products'}</h2>
      <div class="catalog-grid gap-3 sm:gap-5">${aff.map(renderProductCard).join('')}</div>
    </section>
  `;
}

function buildPartnersSection(anim) {
  const deals = state.db.settings.partner_deals || [];
  if (!deals.length) return '';
  return `
    <section id="sec-partners" class="store-container px-3 sm:px-6 lg:px-8 py-8 w-full ${anim}">
      <h2 class="font-heading text-xl sm:text-2xl font-bold mb-5">${state.db.settings.copy_settings?.partners_heading || 'Our Partner Deals'}</h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">${deals.map(d => `<a href="${d.link || '#sec-catalog'}" ${(d.link || '').startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''} class="group relative rounded-2xl overflow-hidden h-44 flex items-end p-5 text-white shadow-md"><img src="${d.image}" alt="${d.name}" class="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" /><div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div><div class="relative z-10"><div class="text-xs font-semibold uppercase tracking-wider text-amber-300">${d.name}</div><div class="font-heading text-lg font-bold">${d.offer}</div></div></a>`).join('')}</div>
    </section>
  `;
}

function buildSaleBannerSection(anim) {
  const list = state.db.settings.sale_banners || (state.db.settings.sale_banner?.title ? [state.db.settings.sale_banner] : []);
  if (!list.length) return '';
  return `
    <section id="sec-sale-banner" class="store-container px-3 sm:px-6 lg:px-8 py-6 w-full space-y-5 ${anim}">
      ${list.map(b => `
        <div class="relative rounded-3xl overflow-hidden p-6 sm:p-12 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6" style="background: var(--hero-gradient)">
          ${b.image ? `<img src="${b.image}" alt="${b.title}" class="absolute inset-0 w-full h-full object-cover opacity-30" />` : ''}
          <div class="relative z-10 max-w-xl"><span class="inline-block px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold mb-3">${b.badge || 'SALE'}</span><h2 class="font-heading text-2xl sm:text-4xl font-extrabold mb-2">${b.title}</h2><p class="text-sm sm:text-base text-slate-200">${b.subtitle || ''}</p></div>
          <a href="${b.link || '#sec-catalog'}" class="relative z-10 px-6 py-3 rounded-xl bg-white text-slate-900 font-bold text-sm shadow-lg hover:scale-105 transition shrink-0">${b.cta || 'Shop Sale'}</a>
        </div>
      `).join('')}
    </section>
  `;
}

function buildCustomSection(cs, anim) {
  const dropOpts = (cs.dropdown_options || '').split(',').map(x => x.trim()).filter(Boolean).map(pair => {
    const [lbl, lnk] = pair.split('|');
    return { label: (lbl || '').trim(), link: (lnk || '#sec-catalog').trim() };
  });
  const btnCls = cs.cta_style === 'rolling' ? 'btn-rolling' : cs.cta_style === 'pill' ? 'rounded-full' : 'rounded-xl';

  return `
    <section id="sec-${cs.id}" class="store-container px-3 sm:px-6 lg:px-8 py-6 w-full ${anim}">
      <div class="relative rounded-3xl overflow-hidden p-6 sm:p-10 text-white shadow-lg flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6" style="background:${cs.bg_color || 'var(--hero-gradient)'}">
        ${cs.image ? `<img src="${cs.image}" class="absolute inset-0 w-full h-full object-cover opacity-30" />` : ''}
        <div class="relative z-10 max-w-2xl space-y-2">
          <div class="flex flex-wrap items-center gap-2">
            ${cs.badge ? `<span class="inline-block px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">${cs.badge}</span>` : ''}
            ${cs.toggle_enabled ? `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/25 border border-emerald-300/40 text-xs font-bold"><span class="w-2 h-2 rounded-full bg-emerald-300 animate-ping"></span> ${cs.toggle_label || 'Live Active'}</span>` : ''}
          </div>
          <h2 class="font-heading text-2xl sm:text-3xl font-extrabold">${cs.title}</h2>
          <p class="text-sm text-white/90">${cs.subtitle || ''}</p>
        </div>
        <div class="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
          ${dropOpts.length ? `
            <select class="custom-sec-dropdown px-4 py-3 rounded-xl bg-white/95 text-slate-900 font-bold text-xs shadow cursor-pointer">
              <option value="">${cs.dropdown_label || 'Select Option...'}</option>
              ${dropOpts.map(o => `<option value="${o.link}">${o.label}</option>`).join('')}
            </select>
          ` : ''}
          ${cs.cta_text ? `<a href="${cs.cta_link || '#sec-catalog'}" class="px-6 py-3 rounded-xl bg-white text-slate-900 font-bold text-sm shadow hover:scale-105 transition ${btnCls}">${cs.cta_text}</a>` : ''}
        </div>
      </div>
    </section>
  `;
}

function buildReviewsWallSection(anim) {
  const revs = state.db.reviews || [];
  if (!revs.length) return '';
  const cities = ['Lahore', 'Faisalabad', 'Islamabad', 'Karachi', 'Multan', 'Rawalpindi'];
  return `
    <section id="sec-reviews-wall" class="store-container px-3 sm:px-6 lg:px-8 py-10 w-full ${anim}">
      <h2 class="font-heading text-2xl sm:text-3xl font-extrabold text-center mb-7">${state.db.settings.copy_settings?.reviews_wall_heading || 'Loved by Our Customers'}</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        ${revs.slice(0, 8).map((r, i) => `
          <div class="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between gap-4">
            <div>
              <div class="flex items-center justify-between gap-2 mb-2">
                <span class="text-amber-500 text-sm tracking-tight">${'★'.repeat(r.rating || 5)}</span>
                <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">Verify Buyer</span>
              </div>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed">"${r.message}"</p>
            </div>
            <div class="flex items-center gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div class="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0" style="background:var(--primary)">${(r.reviewer_name || 'B').charAt(0).toUpperCase()}</div>
              <div class="text-xs">
                <span class="font-bold text-slate-900 dark:text-white">${r.reviewer_name || 'Verified Buyer'}</span>
                <span class="text-slate-400"> · ${cities[i % cities.length]}</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

function buildFaqSection(anim) {
  const faqs = state.db.settings.faq_items || [];
  if (!faqs.length) return '';
  return `
    <section id="sec-faq" class="store-container px-3 sm:px-6 lg:px-8 py-10 w-full ${anim}">
      <div class="max-w-3xl mx-auto">
        <div class="text-center mb-6">
          <h2 class="font-heading text-2xl sm:text-3xl font-extrabold">${state.db.settings.copy_settings?.faq_heading || 'Frequently Asked Questions'}</h2>
          <div class="w-12 h-1 rounded-full mx-auto mt-2.5" style="background:var(--primary)"></div>
        </div>
        <div class="space-y-3">
          ${faqs.map((f, idx) => `
            <div class="faq-item rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <button type="button" class="faq-toggle w-full px-5 py-4 text-left flex items-center justify-between gap-3 font-bold text-sm hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition" data-idx="${idx}">
                <span>${f.q}</span>
                <span class="faq-icon text-lg font-bold shrink-0" style="color:var(--primary)">+</span>
              </button>
              <div class="faq-body hidden px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">${f.a}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function attachHeroEvents() {
  const slides = state.db.settings.hero_slides || [];
  const intervalMs = Math.max(2000, Number(state.db.settings.hero_settings?.interval_sec || 5) * 1000);
  if (heroTimer) clearInterval(heroTimer);
  if (slides.length > 1) {
    heroTimer = setInterval(() => {
      state.heroIndex = (state.heroIndex + 1) % slides.length;
      const heroEl = document.getElementById('sec-hero');
      if (heroEl) { heroEl.outerHTML = buildHeroSection(); attachHeroEvents(); if (window.lucide) window.lucide.createIcons(); }
    }, intervalMs);
  }
  document.getElementById('hero-prev')?.addEventListener('click', () => { state.heroIndex = (state.heroIndex - 1 + slides.length) % slides.length; renderStorefront(); if (window.lucide) window.lucide.createIcons(); });
  document.getElementById('hero-next')?.addEventListener('click', () => { state.heroIndex = (state.heroIndex + 1) % slides.length; renderStorefront(); if (window.lucide) window.lucide.createIcons(); });
}

function attachStorefrontCardEvents() {
  document.getElementById('cat-arrow-left')?.addEventListener('click', () => { document.getElementById('cat-scroll-container')?.scrollBy({ left: -260, behavior: 'smooth' }); });
  document.getElementById('cat-arrow-right')?.addEventListener('click', () => { document.getElementById('cat-scroll-container')?.scrollBy({ left: 260, behavior: 'smooth' }); });
  document.querySelectorAll('.cat-filter-btn').forEach(btn => btn.addEventListener('click', () => {
    state.activeProductId = null;
    state.selectedCategoryId = state.selectedCategoryId === btn.dataset.catId ? null : btn.dataset.catId;
    renderStorefront();
    if (window.lucide) window.lucide.createIcons();
    document.getElementById('sec-catalog')?.scrollIntoView({ behavior: 'smooth' });
  }));
  document.getElementById('btn-clear-cat')?.addEventListener('click', () => { state.selectedCategoryId = null; renderStorefront(); if (window.lucide) window.lucide.createIcons(); });

  // Clicking color circle on product card swaps card image live to that color's image!
  document.querySelectorAll('.card-color-dot').forEach(dot => dot.addEventListener('click', (e) => {
    e.stopPropagation();
    const pid = dot.dataset.prodId;
    const imgEl = document.getElementById(`card-img-${pid}`);
    if (imgEl && dot.dataset.img) imgEl.src = dot.dataset.img;
    state.selectedColorIdx = Number(dot.dataset.cidx || 0);
  }));

  document.querySelectorAll('.product-card').forEach(card => card.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    openProductPage(card.dataset.prodId);
  }));
  document.querySelectorAll('.btn-quick-view').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); openProductPage(b.dataset.prodId); }));
  document.querySelectorAll('.btn-quick-buy').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); handleBuyNow(b.dataset.prodId); }));
  document.querySelectorAll('.btn-add-cart').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); addToCart(b.dataset.prodId); }));
  document.querySelectorAll('.btn-wish').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); toggleWishlist(b.dataset.prodId); }));
  document.querySelectorAll('.btn-share-prod').forEach(b => b.addEventListener('click', (e) => { e.stopPropagation(); shareProductLink(b.dataset.prodId); }));

  // FAQ accordion toggle
  document.querySelectorAll('.faq-toggle').forEach(btn => btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const body = item.querySelector('.faq-body');
    const icon = item.querySelector('.faq-icon');
    const isHidden = body.classList.contains('hidden');
    body.classList.toggle('hidden');
    icon.textContent = isHidden ? '−' : '+';
  }));

  // Custom section dropdown navigation
  document.querySelectorAll('.custom-sec-dropdown').forEach(sel => sel.addEventListener('change', () => {
    const target = sel.value;
    if (!target) return;
    if (target.startsWith('http')) window.open(target, '_blank', 'noopener');
    else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
  }));
}

export function openProductPage(prodId, colorIdx = 0) {
  const p = (state.db.products || []).find(x => x.id === prodId);
  if (!p) return;
  if (!p._hydrated && dbClient.isSupabase) {
    dbClient.hydrateProductDetails(prodId).then((fullP) => {
      if (fullP && state.activeProductId === prodId) {
        state.db = dbClient.getLocal();
        renderProductDetailPage(fullP);
        if (window.lucide) window.lucide.createIcons();
      }
    });
  }
  state.activeProductId = prodId;
  state.selectedColorIdx = colorIdx;
  const sizes = Array.isArray(p.sizes) ? p.sizes.map(x => String(x).trim()).filter(Boolean) : [];
  state.selectedSize = sizes[0] || '';
  const url = new URL(window.location.href);
  url.searchParams.set('product', prodId);
  window.history.pushState({ productId: prodId }, '', url.toString());
  renderStorefront();
  if (window.lucide) window.lucide.createIcons();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function closeProductPage() {
  state.activeProductId = null;
  const url = new URL(window.location.href);
  url.searchParams.delete('product');
  window.history.pushState({}, '', url.toString());
  renderStorefront();
  if (window.lucide) window.lucide.createIcons();
}

function openProductModal(prodId) {
  openProductPage(prodId);
}

function renderProductDetailPage(prodId) {
  const pdp = document.getElementById('product-detail-page');
  const p = (state.db.products || []).find(x => x.id === prodId);
  if (!p || !pdp) { closeProductPage(); return; }

  const s = state.db.settings;
  const outOfStock = Number(p.quantity) <= 0;
  const discount = p.actual_price > p.sale_price ? Math.round(((p.actual_price - p.sale_price) / p.actual_price) * 100) : 0;
  const colors = Array.isArray(p.color_variants) ? p.color_variants : [];
  const activeColor = colors[state.selectedColorIdx] || null;
  const colorImages = colors.map(c => c.image).filter(Boolean);
  const allImgs = [...new Set([activeColor?.image, p.cover_image, ...(p.images || []), ...colorImages].filter(Boolean))].slice(0, 7);
  const sizes = Array.isArray(p.sizes) ? p.sizes.map(x => String(x).trim()).filter(Boolean) : [];
  const reviews = (state.db.reviews || []).filter(r => r.product_id === p.id);
  const wished = state.wishlist.includes(p.id);
  const liveViewers = 11 + (p.name.length % 9);

  // Format line-by-line description cleanly
  const descLines = String(p.description || '').split(/\r?\n+/).map(l => l.trim()).filter(Boolean);
  const formattedDesc = descLines.map(line => {
    if (line.startsWith('•') || line.startsWith('-')) {
      const clean = line.replace(/^[•\-]\s*/, '');
      const parts = clean.split(':');
      if (parts.length > 1) {
        return `<li class="flex items-start gap-2"><span class="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style="background:var(--primary)"></span><span><b>${parts[0]}:</b> ${parts.slice(1).join(':')}</span></li>`;
      }
      return `<li class="flex items-start gap-2"><span class="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0" style="background:var(--primary)"></span><span>${clean}</span></li>`;
    }
    if (line.endsWith(':')) {
      return `<div class="font-bold text-slate-900 dark:text-white pt-2">${line}</div>`;
    }
    return `<p class="leading-relaxed">${line}</p>`;
  }).join('');

  const related = (state.db.products || []).filter(x => x.id !== p.id).slice(0, 4);

  // Star breakdown counts
  const starCounts = [5, 4, 3, 2, 1].map(st => ({
    star: st,
    count: reviews.filter(r => Number(r.rating) === st).length
  }));

  pdp.innerHTML = `
    <div class="store-container px-3 sm:px-6 lg:px-8 pt-6 space-y-12">
      <!-- Breadcrumb + Back Button -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <nav class="flex items-center gap-2 text-xs text-slate-500">
          <button id="pdp-back-home" class="hover:text-[var(--primary)] font-semibold">Home</button>
          <span>/</span>
          <button id="pdp-back-shop" class="hover:text-[var(--primary)] font-semibold">Shop</button>
          <span>/</span>
          <span class="text-slate-900 dark:text-white font-bold truncate max-w-[220px] sm:max-w-md">${p.name}</span>
        </nav>
        <button id="pdp-back-btn" class="px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition">← Back to Store</button>
      </div>

      <!-- Main 2-Column Product Hero -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Left Vertical Thumbnails + Large Main Image -->
        <div class="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-3">
          <div class="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto sm:max-h-[560px] shrink-0 no-scrollbar">
            ${allImgs.map((img, i) => `
              <button class="pdp-thumb w-16 h-20 rounded-xl overflow-hidden border-2 ${i === 0 ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/25' : 'border-slate-200 dark:border-slate-700'} bg-slate-100 shrink-0 transition" data-src="${img}">
                <img src="${img}" class="w-full h-full object-cover" />
              </button>
            `).join('')}
          </div>
          <div class="flex-1 aspect-[4/5] rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 relative shadow-sm">
            <img id="pdp-main-img" src="${allImgs[0] || ''}" alt="${p.name}" class="w-full h-full object-cover transition duration-300" />
            ${outOfStock ? `<div class="absolute inset-0 bg-black/55 flex items-center justify-center"><span class="px-4 py-1.5 rounded-full bg-rose-600 text-white text-sm font-extrabold uppercase">Out of Stock</span></div>` : ''}
          </div>
        </div>

        <!-- Right Details, Color Circles, Sizes, Trust Card & CTAs -->
        <div class="lg:col-span-6 space-y-5">
          <div class="flex items-center gap-2 text-xs">
            <span class="text-amber-500 text-sm">★★★★★</span>
            <span class="font-bold">${p.rating || '5.0'}</span>
            <span class="text-slate-400">· ${reviews.length || 1} review${(reviews.length || 1) === 1 ? '' : 's'}</span>
            <span class="ml-auto px-2.5 py-0.5 rounded-full text-[11px] font-bold ${outOfStock ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">${outOfStock ? 'Out of Stock' : `In Stock (${p.quantity} available)`}</span>
          </div>

          <h1 class="font-heading text-2xl sm:text-4xl font-extrabold leading-tight">${p.name}</h1>

          <div>
            <div class="flex items-center gap-3 flex-wrap">
              <span class="text-2xl sm:text-3xl font-extrabold" style="color:var(--primary)">${formatPrice(p.sale_price || p.actual_price, s)}</span>
              ${p.actual_price > p.sale_price ? `<span class="text-base line-through text-slate-400">${formatPrice(p.actual_price, s)}</span>` : ''}
              ${discount > 0 ? `<span class="px-2.5 py-0.5 rounded-md bg-rose-600 text-white text-xs font-extrabold">-${discount}%</span>` : ''}
            </div>
            <div class="text-xs text-slate-400 mt-1">Inclusive of all taxes.</div>
          </div>

          <div class="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>👁 <b>${liveViewers} people</b> are viewing this right now</span>
          </div>

          ${colors.length ? `
            <div class="space-y-2 pt-1">
              <div class="text-xs font-semibold text-slate-600 dark:text-slate-300">Colour: <b id="pdp-color-name" class="text-slate-900 dark:text-white">${activeColor?.name || 'Default'}</b></div>
              <div class="flex flex-wrap items-center gap-2.5">
                ${colors.map((cv, ci) => `
                  <button type="button" class="pdp-color-btn w-9 h-9 rounded-full border-2 p-0.5 transition ${ci === state.selectedColorIdx ? 'border-[var(--primary)] scale-110 ring-2 ring-[var(--primary)]/30' : 'border-slate-300 dark:border-slate-600'}" data-cidx="${ci}" data-cname="${cv.name || ''}" data-cimg="${cv.image || ''}" title="${cv.name || 'Color'}">
                    <span class="block w-full h-full rounded-full" style="background:${cv.hex || '#0f172a'}"></span>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${sizes.length ? `
          <div class="space-y-2 pt-1">
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold text-slate-600 dark:text-slate-300">Size: <b id="pdp-size-val" class="text-slate-900 dark:text-white">${state.selectedSize}</b></span>
              <span class="text-amber-600 font-semibold">📏 True to size fit</span>
            </div>
            <div class="flex flex-wrap gap-2">
              ${sizes.map(sz => `
                <button type="button" class="pdp-size-btn min-w-[44px] h-10 px-3 rounded-xl border text-xs font-bold transition ${state.selectedSize === sz ? 'border-slate-950 bg-slate-950 text-white dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950' : 'border-slate-300 dark:border-slate-700 hover:border-slate-900'}" data-size="${sz}">${sz}</button>
              `).join('')}
            </div>
          </div>` : ''}

          <!-- Customer Satisfaction Trust Banner -->
          <div class="p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/60 flex items-center gap-3">
            <div class="w-9 h-9 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-extrabold text-base shrink-0">🏅</div>
            <div class="text-xs">
              <div class="font-bold text-slate-900 dark:text-white">Customer Satisfaction Guaranteed</div>
              <div class="text-amber-600 font-semibold">★★★★★ <span class="text-slate-500 font-normal">5,000+ happy customers nationwide</span></div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="space-y-2.5 pt-1">
            <div class="flex gap-2.5">
              <button id="pdp-add-cart" class="flex-1 py-3.5 rounded-xl font-bold text-sm text-white shadow-md transition hover:opacity-95 ${outOfStock ? 'opacity-40 cursor-not-allowed' : ''}" style="background:var(--primary)" ${outOfStock ? 'disabled' : ''}>${s.copy_settings?.add_to_cart_btn || 'Add to Bag'}</button>
              <button id="pdp-wish-btn" class="w-12 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition ${wished ? 'text-rose-600 border-rose-300' : ''}" title="Wishlist"><i data-lucide="heart" class="w-5 h-5"></i></button>
            </div>
            <button id="pdp-buy-now" class="w-full py-3.5 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-bold text-sm shadow transition hover:opacity-90 ${outOfStock ? 'opacity-40 cursor-not-allowed' : ''}" ${outOfStock ? 'disabled' : ''}>${p.buy_now_link ? (s.copy_settings?.buy_now_partner_btn || 'Buy Now (Partner)') : (s.copy_settings?.buy_now_btn || 'Order Now — Cash on Delivery')}</button>
          </div>

          <!-- Share Strip -->
          <div class="flex items-center gap-3 pt-1 text-xs text-slate-500">
            <span class="font-bold uppercase tracking-wider">SHARE</span>
            <button id="pdp-share-copy" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold">🔗 Copy Product Link</button>
          </div>

          <!-- Expandable Description & Delivery Accordions -->
          <div class="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            <div class="py-3.5">
              <button type="button" class="pdp-acc-btn w-full flex items-center justify-between font-bold text-sm">
                <span>Description</span>
                <span>⌃</span>
              </button>
              <div class="pdp-acc-body pt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 space-y-1.5">
                <ul class="space-y-1.5">${formattedDesc}</ul>
              </div>
            </div>
            <div class="py-3.5">
              <button type="button" class="pdp-acc-btn w-full flex items-center justify-between font-bold text-sm">
                <span>Delivery & Returns</span>
                <span>⌄</span>
              </button>
              <div class="pdp-acc-body hidden pt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                ${p.delivery_info || 'Nationwide Cash on Delivery in 2–4 working days. 7-day hassle-free size exchange and return policy.'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Customer Reviews Section -->
      ${isFeatureOn('reviews') ? `
        <div class="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="font-heading text-2xl font-extrabold">${s.copy_settings?.reviews_heading || 'Customer Reviews'}</h2>
              <div class="text-xs text-amber-500 font-bold mt-1">★★★★★ <span class="text-slate-600 dark:text-slate-300">${p.rating || '5.0'} · ${reviews.length} review(s)</span></div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div class="lg:col-span-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2">
              ${starCounts.map(sc => {
                const pct = reviews.length ? Math.round((sc.count / reviews.length) * 100) : (sc.star === 5 ? 100 : 0);
                return `<div class="flex items-center gap-2 text-xs"><span class="w-6 font-bold">${sc.star}★</span><div class="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"><div class="h-full bg-amber-400 rounded-full" style="width:${pct}%"></div></div><span class="w-5 text-right text-slate-400">${sc.count}</span></div>`;
              }).join('')}
            </div>

            <div class="lg:col-span-4 space-y-3 max-h-72 overflow-y-auto pr-1">
              ${reviews.map(r => `
                <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border space-y-1.5">
                  <div class="flex items-center justify-between text-xs">
                    <span class="font-bold">${r.reviewer_name}</span>
                    <span class="text-amber-500">${'★'.repeat(r.rating || 5)}</span>
                  </div>
                  <p class="text-xs text-slate-600 dark:text-slate-300">${r.message}</p>
                </div>
              `).join('') || '<p class="text-xs text-slate-400">No reviews yet. Be the first to review!</p>'}
            </div>

            <form id="pdp-review-form" class="lg:col-span-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border space-y-2.5">
              <div class="text-xs font-bold uppercase text-slate-500">Write a Review</div>
              <input id="pdp-rev-name" required placeholder="Your Name" value="${state.user?.name || ''}" class="w-full px-3 py-2 rounded-xl border bg-transparent text-xs" />
              <select id="pdp-rev-rating" class="w-full px-3 py-2 rounded-xl border bg-white dark:bg-slate-900 text-xs">
                <option value="5">★★★★★ (5 Stars)</option>
                <option value="4">★★★★ (4 Stars)</option>
                <option value="3">★★★ (3 Stars)</option>
                <option value="2">★★ (2 Stars)</option>
                <option value="1">★ (1 Star)</option>
              </select>
              <textarea id="pdp-rev-msg" required rows="2" placeholder="Share your experience with fabric & fit..." class="w-full px-3 py-2 rounded-xl border bg-transparent text-xs"></textarea>
              <button type="submit" class="w-full py-2.5 rounded-xl text-white font-bold text-xs" style="background:var(--primary)">${s.copy_settings?.submit_review_btn || 'Submit Review'}</button>
            </form>
          </div>
        </div>
      ` : ''}

      <!-- You May Also Like -->
      ${related.length ? `
        <div class="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-5">
          <h2 class="font-heading text-2xl font-extrabold">You May Also Like</h2>
          <div class="catalog-grid gap-3 sm:gap-5">${related.map(renderProductCard).join('')}</div>
        </div>
      ` : ''}

      <!-- FAQ on Product Page -->
      ${buildFaqSection('')}
    </div>
  `;

  document.getElementById('pdp-back-btn')?.addEventListener('click', closeProductPage);
  document.getElementById('pdp-back-home')?.addEventListener('click', closeProductPage);
  document.getElementById('pdp-back-shop')?.addEventListener('click', closeProductPage);

  pdp.querySelectorAll('.pdp-thumb').forEach(btn => btn.addEventListener('click', () => {
    document.getElementById('pdp-main-img').src = btn.dataset.src;
    pdp.querySelectorAll('.pdp-thumb').forEach(b => b.classList.remove('border-[var(--primary)]', 'ring-2', 'ring-[var(--primary)]/25'));
    btn.classList.add('border-[var(--primary)]', 'ring-2', 'ring-[var(--primary)]/25');
  }));

  // Clicking color circle switches main product photo to that color's linked image!
  pdp.querySelectorAll('.pdp-color-btn').forEach(btn => btn.addEventListener('click', () => {
    state.selectedColorIdx = Number(btn.dataset.cidx || 0);
    const lbl = document.getElementById('pdp-color-name');
    if (lbl) lbl.textContent = btn.dataset.cname || 'Selected';
    if (btn.dataset.cimg) {
      document.getElementById('pdp-main-img').src = btn.dataset.cimg;
    }
    pdp.querySelectorAll('.pdp-color-btn').forEach(b => b.classList.remove('border-[var(--primary)]', 'scale-110', 'ring-2', 'ring-[var(--primary)]/30'));
    btn.classList.add('border-[var(--primary)]', 'scale-110', 'ring-2', 'ring-[var(--primary)]/30');
  }));

  pdp.querySelectorAll('.pdp-size-btn').forEach(btn => btn.addEventListener('click', () => {
    state.selectedSize = btn.dataset.size;
    const lbl = document.getElementById('pdp-size-val');
    if (lbl) lbl.textContent = state.selectedSize;
    pdp.querySelectorAll('.pdp-size-btn').forEach(b => {
      b.className = 'pdp-size-btn min-w-[44px] h-10 px-3 rounded-xl border text-xs font-bold transition border-slate-300 dark:border-slate-700 hover:border-slate-900';
    });
    btn.className = 'pdp-size-btn min-w-[44px] h-10 px-3 rounded-xl border text-xs font-bold transition border-slate-950 bg-slate-950 text-white dark:border-amber-400 dark:bg-amber-400 dark:text-slate-950';
  }));

  pdp.querySelectorAll('.pdp-acc-btn').forEach(btn => btn.addEventListener('click', () => {
    const body = btn.nextElementSibling;
    body.classList.toggle('hidden');
  }));

  document.getElementById('pdp-wish-btn')?.addEventListener('click', () => toggleWishlist(p.id));
  document.getElementById('pdp-share-copy')?.addEventListener('click', () => shareProductLink(p.id));
  document.getElementById('pdp-add-cart')?.addEventListener('click', () => {
    const cName = activeColor?.name || '';
    const cHex = activeColor?.hex || '';
    const sz = sizes.length ? (state.selectedSize || sizes[0]) : '';
    const cLabel = cName ? ` (${cName} / ${sz})` : ` (${sz})`;
    addToCart(p.id, cLabel, activeColor?.image || p.cover_image, { color: cName, colorHex: cHex, size: sz });
  });
  document.getElementById('pdp-buy-now')?.addEventListener('click', () => handleBuyNow(p.id));

  document.getElementById('pdp-review-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    await dbClient.saveReview({
      product_id: p.id,
      reviewer_name: document.getElementById('pdp-rev-name').value.trim(),
      rating: document.getElementById('pdp-rev-rating').value,
      message: document.getElementById('pdp-rev-msg').value.trim(),
      is_admin_review: false
    });
    showToast('Review submitted!', 'success');
    await reloadApp();
  });

  attachStorefrontCardEvents();
}

export function shareProductLink(prodId) {
  const url = `${window.location.origin}/?product=${encodeURIComponent(prodId)}`;
  navigator.clipboard?.writeText(url).catch(() => {});
  showToast('Product link copied! Anyone opening it goes directly to this product.', 'success');
}

function renderHamburgerTree() {
  const tree = document.getElementById('hamburger-cat-tree') || document.getElementById('hamburger-category-tree');
  if (!tree) return;
  const cats = state.db?.categories || [];
  const l1 = cats.filter(c => Number(c.level) === 1);
  if (!l1.length) {
    tree.innerHTML = '<p class="text-xs text-slate-400 px-2 py-4 text-center">No categories yet.</p>';
    return;
  }

  const pickCategory = (catId) => {
    state.activeProductId = null;
    state.selectedCategoryId = catId || null;
    closeDrawer('drawer-categories');
    renderStorefront();
    renderDesktopMegaNav();
    if (window.lucide) window.lucide.createIcons();
    document.getElementById('sec-catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  tree.innerHTML = `
    <div class="px-1 pt-1 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Browse Categories</div>
    <div class="space-y-2">
      ${l1.map(c1 => {
        const l2 = cats.filter(c => Number(c.level) === 2 && c.parent_id === c1.id);
        const isSelected = state.selectedCategoryId === c1.id;
        return `
          <div class="ham-l1-group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
            <button type="button" class="${l2.length ? 'ham-l1-toggle' : 'ham-cat-btn'} w-full px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-wide flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition ${isSelected ? 'text-[var(--primary)]' : 'text-slate-800 dark:text-slate-100'}" data-cat-id="${c1.id}" aria-expanded="false">
              <span class="truncate">${c1.name}</span>
              ${l2.length
                ? '<i data-lucide="chevron-down" class="ham-chevron w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0"></i>'
                : '<i data-lucide="arrow-right" class="w-3.5 h-3.5 text-slate-400 shrink-0"></i>'}
            </button>
            ${l2.length ? `
              <div class="ham-l2-panel hidden border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/40 px-3 py-2.5 space-y-2">
                <button type="button" class="ham-cat-btn w-full text-left text-[11px] font-semibold px-2 py-1 rounded-lg hover:bg-white dark:hover:bg-slate-800 transition flex items-center justify-between" style="color:var(--primary)" data-cat-id="${c1.id}">
                  <span>All ${c1.name}</span>
                  <span class="text-[10px] opacity-75">View all</span>
                </button>
                <ul class="space-y-2">
                  ${l2.map(c2 => {
                    const l3 = cats.filter(c => Number(c.level) === 3 && c.parent_id === c2.id);
                    const isL2Sel = state.selectedCategoryId === c2.id;
                    return `
                      <li class="space-y-1">
                        <button type="button" class="ham-cat-btn w-full text-left flex items-center gap-2 px-2 py-1 rounded-lg text-xs font-semibold hover:bg-white dark:hover:bg-slate-800 transition ${isL2Sel ? 'text-[var(--primary)]' : 'text-slate-700 dark:text-slate-200'}" data-cat-id="${c2.id}">
                          <span class="w-1.5 h-1.5 rounded-full shrink-0" style="background:var(--primary)"></span>
                          <span class="truncate">${c2.name}</span>
                        </button>
                        ${l3.length ? `
                          <ul class="ml-4 pl-3 border-l-2 border-slate-200 dark:border-slate-700 space-y-0.5 py-0.5">
                            ${l3.map(c3 => {
                              const isL3Sel = state.selectedCategoryId === c3.id;
                              return `
                                <li>
                                  <button type="button" class="ham-cat-btn w-full text-left px-2 py-1 rounded-md text-[11px] font-medium hover:bg-white dark:hover:bg-slate-800 hover:text-[var(--primary)] transition ${isL3Sel ? 'text-[var(--primary)] font-bold' : 'text-slate-500 dark:text-slate-400'}" data-cat-id="${c3.id}">
                                    ${c3.name}
                                  </button>
                                </li>
                              `;
                            }).join('')}
                          </ul>
                        ` : ''}
                      </li>
                    `;
                  }).join('')}
                </ul>
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;

  tree.querySelectorAll('.ham-l1-toggle').forEach(btn => btn.addEventListener('click', () => {
    const group = btn.closest('.ham-l1-group');
    const panel = group?.querySelector('.ham-l2-panel');
    const chev = btn.querySelector('.ham-chevron');
    if (!panel) return;
    const isOpening = panel.classList.contains('hidden');
    // Collapse other open L1 groups so mobile menu stays neat & easy to read
    tree.querySelectorAll('.ham-l2-panel').forEach(p => p.classList.add('hidden'));
    tree.querySelectorAll('.ham-l1-toggle').forEach(t => {
      t.setAttribute('aria-expanded', 'false');
      t.querySelector('.ham-chevron')?.classList.remove('rotate-180');
    });
    if (isOpening) {
      panel.classList.remove('hidden');
      btn.setAttribute('aria-expanded', 'true');
      chev?.classList.add('rotate-180');
    }
  }));

  tree.querySelectorAll('.ham-cat-btn').forEach(btn => btn.addEventListener('click', () => {
    pickCategory(btn.dataset.catId);
  }));
}

function renderWishlistBadge() {
  const badge = document.getElementById('wishlist-badge');
  if (!badge) return;
  const count = (state.wishlist || []).length;
  if (count > 0) {
    badge.textContent = count;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

function toggleWishlist(prodId) {
  if (!prodId) return;
  const idx = state.wishlist.indexOf(prodId);
  if (idx >= 0) {
    state.wishlist.splice(idx, 1);
    showToast('Removed from wishlist', 'info');
  } else {
    state.wishlist.push(prodId);
    showToast('Added to wishlist!', 'success');
  }
  sessionStorage.setItem('ls_wishlist', JSON.stringify(state.wishlist));
  renderWishlistBadge();
  renderStorefront();
  if (window.lucide) window.lucide.createIcons();
}

function handleBuyNow(prodId) {
  const p = state.db.products.find(x => x.id === prodId);
  if (!p || Number(p.quantity) <= 0) return;
  if (p.buy_now_link && p.buy_now_link.trim()) { window.open(p.buy_now_link.trim(), '_blank', 'noopener'); return; }
  state.checkoutMode = 'buynow'; state.buyNowProduct = p; openCheckoutModal();
}

function addToCart(prodId, variantLabel = '', variantImg = '', meta = {}) {
  const p = state.db.products.find(x => x.id === prodId);
  if (!p || Number(p.quantity) <= 0) return;
  const defColor = (Array.isArray(p.color_variants) && p.color_variants[0]?.name) ? p.color_variants[0].name : '';
  const defHex = (Array.isArray(p.color_variants) && p.color_variants[0]?.hex) ? p.color_variants[0].hex : '';
  const defSize = (Array.isArray(p.sizes) && p.sizes.length) ? p.sizes[0] : '';
  const color = meta.color || defColor;
  const colorHex = meta.colorHex || defHex;
  const size = meta.size || defSize;
  const fullName = `${p.name}${variantLabel}`;
  const existing = state.cart.find(c => c.product_id === p.id && c.name === fullName);
  if (existing) existing.qty += 1;
  else state.cart.push({ product_id: p.id, name: fullName, base_name: p.name, color, colorHex, size, price: Number(p.sale_price || p.actual_price), image: variantImg || p.cover_image, qty: 1 });
  sessionStorage.setItem('ls_cart', JSON.stringify(state.cart)); renderCart(); showToast(`Added "${fullName}" to bag`, 'success');
}

function renderCart() {
  const s = state.db.settings;
  const totalQty = state.cart.reduce((sum, i) => sum + i.qty, 0);
  const badge = document.getElementById('cart-badge');
  if (totalQty > 0) { badge.textContent = totalQty; badge.classList.remove('hidden'); } else badge.classList.add('hidden');
  const list = document.getElementById('cart-items-list');
  const totalAmount = state.cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
  document.getElementById('cart-total-amount').textContent = formatPrice(totalAmount, s);
  if (!state.cart.length) { list.innerHTML = '<p class="text-sm text-slate-400 text-center py-8">Your cart is empty.</p>'; return; }
  list.innerHTML = state.cart.map((item, idx) => `<div class="flex items-center gap-3 p-2.5 rounded-xl border"><img src="${item.image}" class="w-14 h-14 rounded-lg object-cover bg-slate-100" /><div class="flex-1 min-w-0"><div class="text-xs font-bold truncate">${item.name}</div><div class="text-xs font-semibold" style="color:var(--primary)">${formatPrice(item.price, s)}</div><div class="flex items-center gap-2 mt-1"><button class="cart-dec w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold" data-idx="${idx}">-</button><span class="text-xs font-bold">${item.qty}</span><button class="cart-inc w-6 h-6 rounded bg-slate-100 dark:bg-slate-800 text-xs font-bold" data-idx="${idx}">+</button></div></div><button class="cart-del text-rose-500 p-1" data-idx="${idx}"><i data-lucide="trash-2" class="w-4 h-4"></i></button></div>`).join('');
  list.querySelectorAll('.cart-inc').forEach(b => b.addEventListener('click', () => { state.cart[b.dataset.idx].qty++; saveCartAndRender(); }));
  list.querySelectorAll('.cart-dec').forEach(b => b.addEventListener('click', () => { const i = b.dataset.idx; if (state.cart[i].qty > 1) state.cart[i].qty--; else state.cart.splice(i, 1); saveCartAndRender(); }));
  list.querySelectorAll('.cart-del').forEach(b => b.addEventListener('click', () => { state.cart.splice(b.dataset.idx, 1); saveCartAndRender(); }));
  if (window.lucide) window.lucide.createIcons();
}
function saveCartAndRender() { sessionStorage.setItem('ls_cart', JSON.stringify(state.cart)); renderCart(); }

function openCheckoutModal() {
  const s = state.db.settings;
  const items = state.checkoutMode === 'buynow' && state.buyNowProduct ? [{ product_id: state.buyNowProduct.id, name: state.buyNowProduct.name, price: Number(state.buyNowProduct.sale_price || state.buyNowProduct.actual_price), qty: 1 }] : state.cart;
  if (!items.length) { showToast('Cart is empty', 'error'); return; }
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  document.getElementById('checkout-summary').innerHTML = `<div class="font-bold mb-1">Order Summary (${items.length})</div>${items.map(i => `<div class="flex justify-between text-xs py-0.5"><span>${i.name} × ${i.qty}</span><span>${formatPrice(i.price * i.qty, s)}</span></div>`).join('')}<div class="border-t mt-2 pt-2 flex justify-between font-bold"><span>Total</span><span>${formatPrice(total, s)}</span></div>`;
  if (state.user) { document.getElementById('co-name').value = state.user.name || ''; document.getElementById('co-phone1').value = state.user.phone || ''; document.getElementById('co-address').value = state.user.address || ''; }
  document.getElementById('modal-checkout').classList.remove('hidden');
}

async function submitOrder(via) {
  const form = document.getElementById('form-checkout'); if (!form.reportValidity()) return;
  const s = state.db.settings;
  const items = state.checkoutMode === 'buynow' && state.buyNowProduct ? [{ product_id: state.buyNowProduct.id, name: state.buyNowProduct.name, price: Number(state.buyNowProduct.sale_price || state.buyNowProduct.actual_price), qty: 1 }] : [...state.cart];
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const payload = { customer_id: state.user?.id || null, visitor_tag: state.user ? '' : state.visitorTag, customer_name: document.getElementById('co-name').value.trim(), customer_email: state.user?.email || '', address: document.getElementById('co-address').value.trim(), phone1: document.getElementById('co-phone1').value.trim(), phone2: document.getElementById('co-phone2').value.trim(), note: document.getElementById('co-note').value.trim(), items, total_amount: total, currency: s.currency, order_via: via };
  const created = await dbClient.createOrder(payload);
  if (state.checkoutMode === 'cart') { state.cart = []; saveCartAndRender(); }
  closeDrawer('modal-checkout'); closeDrawer('drawer-cart');
  if (via === 'whatsapp') {
    const itemsText = items.map(i => `• ${i.name} x${i.qty} (${formatPrice(i.price * i.qty, s)})`).join('\n');
    const msg = (s.whatsapp_template || '').replace('{{order_id}}', created.id).replace('{{items}}', itemsText).replace('{{total}}', formatPrice(total, s)).replace('{{name}}', payload.customer_name).replace('{{address}}', payload.address).replace('{{phone}}', payload.phone1).replace('{{phone2}}', payload.phone2 || 'N/A').replace('{{note}}', payload.note || 'None');
    window.open(`https://wa.me/${(s.whatsapp_number || '').replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  }
  showToast(`Order ${created.id} submitted!`, 'success'); await reloadApp();
}

function renderNotifications() {
  const targetId = state.user?.id || state.visitorTag;
  const list = (state.db.notifications || []).filter(n => n.target_id === targetId);
  const unread = list.filter(n => !n.is_read).length;
  const badge = document.getElementById('notif-badge');
  if (unread > 0) { badge.textContent = unread; badge.classList.remove('hidden'); } else badge.classList.add('hidden');
  document.getElementById('notifications-list').innerHTML = list.map(n => `<div class="p-3 rounded-xl border ${n.is_read ? 'opacity-75' : 'border-[var(--primary)] bg-emerald-50/40 dark:bg-emerald-950/20'}"><div class="font-bold text-xs mb-1">${n.title}</div><p class="text-xs text-slate-600 dark:text-slate-300">${n.message}</p><div class="text-[10px] text-slate-400 mt-1">${new Date(n.created_at).toLocaleString()}</div></div>`).join('') || '<p class="text-sm text-slate-400 text-center py-8">No notifications yet.</p>';
}

function renderChatMessages() {
  const sessionId = state.user?.id || state.visitorTag;
  const msgs = (state.db.chat_messages || []).filter(m => m.session_id === sessionId);
  const box = document.getElementById('chat-messages-box');
  const sName = state.assignedStore ? state.assignedStore.store_name : (state.db.settings.store_name || 'our store');
  const welcomeHtml = `<div class="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs shadow-sm"><div class="font-bold mb-1">👋 Welcome to ${sName}!</div><p class="text-slate-500 dark:text-slate-300">Tap a quick question below or send us a message/photo.</p></div>`;
  box.innerHTML = welcomeHtml + msgs.map(m => {
    const isMe = m.sender_role !== 'admin';
    return `<div class="flex flex-col ${isMe ? 'items-end' : 'items-start'}"><span class="text-[10px] text-slate-400 mb-0.5">${m.sender_name}</span><div class="max-w-[82%] px-3 py-2 rounded-2xl text-xs ${isMe ? 'text-white' : 'bg-white dark:bg-slate-800 border'}" style="${isMe ? 'background:var(--primary)' : ''}">${m.image_url ? `<img src="${m.image_url}" class="w-40 rounded-lg mb-1.5 object-cover" />` : ''}${m.message ? `<p>${m.message}</p>` : ''}</div></div>`;
  }).join('');
  box.scrollTop = box.scrollHeight;
}

function openAuthModal(mode = 'signin') {
  const container = document.getElementById('auth-form-container');
  const tabIn = document.getElementById('tab-signin'); const tabUp = document.getElementById('tab-signup');
  if (mode === 'signin') {
    tabIn.className = 'flex-1 py-2 rounded-lg text-sm font-semibold bg-white dark:bg-slate-700 shadow-sm';
    tabUp.className = 'flex-1 py-2 rounded-lg text-sm font-semibold text-slate-500';
    container.innerHTML = `
      <form id="form-signin" class="space-y-3">
        <div><label class="text-xs font-semibold text-slate-500">Email</label><input id="auth-in-email" required type="email" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm" /></div>
        <div><label class="text-xs font-semibold text-slate-500">Password</label><div class="relative mt-1"><input id="auth-in-pass" required type="password" class="w-full px-3 py-2 pr-10 rounded-xl border bg-transparent text-sm" /><button type="button" class="pw-eye-btn absolute right-3 top-1/2 -translate-y-1/2 text-sm" data-target="auth-in-pass">👁</button></div></div>
        <button type="submit" class="w-full py-2.5 rounded-xl text-white font-semibold text-sm" style="background: var(--primary)">Sign In</button>
      </form>
    `;
    wirePasswordEyes(container);
    document.getElementById('form-signin').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('auth-in-email').value.trim().toLowerCase();
      const pass = document.getElementById('auth-in-pass').value;
      const s = state.db.settings;
      const curSlug = getStoreSlug();
      // Standalone Store Admin Login (Independent — no Superadmin link)
      const admEmail = (s.admin_email || 'admin@mystore.com').toLowerCase();
      const admPass = s.admin_password || 'admin123';
      if (email === admEmail && pass === admPass) {
        state.isAdmin = true; state.user = null;
        sessionStorage.setItem('ls_is_admin_main', 'true');
        sessionStorage.removeItem('ls_current_user_main');
        closeDrawer('modal-auth');
        adminAlerts.unlockAudioAndPermissions();
        adminAlerts.speakAction('Admin access granted');
        showToast('Store Admin logged in!', 'success');
        await reloadApp();
        return;
      }
      const cust = state.db.customers.find(c => c.email.toLowerCase() === email && c.password_hash === pass);
      if (!cust) { showToast('Invalid email or password', 'error'); return; }
      cust.last_login = new Date().toISOString();
      await dbClient.saveCustomer(cust);
      state.user = cust; state.isAdmin = false;
      sessionStorage.setItem(`ls_current_user_${getStoreSlug()}`, JSON.stringify(cust)); sessionStorage.setItem(`ls_is_admin_${getStoreSlug()}`, 'false');
      closeDrawer('modal-auth'); showToast(`Welcome, ${cust.name}!`, 'success'); await reloadApp();
    });
  } else {
    tabUp.className = 'flex-1 py-2 rounded-lg text-sm font-semibold bg-white dark:bg-slate-700 shadow-sm';
    tabIn.className = 'flex-1 py-2 rounded-lg text-sm font-semibold text-slate-500';
    container.innerHTML = `
      <form id="form-signup" class="space-y-3">
        <div><label class="text-xs font-semibold text-slate-500">Full Name</label><input id="auth-up-name" required type="text" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm" /></div>
        <div><label class="text-xs font-semibold text-slate-500">Email</label><input id="auth-up-email" required type="email" class="w-full mt-1 px-3 py-2 rounded-xl border bg-transparent text-sm" /></div>
        <div><label class="text-xs font-semibold text-slate-500">Password</label><div class="relative mt-1"><input id="auth-up-pass" required type="password" minlength="4" class="w-full px-3 py-2 pr-10 rounded-xl border bg-transparent text-sm" /><button type="button" class="pw-eye-btn absolute right-3 top-1/2 -translate-y-1/2 text-sm" data-target="auth-up-pass">👁</button></div></div>
        <button type="submit" class="w-full py-2.5 rounded-xl text-white font-semibold text-sm" style="background: var(--primary)">Create Account</button>
      </form>
    `;
    wirePasswordEyes(container);
    document.getElementById('form-signup').addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('auth-up-email').value.trim().toLowerCase();
      if (state.db.customers.some(c => c.email.toLowerCase() === email)) { showToast('Email already registered', 'error'); return; }
      const created = await dbClient.saveCustomer({ name: document.getElementById('auth-up-name').value.trim(), email, password_hash: document.getElementById('auth-up-pass').value });
      state.user = created; state.isAdmin = false;
      sessionStorage.setItem(`ls_current_user_${getStoreSlug()}`, JSON.stringify(created)); sessionStorage.setItem(`ls_is_admin_${getStoreSlug()}`, 'false');
      closeDrawer('modal-auth'); showToast('Account created!', 'success'); await reloadApp();
    });
  }
  document.getElementById('modal-auth').classList.remove('hidden');
}

function openProfileModal(tab = 'profile') {
  const s = state.db.settings;
  const logoutBtn = document.getElementById('btn-logout');
  if (state.user) logoutBtn.classList.remove('hidden'); else logoutBtn.classList.add('hidden');
  const myOrders = state.user ? (state.db.orders || []).filter(o => o.customer_id === state.user.id || o.customer_email === state.user.email) : [];
  const totalSpend = myOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const wishedProds = (state.db.products || []).filter(p => state.wishlist.includes(p.id));

  document.getElementById('profile-content').innerHTML = `
    <div class="flex flex-wrap gap-2 border-b pb-3">
      <button class="dash-tab px-3 py-1.5 rounded-lg text-xs font-bold ${tab === 'profile' ? 'text-white' : 'bg-slate-100 dark:bg-slate-800'}" style="${tab === 'profile' ? 'background:var(--primary)' : ''}" data-dtab="profile">Profile & Orders</button>
      <button class="dash-tab px-3 py-1.5 rounded-lg text-xs font-bold ${tab === 'track' ? 'text-white' : 'bg-slate-100 dark:bg-slate-800'}" style="${tab === 'track' ? 'background:var(--primary)' : ''}" data-dtab="track">Track Order</button>
      <button class="dash-tab px-3 py-1.5 rounded-lg text-xs font-bold ${tab === 'wishlist' ? 'text-white' : 'bg-slate-100 dark:bg-slate-800'}" style="${tab === 'wishlist' ? 'background:var(--primary)' : ''}" data-dtab="wishlist">Wishlist (${wishedProds.length})</button>
      ${state.user ? `<button class="dash-tab px-3 py-1.5 rounded-lg text-xs font-bold ${tab === 'password' ? 'text-white' : 'bg-slate-100 dark:bg-slate-800'}" style="${tab === 'password' ? 'background:var(--primary)' : ''}" data-dtab="password">Change Password</button>` : ''}
    </div>
    <div id="dash-body"></div>
  `;
  const body = document.getElementById('dash-body');
  if (tab === 'track') {
    body.innerHTML = `
      <div class="flex gap-2 mb-4"><input id="trk-id" placeholder="Enter Order ID (e.g. ORD-884210)" class="flex-1 px-3 py-2 rounded-xl border bg-transparent text-sm" /><button id="trk-btn" class="px-4 py-2 rounded-xl text-white text-sm font-bold" style="background:var(--primary)">Track</button></div>
      <div id="trk-res" class="text-sm"></div>
    `;
    document.getElementById('trk-btn').addEventListener('click', () => {
      const id = document.getElementById('trk-id').value.trim().toUpperCase();
      const ord = (state.db.orders || []).find(o => o.id.toUpperCase() === id);
      document.getElementById('trk-res').innerHTML = ord ? `<div class="p-4 rounded-xl border bg-slate-50 dark:bg-slate-800"><b>${ord.id}</b> — Status: <span class="px-2 py-0.5 rounded bg-amber-400 text-slate-950 text-xs font-bold">${ord.status}</span><div class="text-xs text-slate-500 mt-1">Total: ${formatPrice(ord.total_amount, s)} • ${new Date(ord.created_at).toLocaleString()}</div></div>` : '<p class="text-rose-500 text-xs">Order not found.</p>';
    });
  } else if (tab === 'wishlist') {
    body.innerHTML = wishedProds.length ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${wishedProds.map(p => `<div class="p-3 rounded-xl border flex items-center gap-3"><img src="${p.cover_image}" class="w-14 h-14 rounded-lg object-cover" /><div class="flex-1 min-w-0"><div class="font-bold text-xs truncate">${p.name}</div><div class="text-xs font-bold" style="color:var(--primary)">${formatPrice(p.sale_price, s)}</div></div><button class="wish-open px-3 py-1.5 rounded-lg text-white text-xs font-bold" style="background:var(--primary)" data-id="${p.id}">View</button></div>`).join('')}</div>` : '<p class="text-sm text-slate-400">Your wishlist is empty.</p>';
    body.querySelectorAll('.wish-open').forEach(b => b.addEventListener('click', () => { closeDrawer('modal-profile'); openProductModal(b.dataset.id); }));
  } else if (tab === 'password' && state.user) {
    body.innerHTML = `
      <form id="form-cust-pw" class="space-y-3 max-w-sm">
        <div class="relative"><input id="cust-new-pw" type="password" required minlength="4" placeholder="New Password" class="w-full px-3 py-2 pr-10 rounded-xl border bg-transparent text-sm" /><button type="button" class="pw-eye-btn absolute right-3 top-1/2 -translate-y-1/2 text-sm" data-target="cust-new-pw">👁</button></div>
        <button type="submit" class="px-5 py-2 rounded-xl text-white font-bold text-sm" style="background:var(--primary)">Update Password</button>
      </form>
    `;
    wirePasswordEyes(body);
    document.getElementById('form-cust-pw').addEventListener('submit', async (e) => {
      e.preventDefault();
      state.user.password_hash = document.getElementById('cust-new-pw').value;
      await dbClient.saveCustomer(state.user);
      sessionStorage.setItem('ls_current_user', JSON.stringify(state.user));
      showToast('Password updated!', 'success');
    });
  } else {
    body.innerHTML = state.user ? `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800"><div class="text-xs text-slate-500">Customer</div><div class="font-bold">${state.user.name}</div><div class="text-xs text-slate-400">${state.user.email}</div></div>
        <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800"><div class="text-xs text-slate-500">Total Spend</div><div class="font-extrabold text-xl" style="color:var(--primary)">${formatPrice(totalSpend, s)}</div></div>
        <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800"><div class="text-xs text-slate-500">Orders</div><div class="font-extrabold text-xl">${myOrders.length}</div></div>
      </div>
      <div class="space-y-2 max-h-60 overflow-y-auto">${myOrders.map(o => `<div class="p-3 rounded-xl border flex justify-between gap-2 text-xs"><div><b>${o.id}</b> • ${new Date(o.created_at).toLocaleDateString()}</div><div><span class="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-bold mr-2">${o.status}</span><b>${formatPrice(o.total_amount, s)}</b></div></div>`).join('') || '<p class="text-xs text-slate-400">No orders yet.</p>'}</div>
    ` : '<p class="text-sm text-slate-400">Sign in to view your profile and order history, or use Track Order above.</p>';
  }
  document.querySelectorAll('.dash-tab').forEach(b => b.addEventListener('click', () => openProfileModal(b.dataset.dtab)));
  document.getElementById('modal-profile').classList.remove('hidden');
}

function closeDrawer(id) {
  document.getElementById(id)?.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
}

async function doLogout() {
  if (getStoreSlug() === 'main') await dbClient.signOutSuperAdmin();
  state.user = null; state.isAdmin = false;
  sessionStorage.removeItem(`ls_current_user_${getStoreSlug()}`); sessionStorage.removeItem(`ls_is_admin_${getStoreSlug()}`);
  closeDrawer('modal-profile');
  document.getElementById('admin-panel')?.classList.add('hidden');
  showToast('Signed out successfully', 'info');
  await reloadApp();
}

function wireGlobalEvents() {
  const on = (id, ev, fn) => document.getElementById(id)?.addEventListener(ev, fn);
  document.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', () => closeDrawer(el.dataset.close)));
  on('btn-hamburger', 'click', () => {
    document.getElementById('drawer-categories')?.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  });
  on('btn-reset-cat-filter', 'click', () => { state.activeProductId = null; state.selectedCategoryId = null; closeDrawer('drawer-categories'); renderStorefront(); if (window.lucide) window.lucide.createIcons(); });
  on('brand-home', 'click', (e) => {
    e.preventDefault();
    state.activeProductId = null;
    state.selectedCategoryId = null;
    state.searchQuery = '';
    const gs = document.getElementById('global-search'); if (gs) gs.value = '';
    const ms = document.getElementById('mobile-search'); if (ms) ms.value = '';
    const url = new URL(window.location.href);
    url.searchParams.delete('product');
    window.history.replaceState({}, '', url.toString());
    renderStorefront();
    renderDesktopMegaNav();
    if (window.lucide) window.lucide.createIcons();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  on('btn-theme-toggle', 'click', async () => {
    const nd = !document.documentElement.classList.contains('dark');
    if (state.isAdmin) {
      applyLiveSettings({ dark_mode: nd });
      await dbClient.updateSettings({ dark_mode: nd });
    } else {
      sessionStorage.setItem('ls_visitor_dark', String(nd));
      document.documentElement.classList.toggle('dark', nd);
    }
  });
  const handleSearch = (val) => { state.searchQuery = val.trim(); renderStorefront(); if (window.lucide) window.lucide.createIcons(); };
  on('global-search', 'input', e => handleSearch(e.target.value));
  on('mobile-search', 'input', e => handleSearch(e.target.value));
  on('btn-cart', 'click', () => document.getElementById('drawer-cart')?.classList.remove('hidden'));
  on('btn-track-order', 'click', () => openProfileModal('track'));
  on('btn-wishlist', 'click', () => openProfileModal('wishlist'));
  on('btn-cart-checkout', 'click', () => { state.checkoutMode = 'cart'; openCheckoutModal(); });
  on('btn-submit-web-order', 'click', () => submitOrder('web'));
  on('btn-submit-wa-order', 'click', () => submitOrder('whatsapp'));
  on('btn-notifications', 'click', async () => { document.getElementById('drawer-notifications')?.classList.remove('hidden'); await dbClient.markNotificationsRead(state.user?.id || state.visitorTag); renderNotifications(); });
  on('btn-auth-open', 'click', () => { if (state.isAdmin) { adminAlerts.unlockAudioAndPermissions(); openAdminPanel(); } else if (state.user) openProfileModal('profile'); else openAuthModal('signin'); });
  on('footer-open-auth', 'click', () => openAuthModal('signin'));
  on('footer-open-profile', 'click', () => openProfileModal('track'));
  on('footer-open-chat', 'click', () => document.getElementById('chat-widget')?.classList.remove('hidden'));
  on('tab-signin', 'click', () => openAuthModal('signin'));
  on('tab-signup', 'click', () => openAuthModal('signup'));
  on('btn-logout', 'click', doLogout);
  on('btn-admin-signout', 'click', doLogout);
  on('btn-open-admin', 'click', () => { adminAlerts.unlockAudioAndPermissions(); openAdminPanel(); });

  document.getElementById('form-contact-us').addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('cu-name').value.trim();
    const email = document.getElementById('cu-email').value.trim();
    const msg = document.getElementById('cu-msg').value.trim();
    await dbClient.sendChatMessage({ session_id: state.user?.id || state.visitorTag, sender_role: state.user ? 'customer' : 'visitor', sender_name: `${name} (${email})`, message: `[Contact Form] ${msg}` });
    e.target.reset();
    showToast('Message sent to support!', 'success');
  });
  document.getElementById('form-newsletter').addEventListener('submit', async (e) => {
    e.preventDefault();
    const inp = document.getElementById('nl-email-input');
    const em = inp?.value.trim();
    if (!em) return;
    const list = await dbClient.addSubscriber(em);
    e.target.reset();
    showToast(`Subscribed! Total Subscribers: ${list.length}`, 'success');
    await reloadApp();
  });
  document.getElementById('footer-open-wish')?.addEventListener('click', () => openProfileModal('wishlist'));
  document.getElementById('footer-open-cart')?.addEventListener('click', () => document.getElementById('drawer-cart').classList.remove('hidden'));
  document.getElementById('footer-social-chat')?.addEventListener('click', () => document.getElementById('chat-widget').classList.remove('hidden'));
  document.querySelectorAll('.footer-nav-link').forEach(a => a.addEventListener('click', () => {
    if (state.activeProductId) closeProductPage();
  }));
  window.addEventListener('popstate', () => {
    const pid = new URLSearchParams(window.location.search).get('product');
    state.activeProductId = pid || null;
    renderStorefront();
    if (window.lucide) window.lucide.createIcons();
  });

  document.getElementById('btn-chat-toggle').addEventListener('click', () => { adminAlerts.unlockAudioAndPermissions(); document.getElementById('chat-widget').classList.toggle('hidden'); });
  document.getElementById('btn-chat-close').addEventListener('click', () => document.getElementById('chat-widget').classList.add('hidden'));
  document.getElementById('chat-file-input').addEventListener('change', async (e) => {
    const file = e.target.files[0]; if (!file) return;
    state.chatPendingImage = await processImageFile(file, 1080);
    document.getElementById('chat-img-preview').src = state.chatPendingImage;
    document.getElementById('chat-img-preview-wrap').classList.remove('hidden');
  });
  document.getElementById('chat-img-clear').addEventListener('click', () => { state.chatPendingImage = ''; document.getElementById('chat-img-preview-wrap').classList.add('hidden'); });
  document.querySelectorAll('.chat-qq').forEach(btn => btn.addEventListener('click', async () => {
    const sid = state.user?.id || state.visitorTag;
    await dbClient.sendChatMessage({ session_id: sid, sender_role: state.user ? 'customer' : 'visitor', sender_name: state.user?.name || state.visitorTag, message: btn.dataset.q });
    await dbClient.sendChatMessage({ session_id: sid, sender_role: 'admin', sender_name: 'Store Assistant', message: btn.dataset.a });
    await reloadApp();
  }));
  const sendStorefrontChat = async () => {
    const input = document.getElementById('chat-text-input');
    const text = (input?.value || '').trim();
    if (!text && !state.chatPendingImage) return;
    if (input) input.value = '';
    const imgToSend = state.chatPendingImage;
    state.chatPendingImage = '';
    document.getElementById('chat-img-preview-wrap')?.classList.add('hidden');
    await dbClient.sendChatMessage({ session_id: state.user?.id || state.visitorTag, sender_role: state.user ? 'customer' : 'visitor', sender_name: state.user?.name || state.visitorTag, message: text, image_url: imgToSend });
    await reloadApp();
  };
  document.getElementById('btn-chat-send')?.addEventListener('click', sendStorefrontChat);
  document.getElementById('chat-text-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendStorefrontChat(); }
  });
}

(async function init() {
  initVisitorTag();
  wireGlobalEvents();
  const params = new URLSearchParams(window.location.search);
  const slug = getStoreSlug();
  const hideBootLoader = () => {
    const loader = document.getElementById('store-boot-loader');
    if (!loader) return;
    loader.style.opacity = '0';
    setTimeout(() => loader.remove(), 180);
  };
  const prodDeepLink = params.get('product');
  state.assignedStore = null;
  state.isSuperOverview = false;
  state.masterFront = { ...DEFAULT_MASTER_FRONT, lock_assigned: false };

  const cachedSnap = dbClient.getCachedSnap();
  const hasWarmCache = Boolean(cachedSnap && ((cachedSnap.products && cachedSnap.products.length) || (cachedSnap.categories && cachedSnap.categories.length)));

  if (hasWarmCache) {
    // 0ms Instant Open: render full cached store immediately with zero spinner
    state.db = { ...dbClient.getLocal(), settings: cachedSnap.settings || dbClient.getLocal().settings, categories: cachedSnap.categories || [], products: cachedSnap.products || [] };
    dbClient.saveLocal(state.db);
    renderAllUI();
    hideBootLoader();
    // Silently refresh live core + secondary tables in background
    dbClient.loadStorefrontCore().then((freshCore) => {
      state.db = freshCore;
      renderAllUI();
      dbClient.hydrateAllProductsInBackground((updatedDb) => {
        state.db = updatedDb;
        renderStorefront();
        if (state.activeProductId) {
          const curP = state.db.products.find(x => x.id === state.activeProductId);
          if (curP) renderProductDetailPage(curP);
        }
        if (window.lucide) window.lucide.createIcons();
      });
    });
    dbClient.loadSecondaryTables().then((fullDb) => {
      state.db = fullDb;
      renderNotifications();
      renderChatMessages();
      refreshAdminIfOpen();
    });
  } else {
    // First-time visitor: cap loader to 2 seconds max & fetch ONLY 3 core storefront tables first
    const bootFailSafe = setTimeout(hideBootLoader, 2000);
    state.db = await dbClient.loadStorefrontCore();
    renderAllUI();
    clearTimeout(bootFailSafe);
    hideBootLoader();
    if (state.db?.settings?.store_name) {
      try { localStorage.setItem('ls_store_title_main', state.db.settings.store_name); } catch {}
    }
    // Load secondary tables & gallery swatches silently in background
    dbClient.loadSecondaryTables().then((fullDb) => {
      state.db = fullDb;
      renderNotifications();
      renderChatMessages();
      refreshAdminIfOpen();
    });
    dbClient.hydrateAllProductsInBackground((updatedDb) => {
      state.db = updatedDb;
      renderStorefront();
      if (state.activeProductId) {
        const curP = state.db.products.find(x => x.id === state.activeProductId);
        if (curP) renderProductDetailPage(curP);
      }
      if (window.lucide) window.lucide.createIcons();
    });
  }
  if (state.isSuperOverview) {
    openAdminPanel();
  }
  if (prodDeepLink) openProductPage(prodDeepLink);
  if (params.get('login') === '1' || window.location.hash === '#login') openAuthModal('signin');

  const liveRefresh = async (tableName) => {
    if (tableName) {
      state.db = await dbClient.refreshTable(tableName);
      renderAllUI();
    } else {
      await reloadApp();
    }
    if (window.lucide) window.lucide.createIcons();
  };
  adminAlerts.startRealtime(
    dbClient.sb,
    () => ({ isAdmin: state.isAdmin, myTargetId: state.user?.id || state.visitorTag, storeSlug: getStoreSlug() }),
    liveRefresh,
    (tab, sid) => navigateAdminTo(tab, sid)
  );
  // Lightweight fallback sync (settings + orders + chat only — NEVER re-downloads heavy product images!)
  if (!window.__lsLivePollTimer) {
    window.__lsLivePollTimer = setInterval(async () => {
      if (document.hidden || !dbClient.isSupabase) return;
      if ((Date.now() - dbClient.lastMutationAt) < 3500) return;
      try {
        const prevSig = JSON.stringify({
          s: state.db?.settings?.updated_at,
          o: (state.db?.orders || []).map(x => `${x.id}:${x.status}`).join(','),
          m: (state.db?.chat_messages || []).length
        });
        await Promise.all([
          dbClient.refreshTable('store_settings'),
          dbClient.refreshTable('orders'),
          dbClient.refreshTable('chat_messages')
        ]);
        const fresh = dbClient.getLocal();
        const nextSig = JSON.stringify({
          s: fresh?.settings?.updated_at,
          o: (fresh?.orders || []).map(x => `${x.id}:${x.status}`).join(','),
          m: (fresh?.chat_messages || []).length
        });
        if (prevSig !== nextSig) {
          state.db = fresh;
          renderAllUI();
        }
      } catch {}
    }, 15000);
  }

  // Non-blocking background traffic & geo logging so page speed stays instant
  (async () => {
    try {
      const traffic = await detectTrafficAndGeo();
      await dbClient.logTraffic({
        visitor_tag: state.visitorTag, ip_address: traffic.ip, country: traffic.country, city: traffic.city,
        browser: traffic.browser, os: traffic.os, referrer_source: traffic.source, referrer_url: traffic.ref,
        landing_page: window.location.pathname + window.location.search, pages_visited: [window.location.pathname],
        device_type: traffic.device, page_path: window.location.pathname
      });
    } catch {}
  })();
})();
