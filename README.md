# TechShop BD — Real-world Tech E-commerce (like Star Tech / Ryans)

Full-stack shop for Bangladesh: laptops, PC Builder, CCTV, routers, printers, gadgets and office/factory IT.

## Stack
- **Frontend:** React + Vite, React Router, Context (cart/wishlist/compare), Firebase Authentication (Email/Password + Google)
- **Backend:** Node.js + Express, organised `config / models / controllers / routes / middleware / utils / data`
- **Database:** MongoDB + Mongoose (Product, User, Order models). If MongoDB is not running, backend automatically uses an in-memory demo store so the site still runs instantly.
- **Auth:** Firebase ID token verified by Firebase Admin when configured; otherwise demo JWT / backend register-login works out of the box. **No secrets are hard-coded — everything is in `.env`.**

## Features
Home with offers & categories, product search/filter/sort/price-range, product details with EMI + specs, cart, wishlist, compare (max 3), checkout (COD / bKash / Card-EMI), order history, **PC Builder** with live total + wattage/PSU estimate, Admin dashboard (stats, add product, orders), responsive UI.

## Run on your Mac
```bash
cd techshop-bd/backend && cp .env.example .env && npm install && npm run dev   # http://localhost:5000/api/health
cd ../frontend && cp .env.example .env && npm install && npm run dev          # http://localhost:5173
```
Open http://localhost:5173 — products load from the backend (20 seeded products).

### Demo login (no setup needed)
Login page → **Demo Customer Login** or **Demo Admin Login** (admin unlocks /admin).

### Enable Firebase Auth (your own project)
1. Firebase Console → create project → Authentication → enable Email/Password and Google.
2. Project settings → copy web config into `frontend/.env` as `VITE_FIREBASE_*`.
3. (Optional, for server verification) Generate a service-account key and put `FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY` in `backend/.env`. Never share/commit real keys publicly.

### Enable real MongoDB
Install/start MongoDB locally or use MongoDB Atlas, set `MONGODB_URI` in `backend/.env`, restart backend. First start auto-seeds 20 products. Or run `npm run seed` in backend.

## Project structure
```
backend/src/{config,models,controllers,routes,middleware,utils,data}
frontend/src/{components,pages,context,services,hooks}
```
# techshop
