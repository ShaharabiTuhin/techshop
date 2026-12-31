## Changelog — 2026-12-31 product image audit (T placeholders / wrong pic / counts)
- Root cause of the 11 T-placeholder products: live DB rows for the same product carried different slugs + generic Unsplash photos, so the exact-model map missed and generic photos were (correctly) dropped to the T logo. Added a slug-alias map to the canonical catalog slug: those 11 now show their exact-model photo, are no longer double-counted, and merged total is a true 258 (256 catalog + PS5 console + DualSense; gadget 22, every other shown category 20, PSU/case 8).
- All 256 catalog images load-verified (HTTP 200 image/*, no-referrer) and contact-sheet visually audited per category for wrong brand/type. Fixed: Logitech K120 (was a Razer keyboard photo), Dahua 32-channel package (now 16 cameras shown), ASUS VivoBook A1504MA + HP ProBook 440 G11 (tiny letterboxed OG image -> 500x500 product photo), Dell S2722QC (larger image), MSI card renamed to RTX 4060 Ti Ventus 3X 16G OC to match its photo, Walton UPS renamed Walton ARC to match its photo.
- No pic -> only his T-logo placeholder, never wrong/generic: generic stock hosts (Unsplash/Pexels/Pixabay/Walmart/Ryans) are dropped to the T placeholder; home hero/category/brand/daily and product-details images now retry through the image proxy before falling back to T. Laptop category circle pinned to a reliable Star Tech laptop photo; category counts show the true number (no forced minimum).
## Changelog — 2026-12-31 footer colour theme picker (62 colours)
- Footer "Website colour" picker: colour-wheel 12 hues x 5 shades (Dark/Deep/Pure/Bright/Soft) + Black + White = 62 colours; anyone can toggle the whole website theme, navy (#0a1253) stays the default, Reset navy button included.
- Contrast is automatic (WCAG luminance): dark surface -> light text, light surface -> dark ink text; ink/muted are darkened shades of the chosen hue so text stays readable on white/page tint (worst-case checked across all 62: on-surface >=4.59:1, ink-on-page >=7.17:1). Footer logo switches white/dark variant to match.
- Choice persists in localStorage (`ts-theme`) and is applied before first render (no flash). Selected swatch is ringed, labelled (title/aria), 32px tap target on mobile, reduced-motion respected.
## Changelog — 2026-12-31 section-wise View all links
- Home "View all" now opens that section's products only, not All Products: Featured Tech (`?section=featured`, admin top-deals picks / featured / manual-discount products), Top Category (`?section=top-categories`, only the 8 shown categories; each tile still opens its own category), Top Tech Brands (`?section=top-brands`, only the shown most-sold brands incl. Sony PS5, or admin-customised brands), Daily Offers (`?section=daily-offers`, only the admin-picked daily products), Customers Love These (`?section=best-selling`, featured picks + top sellers). Shop heading shows the section name + true count; category/brand/price/sort filters still work inside the section, and Clear filters returns to All Products.
## Changelog — 2026-12-31 demo admin crash fix + read-only demo
- Fixed /admin crash for Demo Admin (a trailing comment on the demoAdmin line swallowed the rest of that line's state hooks, so the dashboard hit the ErrorBoundary).
- Demo Admin is now read-only: it can visit every page/tab, but cannot add, remove or edit items or offers (also stock, discount, image upload and order status). Edit/Remove/Add/Set buttons and the Add Product + Offers forms are disabled with a read-only note on the dashboard, shop, product cards and product details; handler-level guards back the disabled UI. Real Admin Login keeps full control.
- KPI count-up clamped so it never shows negative/-0 values; KPI numbers stay inside their cards.
## Changelog — 2026-12-31 product specs table fix
- Product details specs no longer iterate a string character-by-character (0:8, 1:M...); object/string/array specs parse into proper Brand/Feature/Warranty rows.
## Changelog — 2026-12-31 flatten buttons/cards
- Button/card vertical padding+height reduced (36px buttons, side padding unchanged), mobile 40px tap target.
## Changelog — 2026-12-31 UI audit fixes
- No stale/0-products first paint (catalog seeded synchronously), Sony/PS5 hero slide copy/category sanitised, Compare button full label + selected state, compare page single remove action no duplicate overlap, min/max price typing no longer clamps per keystroke (commit on blur/Enter), one navy solid-or-border with gradients reduced, product images no-referrer + proxy retry before T placeholder, Gigabyte/Dell/Samsung 990 Pro 2TB exact images replaced, category circles pinned to correct models (graphics ≠ PS5), stored cart/wishlist/compare re-normalised so SSD images refresh.
## Changelog — 2026-12-31 full first-to-last audit (colour/images/slider/security)
- One navy only, compact header/category, pill toggles, smooth hero 3s + brand/daily 2s queue slide hover-pause, Daily Offers 18 specific Admin products (cap 20), Top Brands most-sold with Sony PS5 instead of CCTV, visible Compare (card label, header count, /compare table, toast View compare), wishlist/compare remove/change/clear, min+max price filter.
- 256/256 unique exact-model product images, 0 duplicates; stock field restored.
- Security: Firebase verified-email/admin-claim, token revocation check, review email hidden, order qty/payment server-side, offers link/image whitelist, upload magic bytes, AI prompt-injection systemInstruction, CORS PUT, HSTS/Permissions-Policy. Backend tests 17/17.
## Changelog — 2026-12-31 security audit round 2 (auth/IDOR/offers/AI)
- **Firebase login hardening:** `/auth/firebase-login` now requires a
  verified email and never grants admin from a DB row sharing the email —
  admin via Firebase only from the `admin: true` custom claim (same rule as
  token verification). DB-issued JWTs are re-checked against the account on
  each request, so deletion/demotion takes effect immediately.
- **Reviews/feedback:** public review list no longer exposes reviewer
  emails; reviews require a real catalog product and take its name from the
  server; feedback topic is whitelisted. List endpoints are capped.
- **Orders:** merged duplicate-line quantity capped at 20/product, missing
  stock no longer counts as unlimited, and `paymentStatus` always starts
  `Unpaid` server-side (client-sent Paid/coupon/total/price ignored; COD is
  the only working payment, bKash/Card stay preview-only).
- **Offers:** stored links must be internal paths and images http(s) or
  WebP/JPEG/PNG data URLs (backend + frontend), null/malformed entries no
  longer crash the endpoint, Daily Offers cap is 20 (others 10), and a
  missing DB returns a clean 503 so the local-demo fallback note shows.
- **Products/upload:** `psu`/`case` categories accepted by the API (admin UI
  already offered them); uploaded data-URL images must match their claimed
  type by magic bytes; discount/old-price updates are type/range validated;
  admin file picker accepts JPG/PNG/WebP only (5MB, browser-resized).
- **AI recommendation:** instructions moved to Gemini `systemInstruction`;
  customer text + catalog are sent as JSON data only, output slugs/
  categories/socket/budget still re-validated, URLs stripped from reasons.
- **Platform:** CORS now allows `PUT` (admin offers save was blocked by
  preflight cross-origin), HSTS on HTTPS + Permissions-Policy added, async
  controller errors return the generic 500 instead of hanging, rate-limit
  memory hard-capped, in-memory ids are random UUIDs. Security tests: 17/17.
- **Still required in hosting env (not code):** strong unique
  `ADMIN_PASSWORD` (12+ chars; server warns if shorter), long `JWT_SECRET`,
  exact `CLIENT_URL`, `TRUST_PROXY=1` behind Render/Vercel, rotate any
  previously shared keys. No coupon/OTP system exists, so there is no code
  to guess; demo login stays customer-only and rate-limited.

## Changelog — 2026-12-31 one-navy audit + Daily products + most-sold brands + smooth slides
- **ONE navy only:** every colour in styles/responsive/Checkout/Profile CSS
  and inline JSX remapped to the `#0a1253` family (shades/tints) plus
  white/black neutrals — sky/royal/teal/green/rose/purple/amber removed
  (hue-audited: zero non-navy hues left). Solid navy or navy border;
  light bg => dark navy text, dark navy bg => white text (alerts, badges,
  disabled, footer, hero guarded). Logo/Lottie assets unchanged.
- **Premium first impression:** solid navy utility strip, white header with
  navy border/shadow + clear 48px logo, navy-bordered pill search, navy-tint
  category bar (active = solid navy), rich navy-tint loading screen with
  logo on a white card (no washed white), deep-navy hero.
- **Smooth animation:** hero 3s crossfade+slide with staggered copy and
  media settle; Top Brands/Daily 2s continuous queue (duplicated wrap
  window + transition-end snap = no jump), hover/focus/touch pause,
  `prefers-reduced-motion` disables slide transitions. Pill toggles 44x24.
- **Daily Offers = specific products:** 18 default products (real slugs),
  admin-changeable 15-20 (cap 20 in OffersAdmin + backend; other placements
  cap 10), picker auto-fill kept, category-only cards rejected in admin and
  never rendered; Home shows product name/brand/price/image, manual
  discount only. Old seeded category defaults auto-migrate.
- **Top Tech Brands = most-sold:** computed from total units sold by brand
  (TP-Link, ASUS, MSI, Gigabyte, Intel on current catalog) with sold counts;
  Hikvision/CCTV excluded, Sony PS5 gaming card in its place (default and
  computed). Any admin edit to those cards overrides the computation.
- Cart/shop overlap guards + responsive stacking re-verified; AI result
  stays blank until Recommend; compact organised footer kept. Build passes.
  NOT pushed (held for Tuhin's check).

## Changelog — 2026-12-31 compact organised footer
- Footer smaller/organised: 3-column grid (brand | Popular Categories |
  Customer Services), tighter padding/gaps/font, 28px logo, compact link
  rows, developer info + copyright as slim bottom strips; mobile brand
  full-width with the two link columns side by side. Navy/white contrast kept.

## Changelog — 2026-12-31 navy specificity + pill toggle + manual-discount guard
- Hero/footer dark navy forced with high-specificity final CSS
  (`body main .tm-hero`, `body footer.footer.tm-footer`, background-color +
  image !important, white text/buttons/dots/dev-info).
- Toggle switch is a true 44x24 pill with vertically centred knob
  (overrides global input min-height:44px and checkbox 18px rules that
  made it a square box); checked knob slides right, liquid stretch on press.
- Discount badges/old prices guarded everywhere by `discountManual===true`
  (ProductCard, ProductDetails, Admin combobox) on top of normalizeProduct
  stripping non-manual oldPrice; live DB oldPrice alone shows nothing.

## Changelog — 2026-12-31 Top Tech Brands + Daily Offers admin sliding rails
- **Admin-editable:** new `top-brands` placement (frontend + backend enum)
  alongside existing `daily-offers` in Admin > Offers & Placement. Defaults
  (6 brands, 8 daily categories) are seeded into the admin list when none
  saved yet, so admin can fix/edit/add/remove them; product picker auto-fill
  still applies. Admin may keep **3-10 offers per placement** as they wish
  (max 10 enforced in admin UI + backend, counts shown per placement).
- **Auto-slide:** Top Tech Brands and Daily Offers slide every **2 seconds**,
  pause on hover/focus/touch, respect reduced-motion; visible 3/2/1 brand
  cards and 6/4/3/2 daily cards by width, navy dots. Hero remains 3-second
  slide with hover pause.
- **Manual discount only:** "Up to % off" in both sections comes solely from
  admin-set `discountPct` (defaults 0 = nothing shown); no computed/auto
  discount from product old prices.
- **Navy theme:** navy-tint brand cards, navy borders/shadows/dots/text on
  light background, readable contrast.

## Changelog — 2026-12-31 navy base + footer contrast + exact-model images + PSU fix
- **ONE navy base** `#0a1253` (sampled deep navy, harmonised with logo blue;
  logo unchanged): all shades derived from navy — pale navy tint section
  bands/hero, navy buttons/badges/links/headings, card borders/shadows.
  No bright royal blue / second blue (specificity fix for search/card
  primary-button gradients). Contrast rule: light bg => dark navy text,
  dark navy bg => white text; disabled buttons dark-on-pale.
- **Footer compact:** developer info was white-on-pale (illegible) with tall
  blank gap — now dark navy text/links on pale navy tint, tighter padding.
- **Exact-model images:** 33 catalog items (office/CCTV/gadget) now use
  Star Tech model-matched product images by slug (K40, GXP1610, UCM6301,
  metal detector, Rally Bar, V39, switches, cameras, mouse/keyboard/
  headphones...), load + visually verified; wrong-brand matches excluded
  (APC image only on APC; Walton/Microtek generic UPS; PBX/corded/conference
  exact or T placeholder). Fallback: type image -> T placeholder.
- **PSU consistency:** load estimated from CPU+GPU tier, recommended =
  load x1.35 rounded up; selected PSU wattage always >= recommended
  (verified 40k-200k gaming/office/video).
- **AI verified in code:** result blank before Recommend press, no
  Gemini/API recommendation request on load/refresh (catalog fetch only),
  cache + debounce, Monitor/Keyboard/Mouse/Speaker liquid toggles in one
  compact row. Cart layout code verified (wide rows + sticky summary).

## Changelog — 2026-12-31 cart/shop overlap + liquid animation + AI peripherals
- **Cart fixed:** was squeezed into the 240px shop-filter grid column
  (`.layout`) — title word-wrapped, qty overlapped price/remove. Now
  `.cart-layout`: wide item rows left (image, title, price, qty stepper
  −/+, line total, Remove), sticky checkout summary right, stacks on
  mobile; notice + Continue Shopping inside the items column.
- **Shop fixed:** `main` had both `.layout` grid and `.shop-layout` flex —
  filters overlapped the heading/grid. Now one grid: 250px sticky filters +
  heading/grid column, stacks ≤900px. Category pills light outline with
  subtle radius; only the selected category is solid (NavLink query-string
  active bug fixed in Header — all pills were solid blue).
- **Office images matched by type:** attendance terminal, IP/corded phone,
  switch (2 variants), UPS, scanner, IP PBX (server rack) distinct; no
  matched image (conference bar, metal detector) -> T placeholder instead
  of the generic network photo on every office product.
- **Liquid animations:** liquid fill button hover/press (wave pseudo-element),
  gooey liquid toggle switch (Monitor/keyboard/mouse/speaker), tab pill
  glide, add-to-cart liquid progress + success squash, wishlist liquid
  heart; `prefers-reduced-motion` respected.
- **AI PC Build peripherals:** Keyboard / Mouse / Sound system-Speaker
  liquid toggles beside Monitor; selected peripherals picked from catalog
  budget-aware (reserve before core pick, gaming prefers mechanical/gaming
  gear), included in parts list, total, why, Add All and backend-advisor
  gap-fill. Verified: ৳80k/150k gaming+monitor+all peripherals within
  budget; ৳60k honestly flagged over-budget (cheapest complete setup).
- Standing lessons kept: skeleton/toast/success-check/error-shake, debounced
  search with clear, count-up/stagger/hover-lift, lazy images + WebP sizing,
  empty states, one light logo-blue colour family, Laws of UX (44px targets,
  focus ring), developer info in footer. No features removed.
- **AI result on demand only:** recommendation area blank on load/refresh,
  no API/Gemini request until Recommend is pressed; same-input results
  cached, double-press debounced — protects token quota.
- **Role nav:** Admin sees Admin Panel + PC Builder/AI + Logout only (no
  Feedback/Wishlist/Cart/My Orders/Profile); customer sees
  wish/cart/profile/orders/feedback; guest sees feedback + sign-in.
- **Business admin dashboard:** sidebar nav, KPI cards (sales, orders,
  products, customers, stock, inventory value, low-stock alerts), category
  sales chart, recent orders table, top products, order status, inventory
  alerts, offers placement, product CRUD, feedback inbox. Real API where
  available; catalog-computed demo fallback clearly labelled when offline.
- Audit: home/shop/product/cart/checkout/pc-builder/admin/profile/login at
  1440/1024/768/390 — no horizontal overflow (only intentional scrollable
  nav/pill rows); cart + office shop screenshots verified.

## Changelog — 2026-12-31 actual brand assets + light logo-blue theme + offers
- **His actual repo assets now used:** `Media/TechShop_Dark.png` (header),
  `TechShop_white.png`/`TechShop_light.png` (variants in brandAssets),
  `TechShop_icon.png` (T placeholder + favicon), embedded as data-URI text
  modules generated from the real files (binary push/live SPA fallback broke
  `<img>` before); duplicate recreated logo (`logoData.js`) removed.
- **Loading = his Lottie** (`frontend/src/assets/techshop-loading.json` via
  `LoadingAnimation`/`LottiePlayer`, `lottie-react` restored to package.json),
  logo-pulse fallback if it fails; route progress kept.
- **One light theme:** blue sampled from his logo (gradient #0030f0–#0090f0,
  main #0066f5) — light hero/footer/brand cards, no dark navy blocks, stray
  green/rose removed (tiny semantic warning only). Compact footer, trust
  strip/clutter trimmed (no features/pages removed).
- **AI build complete:** GPU mandatory for gaming/video/graphics; new PSU +
  Case categories (8+8 products, 256 total) included in AI build + PC
  Builder; backend advisor gaps filled from local picker.
- **Images by product type:** CCTV indoor/dome/bullet/DVR/NVR/PTZ variants,
  mouse (not headphones), attendance terminal, NVMe/SATA SSD — visually
  verified, applied to live products by name/category too.
- **Shop:** heading shows category label + true count, filters no overlap,
  pretty category names (no raw slugs), max-price default ৳400,000 so
  >200k laptops show. Card EMI line above buttons with reserved height;
  title/desc/stars reserved so buttons align across a row.
- **Checkbox/radio:** normal 18px everywhere, aligned (Monitor সহ fixed).
- **Hero:** auto-slides every 3 seconds. **Admin Offers & Placement tab:**
  add/edit/remove offers, pick product, title/offer text, image, placement
  (hero / top deals / daily offers / featured / category banner); persisted
  via backend `GET /offers` + admin `PUT /admin/offers`, localStorage demo
  fallback with visible note; home sections read placement, defaults kept.
- Footer developer links verified: stuhin.tech, github.com/ShaharabiTuhin,
  linkedin.com/in/shaharabi.
- **Varied product-matched images:** name-keyword → type image pools
  (mouse/keyboard/headphones/AirPods/speaker/power bank, IP phone/switch/
  UPS/scanner, mesh vs router, laser vs ink printer, RAM/CPU/board/GPU/
  monitor/laptop/PSU pools), hash-picked per product so identical pictures
  don't repeat across many products; no correct image → T placeholder.
- **Radius scale:** subtle professional 6px controls / 8px buttons+badges /
  10px cards site-wide (category circles stay circular).

## Changelog — 2026-12-31 home redesign (inspired, not copied)
- Home/header/footer redesigned taking **layout ideas only** from Tuhin's own
  older TechMart design image — slim utility bar, clean white header with his
  logo + rounded search + sign in/cart, category/brand pill rows, large navy
  hero carousel (3 TechShop offers, arrows/dots/swipe, auto-advance pauses on
  hover/focus, reduced-motion respected), grey+blue section headings with
  underline + View all, deal cards with discount corner badge + price/old
  price, circular top-category tiles with product image + count, brand
  showcase cards (HP/Hikvision/Logitech, computed up-to-% off), daily offers
  grid, strong blue footer columns with working category/service links.
- **Not copied:** no TechMart layout, text, branding, colours-as-brand or
  product content reused — TechShop BD categories, copy, Saira font, navy/blue
  shades, his logo header/footer, T placeholder, loading screen, animations,
  AI PC Builder section, 240 catalog, developer info and all routes kept.
- Responsive: hero stacks with bottom arrows/dots on mobile, circles 8→4,
  offers 6→3→2, deals 4→3→2, footer columns stack; 44px targets, no overlap.

## Changelog — 2026-12-31 parity restore + image audit + full catalog
- Restored original Saira font, navy/blue design tokens, loading screen (logo+progress, route progress), animations/micro-interactions (text reveal, card lift, tab underline glide, search expand+clear, count-up stats, button press, toast success check, skeleton, error shake), Laws of UX targets/feedback.
- Restored Checkout + Profile pages/routes removed earlier; product no/broken image shows TechShop 'T' icon placeholder (old behaviour).
- Image audit: 99 wrong/dead Unsplash images replaced (CCTV man/woman/phone, RAM bridge/404, printer people, monitor keyboard, office/gadget/storage wrong) in seed + fallback; live wrong-image override by category in normalizeProduct.
- Full 240 catalog in frontend now: live + fallback merge (live wins by slug) in Shop/Home/category/detail/AI/PC Builder; every segment 20+. Backend seed still needed for real order fulfilment of fallback items; cart shows honest stock/price verification note.
- Kept crash guards, AI advisor, buttons visible, his logo header/footer, developer info.

# TechShop BD — Tech E-commerce for Bangladesh

Full-stack shop (Star Tech / Ryans style): laptops, PC components, PC Builder,
CCTV, routers, printers, gadgets and office/factory IT.

- **Live site:** https://techshop-psi-wine.vercel.app
- **Catalog:** 240 seeded products (12 categories × 20, low→high price
  spread, Star Tech / Ryans BD names + approximate prices) in
  `backend/src/data/products.js`, inserted into MongoDB by slug on boot
  **only when missing** (`$setOnInsert`) — admin price/name/stock edits are
  never overwritten on restart/deploy, and admin-added products are never
  deleted. The same 240-product snapshot ships in the frontend
  (`frontend/src/lib/fallbackCatalog.js`) so shop/AI suggestion work offline.

  | Category | Products | Price range |
  |---|---:|---|
  | laptop | 20 | ৳32,900 – ৳340,000 |
  | processor | 20 | ৳4,500 – ৳62,000 |
  | graphics-card | 20 | ৳4,500 – ৳250,000 |
  | motherboard | 20 | ৳7,500 – ৳68,500 |
  | ram | 20 | ৳1,450 – ৳36,500 |
  | storage | 20 | ৳1,850 – ৳42,500 |
  | monitor | 20 | ৳8,500 – ৳125,000 |
  | router | 20 | ৳1,450 – ৳32,500 |
  | cctv | 20 | ৳1,750 – ৳145,000 |
  | printer | 20 | ৳6,450 – ৳72,500 |
  | gadget | 20 | ৳450 – ৳38,500 |
  | office | 20 | ৳1,850 – ৳145,000 |

> **Project rule: Every update must include a README edit.**
> Any code/feature/security change ships with a matching README change
> (feature list, setup, security notes and the changelog below).

## Stack

- **Frontend:** React + Vite, React Router, Context (cart/wishlist/compare),
  Firebase Authentication (Email/Password + Google) when configured.
- **Backend:** Node.js + Express, organised
  `config / models / controllers / routes / middleware / utils / data`.
- **Database:** MongoDB + Mongoose (Product, User, Order, Review, Feedback).
  Without `MONGODB_URI` the backend uses an in-memory demo store so the site
  still runs instantly (data resets on restart).
- **Auth:** Firebase ID tokens verified by Firebase Admin when configured;
  otherwise backend register/login issuing a short-lived (1 day) HS256 JWT.
  Passwords are bcrypt-hashed. **No secrets are hard-coded — everything is
  in `.env` / hosting environment variables.**

## Features

- Home with offers & categories; product search/filter/sort/price-range;
  product details with EMI, specs and customer reviews.
- Cart, wishlist, compare (max 3); checkout (Cash on Delivery / bKash /
  Card-EMI); order history ("My Orders" shows only your own orders).
- **PC Builder** with live total + wattage/PSU estimate, and a prominent
  **AI PC Build Suggestion** (Home + PC Builder top + header nav) — the
  original AI advisor restored: minimum + maximum budget, 8 use cases
  (gaming, office, student, graphic design, video editing, programming,
  business/workstation, general), optional free-text details, desktop build
  **and laptop alternatives** in the same budget. It calls the backend
  Gemini advisor (`POST /recommendations/pc`, set `GEMINI_API_KEY` +
  optional `GEMINI_MODEL` in backend env) and falls back to a local
  compatibility picker on the saved 240-product snapshot when the backend
  or Gemini is unavailable. Monitor toggle, Add All to Cart and Use in
  PC Builder included.
- **Separate logins:** Customer Login (`/login` — register, Google, and a
  1-click **Demo Customer** login) and **Admin Login** (`/admin/login`,
  credentials only from `ADMIN_EMAIL` / `ADMIN_PASSWORD` env — there is no
  demo/default admin password).
- **Admin dashboard:** overview (revenue, stock, inventory value, customers,
  top-selling chart, category-wise table, low-stock alerts), products
  category-wise (add/delete), orders & sales (status change), customer
  reviews, customer feedback.
- **Admin product image upload:** pick an image file in Add Product — it is
  resized in the browser (max 800×800, WebP/JPEG) and saved as a small data
  URL, so no separate image storage is needed. An image URL also works.
  The server re-validates uploads (WebP/JPEG/PNG data URL only, size cap).
- UI: white + ocean blue, glassmorphism cards, Poppins font, responsive.

## Run locally

```bash
cd techshop-bd/backend  && cp .env.example .env && npm install && npm run dev
# API: http://localhost:5000/api/health
cd ../frontend && cp .env.example .env && npm install && npm run dev
# Site: http://localhost:5173
```

Fill `backend/.env` from `backend/.env.example` (see Security notes).
Products load from the backend (240 seeded products).

### Enable Firebase Auth (your own project)

1. Firebase Console → create project → Authentication → enable
   Email/Password and Google.
2. Project settings → copy web config into `frontend/.env` as `VITE_FIREBASE_*`.
3. (Optional, for server verification) Generate a service-account key and put
   `FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY` in
   `backend/.env`. Never share/commit real keys publicly. Firebase admins
   need the custom claim `admin: true` — an email containing "admin"
   grants nothing.

### Enable real MongoDB

Use MongoDB Atlas (or local MongoDB), set `MONGODB_URI` in `backend/.env`,
restart the backend. First start auto-syncs the 240 products, or run
`npm run seed` in `backend/`.

## Tests

```bash
cd backend && npm test   # catalog + security regression tests
cd ../frontend && npm run build
```

## Security notes

- **Roles are server-side only.** Register/demo login always create a
  *customer*; admin comes only from the env admin login, a DB user with
  `role: 'admin'`, or a Firebase `admin: true` custom claim. Every admin
  API route is behind `requireAuth + requireAdmin`; the admin page also
  refuses non-admin users, but the API is the real boundary.
- **Orders / IDOR:** there is no `GET /orders/:id`. Customers list only
  their own orders (`GET /orders/my`, filtered by their user id); the full
  order list and status changes are admin-only. Order prices and totals are
  recomputed on the server from the catalog — client-sent prices are ignored.
- **Validation:** all request bodies/queries are type-checked and
  length/range-limited on the server (also blocks NoSQL operator objects
  like `{"$gt":""}`); product creation uses a field whitelist; image
  uploads accept only WebP/JPEG/PNG data URLs under a size cap (no SVG),
  or plain http(s) URLs.
- **Rate limiting:** auth endpoints 10 attempts / 15 min / IP, feedback and
  writes limited too. This is in-memory (single instance) — on
  multi-instance/serverless hosting also enable the platform rate limit or
  a shared store, and set `TRUST_PROXY=1` behind a trusted proxy.
- **CORS:** exact origin allowlist from `CLIENT_URL` (comma-separated),
  no wildcard. API sends basic security headers; errors are generic.
- **Secrets:** `.env` files are git-ignored and must never be committed or
  pasted into chat/screenshots. Set a long random `JWT_SECRET` (32+ chars)
  and a strong unique `ADMIN_PASSWORD` in the hosting env. Rotate any key
  that was ever shared. `VITE_FIREBASE_*` web config is public by design —
  protect it with Firebase rules / API-key restrictions, not secrecy.
- **Known limits / next steps:** JWT is stored in `localStorage` (keep XSS
  surface at zero — no `dangerouslySetInnerHTML`/`innerHTML` sinks in the
  frontend; consider httpOnly cookies + CSRF tokens for a real launch), no
  password reset yet, no audit log, stock is checked but not decremented/
  reserved on order (confirm before dispatch), in-memory demo store and
  in-memory rate limiting are not for multi-instance production.

## Project structure

```
backend/src/{config,models,controllers,routes,middleware,utils,data}
backend/test/            # node:test suites (catalog + security)
frontend/src/{components,pages,context,services}
```

## Changelog

- **2026-12-31 — Tuhin's own designed logo image in header + footer:**
  the recreated inline SVG lockup is replaced by Tuhin's actual designed
  logo (`frontend/public/logo.png`, 2735×632). The binary PNG cannot go
  through the text-only push path and live `/logo.png` returned the SPA
  fallback HTML (the file was never in the repo), so the logo is embedded
  as an optimized base64 data URI in
  `frontend/src/components/logoData.js` (800px wide, palette-optimized,
  ~11 KB) and `Logo.jsx` renders it as an `<img>` in header and footer
  (fixed height, auto width, no clipping). Deploy check: live CSS asset
  hash matches a local build, so Vercel (root = `frontend`, Vite preset)
  is deploying pushes — earlier "not updating" was deploy delay plus the
  missing public logo files; no `vercel.json` added (a root one could
  break the working root-directory setup).
- **2026-12-31 — Live AI crash + invisible buttons + broken logo fix:**
  root causes found from the live API/CSS — live products carry `specs` as
  an object (rendering it crashed the AI section into the ErrorBoundary),
  `responsive.css` (imported after `styles.css`, missing locally) used
  undefined CSS variables (`--blue`/`--cyan`/…) making primary buttons
  transparent with white text, and `/logo.svg` returned the SPA fallback
  HTML. Fixes: product normalization (`specs` object → text, numeric
  price/stock/rating, string fields) for every API shape, AI pool merges
  live + fallback catalog so a sparse live catalog (22 products) still
  suggests a full build, CSS variables defined + solid primary/dark/ghost
  button backgrounds with winning specificity, inline SVG `Logo`
  component in header/footer (no file dependency), category tiles with
  icon + product count, product cards with reserved image area +
  placeholder + pinned buttons, AI form alignment grid, balanced footer
  columns, wide error box, mobile nav scroll row. Verified headless
  against the live-shaped API (proxied `/api`) with 9s wait on Home and
  PC Builder, desktop + mobile screenshots, no ErrorBoundary.
- **2026-12-31 — Full UI/UX overlap fix + original AI advisor restored +
  20-per-category catalog:** audited every page at 1440px and 390px
  (home, shop, product, cart/checkout, PC Builder, admin, logins, orders,
  wishlist, feedback) and fixed overlaps/displacement systematically —
  header grid with flush search button, compact mobile header (194px →
  114px) with scrollable nav, fluid product grids, cart rows that no longer
  force 482px width on phones, admin tables scrolling inside their panel,
  form labels aligned with inputs, sticky filter/checkout panels, clamped
  card text, broken-image alt guard. Restored the original (pre-30-Dec)
  AI PC advisor features: min/max budget, 8 use cases, details field,
  laptop alternatives, backend `POST /recommendations/pc` Gemini controller
  with catalog-preview fallback. Catalog verified at 20 products in each of
  12 categories (240 total, low→high spread); frontend fallback snapshot
  expanded from PC parts only to the full 240. Seed sync now inserts only
  when missing (`$setOnInsert`) so admin edits survive restarts.
- 2026-12-31: Crash fix — API product responses guarded (unexpected shape no longer blanks Home/PC Builder/Shop/Admin), ErrorBoundary around routes + AI PC Build section, header/footer logo switched to `public/logo.svg` (logo.png was not in the repo, so live showed a broken image), corrupted localStorage cart/wishlist no longer crashes the app.

### 2026-12-31 — AI PC Build Suggestion (prominent)
- New **AI PC Build Suggestion** section right under the Home hero and at
  the top of the PC Builder page, plus a 🤖 **AI PC Build** link in the
  header nav — it was hard to find before.
- Inputs: budget (BDT), purpose (Gaming / Office-Study / Video Editing /
  Programming) and an optional "monitor সহ" toggle. It picks a complete,
  compatibility-matched build (CPU socket ↔ motherboard ↔ DDR4/DDR5 RAM,
  storage, GPU, monitor) from the live catalog, weighted per purpose
  (gaming → GPU, editing → CPU/RAM/NVENC GPU, programming → CPU/RAM/SSD,
  office → iGPU, no wasted GPU), shows total vs budget, a Bangla
  "কেন এই build?" explanation, estimated wattage + recommended PSU
  (case/PSU are not in the catalog yet — noted in the UI).
- **Add All to Cart** adds every part; **Use in PC Builder** fills the
  builder slots with the suggestion. A default suggestion is shown
  immediately so the section is never empty.
- Backend offline: falls back to a saved catalog snapshot (real seeded
  names/prices) with a clear "দাম যাচাই করে নিন" note, so the feature
  always works. Buttons keep the solid high-contrast styles.

### 2026-12-31 — Button visibility fix, original logo, developer info
- Buttons: primary/dark buttons now have a solid brand-blue background under
  the gradient with white text (admin "Add Product" was white-on-light and
  invisible); secondary/ghost buttons are white with blue text and a visible
  border; disabled buttons stay clearly visible in a muted blue/grey instead
  of fading out. Tabs and link buttons got the same contrast pass, and
  secondary text was darkened for readability (one ocean-blue family).
- Header now shows the original TechShop BD logo (`frontend/public/logo.png`,
  name-based with the cart as the 'h' in Shop); also used as favicon and in
  the footer on a white chip.
- Footer developer info: Gazi Shaharabi Anwar Tuhin, AI Engineer, with
  Portfolio/GitHub/LinkedIn links (no phone) — one line on desktop, clean
  stack on mobile.
- Security note (unchanged, re-audited): admin APIs stay behind
  `requireAuth + requireAdmin`; no default admin password; set strong
  `ADMIN_PASSWORD` + long `JWT_SECRET` in hosting env and rotate any key
  ever shared. Product/card/cart images remain lazy-loaded.

### 2026-12-30 — Reel bundle: micro-interactions + performance (safe subset)
- Search: input expands on focus; live search debounced (400 ms) so typing
  does not fire a navigation per keystroke.
- Skeleton loaders with shimmer on Home, Shop, Orders, Product details and
  PC Builder, sized to the final layout (no blank page, no layout shift).
- Images: lazy-load + async decoding everywhere, reserved aspect-ratio boxes
  (card/details/cart), Unsplash images served right-sized as WebP
  (`imgUrl` helper; admin-uploaded data URLs untouched).
- Empty states with a next action on Shop (clear filters), Cart, Wishlist,
  Orders and Home featured.
- Button-to-progress + success check: checkout, login/register/Google/demo,
  feedback, review post, admin add-product show spinner/disabled while busy;
  Add to Cart flips to "✓ Added"; toast slides in with a check badge.
- Error shake on failed login/feedback/checkout validation; cart/result
  count number-pop; wishlist heart pop; category/admin tab pill transitions;
  product cards pop-in with a short stagger; admin KPI count-up and animated
  sales bars; admin delete now needs a second confirming click.
- Accessibility: `prefers-reduced-motion` disables stagger/shimmer/shake/pop;
  visible `:focus-visible` rings; aria-live toast, aria-busy on busy buttons.
- Skipped on purpose (would hurt this shop / free single-instance hosting):
  Redis, load balancer, circuit breaker, horizontal scaling, Brotli (host
  handles compression), CAPTCHA/bot friction, httpOnly-cookie auth rewrite,
  glitch/impact-shake/confetti/liquid-heart/magnetic/tilt on frequent
  shopping actions.
- This ZIP (`techshop-reel-bundle-2026-12-30.zip`) is cumulative: it contains
  every file from `techshop-security-readme-update.zip` and
  `techshop-products-upload-update.zip` (current source versions) plus the
  files above — it supersedes both older ZIPs. Push only this one.
- **Before pushing:** set a strong `ADMIN_PASSWORD` and long `JWT_SECRET`
  (plus `ADMIN_EMAIL`, exact `CLIENT_URL`) in the hosting env — the critical
  2026-12-29 admin-escalation fix is included and the old default admin
  password no longer works.

### 2026-12-29 — Security audit fixes + README rule
- **Critical:** demo login and register could mint an *admin* token when the
  email contained "admin" — both are now always customer-only.
- Removed the hard-coded fallback admin password and the demo admin
  credential shown on the admin login page; admin login is env-only with a
  generic error message.
- Removed the known JWT fallback secret (ephemeral secret + warning when
  `JWT_SECRET` is unset), pinned HS256, shortened token life to 1 day.
- Added rate limiting on auth/feedback/write endpoints, CORS origin
  allowlist, API security headers, generic error responses.
- Server-side validation everywhere (types/lengths/ranges, NoSQL-injection
  guard), product field whitelist, stricter image data-URL guard.
- Orders: server-recomputed prices/totals + stock check, validated status
  updates that also work in MongoDB mode; order IDOR surface confirmed
  closed (no by-id endpoint, ownership-filtered list, admin-only full list).
- Added `.gitignore` for `.env`/`node_modules`/`dist`, placeholder-only
  `.env.example`, security regression tests, and this README update
  (240 products, image upload, live link, setup, security notes).
- **Before deploying this update:** set a strong `ADMIN_PASSWORD` (and
  `ADMIN_EMAIL`, long `JWT_SECRET`, exact `CLIENT_URL`) in the hosting env
  and rotate any previously shared keys — the old default admin password
  no longer works.

### Earlier (v2)
- 240-product catalog (12 categories × 20) with slug sync on boot.
- Admin direct image upload (browser resize to WebP data URL).
- Separate customer/admin logins, admin dashboard tabs (overview, products,
  orders, reviews, feedback, add product), reviews + feedback pages.
- White + ocean-blue glassmorphism UI, Poppins font.
## Changelog — 2026-12-31 (admin search, manual discount, navy)
- Admin Offers: searchable product combobox over ALL products (name/brand/category, image+price rows, keyboard); selecting auto-fills title, subtitle, eyebrow brand/category, price, image, link, category/brand from the database product record (fallback catalog labelled in picker/note).
- Admin Products: search all products; manual discount % edit per product (PATCH /products/:id). Discount badge/old price show ONLY when admin set it manually (`discountManual`) — no auto/fake discount badges anywhere (cards, deals, brands, daily offers use manual offer discount only).
- Strong navy base: dark navy hero/footer with white text (white logo in footer), navy section tints, compact readable footer credit.
- AI toggles one compact row; GPU slot real graphics card only (never controller); backend-advisor PSU replaced if below recommended.
- Office exact-model images (incl. Panasonic KX-TS500 corded phone), no duplicates/wrong brand; cart thumbnail object-fit contain (full laptop visible).

## Changelog — 2026-12-31 (PC Builder extra stock items)
- PC Builder: "+ Add item" — add as many extra items as wished from stock via searchable product picker (all categories: keyboard/mouse/speaker/cooler/etc.), quantity stepper, remove; total + estimated wattage update live; Add Build to Cart includes extras with quantity.

## Changelog — 2026-12-31 (toggle pill, price 0, sliding rails)
- AI PC Build toggles are now true pill switches (button role=switch + track/knob spans, 44x24 track, knob vertically centred, liquid stretch on press) — no native checkbox square box.
- Price trailing "0" removed: non-manual old price normalises to null (not 0) and cards/details render old price only for manual admin discount.
- Top Tech Brands / Daily Offers rails slide every 2s (hover/focus/touch pause) even when item count equals the visible window on desktop (3 brands / 6 daily) via wrap-around duplicates, so the visible window always shifts.

- 2026-12-31: Role split — Admin sees Edit product (info/image/price/stock/discount) on cards/details, no cart/wish/compare; customer/guest keep cart/wish/compare. PS5/DualSense forced to Gadget category.

## Changelog — 2026-12-31 (admin add/remove from shop, stock auto-decrease)
- Admin in Shop: "➕ Add product" button (current category preset in the Add
  form). Product cards (shop/home/details) for Admin: ✏️ Edit + 🗑 Remove
  with two-step confirm (Confirm remove / Cancel); customer/guest keep
  cart/wish/compare. Admin Products table Remove works by slug too.
- Backend delete validated (admin-only route): accepts Mongo id or slug,
  rejects malformed ids (400) and unknown products (404, no fake success).
  Soft delete tombstone (`deleted` flag): seed sync and the frontend
  fallback catalog cannot resurrect a removed product — `GET /products`
  returns `deletedSlugs` and the catalog merge excludes them. Removing a
  catalog-only product creates a validated tombstone for that seed slug.
- Stock: sell/order auto-decreases stock server-side at order creation
  (atomic `stock >= qty` guard in DB mode, rollback on partial failure;
  `sold` rises too). Cancelling an order restores stock exactly once
  (`stockRestored` flag); un-cancelling re-reserves or fails honestly.
  Admin can also edit stock manually: inline Stock Set in Admin > Products
  table, or the Edit product form (PATCH /products/:id, validated 0–100000).

## Changelog — 2026-12-31 (demo admin login)
- Admin Login page shows a clearly labelled **Demo Admin** box with a
  **Fill demo info** button. Demo credentials (public, frontend-only):
  `demo.admin@techshop.bd` / `demo1234`.
- Demo Admin is a browser-only sandbox: no backend token is issued or sent,
  the dashboard shows sample orders/reviews/feedback plus the public catalog,
  and add/edit/remove/stock/discount/order-status changes apply only in that
  browser — nothing is saved to the live store. A Demo Admin banner stays
  visible in the dashboard and header.
- Real admin stays secure: real login still requires the env/DB admin
  account, and the backend explicitly rejects the public demo credential
  pair (regression-tested) so it can never mint a real admin token.

## Changelog — 2026-12-31 (continuous marquee rails)
- Top Tech Brands + Daily Offers now move **continuously and smoothly**
  (linear marquee animation, no step-by-step slide): the track holds two
  identical halves and loops at -50% with no visible jump; hovering (or
  keyboard focus / touch) pauses the movement, leaving resumes it.
  Speed is constant and readable (~6s per brand card, ~3.5s per daily
  product); reduced-motion users get a static, scrollable rail instead.
- Daily Offers stay specific products only (Admin-changeable, up to 20);
  Top Tech Brands stay most-sell based with the Sony PS5 card, unless the
  Admin customised them in Offers & Placement.

## Changelog — 2026-12-31 (hero slide image matching)
- Fixed the PS5 hero slide showing an Anker power-bank photo: hero image
  selection (`heroImageFor`) now matches the slide's product/category —
  PS5 slide uses the PlayStation 5 console product only, default slides
  are pinned to specific products (HP Victus laptop, Hikvision CCTV,
  MSI RTX 4060), other categories use pinned/brand-matched products and
  exclude PS5/controller/power-bank items unless the slide is about them.
  If no PS5 console is in the catalog, the slide shows a PS5 badge instead
  of a wrong product photo.
- PS5 console products get their exact console photo (Star Tech listing,
  load + visually verified) even if the live DB row carries a generic
  image; DualSense/accessories are excluded from that override.

## Changelog — 2026-12-31 (offers re-picked manually from catalog)
- All previously seeded offer products removed (hero HP Victus / Hikvision
  4MP / MSI RTX 4060, the old 18 Daily Offers, old Top Brands cards).
  New offers were added manually, one by one, by searching the
  database/catalog (same search as the Admin product picker), with every
  slug/price verified against the catalog and all picks in stock; no
  product repeats across hero/daily, discount stays manual-only (blank).
  - Hero (4): ASUS TUF Gaming A15 Ryzen 7 RTX 4060, Sony PS5 gaming,
    Hikvision 8MP 4K ColorVu, Sapphire Pulse RX 7600 (AI PC Build).
  - Daily Offers (18 specific products): Acer Aspire 5, MacBook Air M3,
    Intel i5-13400F, Colorful RTX 4060, Gigabyte B650 Aorus Elite AX,
    Corsair Vengeance 16GB DDR5, WD Black SN850X 1TB, Gigabyte M27Q,
    TP-Link Archer AX53, Dahua 8-camera CCTV package, Epson EcoTank
    L3250, HyperX Cloud III, Logitech G Pro X Superlight, JBL Flip 6,
    ZKTeco K40, Walton WUPS 1200VA UPS, Thermaltake Smart BM2 650W,
    Corsair 4000D Airflow.
  - Top Tech Brands: TP-Link, Sony PS5, ASUS, MSI, Gigabyte, Intel
    (most-sell based; Home still recomputes from units sold until the
    Admin customises the cards).
- Stored copies of the old seeded offers (backend or localStorage) are
  migrated out on load and replaced with the curated picks; genuine
  Admin-added/customised offers are kept (hero/daily topped up beside
  them, custom Top Brands untouched). Admin > Offers & Placement seeds
  the curated hero/brands/daily for editing and its reset button is now
  "Reset to curated picks". Home hero fallback now uses hero slides only.
