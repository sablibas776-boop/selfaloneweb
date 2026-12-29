# Standalone E-Commerce Store Template v1 — Complete Deployment & Migration Guide

100% independent white-label e-commerce storefront & admin panel with **zero link to any Master Hub or Superadmin**. Identical design, themes, and features.

## 1. Quick Client Setup (3 Steps)
1. **Run SQL on Client's Supabase:**
   - Open Client's Supabase Dashboard → **SQL Editor → New Query**.
   - Copy everything from `supabase/schema.sql`, paste, and click **Run** (safe `IF NOT EXISTS` — never deletes existing data).
2. **Connect Client's Database:**
   - **Option A (Recommended before Vercel deploy):** Open `js/config.js` and paste the client's **Project URL** and **Legacy Anon Key** into `SUPABASE_CONFIG`.
   - **Option B (From Admin Panel):** Deploy first, log in as Admin → **Central Brain → Own Supabase Database Connection** → paste URL & Anon Key → **Test Connection** → **Save & Connect Supabase**.
3. **Deploy to Vercel & Attach Custom Domain:**
   - Push this folder to GitHub → Import in Vercel → Deploy (root `/`, no build command needed).
   - In Vercel → Project Settings → Domains → add the client's domain, and set DNS:
     - **A Record:** `@` → `76.76.21.21`
     - **CNAME:** `www` → `cname.vercel-dns.com`

## 2. Admin Login & Post-Clear Reset Credentials
- **Default Initial Login:**
  - **Email:** `admin@mystore.com`
  - **Password:** `admin123`
  - *(Change anytime inside **Admin Panel → Secret Room & Demo**.)*
- **After Clicking "Clear All Store Data":**
  - **Email:** `reset.admin@store.pk`
  - **Password:** `Reset@2026#Kads`

## 3. Product Sizes Toggle
- Inside **Admin Panel → Products**, toggle **Enable** next to **Available Sizes** ON/OFF per product. When OFF, no size badges or size selector appear on the catalog or product page.

## 4. Migrating an Existing Client from Superadmin
1. In your Master Hub Superadmin → **Backup & Restore**, select **Client Store Only: [Client Name]** and click **Download 1-File Supabase Backup (.json)**.
2. Open this Standalone Store → log in as Admin → **Backup & Restore** → upload that `.json` file.
3. All store settings, categories (L1/L2/L3), products, customers, orders, reviews, notifications, and chat messages restore cleanly into the client's standalone database!
