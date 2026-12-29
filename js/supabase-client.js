import { SUPABASE_CONFIG } from './config.js';

export function normalizeDomain(dom) {
  return String(dom || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split(':')[0]
    .trim();
}

export function getStoreSlug() {
  return 'main';
}

export const DEFAULT_COPY = {
  search_placeholder: 'Search the store...',
  signin_btn: 'Sign In',
  menu_heading: 'Menu & Categories',
  show_all_btn: 'Show All Products',
  hero_badge: 'New Collection',
  hero_heading: 'Elevate Your Everyday Style',
  hero_subheading: 'Curated footwear, apparel, and luxury essentials.',
  hero_btn: 'Shop Now',
  categories_heading: 'Top Categories',
  categories_subheading: 'Explore trending 3rd-level collections',
  view_all_btn: 'View All',
  weekly_valid_label: 'Valid Till',
  featured_heading: '⭐ Featured Products',
  catalog_heading: 'All Products',
  catalog_subheading: 'Handpicked quality products with instant checkout',
  affiliate_heading: '🔗 Affiliate & Partner Products',
  partners_heading: 'Our Partner Deals',
  faq_heading: 'Frequently Asked Questions',
  reviews_wall_heading: 'Loved by Our Customers',
  quick_add_btn: 'QUICK ADD',
  buy_now_btn: 'Buy Now',
  buy_now_partner_btn: 'Buy Now (Partner)',
  add_to_cart_btn: 'Add to Cart',
  featured_badge: 'FEATURED',
  out_of_stock_label: 'Out of Stock',
  unavailable_btn: 'Unavailable',
  reviews_heading: 'Customer Reviews',
  submit_review_btn: 'Submit Review',
  cart_heading: 'Your Cart',
  checkout_btn: 'Proceed to Checkout',
  checkout_heading: 'Complete Your Order',
  web_order_btn: 'Order via Web',
  wa_order_btn: 'Order via WhatsApp',
  contact_badge: 'Get In Touch',
  contact_heading: 'Contact Us',
  contact_subheading: 'Have a question about an order or product? Reach out anytime.',
  contact_btn: 'Send Message',
  footer_quick_links_heading: 'Quick Links',
  footer_care_heading: 'Customer Care',
  newsletter_heading: 'Newsletter',
  newsletter_subheading: 'Subscribe for weekly deals & flash sales.',
  newsletter_btn: 'Join',
  footer_text: 'Premium quality products delivered nationwide with 24/7 live support.'
};

export const DEFAULT_HELP_VISIBILITY = {
  image_sizes: true,
  reports_voice: true,
  catalog_products: true,
  orders_delivery: true,
  themes_fonts: true,
  chat_banners: true,
  backup_demo: false,
  superadmin_checklist: false
};

export const DEFAULT_MASTER_FRONT = {
  help_visibility: { ...DEFAULT_HELP_VISIBILITY },
  lock_assigned: true,
  cat_circle_size: 96,
  cat_scroll_speed: 28,
  hero_height_desktop: 520,
  hero_height_mobile: 340,
  catalog_cols: 4,
  container_width: '1640px',
  card_density: 'normal'
};

const DEFAULT_SETTINGS = (slug = 'main') => ({
  id: slug,
  store_name: 'My Online Store',
  logo_url: '',
  currency: 'PKR', currency_symbol: 'Rs.', exchange_rate: 1,
  whatsapp_number: '923001234567',
  whatsapp_template: 'Assalam-o-Alaikum! New Order:\n*Order ID:* {{order_id}}\n*Items:*\n{{items}}\n*Total:* {{total}}\n*Customer:* {{name}}\n*Address:* {{address}}\n*Phone:* {{phone}}\n*Alt Phone:* {{phone2}}\n*Note:* {{note}}',
  theme_id: 'grad-aurora-5', font_family: 'Plus Jakarta Sans', dark_mode: false,
  admin_email: 'admin@mystore.com', admin_password: 'admin123',
  announcement_bar: { enabled: true, text: 'Wholesale Prices Rozana • Nationwide Cash on Delivery • Free Shipping Above Rs. 3,000', bg_color: '#0f766e', text_color: '#ffffff', opacity: 1, speed: 22 },
  cat_settings: { circle_size: 96, scroll_speed: 28, scroll_direction: 'left' },
  hero_settings: { interval_sec: 5, transition: 'fade', animation: 'anim-fade-up', height_desktop: 520, height_mobile: 340 },
  layout_settings: { catalog_cols: 4, container_width: '1640px', card_density: 'normal' },
  master_front: { ...DEFAULT_MASTER_FRONT },
  weekly_offer: { enabled: true, title: 'WEEKLY OFFER', end_time: '2026-12-31T23:59:59', subtitle: 'Or Till The Stock Last' },
  contact_info: { phone: '+92 300 1234567', email: 'support@mystore.com', address: 'Main Boulevard, Pakistan' },
  social_links: { facebook: '', instagram: '', tiktok: '', youtube: '', whatsapp: '' },
  custom_plans: [],
  custom_themes: [],
  custom_fonts: [],
  extra_data: {},
  hero_slides: [
    { title: 'Elevate Your Everyday Style', subtitle: 'Curated footwear, apparel, and luxury essentials.', cta: 'Shop Collection', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1080&q=80' },
    { title: 'New Season Footwear Drop', subtitle: 'Iconic silhouettes delivered to your doorstep.', cta: 'Explore Shoes', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1080&q=80' }
  ],
  partner_deals: [
    { name: 'Nike Official', offer: 'Up to 25% Off Running', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80', link: '#' },
    { name: 'Adidas Originals', offer: 'Flat 20% Weekend Deal', image: 'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=600&q=80', link: '#' },
    { name: 'Bata Heritage', offer: 'Buy 2 Get 1 Free', image: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&q=80', link: '#' }
  ],
  sale_banners: [
    { title: 'FLASH MEGA SALE — UP TO 40% OFF', subtitle: 'Limited time offer on featured collections.', badge: 'LIMITED OFFER', cta: 'Grab Deal Now', image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1080&q=80' }
  ],
  faq_items: [
    { q: 'How do I place an order?', a: 'Choose your preferred color and size, click Order Now or Add to Bag, enter your delivery details, and confirm via Web or WhatsApp.' },
    { q: 'Is Cash on Delivery available nationwide?', a: 'Yes! Nationwide Cash on Delivery is available across Pakistan with free shipping on orders above Rs. 3,000.' },
    { q: 'What is your size exchange & return policy?', a: 'We offer a 7-day hassle-free size exchange and return policy if the item is unused with original tags.' }
  ],
  subscribers: [],
  custom_sections: [],
  section_animations: {},
  sections_order: ['hero', 'categories', 'main_categories', 'weekly_offer', 'featured_products', 'catalog', 'affiliate_products', 'partners', 'reviews_wall', 'faq', 'sale_banner'],
  featured_order: [],
  copy_settings: { ...DEFAULT_COPY },
  animation_style: 'anim-fade-up'
});

function getEmptyDB(slug) {
  return {
    settings: DEFAULT_SETTINGS(slug),
    categories: [], products: [], customers: [], orders: [],
    reviews: [], notifications: [], chat_messages: [], traffic_logs: [], assigned_stores: []
  };
}

class DataClient {
  constructor() {
    this.masterSb = null;
    this.sb = null;
    this.isSupabase = false;
    this.activeUrl = SUPABASE_CONFIG.url;
    this.lastMutationAt = 0;
    this.initClient();
  }

  markMutated() {
    this.lastMutationAt = Date.now();
  }

  async safeUpsertTable(client, table, row) {
    if (!client || !row) return { ok: false, error: 'No client' };
    let payload = { ...row };
    for (let attempt = 0; attempt < 12; attempt++) {
      const { error } = await client.from(table).upsert(payload);
      if (!error) return { ok: true };
      const msg = String(error.message || '');
      const m = msg.match(/Could not find the '([^']+)' column/i) || msg.match(/column "([^"]+)" of relation/i);
      if (m && m[1] && Object.prototype.hasOwnProperty.call(payload, m[1])) {
        delete payload[m[1]];
        continue;
      }
      return { ok: false, error: msg };
    }
    return { ok: false, error: 'Upsert retries exhausted' };
  }

  async safeUpsertSettings(client, row) {
    return this.safeUpsertTable(client, 'store_settings', row);
  }

  get slug() { return getStoreSlug(); }
  set slug(val) { if (typeof window !== 'undefined') window.__RESOLVED_STORE_SLUG = val || 'main'; }
  get lsKey() { return `luxestore_pro_db_v5_${this.slug}`; }

  getSavedConnection() {
    try {
      const raw = localStorage.getItem('standalone_sb_config');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.url && parsed?.anonKey) return parsed;
      }
    } catch {}
    return { url: (SUPABASE_CONFIG.url || '').trim(), anonKey: (SUPABASE_CONFIG.anonKey || '').trim() };
  }

  saveConnection(clientUrl, clientKey) {
    const u = (clientUrl || '').trim();
    const k = (clientKey || '').trim();
    try {
      if (u && k) localStorage.setItem('standalone_sb_config', JSON.stringify({ url: u, anonKey: k }));
      else localStorage.removeItem('standalone_sb_config');
    } catch {}
    this.activeUrl = u;
    if (window.supabase && u && k && u.startsWith('http')) {
      try {
        this.sb = window.supabase.createClient(u, k);
        this.masterSb = this.sb;
        this.isSupabase = true;
        return true;
      } catch { this.isSupabase = false; return false; }
    }
    this.sb = null;
    this.masterSb = null;
    this.isSupabase = false;
    return false;
  }

  initClient() {
    const cfg = this.getSavedConnection();
    const url = cfg.url;
    const key = cfg.anonKey;
    this.activeUrl = url;
    if (window.supabase && url && key && url.startsWith('http')) {
      try {
        this.sb = window.supabase.createClient(url, key);
        this.masterSb = this.sb;
        this.isSupabase = true;
      } catch { this.isSupabase = false; }
    }
  }

  switchProject(clientUrl, clientKey) {
    const u = (clientUrl || '').trim();
    const k = (clientKey || '').trim();
    if (window.supabase && u && k && u.startsWith('http') && u !== this.activeUrl) {
      try {
        this.sb = window.supabase.createClient(u, k);
        this.activeUrl = u;
        this.isSupabase = true;
      } catch {}
    }
  }


  async signInSuperAdmin(email, password) {
    const m = this.masterSb || this.sb;
    if (!m || !m.auth) return { ok: false, error: 'Supabase Auth client unavailable' };
    try {
      const { data, error } = await m.auth.signInWithPassword({
        email: String(email || '').trim().toLowerCase(),
        password: String(password || '')
      });
      if (error || !data?.session) {
        return { ok: false, error: error?.message || 'Invalid Superadmin credentials' };
      }
      const authedEmail = (data.user?.email || '').toLowerCase();
      if (authedEmail !== SUPERADMIN_EMAIL.toLowerCase()) {
        await m.auth.signOut().catch(() => {});
        return { ok: false, error: 'Not authorized as Superadmin' };
      }
      return { ok: true, user: data.user, session: data.session };
    } catch (err) {
      return { ok: false, error: err?.message || 'Authentication failed' };
    }
  }

  async verifySuperAdminSession() {
    const m = this.masterSb || this.sb;
    if (!m || !m.auth) return false;
    try {
      const { data } = await m.auth.getSession();
      const authedEmail = (data?.session?.user?.email || '').toLowerCase();
      return authedEmail === SUPERADMIN_EMAIL.toLowerCase();
    } catch {
      return false;
    }
  }

  async updateSuperAdminPassword(newPassword) {
    const m = this.masterSb || this.sb;
    if (!m || !m.auth) return { ok: false, error: 'Supabase Auth client unavailable' };
    const pw = String(newPassword || '');
    if (pw.length < 6) return { ok: false, error: 'Superadmin password must be at least 6 characters' };
    try {
      const { error } = await m.auth.updateUser({ password: pw });
      if (error) return { ok: false, error: error.message || 'Failed to update Superadmin password' };
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || 'Password update failed' };
    }
  }

  async signOutSuperAdmin() {
    const m = this.masterSb || this.sb;
    if (m && m.auth) {
      try { await m.auth.signOut(); } catch {}
    }
  }

  async fetchAssignedStoreConfig(slug) {
    if (!this.masterSb || !slug || slug === 'main') return null;
    const cacheKey = `ls_assigned_cfg_${slug}`;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { data, error } = await this.masterSb.from('assigned_stores').select('*').eq('slug', slug).maybeSingle();
        if (!error) {
          if (data) { try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch {} }
          return data || null;
        }
      } catch {}
      if (attempt < 2) await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
    }
    try {
      const cached = localStorage.getItem(cacheKey);
      return cached ? JSON.parse(cached) : null;
    } catch { return null; }
  }

  async fetchAssignedStoreByDomain(hostname) {
    const clean = normalizeDomain(hostname);
    if (!this.masterSb || !clean || clean === 'localhost' || clean === '127.0.0.1' || clean.endsWith('.vercel.app')) return null;
    const cacheKey = `ls_assigned_dom_${clean}`;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { data, error } = await this.masterSb
          .from('assigned_stores')
          .select('*')
          .ilike('custom_domain', clean)
          .maybeSingle();
        if (!error && data) {
          try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch {}
          return data;
        }
        const { data: allRows, error: err2 } = await this.masterSb.from('assigned_stores').select('*');
        if (!err2) {
          const match = (allRows || []).find(r => normalizeDomain(r.custom_domain) === clean) || null;
          if (match) { try { localStorage.setItem(cacheKey, JSON.stringify(match)); } catch {} }
          return match;
        }
      } catch {}
      if (attempt < 2) await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
    }
    try {
      const cached = localStorage.getItem(cacheKey);
      return cached ? JSON.parse(cached) : null;
    } catch { return null; }
  }

  async fetchMasterFront() {
    if (!this.masterSb) return { ...DEFAULT_MASTER_FRONT };
    try {
      const { data } = await this.masterSb.from('store_settings').select('master_front, cat_settings, hero_settings, layout_settings').eq('id', 'main').maybeSingle();
      if (data?.master_front) {
        return { ...DEFAULT_MASTER_FRONT, ...data.master_front };
      }
    } catch {}
    return { ...DEFAULT_MASTER_FRONT };
  }

  async saveMasterFront(mf) {
    if (this.slug !== 'main') throw new Error('Superadmin only');
    const merged = { ...DEFAULT_MASTER_FRONT, ...mf };
    const curSettings = this._memoryDB?.settings || DEFAULT_SETTINGS(this.slug);
    const updated = await this.updateSettings({
      master_front: merged,
      cat_settings: { ...(curSettings.cat_settings || {}), circle_size: Number(merged.cat_circle_size || 96), scroll_speed: Number(merged.cat_scroll_speed || 28) },
      hero_settings: { ...(curSettings.hero_settings || {}), height_desktop: Number(merged.hero_height_desktop || 520), height_mobile: Number(merged.hero_height_mobile || 340) },
      layout_settings: { ...(curSettings.layout_settings || {}), catalog_cols: Number(merged.catalog_cols || 4), container_width: merged.container_width || '1640px', card_density: merged.card_density || 'normal' }
    });
    return updated.master_front || merged;
  }

  async testSupabaseConnection(clientUrl, clientKey) {
    const u = (clientUrl || '').trim();
    const k = (clientKey || '').trim();
    if (!u || !k) return { status: 'unconnected', connected: false, label: 'Not Configured (Enter URL & Anon Key)' };
    if (!u || !k || !u.startsWith('http') || !window.supabase) {
      return { status: 'unconnected', connected: false, label: 'Unconnected (Invalid URL/Key)' };
    }
    try {
      const temp = window.supabase.createClient(u, k);
      const { error } = await temp.from('store_settings').select('id').limit(1);
      if (error) return { status: 'unconnected', connected: false, label: `Unconnected (${error.message})` };
      return { status: 'connected', connected: true, label: 'Connected Successfully' };
    } catch (e) {
      return { status: 'unconnected', connected: false, label: 'Unconnected (Network/Auth Error)' };
    }
  }

  getLocal() {
    if (this._memoryDB && this._memoryDB.settings?.id === this.slug) {
      return this._memoryDB;
    }
    this._memoryDB = getEmptyDB(this.slug);
    return this._memoryDB;
  }

  getCachedSnap() {
    try {
      const raw = localStorage.getItem(`ls_fast_snap_${this.slug}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return parsed;
    } catch { return null; }
  }

  saveCachedSnap(db) {
    try {
      if (!db) return;
      const lightProds = (db.products || []).slice(0, 60).map(p => ({
        id: p.id, store_slug: p.store_slug, name: p.name, description: p.description || '',
        cat_level1: p.cat_level1, cat_level2: p.cat_level2, cat_level3: p.cat_level3,
        actual_price: p.actual_price, sale_price: p.sale_price, rating: p.rating,
        quantity: p.quantity, sold_count: p.sold_count, is_featured: p.is_featured,
        is_weekly_offer: p.is_weekly_offer, buy_now_link: p.buy_now_link || '',
        sizes: p.sizes || [], delivery_info: p.delivery_info || '',
        cover_image: (p.cover_image && p.cover_image.length < 180000) ? p.cover_image : '',
        created_at: p.created_at
      }));
      const snap = {
        settings: db.settings || DEFAULT_SETTINGS(this.slug),
        categories: db.categories || [],
        products: lightProds,
        cached_at: Date.now()
      };
      const str = JSON.stringify(snap);
      if (str.length < 3800000) {
        localStorage.setItem(`ls_fast_snap_${this.slug}`, str);
      } else {
        // Fallback: store without cover_image base64 if too large for localStorage
        snap.products = lightProds.map(p => ({ ...p, cover_image: (p.cover_image || '').startsWith('http') ? p.cover_image : '' }));
        localStorage.setItem(`ls_fast_snap_${this.slug}`, JSON.stringify(snap));
      }
    } catch {}
  }

  saveLocal(db) {
    this._memoryDB = {
      ...getEmptyDB(this.slug),
      ...db,
      settings: { ...DEFAULT_SETTINGS(this.slug), ...(db?.settings || {}) }
    };
    if ((this._memoryDB.products || []).length || (this._memoryDB.categories || []).length || this._memoryDB.settings?.store_name) {
      this.saveCachedSnap(this._memoryDB);
    }
  }

  uid() { return crypto.randomUUID ? crypto.randomUUID() : 'id-' + Math.random().toString(36).slice(2, 11); }

  async loadProductsFast(sl) {
    // Stage 1: Fetch products in small chunks (8 rows each) WITHOUT heavy gallery images[]
    // so Supabase never hits statement_timeout even with 50+ base64 products!
    const LIGHT_COLS = 'id,store_slug,name,description,cat_level1,cat_level2,cat_level3,actual_price,sale_price,rating,quantity,sold_count,is_featured,is_weekly_offer,buy_now_link,sizes,delivery_info,cover_image,created_at';
    const all = [];
    const CHUNK = 8;
    let hadError = false;
    for (let from = 0; from < 200; from += CHUNK) {
      let res = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          res = await this.sb
            .from('products')
            .select(LIGHT_COLS)
            .eq('store_slug', sl)
            .order('created_at', { ascending: false })
            .range(from, from + CHUNK - 1);
          if (!res.error) break;
        } catch (err) {
          res = { data: null, error: err };
        }
        await new Promise(r => setTimeout(r, 300));
      }
      if (!res || res.error) {
        hadError = true;
        break;
      }
      const rows = res.data || [];
      for (const row of rows) {
        all.push({ ...row, images: row.cover_image ? [row.cover_image] : [], color_variants: [], _hydrated: false });
      }
      if (rows.length < CHUNK) break;
    }
    return { data: all, error: hadError && all.length === 0 ? { message: 'Products fetch failed' } : null };
  }

  async hydrateProductDetails(prodId) {
    if (!this.isSupabase || !this.sb || !prodId) return null;
    try {
      const { data, error } = await this.sb
        .from('products')
        .select('id,images,color_variants')
        .eq('id', prodId)
        .maybeSingle();
      if (error || !data) return null;
      const db = this.getLocal();
      const idx = (db.products || []).findIndex(p => p.id === prodId);
      if (idx >= 0) {
        db.products[idx] = {
          ...db.products[idx],
          images: Array.isArray(data.images) ? data.images : db.products[idx].images,
          color_variants: Array.isArray(data.color_variants) ? data.color_variants : [],
          _hydrated: true
        };
        this.saveLocal(db);
        return db.products[idx];
      }
    } catch {}
    return null;
  }

  async hydrateAllProductsInBackground(onBatchReady) {
    if (!this.isSupabase || !this.sb || this._hydrating) return;
    this._hydrating = true;
    try {
      const db = this.getLocal();
      const unhydrated = (db.products || []).filter(p => !p._hydrated).map(p => p.id);
      const BATCH = 4;
      for (let i = 0; i < unhydrated.length; i += BATCH) {
        const ids = unhydrated.slice(i, i + BATCH);
        try {
          const { data, error } = await this.sb
            .from('products')
            .select('id,images,color_variants')
            .in('id', ids);
          if (!error && Array.isArray(data) && data.length) {
            const cur = this.getLocal();
            let changed = false;
            for (const d of data) {
              const idx = (cur.products || []).findIndex(p => p.id === d.id);
              if (idx >= 0) {
                cur.products[idx] = {
                  ...cur.products[idx],
                  images: Array.isArray(d.images) && d.images.length ? d.images : cur.products[idx].images,
                  color_variants: Array.isArray(d.color_variants) ? d.color_variants : [],
                  _hydrated: true
                };
                changed = true;
              }
            }
            if (changed) {
              this.saveLocal(cur);
              if (typeof onBatchReady === 'function') onBatchReady(cur);
            }
          }
        } catch {}
      }
    } finally {
      this._hydrating = false;
    }
  }

  async refreshTable(tableName) {
    const sl = this.slug;
    const db = this.getLocal();
    if (!this.isSupabase || !this.sb) return db;
    try {
      if (tableName === 'store_settings') {
        const { data, error } = await this.sb.from('store_settings').select('*').eq('id', sl).maybeSingle();
        if (!error && data) db.settings = { ...DEFAULT_SETTINGS(sl), ...data };
      } else if (tableName === 'categories') {
        const { data, error } = await this.sb.from('categories').select('*').eq('store_slug', sl).order('sort_order', { ascending: true });
        if (!error && Array.isArray(data)) db.categories = data;
      } else if (tableName === 'products') {
        const p = await this.loadProductsFast(sl);
        if (!p.error) {
          const prevMap = new Map((db.products || []).map(x => [x.id, x]));
          db.products = p.data.map(row => {
            const prev = prevMap.get(row.id);
            return (prev && prev._hydrated) ? { ...row, images: prev.images, color_variants: prev.color_variants, _hydrated: true } : row;
          });
        }
      } else if (tableName === 'orders') {
        const { data, error } = await this.sb.from('orders').select('*').eq('store_slug', sl).order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) db.orders = data;
      } else if (tableName === 'chat_messages') {
        const { data, error } = await this.sb.from('chat_messages').select('*').eq('store_slug', sl).order('created_at', { ascending: true });
        if (!error && Array.isArray(data)) db.chat_messages = data;
      } else if (tableName === 'notifications') {
        const { data, error } = await this.sb.from('notifications').select('*').eq('store_slug', sl).order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) db.notifications = data;
      } else if (tableName === 'reviews') {
        const { data, error } = await this.sb.from('reviews').select('*').eq('store_slug', sl).order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) db.reviews = data;
      } else if (tableName === 'customers') {
        const { data, error } = await this.sb.from('customers').select('*').eq('store_slug', sl).order('created_at', { ascending: false });
        if (!error && Array.isArray(data)) db.customers = data;
      } else if (tableName === 'traffic_logs') {
        const { data, error } = await this.sb.from('traffic_logs').select('*').eq('store_slug', sl).order('visited_at', { ascending: false }).limit(200);
        if (!error && Array.isArray(data)) db.traffic_logs = data;
      }
      this.saveLocal(db);
    } catch {}
    return db;
  }

  async loadStorefrontCore() {
    const sl = this.slug;
    if (!this.isSupabase || !this.sb) return this.getLocal();
    const safeQ = async (fn) => {
      try {
        const res = await fn();
        return res?.error ? { data: null, error: res.error } : res;
      } catch (err) {
        return { data: null, error: err };
      }
    };
    try {
      const [s, c, p] = await Promise.all([
        safeQ(() => this.sb.from('store_settings').select('*').eq('id', sl).maybeSingle()),
        safeQ(() => this.sb.from('categories').select('*').eq('store_slug', sl).order('sort_order', { ascending: true })),
        this.loadProductsFast(sl)
      ]);
      const memSnap = this.getLocal();
      const prevProdMap = new Map((memSnap.products || []).map(x => [x.id, x]));
      const mergedProducts = (!p.error && Array.isArray(p.data))
        ? p.data.map(row => {
            const prev = prevProdMap.get(row.id);
            return (prev && prev._hydrated) ? { ...row, images: prev.images, color_variants: prev.color_variants, _hydrated: true } : row;
          })
        : (memSnap.products || []);
      const mergedSettings = (!s.error && s.data)
        ? { ...DEFAULT_SETTINGS(sl), ...s.data }
        : memSnap.settings;
      const mergedCats = (!c.error && Array.isArray(c.data)) ? c.data : (memSnap.categories || []);
      const data = {
        ...memSnap,
        settings: mergedSettings,
        categories: mergedCats,
        products: mergedProducts
      };
      this.saveLocal(data);
      return data;
    } catch {
      return this.getLocal();
    }
  }

  async loadSecondaryTables() {
    const sl = this.slug;
    if (!this.isSupabase || !this.sb) return this.getLocal();
    const safeQ = async (fn) => {
      try {
        const res = await fn();
        return res?.error ? { data: null, error: res.error } : res;
      } catch (err) {
        return { data: null, error: err };
      }
    };
    try {
      const [cu, o, r, n, ch, t] = await Promise.all([
        safeQ(() => this.sb.from('customers').select('*').eq('store_slug', sl).order('created_at', { ascending: false })),
        safeQ(() => this.sb.from('orders').select('*').eq('store_slug', sl).order('created_at', { ascending: false })),
        safeQ(() => this.sb.from('reviews').select('*').eq('store_slug', sl).order('created_at', { ascending: false })),
        safeQ(() => this.sb.from('notifications').select('*').eq('store_slug', sl).order('created_at', { ascending: false })),
        safeQ(() => this.sb.from('chat_messages').select('*').eq('store_slug', sl).order('created_at', { ascending: true })),
        safeQ(() => this.sb.from('traffic_logs').select('*').eq('store_slug', sl).order('visited_at', { ascending: false }).limit(200))
      ]);
      const cur = this.getLocal();
      const pick = (res, prev) => (!res.error && Array.isArray(res.data)) ? res.data : (Array.isArray(prev) ? prev : []);
      const data = {
        ...cur,
        customers: pick(cu, cur.customers),
        orders: pick(o, cur.orders),
        reviews: pick(r, cur.reviews),
        notifications: pick(n, cur.notifications),
        chat_messages: pick(ch, cur.chat_messages),
        traffic_logs: pick(t, cur.traffic_logs)
      };
      this.saveLocal(data);
      return data;
    } catch {
      return this.getLocal();
    }
  }

  async loadAll() {
    const sl = this.slug;
    if (!this.isSupabase || !this.sb) return this.getLocal();
    const safeQuery = async (fn, retries = 1) => {
      let lastRes = { data: null, error: { message: 'Query failed' } };
      for (let i = 0; i <= retries; i++) {
        try {
          const res = await fn();
          if (!res.error) return res;
          lastRes = res;
        } catch (err) {
          lastRes = { data: null, error: err };
        }
        if (i < retries) await new Promise(r => setTimeout(r, 300));
      }
      return lastRes;
    };
    try {
      const [s, c, p, cu, o, r, n, ch, t] = await Promise.all([
        safeQuery(() => this.sb.from('store_settings').select('*').eq('id', sl).maybeSingle(), 1),
        safeQuery(() => this.sb.from('categories').select('*').eq('store_slug', sl).order('sort_order', { ascending: true }), 1),
        this.loadProductsFast(sl),
        safeQuery(() => this.sb.from('customers').select('*').eq('store_slug', sl).order('created_at', { ascending: false }), 0),
        safeQuery(() => this.sb.from('orders').select('*').eq('store_slug', sl).order('created_at', { ascending: false }), 1),
        safeQuery(() => this.sb.from('reviews').select('*').eq('store_slug', sl).order('created_at', { ascending: false }), 0),
        safeQuery(() => this.sb.from('notifications').select('*').eq('store_slug', sl).order('created_at', { ascending: false }), 0),
        safeQuery(() => this.sb.from('chat_messages').select('*').eq('store_slug', sl).order('created_at', { ascending: true }), 1),
        safeQuery(() => this.sb.from('traffic_logs').select('*').eq('store_slug', sl).order('visited_at', { ascending: false }).limit(200), 0)
      ]);
      const memSnap = this.getLocal();
      const recentLocal = (Date.now() - this.lastMutationAt) < 3500;
      const pickArr = (res, prev) => {
        if (res.error) return Array.isArray(prev) ? prev : [];
        if (recentLocal && !res.data?.length && Array.isArray(prev) && prev.length) return prev;
        return Array.isArray(res.data) ? res.data : [];
      };
      const prevProdMap = new Map((memSnap.products || []).map(x => [x.id, x]));
      const mergedProducts = pickArr(p, memSnap.products).map(row => {
        const prev = prevProdMap.get(row.id);
        return (prev && prev._hydrated) ? { ...row, images: prev.images, color_variants: prev.color_variants, _hydrated: true } : row;
      });
      const mergedSettings = s.error
        ? memSnap.settings
        : (s.data
            ? (recentLocal ? { ...DEFAULT_SETTINGS(sl), ...s.data, ...memSnap.settings } : { ...DEFAULT_SETTINGS(sl), ...s.data })
            : (recentLocal ? memSnap.settings : DEFAULT_SETTINGS(sl)));
      const data = {
        settings: mergedSettings,
        categories: pickArr(c, memSnap.categories),
        products: mergedProducts,
        customers: pickArr(cu, memSnap.customers),
        orders: pickArr(o, memSnap.orders),
        reviews: pickArr(r, memSnap.reviews),
        notifications: pickArr(n, memSnap.notifications),
        chat_messages: pickArr(ch, memSnap.chat_messages),
        traffic_logs: pickArr(t, memSnap.traffic_logs),
        assigned_stores: [],
        _hadError: Boolean(s.error || c.error || p.error)
      };
      this.saveLocal(data);
      return data;
    } catch { return { ...this.getLocal(), _hadError: true }; }
  }

  async updateSettings(patch) {
    this.markMutated();
    const db = this.getLocal();
    db.settings = { ...db.settings, ...patch, id: this.slug, updated_at: new Date().toISOString() };
    this.saveLocal(db);
    if (this.isSupabase) {
      const res = await this.safeUpsertSettings(this.sb, { ...db.settings, id: this.slug });
      db.settings._lastSyncOk = Boolean(res?.ok);
      db.settings._lastSyncError = res?.error || '';
    }
    return db.settings;
  }

  async saveCategory(cat) {
    const db = this.getLocal();
    const record = {
      id: cat.id || this.uid(), store_slug: this.slug, name: cat.name, level: Number(cat.level),
      parent_id: cat.parent_id || null, image_url: cat.image_url || '',
      max_products: Number(cat.max_products || 100), sort_order: Number(cat.sort_order || 0),
      created_at: cat.created_at || new Date().toISOString()
    };
    const idx = db.categories.findIndex(x => x.id === record.id);
    if (idx >= 0) db.categories[idx] = record; else db.categories.push(record);
    this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('categories').upsert(record);
    return record;
  }

  async deleteCategory(id) {
    this.markMutated();
    const db = this.getLocal(); const toDelete = new Set([id]); let added = true;
    while (added) { added = false; for (const c of db.categories) { if (c.parent_id && toDelete.has(c.parent_id) && !toDelete.has(c.id)) { toDelete.add(c.id); added = true; } } }
    db.categories = db.categories.filter(c => !toDelete.has(c.id)); this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('categories').delete().eq('id', id).eq('store_slug', this.slug);
  }

  async deleteAllCategories() {
    const db = this.getLocal(); db.categories = []; this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('categories').delete().eq('store_slug', this.slug);
  }

  async saveProduct(prod) {
    this.markMutated();
    const db = this.getLocal();
    const sizesArr = prod.sizes_enabled === false
      ? []
      : Array.isArray(prod.sizes)
        ? prod.sizes.map(x => String(x).trim()).filter(Boolean)
        : String(prod.sizes || '').split(',').map(x => x.trim()).filter(Boolean);
    const colorVars = Array.isArray(prod.color_variants)
      ? prod.color_variants.filter(c => c && (c.name || c.hex || c.image))
      : [];
    const record = {
      id: prod.id || this.uid(), store_slug: this.slug, name: prod.name, description: prod.description || '',
      cat_level1: prod.cat_level1 || null, cat_level2: prod.cat_level2 || null, cat_level3: prod.cat_level3 || null,
      actual_price: Number(prod.actual_price || 0), sale_price: Number(prod.sale_price || 0),
      rating: Number(prod.rating || 4.8), quantity: Number(prod.quantity ?? 10), sold_count: Number(prod.sold_count || 0),
      is_featured: Boolean(prod.is_featured), is_weekly_offer: Boolean(prod.is_weekly_offer),
      buy_now_link: prod.buy_now_link || '', cover_image: prod.cover_image || '',
      images: Array.isArray(prod.images) ? prod.images.slice(0, 6) : [],
      sizes: sizesArr,
      color_variants: colorVars,
      delivery_info: prod.delivery_info || 'Nationwide Cash on Delivery in 2-4 working days. 7-day easy size exchange.',
      created_at: prod.created_at || new Date().toISOString()
    };
    const idx = db.products.findIndex(x => x.id === record.id);
    if (idx >= 0) db.products[idx] = record; else db.products.unshift(record);
    this.saveLocal(db);
    if (this.isSupabase) await this.safeUpsertTable(this.sb, 'products', record);
    return record;
  }

  async deleteProduct(id) {
    this.markMutated();
    const db = this.getLocal(); db.products = db.products.filter(p => p.id !== id); this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('products').delete().eq('id', id).eq('store_slug', this.slug);
  }

  async deleteAllProducts() {
    const db = this.getLocal(); db.products = []; this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('products').delete().eq('store_slug', this.slug);
  }

  async saveCustomer(cust) {
    this.markMutated();
    const db = this.getLocal();
    const cleanEmail = (cust.email || '').toLowerCase().trim();
    const record = {
      id: cust.id || this.uid(), store_slug: this.slug, name: cust.name, email: cleanEmail,
      password_hash: cust.password_hash, phone: cust.phone || '', address: cust.address || '',
      role: cust.role || 'customer', status: cust.status || 'ACTIVE', wishlist: cust.wishlist || [],
      total_spend: Number(cust.total_spend || 0), last_login: cust.last_login || new Date().toISOString(),
      created_at: cust.created_at || new Date().toISOString()
    };
    const idx = db.customers.findIndex(x => x.id === record.id || (x.email || '').toLowerCase() === cleanEmail);
    if (idx >= 0) db.customers[idx] = { ...db.customers[idx], ...record }; else db.customers.unshift(record);
    this.saveLocal(db);
    if (this.isSupabase) {
      await this.safeUpsertTable(this.sb, 'customers', record);
    }
    return record;
  }

  async deleteCustomer(id) {
    const db = this.getLocal(); db.customers = db.customers.filter(c => c.id !== id); this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('customers').delete().eq('id', id).eq('store_slug', this.slug);
  }

  async createOrder(order) {
    const db = this.getLocal();
    const record = {
      id: order.id || 'ORD-' + Math.floor(100000 + Math.random() * 900000),
      store_slug: this.slug, customer_id: order.customer_id || null, visitor_tag: order.visitor_tag || '',
      customer_name: order.customer_name, customer_email: order.customer_email || '',
      address: order.address, phone1: order.phone1, phone2: order.phone2 || '', note: order.note || '',
      items: order.items || [], total_amount: Number(order.total_amount || 0),
      currency: order.currency || db.settings.currency, order_via: order.order_via || 'web',
      status: order.status || 'Pending', created_at: new Date().toISOString()
    };
    db.orders.unshift(record);
    this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('orders').insert(record);
    return record;
  }

  async updateOrderStatus(orderId, status) {
    this.markMutated();
    const db = this.getLocal();
    const o = db.orders.find(x => x.id === orderId);
    if (o) {
      const prevStatus = o.status;
      o.status = status;
      // Deduct stock & count sold/spend ONLY when transitioning into Delivered
      if (prevStatus !== 'Delivered' && status === 'Delivered') {
        for (const item of (o.items || [])) {
          const p = db.products.find(x => x.id === item.product_id);
          if (p) {
            p.quantity = Math.max(0, Number(p.quantity) - Number(item.qty || 1));
            p.sold_count = Number(p.sold_count || 0) + Number(item.qty || 1);
            if (this.isSupabase) await this.sb.from('products').update({ quantity: p.quantity, sold_count: p.sold_count }).eq('id', p.id);
          }
        }
        if (o.customer_id) {
          const c = db.customers.find(x => x.id === o.customer_id);
          if (c) {
            c.total_spend = Number(c.total_spend || 0) + Number(o.total_amount || 0);
            if (this.isSupabase) await this.sb.from('customers').update({ total_spend: c.total_spend }).eq('id', c.id);
          }
        }
      } else if (prevStatus === 'Delivered' && status !== 'Delivered') {
        // Restore stock & spend if a Delivered order is reverted/returned
        for (const item of (o.items || [])) {
          const p = db.products.find(x => x.id === item.product_id);
          if (p) {
            p.quantity = Number(p.quantity || 0) + Number(item.qty || 1);
            p.sold_count = Math.max(0, Number(p.sold_count || 0) - Number(item.qty || 1));
            if (this.isSupabase) await this.sb.from('products').update({ quantity: p.quantity, sold_count: p.sold_count }).eq('id', p.id);
          }
        }
        if (o.customer_id) {
          const c = db.customers.find(x => x.id === o.customer_id);
          if (c) {
            c.total_spend = Math.max(0, Number(c.total_spend || 0) - Number(o.total_amount || 0));
            if (this.isSupabase) await this.sb.from('customers').update({ total_spend: c.total_spend }).eq('id', c.id);
          }
        }
      }
    }
    this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('orders').update({ status }).eq('id', orderId).eq('store_slug', this.slug);
    return o;
  }

  async addSubscriber(email) {
    const clean = (email || '').trim().toLowerCase();
    if (!clean) return [];
    const db = this.getLocal();
    const list = Array.isArray(db.settings.subscribers) ? [...db.settings.subscribers] : [];
    if (!list.some(x => (x.email || x).toLowerCase() === clean)) {
      list.unshift({ email: clean, subscribed_at: new Date().toISOString() });
      await this.updateSettings({ subscribers: list });
    }
    return list;
  }

  async deleteOrder(orderId) {
    this.markMutated();
    const db = this.getLocal(); db.orders = db.orders.filter(o => o.id !== orderId); this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('orders').delete().eq('id', orderId).eq('store_slug', this.slug);
  }

  async deleteAllOrders() {
    this.markMutated();
    const db = this.getLocal(); db.orders = []; this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('orders').delete().eq('store_slug', this.slug);
  }

  async sendNotification({ target_id, title, message }) {
    const db = this.getLocal();
    const record = { id: this.uid(), store_slug: this.slug, target_id, title: title || 'Store Update', message, is_read: false, created_at: new Date().toISOString() };
    db.notifications.unshift(record); this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('notifications').insert(record);
    return record;
  }

  async markNotificationsRead(targetId) {
    const db = this.getLocal(); db.notifications.forEach(n => { if (n.target_id === targetId) n.is_read = true; }); this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('notifications').update({ is_read: true }).eq('target_id', targetId).eq('store_slug', this.slug);
  }

  async sendChatMessage(msg) {
    this.markMutated();
    const db = this.getLocal();
    const record = { id: this.uid(), store_slug: this.slug, session_id: msg.session_id, sender_role: msg.sender_role, sender_name: msg.sender_name, message: msg.message || '', image_url: msg.image_url || '', created_at: new Date().toISOString() };
    db.chat_messages.push(record); this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('chat_messages').insert(record);
    return record;
  }

  async saveReview(rev) {
    const db = this.getLocal();
    const record = { id: this.uid(), store_slug: this.slug, product_id: rev.product_id, reviewer_name: rev.reviewer_name, rating: Number(rev.rating || 5), message: rev.message, image_url: rev.image_url || '', is_admin_review: Boolean(rev.is_admin_review), created_at: new Date().toISOString() };
    db.reviews.unshift(record); this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('reviews').insert(record);
    return record;
  }

  async logTraffic(log) {
    const db = this.getLocal();
    const record = {
      id: this.uid(), store_slug: this.slug, visitor_tag: log.visitor_tag, ip_address: log.ip_address || '0.0.0.0',
      country: log.country || 'Unknown', city: log.city || 'Unknown', browser: log.browser || 'Chrome', os: log.os || 'Windows',
      referrer_source: log.referrer_source || 'Direct', referrer_url: log.referrer_url || '',
      landing_page: log.landing_page || '/', pages_visited: log.pages_visited || ['/'],
      device_type: log.device_type || 'Desktop', page_path: log.page_path || '/', visited_at: new Date().toISOString()
    };
    db.traffic_logs.unshift(record); if (db.traffic_logs.length > 250) db.traffic_logs = db.traffic_logs.slice(0, 250); this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('traffic_logs').insert(record);
    return record;
  }

  async clearTraffic() {
    const db = this.getLocal(); db.traffic_logs = []; this.saveLocal(db);
    if (this.isSupabase) await this.sb.from('traffic_logs').delete().eq('store_slug', this.slug);
  }

  async saveAssignedStore(store) {
    const db = this.getLocal();
    const record = {
      id: store.id || this.uid(), slug: store.slug.toLowerCase().replace(/[^a-z0-9-]/g, ''),
      store_name: store.store_name, owner_email: store.owner_email.toLowerCase().trim(),
      owner_password: store.owner_password,
      supabase_url: (store.supabase_url || '').trim(),
      supabase_anon_key: (store.supabase_anon_key || '').trim(),
      deploy_mode: store.deploy_mode || 'slug_supabase',
      custom_domain: normalizeDomain(store.custom_domain || ''),
      plan_name: store.plan_name || 'Plan 3 (Enterprise)',
      features: store.features || {}, is_active: store.is_active !== false,
      extra_data: store.extra_data || {},
      created_at: store.created_at || new Date().toISOString()
    };
    const idx = db.assigned_stores.findIndex(x => x.id === record.id || x.slug === record.slug);
    if (idx >= 0) db.assigned_stores[idx] = record; else db.assigned_stores.unshift(record);
    this.saveLocal(db);
    const m = this.masterSb || this.sb;
    if (m) await this.safeUpsertTable(m, 'assigned_stores', record);

    // Seed store_settings on target Supabase (client's Supabase if provided, else master)
    try {
      const targetSb = (record.supabase_url && record.supabase_anon_key && window.supabase)
        ? window.supabase.createClient(record.supabase_url, record.supabase_anon_key)
        : m;
      if (targetSb) {
        const mf = await this.fetchMasterFront();
        const base = DEFAULT_SETTINGS(record.slug);
        await this.safeUpsertSettings(targetSb, {
          ...base,
          id: record.slug,
          store_name: record.store_name,
          admin_email: record.owner_email,
          admin_password: record.owner_password,
          cat_settings: { ...base.cat_settings, circle_size: Number(mf.cat_circle_size || 96), scroll_speed: Number(mf.cat_scroll_speed || 28) },
          hero_settings: { ...base.hero_settings, height_desktop: Number(mf.hero_height_desktop || 520), height_mobile: Number(mf.hero_height_mobile || 340) },
          layout_settings: { ...base.layout_settings, catalog_cols: Number(mf.catalog_cols || 4), container_width: mf.container_width || '1640px', card_density: mf.card_density || 'normal' }
        });
      }
    } catch {}
    return record;
  }

  async deleteAssignedStore(id) {
    const db = this.getLocal(); db.assigned_stores = db.assigned_stores.filter(x => x.id !== id); this.saveLocal(db);
    const m = this.masterSb || this.sb;
    if (m) await m.from('assigned_stores').delete().eq('id', id);
  }

  async clearAllData() {
    this.markMutated();
    const sl = this.slug;
    const empty = getEmptyDB(sl);
    empty.settings.admin_email = 'reset.admin@store.pk';
    empty.settings.admin_password = 'Reset@2026#Kads';
    try { localStorage.removeItem(`ls_fast_snap_${sl}`); } catch {}
    this.saveLocal(empty);
    if (this.isSupabase && this.sb) {
      await Promise.allSettled([
        this.sb.from('traffic_logs').delete().eq('store_slug', sl),
        this.sb.from('chat_messages').delete().eq('store_slug', sl),
        this.sb.from('notifications').delete().eq('store_slug', sl),
        this.sb.from('reviews').delete().eq('store_slug', sl),
        this.sb.from('orders').delete().eq('store_slug', sl),
        this.sb.from('products').delete().eq('store_slug', sl),
        this.sb.from('categories').delete().eq('store_slug', sl),
        this.sb.from('customers').delete().eq('store_slug', sl)
      ]);
      await this.safeUpsertSettings(this.sb, { ...empty.settings, id: sl, updated_at: new Date().toISOString() });
    }
    return empty;
  }

  // Complete All-in-One Demo Data Loader (Categories, Products, Hero, Sale Banners, Weekly Offer, Partner Deals, Custom Sections, Copy, Animations, Orders, Reviews, Chat & Traffic)
  async loadDemoData({ businessType = 'fashion', catsCount = 4, prodsCount = 10, heroCount = 3, saleCount = 2, partnerCount = 3, customCount = 1, faqCount = 4, ordersCount = 4, reviewsCount = 6, subsCount = 12 } = {}) {
    this.markMutated();
    const sl = this.slug;
    const db = this.getLocal();

    const mkNiche = (label, tagline, sizes, basePrice, cats, names, imgs, heroes, sales) => ({
      label, tagline, sizes, basePrice, cats, names, imgs, heroes, sales
    });
    const NICHE_PRESETS = {
      fashion: mkNiche('Fashion & Apparel', 'Handpicked luxury pret, tailored menswear, and designer accessories delivered nationwide.', ['S', 'M', 'L', 'XL'], 3800,
        [
          { name: "Men's Apparel", img: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=800&q=80', sub: ['Casual Wear', 'Formal Shirts'], leaf: ["Men's Top Picks", 'Streetwear Edit'] },
          { name: "Women's Pret", img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&q=80', sub: ['Luxury Pret', 'Everyday Chic'], leaf: ["Women's Trending", 'Festive Collection'] },
          { name: 'Outerwear', img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80', sub: ['Denim Jackets', 'Winter Coats'], leaf: ['Biker Jackets', 'Wool Trench'] },
          { name: 'Accessories', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80', sub: ['Chrono Watches', 'Leather Bags'], leaf: ['Luxury Watches', 'Designer Totes'] }
        ],
        ['Slim Fit Tailored Oxford Shirt', 'Embroidered Luxury Lawn 3-Piece', 'Artisan Crimson Leather Tote', 'Chrono Steel Minimalist Watch', 'Classic Denim Utility Jacket', 'Executive Crossbody Satchel', 'Premium Cotton Polo Tee', 'Silk Festive Dupatta Set'],
        ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=900&q=80', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&q=80', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=80', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=900&q=80', 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900&q=80'],
        [
          { title: 'New Season Luxury Apparel & Pret', subtitle: 'Breathable fabrics and modern silhouettes delivered nationwide.', cta: 'Shop Fashion', image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=85' },
          { title: 'Signature Menswear & Streetwear Drop', subtitle: 'Crisp Oxford shirts, denim layers, and everyday wardrobe staples.', cta: 'Explore Menswear', image: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=1600&q=85' }
        ],
        [{ title: 'SEASONAL FASHION SALE — UP TO 40% OFF', subtitle: 'Limited-time savings on luxury pret, shirts, and leather bags.', badge: 'FASHION SALE', cta: 'Shop Deal', image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1400&q=85', link: '#sec-catalog' }]
      ),
      shoes: mkNiche('Shoes & Footwear', 'Performance runners, handcrafted leather formals, and street sneakers with 7-day size exchange.', ['40', '41', '42', '43', '44', '45'], 4500,
        [
          { name: 'Running Shoes', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80', sub: ['Marathon Series', 'Daily Trainers'], leaf: ['Air Cushion Pro', 'Ultra Light Mesh'] },
          { name: 'Formal Footwear', img: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=800&q=80', sub: ['Oxford Leather', 'Penny Loafers'], leaf: ['Handcrafted Calfskin', 'Office Classics'] },
          { name: 'Sneakers & Street', img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80', sub: ['High-Tops', 'Low-Tops'], leaf: ['Limited Retro', 'Canvas Essentials'] },
          { name: 'Sandals & Slip-Ons', img: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&q=80', sub: ['Summer Slides', 'Peshawari Chappal'], leaf: ['Comfort Foam', 'Heritage Leather'] }
        ],
        ['Air Zoom Pegasus Pro Runner', 'Ultraboost Light Knit Sneaker', 'Heritage Classic Leather Oxford', 'React Infinity Flyknit Trainer', 'Handstitched Suede Penny Loafer', 'Urban High-Top Street Sneaker', 'CloudFoam Recovery Slide', 'Peshawari Double-Sole Chappal'],
        ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=80', 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=900&q=80', 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=900&q=80', 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=900&q=80', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=900&q=80', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900&q=80'],
        [
          { title: 'Next-Gen Performance Running & Sneakers', subtitle: 'Featherlight cushioning and breathable flyknit uppers for all-day movement.', cta: 'Shop Shoes', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1600&q=85' },
          { title: 'Handcrafted Full-Grain Leather Formals', subtitle: 'Timeless Oxfords and Penny Loafers built for boardrooms and events.', cta: 'Explore Formals', image: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=1600&q=85' }
        ],
        [{ title: 'FOOTWEAR MEGA CLEARANCE — UP TO 35% OFF', subtitle: 'Grab bestselling runners, sneakers, and leather loafers with 7-day free size exchange.', badge: 'SHOE SALE', cta: 'Shop Footwear', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=1400&q=85', link: '#sec-catalog' }]
      ),
      laptops: mkNiche('Laptops & Electronics', 'Verified business ultrabooks, RTX gaming laptops, 4K monitors, and NVMe upgrades with warranty.', ['8GB / 256GB', '16GB / 512GB', '32GB / 1TB'], 85000,
        [
          { name: 'Business Laptops', img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80', sub: ['Ultrabooks', 'Workstations'], leaf: ['Core i7 Series', 'MacBook Line'] },
          { name: 'Gaming Laptops', img: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=80', sub: ['RTX 4060/4070', '144Hz Displays'], leaf: ['Pro Esports Rig', 'RGB Cooling'] },
          { name: 'Accessories & Audio', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', sub: ['Mechanical Keyboards', 'ANC Headsets'], leaf: ['Wireless Mouse', 'USB-C Hubs'] },
          { name: 'Monitors & Storage', img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80', sub: ['4K IPS Displays', 'NVMe SSDs'], leaf: ['27-Inch Studio', '2TB Gen4 SSD'] }
        ],
        ['ProBook Ultra 14 Core i7 16GB', 'MacBook Air M3 15-Inch Midnight', 'ROG Strix G16 RTX 4060 Gaming', 'ThinkPad X1 Carbon Gen 12', 'Studio Wireless ANC Headphones', 'Keychron Mechanical RGB Keyboard', 'UltraSharp 27-Inch 4K IPS Monitor', 'Samsung 990 Pro 2TB NVMe SSD'],
        ['https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=900&q=80', 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=900&q=80', 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=900&q=80', 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=900&q=80', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900&q=80', 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=900&q=80'],
        [
          { title: 'Power-Packed Laptops & Workstations', subtitle: 'Verified Core i7, Ryzen 7, and Apple Silicon machines with check warranty.', cta: 'Shop Laptops', image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=1600&q=85' },
          { title: 'RTX Gaming Rigs & 144Hz Displays', subtitle: 'Built for pro esports, 3D rendering, and zero-lag multitasking.', cta: 'Explore Gaming', image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=1600&q=85' }
        ],
        [{ title: 'TECH FEST — SAVE UP TO RS. 25,000 ON LAPTOPS', subtitle: 'Bundle deals on Ultrabooks, Gaming Rigs, and Gen4 NVMe upgrades.', badge: 'TECH DEAL', cta: 'Grab Offer', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=1400&q=85', link: '#sec-catalog' }]
      ),
      stationery: mkNiche('Stationery & Books', 'Hardcover journals, fountain pens, artist sketchbooks, and office organizers at great prices.', ['Single Pack', 'Pack of 3', 'Bulk Box (12)'], 850,
        [
          { name: 'Notebooks & Journals', img: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&q=80', sub: ['Hardcover Planners', 'Spiral Registers'], leaf: ['Dot-Grid Bullet', 'A4 College Ruled'] },
          { name: 'Writing Instruments', img: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&q=80', sub: ['Fountain Pens', 'Gel & Fineliners'], leaf: ['Executive Metal Pen', 'Calligraphy Set'] },
          { name: 'Art & Craft Supplies', img: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80', sub: ['Acrylic Paints', 'Sketch Pads'], leaf: ['48-Color Pencils', 'Canvas Boards'] },
          { name: 'Office Organizers', img: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=800&q=80', sub: ['File Folders', 'Desk Trays'], leaf: ['Mesh Pen Holder', 'Sticky Notes'] }
        ],
        ['Leatherette Hardcover Executive Journal', 'Parker Classic Steel Fountain Pen', '48-Piece Professional Color Pencil Tin', 'A4 Heavyweight Sketchbook 160GSM', 'Mesh 6-Compartment Desk Organizer', 'Pastel Highlighter & Fineliner Combo', 'Magnetic Whiteboard & Marker Kit', 'Premium Geometry & Drafting Box'],
        ['https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=900&q=80', 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=900&q=80', 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&q=80', 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=900&q=80', 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=900&q=80', 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=900&q=80'],
        [
          { title: 'Premium Stationery, Planners & Art Supplies', subtitle: '160GSM sketchbooks, fountain pens, and desk organizers for study and work.', cta: 'Shop Stationery', image: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=1600&q=85' },
          { title: 'Back-to-School & University Bundles', subtitle: 'Complete notebook kits and fine art pencils at wholesale rates.', cta: 'Explore Bundles', image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1600&q=85' }
        ],
        [{ title: 'SCHOOL & OFFICE BULK SALE — UP TO 30% OFF', subtitle: 'Save big on hardcover notebooks, gel pens, and corporate desk sets.', badge: 'STATIONERY DEAL', cta: 'Shop Supplies', image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=1400&q=85', link: '#sec-catalog' }]
      ),
      medical: mkNiche('Medical & Pharmacy', '100% authentic digital BP monitors, glucometers, sealed vitamins, and home first aid kits.', ['Standard Pack', 'Family Pack', 'Clinic Pack'], 2400,
        [
          { name: 'Diagnostics', img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&q=80', sub: ['BP Monitors', 'Glucometers'], leaf: ['Digital Arm Cuff', 'Pulse Oximeter'] },
          { name: 'Vitamins', img: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=800&q=80', sub: ['Multivitamins', 'Omega-3 & D3'], leaf: ['Daily Immunity', 'Joint Care'] },
          { name: 'First Aid', img: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=800&q=80', sub: ['First Aid Kits', 'Surgical Gauze'], leaf: ['Emergency Box', 'Nitrile Gloves'] },
          { name: 'Home Care', img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&q=80', sub: ['Thermometers', 'Nebulizers'], leaf: ['Infrared Digital', 'Portable Nebulizer'] }
        ],
        ['Digital Automatic Blood Pressure Monitor', 'Fingertip Pulse Oximeter LED', 'Complete 85-Piece Home First Aid Kit', 'Vitamin D3 + K2 Daily Softgels', 'Infrared Non-Contact Thermometer', 'Compact Compressor Nebulizer Machine', 'Blood Glucose Meter + 50 Test Strips', 'Orthopedic Wrist & Knee Support Brace'],
        ['https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=900&q=80', 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=900&q=80', 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=900&q=80', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900&q=80', 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=900&q=80', 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=900&q=80'],
        [
          { title: 'Trusted Pharmacy & Home Healthcare Store', subtitle: 'Authentic diagnostic monitors, vitamins, and first aid kits delivered safely.', cta: 'Shop Healthcare', image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1600&q=85' },
          { title: 'Daily Immunity & Certified Supplements', subtitle: 'Sealed Vitamin D3, Omega-3, and multivitamins from verified brands.', cta: 'Explore Vitamins', image: 'https://images.unsplash.com/photo-1550572017-edd951aa8f72?w=1600&q=85' }
        ],
        [{ title: 'HOME HEALTHCARE CARE PACKS — UP TO 25% OFF', subtitle: 'Bundle BP monitors, thermometers, and first aid kits for complete family safety.', badge: 'HEALTH CARE', cta: 'Shop Care Kits', image: 'https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=1400&q=85', link: '#sec-catalog' }]
      ),
      autoparts: mkNiche('Auto Spare Parts', 'Genuine OEM brake pads, synthetic oils, iridium spark plugs, and turbo LED headlights.', ['Toyota Corolla', 'Honda Civic', 'Suzuki Alto/Swift', 'Universal Fit'], 3500,
        [
          { name: 'Engine & Filters', img: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80', sub: ['Oil & Air Filters', 'Spark Plugs'], leaf: ['Iridium Plugs', 'Synthetic Oil 5W-30'] },
          { name: 'Brakes & Shocks', img: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80', sub: ['Ceramic Brake Pads', 'Shock Absorbers'], leaf: ['Front Disc Rotors', 'Heavy Duty Struts'] },
          { name: 'Car Lighting', img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80', sub: ['H4/H11 LED Bulbs', 'Fog Lamps'], leaf: ['12000LM Headlight', 'DRL Strip Kit'] },
          { name: 'Car Care & Mats', img: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800&q=80', sub: ['7D Floor Mats', 'Polish & Wax'], leaf: ['Microfiber Kit', '1080p Dashcam'] }
        ],
        ['Ceramic Front Brake Pads Set (Corolla/Civic)', 'H11 12000LM Turbo LED Headlight Kit', 'Full Synthetic 5W-30 Engine Oil 4L', 'Iridium Long-Life Spark Plugs (Set of 4)', 'Custom-Fit 7D Leather Car Floor Mats', 'Heavy-Duty Front Shock Absorber Pair', 'High-Flow Cabin & Engine Air Filter Combo', 'Dual-Channel 1080p Night Vision Dashcam'],
        ['https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=900&q=80', 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&q=80', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=80', 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=900&q=80', 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900&q=80', 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=900&q=80'],
        [
          { title: 'Genuine OEM & Performance Auto Parts', subtitle: 'Brake pads, synthetic oils, iridium plugs, and LED lighting delivered to your garage.', cta: 'Shop Auto Parts', image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=1600&q=85' },
          { title: '12000LM Turbo LED Headlights & Dashcams', subtitle: 'Crystal-clear night visibility and custom 7D cabin floor mats.', cta: 'Upgrade Car', image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1600&q=85' }
        ],
        [{ title: 'SERVICE & TUNE-UP COMBO — UP TO 30% OFF', subtitle: 'Engine oil, filters, and spark plug packages at workshop rates.', badge: 'AUTO DEAL', cta: 'Shop Tune-Up', image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=1400&q=85', link: '#sec-catalog' }]
      ),
      icecream: mkNiche('Ice Cream & Gelato Parlor', 'Artisan Italian gelato, Belgian chocolate tubs, waffle cones, and chilled family scoops delivered frozen.', ['Single Scoop', '500ml Tub', '1 Liter Family Tub'], 650,
        [
          { name: 'Artisan Gelato', img: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=800&q=80', sub: ['Belgian Chocolate', 'Pistachio Cream'], leaf: ['Dark Fudge', 'Roasted Pistachio'] },
          { name: 'Fruit Sorbets', img: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=800&q=80', sub: ['Mango Alphonso', 'Berry Swirl'], leaf: ['Fresh Strawberry', 'Tropical Mango'] },
          { name: 'Sundaes & Cones', img: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=800&q=80', sub: ['Waffle Cones', 'Hot Fudge Sundae'], leaf: ['Caramel Crunch', 'Brownie Sundae'] },
          { name: 'Ice Cream Cakes', img: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=800&q=80', sub: ['Birthday Cakes', 'Oreo Crunch'], leaf: ['2-Pound Party Cake', 'Lotus Biscoff Cake'] }
        ],
        ['Belgian Dark Chocolate Gelato Tub', 'Roasted Iranian Pistachio Cream Tub', 'Fresh Alphonso Mango Sorbet', 'Salted Caramel & Pecan Crunch Tub', 'Lotus Biscoff Ice Cream Cake', 'Hot Fudge Brownie Waffle Sundae', 'Strawberry Cheesecake Swirl Tub', 'Cookies & Cream Family Party Pack'],
        ['https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=900&q=80', 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=900&q=80', 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=900&q=80', 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=900&q=80', 'https://images.unsplash.com/photo-1560008581-09826d1de69e?w=900&q=80', 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=900&q=80'],
        [
          { title: 'Handcrafted Italian Gelato & Creamy Tubs', subtitle: 'Churned fresh daily with real Belgian cocoa, roasted nuts, and farm cream.', cta: 'Order Ice Cream', image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=1600&q=85' },
          { title: 'Chilled Ice Cream Cakes & Family Packs', subtitle: 'Insulated dry-ice delivery straight to your doorstep in 45 minutes.', cta: 'Shop Family Tubs', image: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=1600&q=85' }
        ],
        [{ title: 'SUMMER CHILL OFFER — BUY 2 TUBS GET 1 FREE', subtitle: 'Mix & match Belgian Chocolate, Mango Sorbet, and Lotus Biscoff.', badge: 'SWEET DEAL', cta: 'Order Now', image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=1400&q=85', link: '#sec-catalog' }]
      ),
      bakery: mkNiche('Bakery & Cake Shop', 'Freshly baked celebration cakes, fudgy brownies, French croissants, and artisan pastries daily.', ['1 Pound', '2 Pounds', 'Box of 6', 'Box of 12'], 1600,
        [
          { name: 'Celebration Cakes', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80', sub: ['Chocolate Fudge', 'Red Velvet'], leaf: ['Birthday Cakes', 'Wedding Tiers'] },
          { name: 'Croissants & Bread', img: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&q=80', sub: ['Butter Croissants', 'Sourdough Loaves'], leaf: ['Almond Croissant', 'Garlic Brioche'] },
          { name: 'Brownies & Cookies', img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80', sub: ['Walnut Brownies', 'Chunky Cookies'], leaf: ['Nutella Lava', 'Double Choco'] },
          { name: 'Cupcakes & Tarts', img: 'https://images.unsplash.com/photo-1519869325930-281384150729?w=800&q=80', sub: ['Frosted Cupcakes', 'Fruit Tarts'], leaf: ['Assorted Box of 6', 'Lemon Meringue'] }
        ],
        ['Belgian Chocolate Truffle Cake', 'Classic Red Velvet Cream Cheese Cake', 'Box of 6 Fudgy Nutella Brownies', 'Fresh French Butter Croissants (Pack of 4)', 'Assorted Gourmet Cupcakes (Box of 6)', 'New York Baked Blueberry Cheesecake', 'Chunky Chocolate Chip Cookies Tin', 'Artisan Country Sourdough Loaf'],
        ['https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&q=80', 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=900&q=80', 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=900&q=80', 'https://images.unsplash.com/photo-1519869325930-281384150729?w=900&q=80', 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=900&q=80', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=900&q=80'],
        [
          { title: 'Freshly Baked Artisan Cakes & Pastries', subtitle: 'Baked every morning with pure dairy butter and imported Belgian chocolate.', cta: 'Order Cakes', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1600&q=85' },
          { title: 'Warm Croissants, Brownies & Tea-Time Boxes', subtitle: 'Same-day celebration cake delivery with custom message cards.', cta: 'Shop Bakery', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=1600&q=85' }
        ],
        [{ title: 'CELEBRATION CAKE COMBO — FREE 6 CUPCAKES', subtitle: 'Order any 2-pound birthday cake and enjoy complimentary gourmet cupcakes.', badge: 'FRESH BAKED', cta: 'Order Cake', image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=1400&q=85', link: '#sec-catalog' }]
      ),
      cosmetics: mkNiche('Cosmetics & Skincare', 'Dermatologist-tested serums, velvet lipsticks, glow foundations, and daily skincare rituals.', ['30ml', '50ml', 'Full Kit'], 2200,
        [
          { name: 'Skincare Serums', img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&q=80', sub: ['Vitamin C Glow', 'Hyaluronic Acid'], leaf: ['Night Repair', 'Niacinamide 10%'] },
          { name: 'Face Makeup', img: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80', sub: ['HD Foundations', 'Blush & Highlight'], leaf: ['Matte Finish', 'Liquid Concealer'] },
          { name: 'Lips & Eyes', img: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800&q=80', sub: ['Velvet Lipsticks', 'Eyeshadow Palettes'], leaf: ['Nude Shades', 'Waterproof Mascara'] },
          { name: 'Sun & Hair Care', img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&q=80', sub: ['SPF 50 Sunblock', 'Argan Hair Oil'], leaf: ['No White Cast', 'Keratin Mask'] }
        ],
        ['Vitamin C + E Brightening Glow Serum', 'Velvet Matte Liquid Lipstick Set', 'Niacinamide 10% + Zinc Pore Serum', 'HD Silk Finish Liquid Foundation', 'Invisible Gel Sunblock SPF 50+ PA++++', '18-Shade Nude & Rose Eyeshadow Palette', 'Hyaluronic Deep Hydration Gel Cream', 'Pure Moroccan Argan Repair Hair Serum'],
        ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=900&q=80', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=900&q=80', 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=900&q=80', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=900&q=80', 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=900&q=80', 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=900&q=80'],
        [
          { title: 'Clean Beauty & Radiant Skincare Essentials', subtitle: 'Clinical-grade serums and lightweight makeup crafted for glowing skin.', cta: 'Shop Beauty', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1600&q=85' },
          { title: 'Glow Rituals — Vitamin C, SPF & Hydration', subtitle: 'Paraben-free, cruelty-free formulas loved by thousands across Pakistan.', cta: 'Explore Skincare', image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1600&q=85' }
        ],
        [{ title: 'GLOW BUNDLE SALE — FLAT 30% OFF', subtitle: 'Build your 3-step skincare routine and save big with free shipping.', badge: 'BEAUTY DEAL', cta: 'Shop Glow Kits', image: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=1400&q=85', link: '#sec-catalog' }]
      ),
      perfumes: mkNiche('Perfumes & Fragrances', 'Long-lasting French Eau de Parfum, royal Arabian Oud, and luxury gift boxes with 12-hour projection.', ['30ml', '50ml', '100ml EDP'], 3200,
        [
          { name: 'Men Perfumes', img: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=800&q=80', sub: ['Woody & Spicy', 'Fresh Citrus'], leaf: ['Office Signatures', 'Evening Intense'] },
          { name: 'Women Perfumes', img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=800&q=80', sub: ['Floral Bouquet', 'Vanilla & Amber'], leaf: ['Rose Elixir', 'Sweet Musk'] },
          { name: 'Arabian Oud & Attar', img: 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=800&q=80', sub: ['Pure Oud Oils', 'Bakhoor & Musk'], leaf: ['Royal Kambodi', 'White Musk'] },
          { name: 'Gift Discovery Sets', img: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=800&q=80', sub: ['5-Vial Tester Kit', 'Luxury Couple Box'], leaf: ['His & Hers', 'Travel Atomizers'] }
        ],
        ['Imperial Noir Eau de Parfum 100ml', 'Royal Arabian Oud Al-Maliki', 'Velvet Rose & Saffron Women EDP', 'Oceanic Bergamot Fresh Men EDP', 'Amber Vanilla Midnight Elixir', 'Pure White Musk Alcohol-Free Attar', '5-Scent Luxury Discovery Tester Set', 'His & Hers Signature Gift Box'],
        ['https://images.unsplash.com/photo-1541643600914-78b084683601?w=900&q=80', 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=900&q=80', 'https://images.unsplash.com/photo-1587017539504-67cfbddac569?w=900&q=80', 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=900&q=80', 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=900&q=80', 'https://images.unsplash.com/photo-1595425970377-c9703cf48b6d?w=900&q=80'],
        [
          { title: 'Signature Luxury Perfumes & Pure Oud', subtitle: 'Crafted with French oils for 12+ hours of unforgettable longevity.', cta: 'Shop Fragrances', image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=1600&q=85' },
          { title: 'Luxury Gift Boxes & 5-Scent Tester Kits', subtitle: 'Try our bestselling scents before committing to a full bottle.', cta: 'Explore Sets', image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=1600&q=85' }
        ],
        [{ title: 'FRAGRANCE FESTIVAL — BUY 2 GET 1 FREE', subtitle: 'Build your signature wardrobe with complimentary luxury gift wrapping.', badge: 'SCENT OFFER', cta: 'Shop Perfumes', image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=1400&q=85', link: '#sec-catalog' }]
      ),
      jewelry: mkNiche('Jewelry & Watches', 'Timeless gold-plated necklaces, solitaire rings, bridal sets, and sapphire chronograph watches.', ['Standard', 'Adjustable', 'Gift Box'], 4200,
        [
          { name: 'Rings & Solitaires', img: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80', sub: ['Engagement Rings', 'Stackable Bands'], leaf: ['Zircon Solitaire', '18K Plated'] },
          { name: 'Necklaces & Pendants', img: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80', sub: ['Layered Chains', 'Pearl Pendants'], leaf: ['Gold Vermeil', 'Bridal Chokers'] },
          { name: 'Luxury Watches', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80', sub: ['Men Chronographs', 'Women Mesh'], leaf: ['Sapphire Glass', 'Leather Strap'] },
          { name: 'Bracelets & Earrings', img: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80', sub: ['Tennis Bracelets', 'Drop Earrings'], leaf: ['Crystal Hoops', 'Cuff Bangles'] }
        ],
        ['18K Gold-Plated Solitaire Zircon Ring', 'Freshwater Pearl Pendant Necklace', 'Sapphire Steel Chronograph Watch', 'Diamond-Cut Tennis Bracelet', 'Royal Bridal Kundan Choker Set', 'Minimalist Rose-Gold Mesh Watch', 'Crystal Halo Stud Earrings', 'Velvet Luxury Jewelry Travel Case'],
        ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=900&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=900&q=80', 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=900&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=900&q=80', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=900&q=80'],
        [
          { title: 'Timeless Fine Jewelry & Luxury Watches', subtitle: 'Anti-tarnish 18K gold-plated pieces presented in signature velvet gift boxes.', cta: 'Shop Jewelry', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1600&q=85' },
          { title: 'Precision Chronograph & Dress Watches', subtitle: 'Water-resistant stainless steel timepieces for every occasion.', cta: 'Explore Watches', image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=1600&q=85' }
        ],
        [{ title: 'WEDDING & GIFTING SALE — UP TO 35% OFF', subtitle: 'Complimentary luxury velvet box and personalized gift note with every order.', badge: 'LUXURY GIFT', cta: 'Shop Gifts', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1400&q=85', link: '#sec-catalog' }]
      ),
      mobiles: mkNiche('Mobiles & Accessories', 'PTA-approved smartphones, MagSafe cases, 65W GaN fast chargers, ANC earbuds, and smartwatches.', ['128GB', '256GB', '512GB / Universal'], 6500,
        [
          { name: 'Smartphones', img: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80', sub: ['Flagship 5G', 'Budget Power'], leaf: ['PTA Approved', 'Box Packed'] },
          { name: 'Audio & Earbuds', img: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80', sub: ['ANC Earbuds', 'Neckbands'], leaf: ['Pro Buds', 'Gaming Low-Latency'] },
          { name: 'Chargers & Power', img: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80', sub: ['65W GaN Adapters', '20000mAh Banks'], leaf: ['MagSafe Wireless', 'Braided Type-C'] },
          { name: 'Cases & Watches', img: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80', sub: ['Armor Cases', 'AMOLED Watches'], leaf: ['MagSafe Clear', 'Ultra Strap'] }
        ],
        ['Titanium AMOLED Bluetooth Calling Watch', 'Active Noise Cancelling Pro Earbuds', '65W 3-Port GaN Super Fast Charger', '20000mAh PD 30W Slim Power Bank', 'MagSafe Clear Shockproof Armor Case', 'Flagship 5G Smartphone 256GB PTA Approved', '3-in-1 Foldable MagSafe Charging Stand', '9H Tempered Privacy Screen Guard'],
        ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=900&q=80', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=900&q=80', 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=900&q=80', 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=900&q=80', 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=900&q=80', 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=900&q=80'],
        [
          { title: 'Next-Gen Smartphones & MagSafe Gear', subtitle: '100% genuine accessories, fast GaN chargers, and AMOLED smartwatches.', cta: 'Shop Mobile Gear', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1600&q=85' },
          { title: 'Crystal Clear ANC Earbuds & Smartwatches', subtitle: 'Up to 40-hour battery life with 7-day replacement warranty.', cta: 'Explore Audio', image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=1600&q=85' }
        ],
        [{ title: 'MOBILE ACCESSORIES MEGA BUNDLE — 30% OFF', subtitle: 'Pair any MagSafe case with a 65W charger or ANC earbuds and save.', badge: 'TECH OFFER', cta: 'Shop Bundles', image: 'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=1400&q=85', link: '#sec-catalog' }]
      ),
      furniture: mkNiche('Furniture & Home Decor', 'Solid Sheesham wood furniture, ergonomic office chairs, velvet sofas, and minimalist floor lamps.', ['Standard', 'King / Large', 'Custom Finish'], 18500,
        [
          { name: 'Living Room', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80', sub: ['Velvet Sofas', 'Coffee Tables'], leaf: ['3-Seater Lounge', 'Marble Top'] },
          { name: 'Home Office', img: 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=800&q=80', sub: ['Ergonomic Chairs', 'Study Desks'], leaf: ['Mesh Lumbar', 'Solid Oak Desk'] },
          { name: 'Bedroom', img: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80', sub: ['Platform Beds', 'Nightstands'], leaf: ['King Upholstered', 'Wardrobe'] },
          { name: 'Lighting & Decor', img: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&q=80', sub: ['Floor Lamps', 'Wall Mirrors'], leaf: ['Warm LED Arc', 'Ceramic Vases'] }
        ],
        ['Nordic Velvet 3-Seater Lounge Sofa', 'Pro Ergonomic Mesh Office Chair', 'Solid Sheesham Wood Coffee Table', 'Minimalist Brass Arc Floor Lamp', 'Upholstered King Size Platform Bed', 'Modern Floating TV Console Unit', 'Scandinavian 4-Seater Dining Set', 'Handcrafted Ceramic Vase & Mirror Set'],
        ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=900&q=80', 'https://images.unsplash.com/photo-1505843490538-5133c6c7d0e1?w=900&q=80', 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900&q=80', 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=900&q=80', 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=900&q=80', 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=900&q=80'],
        [
          { title: 'Modern Handcrafted Furniture & Home Decor', subtitle: 'Seasoned Sheesham wood, plush upholstery, and timeless interiors.', cta: 'Shop Furniture', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1600&q=85' },
          { title: 'Upgrade Your Home Office & Living Space', subtitle: 'Ergonomic chairs, solid wood desks, and warm designer lighting.', cta: 'Explore Decor', image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=1600&q=85' }
        ],
        [{ title: 'HOME MAKEOVER SALE — UP TO 25% OFF', subtitle: 'Direct factory pricing with doorstep delivery & assembly support.', badge: 'INTERIOR DEAL', cta: 'Shop Rooms', image: 'https://images.unsplash.com/photo-1538688525198-9b88f6f53126?w=1400&q=85', link: '#sec-catalog' }]
      ),
      grocery: mkNiche('Grocery & Organic Mart', 'Farm-fresh organic honey, cold-pressed oils, roasted dry fruits, spices, and pantry essentials.', ['250g', '500g', '1 KG Pack'], 1200,
        [
          { name: 'Organic Honey & Oils', img: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=800&q=80', sub: ['Sidr Honey', 'Olive & Mustard Oil'], leaf: ['Raw Unfiltered', 'Cold Pressed'] },
          { name: 'Dry Fruits & Nuts', img: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=800&q=80', sub: ['California Almonds', 'Roasted Pistachios'], leaf: ['Premium Cashews', 'Mixed Trail Pack'] },
          { name: 'Pantry & Spices', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=80', sub: ['Basmati Rice', 'Pure Spices'], leaf: ['Super Kernel 5KG', 'Himalayan Pink Salt'] },
          { name: 'Tea & Coffee', img: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=800&q=80', sub: ['Arabica Coffee', 'Green Tea'], leaf: ['Dark Roast Beans', 'Kashmiri Chai'] }
        ],
        ['Pure Wild Sidr Organic Honey 500g', 'Roasted California Almonds & Walnuts Pack', 'Extra Virgin Cold-Pressed Olive Oil 1L', 'Aged Super Kernel Basmati Rice 5KG', 'Single-Origin Arabica Roasted Coffee Beans', 'Pure Desi Ghee (Farm Fresh) 1KG', 'Organic Saffron & Whole Spices Box', 'Himalayan Pink Salt & Organic Brown Sugar'],
        ['https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=900&q=80', 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=900&q=80', 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=900&q=80', 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=900&q=80', 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=900&q=80', 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=900&q=80'],
        [
          { title: '100% Pure Organic Grocery & Farm Pantry', subtitle: 'Raw Sidr honey, cold-pressed oils, and premium dry fruits sealed fresh.', cta: 'Shop Organic', image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&q=85' },
          { title: 'Monthly Rashan & Healthy Pantry Bundles', subtitle: 'Wholesale rates delivered straight to your kitchen across Pakistan.', cta: 'Explore Mart', image: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1600&q=85' }
        ],
        [{ title: 'MONTHLY PANTRY SAVER — FLAT 20% OFF', subtitle: 'Stock up on pure honey, dry fruits, basmati rice, and cold-pressed oils.', badge: 'FRESH MART', cta: 'Order Grocery', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1400&q=85', link: '#sec-catalog' }]
      ),
      sports: mkNiche('Sports & Gym Gear', 'Heavy-duty adjustable dumbbells, cricket bats, yoga mats, whey shakers, and athletic wear.', ['Standard', 'Medium', 'Large', 'Pro Weight'], 3600,
        [
          { name: 'Gym Equipment', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80', sub: ['Adjustable Dumbbells', 'Resistance Bands'], leaf: ['20KG Hex Set', 'Pull-Up Bars'] },
          { name: 'Cricket & Football', img: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800&q=80', sub: ['English Willow Bats', 'Match Footballs'], leaf: ['Tape Ball Pro', 'FIFA Size 5'] },
          { name: 'Yoga & Cardio', img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80', sub: ['Non-Slip Mats', 'Speed Jump Ropes'], leaf: ['8mm NBR Mat', 'Kettlebells'] },
          { name: 'Gym Apparel & Bags', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80', sub: ['Dry-Fit Kits', 'Duffel Bags'], leaf: ['Compression Tees', 'Lifting Gloves'] }
        ],
        ['20KG Adjustable Rubber Hex Dumbbell Set', 'Grade-A Willow Hardball Cricket Bat', '8mm Non-Slip Pro Yoga & Pilates Mat', '5-Level Heavy Resistance Bands Kit', 'Waterproof Gym Duffel Bag + Shoe Pocket', 'Pro Leather Padded Weightlifting Belt', 'Weighted Speed Skipping Rope', 'Thermal Match Quality Football Size 5'],
        ['https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=900&q=80', 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=900&q=80', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=900&q=80', 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=80', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900&q=80', 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=900&q=80'],
        [
          { title: 'Build Your Home Gym & Pro Sports Kit', subtitle: 'Heavy-duty weights, cricket gear, and athletic wear built for peak performance.', cta: 'Shop Sports Gear', image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1600&q=85' },
          { title: 'Train Harder — Resistance, Cardio & Recovery', subtitle: 'Export-quality Sialkot sports gear delivered nationwide.', cta: 'Explore Fitness', image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1600&q=85' }
        ],
        [{ title: 'FITNESS CHALLENGE SALE — UP TO 30% OFF', subtitle: 'Save on home gym bundles, dumbbells, yoga mats, and dry-fit apparel.', badge: 'PRO GEAR', cta: 'Shop Fitness', image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=1400&q=85', link: '#sec-catalog' }]
      ),
      toys: mkNiche('Kids & Toys Store', 'Educational STEM building blocks, remote control cars, plush toys, and safe baby playsets.', ['Ages 2-4', 'Ages 5-8', 'Ages 8+'], 1900,
        [
          { name: 'STEM & Blocks', img: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=800&q=80', sub: ['Building Bricks', 'Magnetic Tiles'], leaf: ['500-Piece Set', 'Robotics Kit'] },
          { name: 'RC Cars & Action', img: 'https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=800&q=80', sub: ['4x4 Stunt Cars', 'Track Sets'], leaf: ['Rechargeable RC', 'Die-Cast Models'] },
          { name: 'Plush & Dolls', img: 'https://images.unsplash.com/photo-1559715541-5daf8a0296d0?w=800&q=80', sub: ['Giant Teddy Bears', 'Doll Houses'], leaf: ['Soft Cotton Plush', 'Pretend Kitchen'] },
          { name: 'Board & Learning', img: 'https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=800&q=80', sub: ['Wooden Puzzles', 'Family Games'], leaf: ['Montessori Board', 'Chess & Ludo'] }
        ],
        ['100-Piece Magnetic 3D Building Tiles', '4x4 Off-Road Rechargeable RC Stunt Car', 'Montessori Wooden Learning Puzzle Set', 'Giant Ultra-Soft Plush Teddy Bear', 'Deluxe Pretend Chef Play Kitchen Set', '500-Piece Creative Building Blocks Box', 'LCD Colorful Kids Drawing Tablet', 'Family Strategy Board Games Combo'],
        ['https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=900&q=80', 'https://images.unsplash.com/photo-1594787318286-3d835c1d207f?w=900&q=80', 'https://images.unsplash.com/photo-1559715541-5daf8a0296d0?w=900&q=80', 'https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=900&q=80', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=900&q=80', 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=900&q=80'],
        [
          { title: 'Smart STEM Toys & Playtime Favorites', subtitle: 'Safe, non-toxic educational toys that spark imagination and learning.', cta: 'Shop Toys', image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=1600&q=85' },
          { title: 'Birthday Gift Bundles & RC Action Cars', subtitle: 'Free gift wrapping available on all kids playsets and plush toys.', cta: 'Explore Gifts', image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=1600&q=85' }
        ],
        [{ title: 'KIDS WONDERLAND SALE — UP TO 35% OFF', subtitle: 'Save on magnetic blocks, RC cars, and Montessori learning kits.', badge: 'TOY SALE', cta: 'Shop Gifts', image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=1400&q=85', link: '#sec-catalog' }]
      ),
      pets: mkNiche('Pet Supplies & Food', 'Premium cat & dog kibble, clumping bentonite litter, cozy pet beds, and grooming essentials.', ['1.5 KG', '3 KG', '7 KG / Standard'], 1800,
        [
          { name: 'Cat Food & Treats', img: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&q=80', sub: ['Dry Kibble', 'Wet Pouches'], leaf: ['Persian Formula', 'Kitten Growth'] },
          { name: 'Dog Food & Chews', img: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80', sub: ['Adult High-Protein', 'Puppy Care'], leaf: ['Chicken & Rice', 'Dental Bones'] },
          { name: 'Litter & Grooming', img: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=800&q=80', sub: ['Clumping Litter', 'Pet Shampoos'], leaf: ['Lavender 10L', 'De-Shedding Brush'] },
          { name: 'Beds & Carriers', img: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&q=80', sub: ['Plush Donut Beds', 'Travel Carriers'], leaf: ['Scratching Tower', 'Auto Water Fountain'] }
        ],
        ['Premium Salmon & Chicken Cat Food 3KG', 'Ultra-Clumping Lavender Cat Litter 10L', 'High-Protein Adult Dog Kibble 5KG', 'Cozy Plush Donut Pet Bed (Washable)', 'Airline-Approved Pet Travel Carrier', 'Stainless Steel Automatic Water Fountain', 'Multi-Level Sisal Cat Scratching Tree', 'Gentle Anti-Tick & Coat Shine Shampoo'],
        ['https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=900&q=80', 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=900&q=80', 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=900&q=80', 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=900&q=80', 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=900&q=80', 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=900&q=80'],
        [
          { title: 'Everything Your Furry Friends Love', subtitle: 'Authentic imported cat & dog food, clumping litter, and cozy beds delivered fast.', cta: 'Shop Pet Store', image: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=1600&q=85' },
          { title: 'Healthy Nutrition & Stress-Free Grooming', subtitle: 'Fresh expiry stock with nationwide doorstep delivery.', cta: 'Explore Pet Food', image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=1600&q=85' }
        ],
        [{ title: 'PET CARE MONTHLY BUNDLE — SAVE 20%', subtitle: 'Pair cat food + 10L clumping litter and get free treats included.', badge: 'PET DEAL', cta: 'Shop Bundles', image: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=1400&q=85', link: '#sec-catalog' }]
      ),
      kitchen: mkNiche('Kitchen & Home Appliances', 'Digital air fryers, espresso machines, non-stick granite cookware, and smart kitchen tools.', ['Standard', '5L Family', 'Full 12-Pc Set'], 9500,
        [
          { name: 'Smart Appliances', img: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&q=80', sub: ['Digital Air Fryers', 'Espresso Makers'], leaf: ['6L Oil-Free', '15-Bar Barista'] },
          { name: 'Cookware Sets', img: 'https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?w=800&q=80', sub: ['Granite Non-Stick', 'Cast Iron'], leaf: ['12-Piece Set', 'Induction Ready'] },
          { name: 'Blenders & Prep', img: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80', sub: ['Food Processors', 'Hand Mixers'], leaf: ['1000W Grinder', 'Chopper Pro'] },
          { name: 'Storage & Dining', img: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80', sub: ['Airtight Jars', 'Dinnerware Sets'], leaf: ['Glass Spice Rack', '24-Pc Porcelain'] }
        ],
        ['6L Digital Touch Oil-Free Air Fryer', '15-Bar Stainless Espresso Coffee Machine', '12-Piece German Granite Non-Stick Cookware', '1000W Heavy-Duty Blender & Spice Grinder', '18-Piece Borosilicate Airtight Pantry Jars', 'Electric Ceramic Smart Kettle 1.8L', 'Chef 8-Piece Damascus Steel Knife Block', '24-Piece Marble Gold Rim Dinner Set'],
        ['https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=900&q=80', 'https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?w=900&q=80', 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=900&q=80', 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=900&q=80', 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&q=80', 'https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=900&q=80'],
        [
          { title: 'Smart Kitchen Appliances & Luxury Cookware', subtitle: 'Cook healthier and faster with digital air fryers and granite non-stick sets.', cta: 'Shop Kitchen', image: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=1600&q=85' },
          { title: 'Barista Coffee Makers & Modern Dining', subtitle: 'Official 1-year brand warranty with safe nationwide delivery.', cta: 'Explore Appliances', image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1600&q=85' }
        ],
        [{ title: 'KITCHEN UPGRADE SALE — UP TO 30% OFF', subtitle: 'Bundle Air Fryer + Granite Cookware and save Rs. 6,000 instantly.', badge: 'HOME DEAL', cta: 'Shop Kitchen', image: 'https://images.unsplash.com/photo-1556909172-54557c7e4fb7?w=1400&q=85', link: '#sec-catalog' }]
      ),
      eyewear: mkNiche('Eyewear & Sunglasses', 'UV400 polarized sunglasses, blue-light computer glasses, and ultra-light titanium optical frames.', ['Medium Fit', 'Wide Fit', 'Zero / Blue-Cut'], 2800,
        [
          { name: 'Polarized Sunglasses', img: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&q=80', sub: ['Classic Aviators', 'Wayfarer Shades'], leaf: ['UV400 Driving', 'Mirror Lens'] },
          { name: 'Blue-Light Glasses', img: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=800&q=80', sub: ['Screen Protection', 'Gaming Optics'], leaf: ['Anti-Glare TR90', 'Round Metal'] },
          { name: 'Optical Frames', img: 'https://images.unsplash.com/photo-1509695507497-903c140c43b0?w=800&q=80', sub: ['Titanium Rimless', 'Acetate Clear'], leaf: ['Featherlight', 'Prescription Ready'] },
          { name: 'Cases & Care', img: 'https://images.unsplash.com/photo-1577803645773-f96470509666?w=800&q=80', sub: ['Hard Leather Cases', 'Anti-Fog Sprays'], leaf: ['Magnetic Fold', 'Microfiber Kit'] }
        ],
        ['Classic Gold Aviator Polarized UV400', 'Anti-Blue Light TR90 Computer Glasses', 'Italian Acetate Clear Optical Frame', 'Matte Black Wayfarer Driving Shades', 'Cat-Eye Luxury Women Sunglasses', 'Ultra-Light Titanium Rimless Frame', 'Night-Vision Anti-Glare Driving Glasses', 'Hard Leather Magnetic Case & Lens Kit'],
        ['https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=900&q=80', 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=900&q=80', 'https://images.unsplash.com/photo-1509695507497-903c140c43b0?w=900&q=80', 'https://images.unsplash.com/photo-1577803645773-f96470509666?w=900&q=80', 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=900&q=80', 'https://images.unsplash.com/photo-1508296695146-257a814070b4?w=900&q=80'],
        [
          { title: 'UV400 Polarized Sunglasses & Designer Frames', subtitle: 'Crafted with Italian acetate and scratch-resistant lenses for sharp vision.', cta: 'Shop Eyewear', image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=1600&q=85' },
          { title: 'Protect Your Eyes — Blue-Cut Screen Glasses', subtitle: 'Zero eye strain for work, coding, and late-night gaming.', cta: 'Explore Blue-Cut', image: 'https://images.unsplash.com/photo-1574258495973-f010dfbb5371?w=1600&q=85' }
        ],
        [{ title: 'BUY 1 GET 1 AT 50% OFF — ALL EYEWEAR', subtitle: 'Mix sunglasses and blue-light frames with free hard case included.', badge: 'OPTICAL DEAL', cta: 'Shop Frames', image: 'https://images.unsplash.com/photo-1473496169904-658ba7c44d8a?w=1400&q=85', link: '#sec-catalog' }]
      ),
      cafe: mkNiche('Fast Food & Cafe', 'Gourmet smashed burgers, wood-fired pizzas, iced Spanish lattes, and hot crispy fries delivered fast.', ['Regular', 'Large / Double', 'Family Meal'], 950,
        [
          { name: 'Smashed Burgers', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80', sub: ['Double Beef Smash', 'Crispy Zinger'], leaf: ['Truffle Cheese', 'Jalapeno Crunch'] },
          { name: 'Wood-Fired Pizza', img: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80', sub: ['Pepperoni Feast', 'Fajita Supreme'], leaf: ['12-Inch Thin Crust', 'Stuffed Crust'] },
          { name: 'Specialty Coffee', img: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80', sub: ['Iced Spanish Latte', 'Caramel Frappe'], leaf: ['Double Espresso', 'Hazelnut Mocha'] },
          { name: 'Sides & Wings', img: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=800&q=80', sub: ['Loaded Fries', 'BBQ Wings'], leaf: ['Peri Peri 8-Pc', 'Garlic Mayo Dip'] }
        ],
        ['Double Smoked Beef Smash Burger', '12-Inch Wood-Fired Pepperoni Pizza', 'Crispy Nashville Hot Chicken Burger', 'Iced Spanish Latte (16oz Barista)', '8-Piece Honey BBQ Glazed Wings', 'Loaded Jalapeno & Cheese Animal Fries', 'Creamy Alfredo Penne Pasta Bowl', 'Family Feast Box (2 Burgers + Pizza + Drinks)'],
        ['https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=80', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&q=80', 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=900&q=80', 'https://images.unsplash.com/photo-1562967914-608f82629710?w=900&q=80', 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=900&q=80', 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=80'],
        [
          { title: 'Juicy Smashed Burgers & Wood-Fired Pizzas', subtitle: 'Grilled fresh to order and delivered piping hot in 35 minutes.', cta: 'Order Food Now', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=1600&q=85' },
          { title: 'Artisan Iced Lattes, Frappes & Midnight Deals', subtitle: 'Freshly pulled espresso paired with crispy wings and loaded fries.', cta: 'View Cafe Menu', image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1600&q=85' }
        ],
        [{ title: 'MIDNIGHT CRAVINGS DEAL — FLAT 25% OFF', subtitle: 'Order any Double Smash Burger + Iced Latte combo with free delivery.', badge: 'HOT & FRESH', cta: 'Order Combo', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1400&q=85', link: '#sec-catalog' }]
      )
    };

    const activeNiche = NICHE_PRESETS[businessType] || NICHE_PRESETS.fashion;
    const l1Pool = activeNiche.cats;

    const l1List = []; const l2List = []; const l3List = [];
    for (let i = 0; i < Math.max(1, catsCount); i++) {
      const base = l1Pool[i % l1Pool.length];
      const label1 = i >= l1Pool.length ? `${base.name} ${i + 1}` : base.name;
      const c1 = { id: this.uid(), store_slug: sl, name: label1, level: 1, parent_id: null, image_url: base.img, max_products: 50, sort_order: i + 1 };
      const c2 = { id: this.uid(), store_slug: sl, name: base.sub[0] || `${label1} Collection`, level: 2, parent_id: c1.id, image_url: base.img, max_products: 30, sort_order: i + 1 };
      const c3 = { id: this.uid(), store_slug: sl, name: base.leaf[0] || `${label1} Top Picks`, level: 3, parent_id: c2.id, image_url: base.img, max_products: 20, sort_order: i + 1 };
      l1List.push(c1); l2List.push(c2); l3List.push(c3);
    }
    db.categories = [...l1List, ...l2List, ...l3List];

    const sampleImgs = activeNiche.imgs;
    const pNames = activeNiche.names;
    const nicheSizes = activeNiche.sizes || ['Standard'];
    const baseP = activeNiche.basePrice || 3000;

    const prods = [];
    for (let i = 0; i < prodsCount; i++) {
      const ci = i % l1List.length;
      const cover = sampleImgs[i % sampleImgs.length];
      const actual = Math.round(baseP + (i * Math.max(250, Math.round(baseP * 0.16))));
      const img2 = sampleImgs[(i + 1) % sampleImgs.length];
      const img3 = sampleImgs[(i + 2) % sampleImgs.length];
      const img4 = sampleImgs[(i + 3) % sampleImgs.length];
      prods.push({
        id: this.uid(), store_slug: sl, name: `${pNames[i % pNames.length]}${i >= pNames.length ? ' #' + (i + 1) : ''}`,
        description: `Top-rated ${activeNiche.label} bestseller crafted for quality & satisfaction.\nKey Highlights:\n• 100% authentic & freshly quality-checked\n• Fast doorstep dispatch with secure packaging\n• Easy Cash on Delivery & friendly live support`,
        cat_level1: l1List[ci].id, cat_level2: l2List[ci].id, cat_level3: l3List[ci].id,
        actual_price: actual, sale_price: Math.round(actual * 0.8),
        rating: Number((4.5 + ((i % 5) * 0.1)).toFixed(1)),
        quantity: i === 2 ? 0 : 18 + i * 2, sold_count: 14 + i * 5,
        is_featured: i < Math.max(4, Math.floor(prodsCount / 2)),
        is_weekly_offer: i < 4,
        buy_now_link: (i === 3 || i === 7) ? 'https://example.com/official-partner-offer' : '',
        cover_image: cover,
        images: [cover, img2, img3, img4],
        sizes: nicheSizes,
        color_variants: [
          { name: 'Signature Edition', hex: '#0f766e', image: cover },
          { name: 'Classic Dark', hex: '#0f172a', image: img2 },
          { name: 'Special Gold', hex: '#d97706', image: img3 }
        ],
        delivery_info: `Fast nationwide delivery for ${activeNiche.label} orders. Cash on Delivery & responsive support included.`,
        created_at: new Date(Date.now() - i * 60000).toISOString()
      });
    }
    db.products = prods;

    const heroCatalog = activeNiche.heroes;
    const heroSlides = [];
    for (let i = 0; i < heroCount; i++) {
      const h = heroCatalog[i % heroCatalog.length];
      heroSlides.push({ ...h, title: i >= heroCatalog.length ? `${h.title} #${i + 1}` : h.title });
    }

    const saleCatalog = activeNiche.sales;
    const saleBanners = [];
    for (let i = 0; i < saleCount; i++) {
      const sbItem = saleCatalog[i % saleCatalog.length];
      saleBanners.push({ ...sbItem, title: i >= saleCatalog.length ? `${sbItem.title} #${i + 1}` : sbItem.title });
    }

    // Business-Matched Partner Deals
    const partnerPool = [
      { name: `${l1Pool[0].name} Official`, offer: `Flat 20% Off ${l1Pool[0].name}`, image: l1Pool[0].img, link: '#sec-catalog' },
      { name: `${l1Pool[1].name} Studio`, offer: `Exclusive ${activeNiche.label} Bundle`, image: l1Pool[1].img, link: '#sec-catalog' },
      { name: `${l1Pool[2].name} Partner`, offer: `Special Member Pricing`, image: l1Pool[2].img, link: '#sec-catalog' }
    ];
    const partnerDeals = Array.from({ length: Math.max(0, partnerCount) }, (_, i) => ({ ...partnerPool[i % partnerPool.length] }));

    // Business-Matched Custom Promise Section
    const customPool = [
      {
        id: 'custom-vip-promise',
        badge: `WHY CHOOSE OUR ${activeNiche.label.toUpperCase()}`,
        title: `100% Authentic ${activeNiche.label} • Guaranteed Quality`,
        subtitle: activeNiche.tagline,
        cta_text: `Explore ${activeNiche.label}`,
        cta_link: '#sec-catalog',
        cta_style: 'rolling',
        toggle_enabled: true,
        toggle_label: 'Express Dispatch Active',
        dropdown_label: 'Quick Jump Collection',
        dropdown_options: `${l1Pool[0].name}|#sec-catalog,${l1Pool[1].name}|#sec-featured,Weekly Deals|#sec-weekly-offer`,
        bg_color: 'var(--hero-gradient)',
        image: heroCatalog[0].image
      }
    ];
    const customSections = Array.from({ length: Math.max(0, customCount) }, (_, i) => ({
      ...customPool[i % customPool.length],
      id: i === 0 ? 'custom-vip-promise' : `custom-promo-${i + 1}`
    }));

    // Business-Matched FAQs
    const faqPool = [
      { q: `How do I order from your ${activeNiche.label} store?`, a: `Pick your favorite item, choose your variant/size (${nicheSizes.join(', ')}), and click Order Now or Add to Bag to checkout via Web or WhatsApp.` },
      { q: `Are all ${activeNiche.label} items quality-checked?`, a: `Yes! Every single ${activeNiche.label} order is freshly verified and securely packed before dispatch.` },
      { q: 'How fast is delivery across Pakistan?', a: 'Orders are dispatched quickly with Cash on Delivery and real-time order status notifications.' },
      { q: 'Do you offer customer support if I need help choosing?', a: 'Yes! Tap the Live Chat button anytime and our team will help you pick the best option.' }
    ];
    const faqItems = Array.from({ length: Math.max(0, faqCount) }, (_, i) => ({ ...faqPool[i % faqPool.length] }));
    const demoSubscribers = Array.from({ length: Math.max(0, subsCount) }, (_, i) => ({ email: `vip.member${i + 1}@example.com`, subscribed_at: new Date().toISOString() }));

    // Business-Matched Complete Storefront Copy
    const demoCopy = {
      ...DEFAULT_COPY,
      search_placeholder: `Search ${activeNiche.label.toLowerCase()}...`,
      signin_btn: 'Sign In',
      menu_heading: `Browse ${activeNiche.label}`,
      show_all_btn: 'Explore All Products',
      hero_badge: `FEATURED ${activeNiche.label.toUpperCase()}`,
      hero_heading: heroCatalog[0].title,
      hero_subheading: activeNiche.tagline,
      hero_btn: heroCatalog[0].cta || 'Shop Now',
      categories_heading: `Shop ${activeNiche.label} by Category`,
      categories_subheading: `Explore trending ${activeNiche.label.toLowerCase()} collections curated for you`,
      view_all_btn: 'View All →',
      weekly_valid_label: 'Offer Ends In',
      featured_heading: `⭐ Bestselling ${activeNiche.label}`,
      catalog_heading: `Complete ${activeNiche.label} Collection`,
      catalog_subheading: activeNiche.tagline,
      affiliate_heading: '🔗 Exclusive Partner Picks',
      partners_heading: 'Official Brand & Partner Deals',
      buy_now_btn: 'Order Now',
      buy_now_partner_btn: 'Buy from Partner',
      add_to_cart_btn: 'Add to Bag',
      featured_badge: 'BESTSELLER',
      out_of_stock_label: 'Sold Out',
      unavailable_btn: 'Currently Unavailable',
      reviews_heading: 'Verified Customer Reviews',
      submit_review_btn: 'Post Review',
      cart_heading: 'Your Shopping Bag',
      checkout_btn: 'Proceed to Checkout',
      checkout_heading: 'Fast Cash on Delivery Checkout',
      web_order_btn: 'Confirm Web Order',
      wa_order_btn: 'Order via WhatsApp',
      contact_badge: '24/7 CUSTOMER SUPPORT',
      contact_heading: 'Get in Touch With Us',
      contact_subheading: `Have a question about our ${activeNiche.label.toLowerCase()} or your order? Send us a message anytime.`,
      contact_btn: 'Send Message',
      footer_quick_links_heading: 'Quick Links',
      footer_care_heading: 'Customer Care',
      newsletter_heading: 'Join Our VIP Club',
      newsletter_subheading: `Subscribe for early access to ${activeNiche.label.toLowerCase()} flash sales, new drops, and exclusive discounts.`,
      newsletter_btn: 'Subscribe',
      footer_text: `Your trusted destination for ${activeNiche.label}. ${activeNiche.tagline}`
    };

    const demoAnimations = {
      hero: 'anim-zoom-out',
      categories: 'anim-slide-left',
      main_categories: 'anim-fade-up',
      weekly_offer: 'anim-bounce-pop',
      featured_products: 'anim-zoom-in',
      catalog: 'anim-fade-up',
      affiliate_products: 'anim-slide-right',
      partners: 'anim-scale-up',
      sale_banner: 'anim-elastic-pop',
      'custom-vip-promise': 'anim-fade-up'
    };

    const nextWeekIso = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 19);
    db.settings = {
      ...db.settings,
      announcement_bar: {
        enabled: true,
        text: `🔥 ${activeNiche.label.toUpperCase()} SPECIAL: Up to 30% OFF + Fast Cash on Delivery Nationwide!`,
        bg_color: '#0f766e',
        text_color: '#ffffff',
        opacity: 1,
        speed: 22
      },
      weekly_offer: {
        enabled: true,
        title: `⚡ ${activeNiche.label.toUpperCase()} FLASH DEAL`,
        end_time: nextWeekIso,
        subtitle: `Limited Stock — Grab Top ${activeNiche.label} Deals Before Timer Hits Zero!`
      },
      contact_info: {
        phone: '+92 300 1234567',
        email: 'support@multistorebykads.com',
        address: 'Main Boulevard, D-Ground Commercial Hub, Faisalabad, Pakistan'
      },
      hero_slides: heroSlides,
      partner_deals: partnerDeals,
      sale_banners: saleBanners,
      faq_items: faqItems,
      subscribers: demoSubscribers,
      custom_sections: customSections,
      sections_order: ['hero', 'categories', 'main_categories', 'weekly_offer', 'featured_products', 'catalog', 'affiliate_products', 'partners', 'reviews_wall', 'faq', ...customSections.map(x => x.id), 'sale_banner'],
      featured_order: prods.filter(p => p.is_featured).map(p => p.id),
      copy_settings: demoCopy,
      section_animations: demoAnimations,
      updated_at: new Date().toISOString()
    };

    const demoCusts = [
      { id: this.uid(), store_slug: sl, name: 'Ali Raza', email: `ali.${sl}@example.com`, password_hash: '123456', phone: '0300-1122334', address: 'Model Town B, Faisalabad', role: 'customer', status: 'ACTIVE', wishlist: prods[0] ? [prods[0].id] : [], total_spend: 14800, last_login: new Date().toISOString(), created_at: new Date().toISOString() },
      { id: this.uid(), store_slug: sl, name: 'Ayesha Khan', email: `ayesha.${sl}@example.com`, password_hash: '123456', phone: '0321-9988776', address: 'Gulberg III, Lahore', role: 'customer', status: 'ACTIVE', wishlist: [], total_spend: 9200, last_login: new Date().toISOString(), created_at: new Date().toISOString() }
    ];
    db.customers = demoCusts;

    const statuses = ['Delivered', 'Delivered', 'Confirmed', 'On The Way', 'Pending'];
    const ords = [];
    for (let i = 0; i < ordersCount; i++) {
      const p = prods[i % Math.max(1, prods.length)];
      const cust = demoCusts[i % demoCusts.length];
      ords.push({
        id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
        store_slug: sl, customer_id: cust.id, visitor_tag: `Visitor ${i + 1}`,
        customer_name: cust.name, customer_email: cust.email, address: cust.address,
        phone1: cust.phone, phone2: '', note: 'Please call before delivery',
        items: p ? [{ product_id: p.id, name: p.name, qty: 1, price: p.sale_price }] : [],
        total_amount: p ? p.sale_price : 3500, currency: db.settings.currency,
        order_via: i % 2 === 0 ? 'web' : 'whatsapp',
        status: statuses[i % statuses.length],
        created_at: new Date(Date.now() - i * 3600000).toISOString()
      });
    }
    db.orders = ords;

    const reviewTexts = [
      'Superb quality and exact size! Delivered in Faisalabad within 24 hours.',
      'Packaging and material both feel genuinely premium. Highly recommended!',
      'Ordered via Cash on Delivery — product looks even better in real life.',
      'Fast support response on WhatsApp and smooth delivery experience.'
    ];
    const revs = [];
    for (let i = 0; i < reviewsCount; i++) {
      const p = prods[i % Math.max(1, prods.length)];
      if (p) revs.push({ id: this.uid(), store_slug: sl, product_id: p.id, reviewer_name: ['Ayesha Khan', 'Hamza Tariq', 'Zainab Malik', 'Usman Ahmed'][i % 4], rating: 5, message: reviewTexts[i % reviewTexts.length], image_url: '', is_admin_review: true, created_at: new Date().toISOString() });
    }
    db.reviews = revs;

    // Demo Live Chat Messages, Notifications & Geo Traffic
    db.chat_messages = [
      { id: this.uid(), store_slug: sl, session_id: demoCusts[0].id, sender_role: 'customer', sender_name: 'Ali Raza', message: 'Assalam-o-Alaikum! Is Cash on Delivery available for Lahore & Faisalabad?', image_url: '', created_at: new Date(Date.now() - 180000).toISOString() },
      { id: this.uid(), store_slug: sl, session_id: demoCusts[0].id, sender_role: 'admin', sender_name: 'Store Support', message: 'Walaikum Assalam Ali! Yes, nationwide COD is active with free shipping above Rs. 3,000.', image_url: '', created_at: new Date(Date.now() - 120000).toISOString() }
    ];
    db.notifications = [
      { id: this.uid(), store_slug: sl, target_id: demoCusts[0].id, title: 'Welcome Offer Unlocked', message: 'Enjoy free nationwide delivery on orders above Rs. 3,000!', is_read: false, created_at: new Date().toISOString() }
    ];
    db.traffic_logs = [
      { id: this.uid(), store_slug: sl, visitor_tag: 'Visitor 101', ip_address: '39.42.118.24', country: 'Pakistan', city: 'Faisalabad', browser: 'Chrome', os: 'Windows', referrer_source: 'Instagram', referrer_url: 'https://instagram.com', landing_page: '/', pages_visited: ['/'], device_type: 'Desktop', page_path: '/', visited_at: new Date().toISOString() },
      { id: this.uid(), store_slug: sl, visitor_tag: 'Visitor 102', ip_address: '119.160.98.12', country: 'Pakistan', city: 'Lahore', browser: 'Safari', os: 'iOS', referrer_source: 'Facebook', referrer_url: 'https://facebook.com', landing_page: '/', pages_visited: ['/'], device_type: 'Mobile', page_path: '/', visited_at: new Date(Date.now() - 300000).toISOString() }
    ];

    this.saveLocal(db);
    if (this.isSupabase) {
      // Stage 1: Categories MUST insert in L1 -> L2 -> L3 order so foreign keys never fail
      if (l1List.length) await this.sb.from('categories').upsert(l1List);
      if (l2List.length) await this.sb.from('categories').upsert(l2List);
      if (l3List.length) await this.sb.from('categories').upsert(l3List);
      // Stage 2: Settings, Products & Customers in parallel (categories already exist!)
      await Promise.allSettled([
        this.safeUpsertSettings(this.sb, { ...db.settings, id: sl }),
        prods.length ? Promise.allSettled(prods.map(pr => this.safeUpsertTable(this.sb, 'products', pr))) : Promise.resolve(),
        demoCusts.length ? this.sb.from('customers').upsert(demoCusts) : Promise.resolve()
      ]);
      // Stage 3: Orders, Reviews, Chat, Notifications & Traffic (products & customers already exist!)
      await Promise.allSettled([
        ords.length ? this.sb.from('orders').upsert(ords) : Promise.resolve(),
        revs.length ? this.sb.from('reviews').upsert(revs) : Promise.resolve(),
        db.chat_messages.length ? this.sb.from('chat_messages').upsert(db.chat_messages) : Promise.resolve(),
        db.notifications.length ? this.sb.from('notifications').upsert(db.notifications) : Promise.resolve(),
        db.traffic_logs.length ? this.sb.from('traffic_logs').upsert(db.traffic_logs) : Promise.resolve()
      ]);
    }
    return db;
  }

  async exportFullBackup(isSuper = false) {
    const sl = this.slug;
    const fresh = await this.loadAll();
    const payload = {
      version: 'MultiStoreByKads-v13',
      exported_at: new Date().toISOString(),
      store_slug: sl,
      supabase_url: this.activeUrl,
      data: {
        store_settings: fresh.settings || DEFAULT_SETTINGS(sl),
        categories: fresh.categories || [],
        products: fresh.products || [],
        customers: fresh.customers || [],
        orders: fresh.orders || [],
        reviews: fresh.reviews || [],
        notifications: fresh.notifications || [],
        chat_messages: fresh.chat_messages || [],
        traffic_logs: fresh.traffic_logs || []
      }
    };
    if (isSuper && sl === 'main') {
      payload.data.assigned_stores = fresh.assigned_stores || [];
    }
    return payload;
  }

  async restoreFullBackup(backupObj, isSuper = false) {
    if (!backupObj || !backupObj.data) throw new Error('Invalid backup file format');
    this.markMutated();
    const sl = this.slug;
    const d = backupObj.data;
    const withSlug = (arr) => (Array.isArray(arr) ? arr.map(row => ({ ...row, store_slug: sl })) : []);

    const curSettings = this.getLocal()?.settings || DEFAULT_SETTINGS(sl);
    const rawSettings = d.store_settings ? { ...d.store_settings } : {};
    delete rawSettings._lastSyncOk;
    delete rawSettings._lastSyncError;
    // Preserve current admin credentials if backup had wiped/empty admin_password (e.g., Superadmin -> Standalone migration)
    const preservedAdminEmail = rawSettings.admin_email || curSettings.admin_email;
    const preservedAdminPassword = rawSettings.admin_password ? rawSettings.admin_password : curSettings.admin_password;

    const settingsRow = {
      ...DEFAULT_SETTINGS(sl),
      ...rawSettings,
      id: sl,
      admin_email: preservedAdminEmail,
      admin_password: preservedAdminPassword,
      updated_at: new Date().toISOString()
    };

    const cats = withSlug(d.categories);
    const prods = withSlug(d.products);
    const custs = withSlug(d.customers);
    const ords = withSlug(d.orders);
    const revs = withSlug(d.reviews);
    const notifs = withSlug(d.notifications);
    const chats = withSlug(d.chat_messages);
    const traff = withSlug(d.traffic_logs);

    if (this.isSupabase && this.sb) {
      // 1. Settings first
      await this.safeUpsertSettings(this.sb, settingsRow);

      // 2. Categories in level order (L1 -> L2 -> L3) so parent_id FK never fails
      for (const lvl of [1, 2, 3]) {
        const batch = cats.filter(c => Number(c.level) === lvl);
        if (batch.length) {
          await this.sb.from('categories').upsert(batch);
        }
      }
      const otherCats = cats.filter(c => ![1, 2, 3].includes(Number(c.level)));
      if (otherCats.length) await this.sb.from('categories').upsert(otherCats);

      // 3. Products in small batches (handles large base64 images & schema variations) + Customers
      for (const pr of prods) {
        await this.safeUpsertTable(this.sb, 'products', pr);
      }
      if (custs.length) {
        for (let i = 0; i < custs.length; i += 25) {
          await this.sb.from('customers').upsert(custs.slice(i, i + 25));
        }
      }

      // 4. Dependent tables (orders, reviews, notifications, chat, traffic)
      const depJobs = [
        ords.length ? this.sb.from('orders').upsert(ords) : Promise.resolve(),
        revs.length ? this.sb.from('reviews').upsert(revs) : Promise.resolve(),
        notifs.length ? this.sb.from('notifications').upsert(notifs) : Promise.resolve(),
        chats.length ? this.sb.from('chat_messages').upsert(chats) : Promise.resolve(),
        traff.length ? this.sb.from('traffic_logs').upsert(traff) : Promise.resolve()
      ];
      if (isSuper && sl === 'main' && Array.isArray(d.assigned_stores) && d.assigned_stores.length && (this.masterSb || this.sb)) {
        depJobs.push((this.masterSb || this.sb).from('assigned_stores').upsert(d.assigned_stores));
      }
      await Promise.allSettled(depJobs);
    }

    const nextDb = {
      settings: settingsRow,
      categories: cats,
      products: prods,
      customers: custs,
      orders: ords,
      reviews: revs,
      notifications: notifs,
      chat_messages: chats,
      traffic_logs: traff,
      assigned_stores: (isSuper && sl === 'main' && Array.isArray(d.assigned_stores)) ? d.assigned_stores : (this.getLocal().assigned_stores || [])
    };
    this.saveLocal(nextDb);
    return nextDb;
  }

  async exportSingleStoreByConfig(storeCfg) {
    if (!storeCfg || !storeCfg.slug) throw new Error('Invalid store selected');
    const sl = storeCfg.slug;
    const client = (storeCfg.supabase_url && storeCfg.supabase_anon_key && window.supabase)
      ? window.supabase.createClient(storeCfg.supabase_url.trim(), storeCfg.supabase_anon_key.trim())
      : (this.masterSb || this.sb);
    const [s, c, p, cu, o, r, n, ch, t] = await Promise.all([
      client.from('store_settings').select('*').eq('id', sl).maybeSingle(),
      client.from('categories').select('*').eq('store_slug', sl),
      client.from('products').select('*').eq('store_slug', sl),
      client.from('customers').select('*').eq('store_slug', sl),
      client.from('orders').select('*').eq('store_slug', sl),
      client.from('reviews').select('*').eq('store_slug', sl),
      client.from('notifications').select('*').eq('store_slug', sl),
      client.from('chat_messages').select('*').eq('store_slug', sl),
      client.from('traffic_logs').select('*').eq('store_slug', sl).limit(300)
    ]);
    return {
      version: 'MultiStoreByKads-Ultra',
      exported_at: new Date().toISOString(),
      store_slug: sl,
      store_name: storeCfg.store_name || sl,
      data: {
        store_settings: s.data || DEFAULT_SETTINGS(sl),
        categories: c.data || [],
        products: p.data || [],
        customers: cu.data || [],
        orders: o.data || [],
        reviews: r.data || [],
        notifications: n.data || [],
        chat_messages: ch.data || [],
        traffic_logs: t.data || []
      }
    };
  }

  async exportAllStoresArchive(assignedList = []) {
    const masterPayload = await this.exportFullBackup(true);
    const storesMap = { main: masterPayload };
    for (const st of assignedList) {
      try {
        storesMap[st.slug] = await this.exportSingleStoreByConfig(st);
      } catch (e) {
        storesMap[st.slug] = { store_slug: st.slug, error: e?.message || 'Unreachable' };
      }
    }
    return {
      type: 'ALL_STORES_ARCHIVE',
      version: 'MultiStoreByKads-Ultra',
      exported_at: new Date().toISOString(),
      stores: storesMap
    };
  }

  async restoreAllStoresArchive(archiveObj, assignedList = []) {
    let restored = 0;
    const storesMap = archiveObj.stores || {};
    if (storesMap.main?.data) {
      await this.restoreFullBackup(storesMap.main, true);
      restored++;
    }
    for (const [slug, payload] of Object.entries(storesMap)) {
      if (slug === 'main' || !payload?.data) continue;
      const cfg = assignedList.find(x => x.slug === slug);
      const client = (cfg?.supabase_url && cfg?.supabase_anon_key && window.supabase)
        ? window.supabase.createClient(cfg.supabase_url.trim(), cfg.supabase_anon_key.trim())
        : (this.masterSb || this.sb);
      const d = payload.data;
      const withSl = (arr) => (Array.isArray(arr) ? arr.map(r => ({ ...r, store_slug: slug })) : []);
      await Promise.allSettled([
        d.store_settings ? this.safeUpsertSettings(client, { ...d.store_settings, id: slug }) : Promise.resolve(),
        d.categories?.length ? client.from('categories').upsert(withSl(d.categories)) : Promise.resolve(),
        d.products?.length ? Promise.allSettled(withSl(d.products).map(pr => this.safeUpsertTable(client, 'products', pr))) : Promise.resolve(),
        d.customers?.length ? client.from('customers').upsert(withSl(d.customers)) : Promise.resolve(),
        d.orders?.length ? client.from('orders').upsert(withSl(d.orders)) : Promise.resolve(),
        d.reviews?.length ? client.from('reviews').upsert(withSl(d.reviews)) : Promise.resolve()
      ]);
      restored++;
    }
    return restored;
  }
}

export const dbClient = new DataClient();
