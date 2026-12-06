# EasyShop — Phase 1: Billing POS PWA for small shops in Pakistan

**Live brand:** Every screen says **EasyShop** — login, header, PWA install banner, receipts (Phase 3), PDFs, WhatsApp messages. Logo `logo.svg` (blue bag + EasyShop wordmark) + `icons/icon.svg` → `icons/*.png`. Theme: **white + blue only** (`#2563EB` primary, `#1D4ED8` pressed, `#EFF6FF` soft, `#0F172A` text). Light theme only, no dark mode. Zero emojis — SVG icons (`js/icons.js`) everywhere.

---

## What is built in Phase 1

- **PWA:** `manifest.webmanifest`, `sw.js` (offline cache `easyshop-v1`), installable via *Add to Home Screen* on Android/iPhone. Works offline after first load (IndexedDB).
- **Owner login:** phone + OTP. Demo mode is on by default (`config.js: DEMO_MODE:true`). First tap creates the owner. Staff: owner creates cashier/manager with phone + 4–6 digit PIN; cashiers **cannot** see purchase price or profit (`canSeeProfit()` guard).
- **Shop settings:** name (EN+Urdu), address, phone, logo (resized client-side), receipt footer, owner WhatsApp for daily report (Phase 5), low-stock threshold, per-day open/close + holiday toggle with overnight support (e.g. 18:00–02:00), customer-OTP toggle, language EN / Roman-Urdu.
- **Products:** name EN+Urdu, barcode (unique, EAN-13 validated, UPC→EAN-13 normalised), purchase/sale price, stock, low-stock override, category, unit, description, image (resized). Fuzzy search tolerates typos via Levenshtein (≥0.62), Urdu-aware. Low-stock alerts on Home. Duplicate-barcode, negative-stock, empty-cart guards; double-submit disabled; confirm before delete.
- **Money:** All prices stored as **integer paisa** (`salePaisa`, `purchasePaisa`) — no `0.10+0.20=0.3000000004`. Formatted `Rs. 1,250` / `Rs. 1,250.50`. Billing math (`js/calc.js`) lives ready for Phase 2: per-item discount, total %/fixed, tax, rounding, profit, change.
- **Backup:** Export / Import JSON (products + settings + users) on Settings page.

**Billing / barcode scanning / print-PDF / reports / WhatsApp are locked until Phases 2–5.** Billing tab shows a toast “Phase 2”.

## Folder structure

```
easyshop/
  index.html              App shell: splash, login, home/products/staff/settings, modals
  logo.svg                EasyShop logo (splash + login)
  config.js               <-- ONLY file you edit for OTP/Supabase keys (see below)
  css/styles.css          White/blue light-only design (no heavy frameworks)
  js/
    icons.js              One SVG icon set (no emoji), window.POSIcons
    utils.js              Paisa money, phone, fuzzy, barcode/EAN-13, stock guard
    calc.js               Pure bill math (discount %/fixed, tax, rounding, profit, change)
    db.js                 IndexedDB wrapper (kv/products/users/sales/syncQueue)
    auth.js               Owner OTP + staff PIN, sessions (12 h), permission gate
    products.js           Products CRUD + validation + search + low-stock
    settings.js           Shop settings + openStatus() + first-run seed (8 products)
    app.js                UI controller: nav, i18n, rendering, auth flows, backup, SW
  icons/
    icon.svg              512 source → icon-{64,180,192,512}.png + icon-maskable-512.png
  manifest.webmanifest    name: EasyShop, theme #2563EB
  sw.js                   Cache-first app shell easyshop-v1
  supabase/
    schema.sql            Phase-4 tables (products/shop_settings/app_users/sales, RLS)
    functions/            (empty until Phase 5: owner daily WhatsApp report)
  netlify.toml            SPA redirect + SW no-cache headers + security headers
  .env.example            Where secrets GO: hosting dashboard env vars (never frontend)
  tests/
    unit.test.js          21 unit tests (money, calc, barcode, stock, phone, fuzzy...)
    e2e/
      phase1.spec.js      10 main-flow tests
      responsive.spec.js  6 layout tests @360/390/768
  playwright.config.js    Viewports 360/390/tablet, server on 8010
  package.json            scripts: test:unit, test:e2e, serve
```

## Run locally (no heavy tools)

1. **Open the app:** double-click `index.html`, or run a tiny server:
   ```bash
   cd easyshop
   npm run serve        # python3 -m http.server 8000 --bind 0.0.0.0
   # then open http://localhost:8000
   ```
2. **Demo login:** tap **Use demo login** — phone `03001234567`, OTP `1234` (from `config.js: DEMO_OTP`). First login auto-creates the owner. Wrong OTP shows “Incorrect OTP”.
3. **Add a product:** Home → Products → **+ Add Product** → fill name EN, sale price, stock → Save. A second identical barcode is rejected (“already used”). Leave barcode blank if none.
4. **Settings:** Settings → change shop name, toggle Monday holiday, set 09:00–21:00 per day → Save. Header updates; Home shows Open/Closed + greeting.

## Deploy for free (Netlify — recommended)

1. **Zip** the `easyshop` folder (or push to GitHub).
2. Go to **app.netlify.com → Add new site → Deploy manually** → drag-drop the folder (or connect GitHub repo, publish dir `.`).
3. Pick the URL (e.g. `easyshop-pos.netlify.app`). HTTPS + PWA install banner auto.
4. On phone: Chrome/Safari → open URL → **Add to Home Screen**. Offline works after first visit.
- **Vercel/Cloudflare Pages** work the same; `netlify.toml` is harmless there.

## Config (OTP & Supabase) — where secrets live

Edit **only** `config.js`:

```js
APP_NAME: "EasyShop",           // do not change
DEMO_MODE: true,                // true = no SMS needed (OTP 1234). Set false in Phase 5.
DEMO_OTP: "1234",                // demo OTP shown in login box
DEMO_OWNER_PHONE: "03001234567",
OTP_PROVIDER: "demo",            // swappable: "twilio" | "whatsapp" | "demo"
OTP_LENGTH: 4, OTP_EXPIRY_MINUTES: 5,
SUPABASE_URL: "",                // paste anon URL in Phase 4 (public)
SUPABASE_ANON_KEY: "",           // paste anon key in Phase 4 (public)
```

*All SMS/WhatsApp secrets (Twilio token, WhatsApp Cloud token, `service_role`) go **only** in Netlify → Site settings → Environment variables, used by Supabase Edge Functions — never pasted into frontend. ` .env.example` lists them.*

## Tests — all passing

```bash
npm install              # first time
npm run test:unit        # 21 unit tests
npm run test:e2e         # 16 E2E tests (10 flows + 6 responsive)
```

Last run (06 Dec 2026):

```
# pass 21 / fail 0  (unit)     1..21
16 passed (27.5s)            (E2E: login, wrong OTP, add+ fuzzy search,
                               duplicate barcode, invalid data, settings,
                               cashier permission, offline, branding,
                               refresh-safety + layout @360/390/768 no scroll)
```

What each test checks:

- Money: paisa parsing/formatting; calc: simple / % / fixed-capped / per-item / tax-after-discount / rupee rounding / 100-item / invalid; change; barcode normalize + EAN-13 checksum; stock guard throws <0; phone normalize; fuzzy Levenshtein; product validate + low-stock override; openStatus incl. overnight 18:00–02:00.
- E2E: demo owner login + EasyShop in header + 8 seeded products + low-stock demo; wrong OTP stays + error; add product + misspelled search finds it; duplicate barcode error; invalid data rejected; save shop name + holiday → header + badge; cashier hides purchase price/profit + locked Staff nav; offline reload via SW cache; manifest name/theme + primary button #2563EB + zero emojis; session survives refresh; **no horizontal scroll at 360/390/tablet**, bottom nav tappable.

Run them again after any change — phase is not “done” until they pass.

## Manual checklist (run on your phone, expected result)

1. **Install:** Open site → browser menu → Add to Home Screen → icon is the blue bag, splash shows EasyShop logo.
2. **Login:** Tap Use demo login → auto-fills `03001234567` → enter `1234` → Home shows 8 products, Rs. 154,860 stock value. Wrong `9999` → toast “Incorrect OTP”.
3. **Search typo:** Products → type `basmti rice premum` → Basmati Rice still appears. Category chips filter.
4. **Duplicate barcode:** + Add Product → barcode `8961100000011` (Atta’s) → toast “already used”, form stays open.
5. **Profit hidden:** Settings → + Staff Ahmed `03111234567` PIN `1234` Cashier → Logout → Staff Login with Ahmed → Products shows sale prices but **no** “Buy Rs.” and no Profit hint. Home hides Quick Actions.
6. **Settings + overnight:** Settings → rename to your shop → set Saturday 18:00–02:00, tick Monday holiday → Save → toast “Settings saved”, header name + Closed badge update.
7. **Urdu:** Toggle اردو/EN → labels switch (Roman Urdu) without layout break.
8. **Offline:** Load once, turn airplane mode on, close & reopen tab → login or restored session appears (no blank page). Stock value still correct.
9. **Image/logo:** Add product → upload photo → thumbnail appears (resized under ~128px). Shop logo similarly.
10. **No emojis / colours:** No emoji glyphs anywhere; app is white cards, blue buttons/badges, only red/green on error/success toasts and out-of-stock badges.

## Quality & security notes

- Inputs validated (phone `03xxxxxxxxx`, sale>0, stock≥0, duplicate barcode, empty names). Double-click on Save disabled until done. Destructive deletes confirm.
- Camera/printer absence handled gracefully (scanner arrives Phase 2; Print/PDF Phase 3 shows disabled billing toast now).
- Never exposes keys: frontend has only `SUPABASE_ANON_KEY` (public) after Phase 4; OTP/WhatsApp secrets live server-side.
- Money stored as integer paisa; Urdu product names render; 100+ item bills compute in tests; page refresh mid-bill preserves session; light theme only.

---

**Next:** Reply `next` to start **Phase 2 — barcode scanning + billing screen + discounts** (cart +/−, per-item & total discount, tax, rounding, hold/resume, USB/Bluetooth scanner, manual entry + unknown-barcode popup).
