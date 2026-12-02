# TechShop BD — Real-world Tech E-commerce (like Star Tech / Ryans)

Full-stack shop for Bangladesh: laptops, PC Builder, CCTV, routers, printers, gadgets and office/factory IT.

## Stack
- **Frontend:** React + Vite, React Router, Context (cart/wishlist/compare), Firebase Authentication (Email/Password + Google)
- **Backend:** Node.js + Express, organised `config / models / controllers / routes / middleware / utils / data`
- **Database:** MongoDB + Mongoose (Product, User, Order models). If MongoDB is not running, backend automatically uses an in-memory demo store so the site still runs instantly.
- **Auth:** Firebase ID token verified by Firebase Admin when configured; otherwise demo JWT / backend register-login works out of the box. **No secrets are hard-coded — everything is in `.env`.**

## Features
Home with offers & categories, product search/filter/sort/price-range, product details with EMI + specs and product reviews, cart, wishlist, compare (max 3), checkout with Cash on Delivery and clearly marked coming-soon bKash/MFS/card options, order history, customer feedback, **PC Builder** with manual component selection, Gemini AI recommendations from in-stock products, live total and wattage/PSU estimate, Admin dashboard (sales/inventory stats, products, orders, reviews and feedback), responsive UI.

## Run on your Mac
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cd backend && npm install && npm run dev   # http://localhost:5000/api/health
cd ../frontend && npm install && npm run dev  # http://localhost:5173
```
The backend reads `backend/.env`; Vite reads `frontend/.env`. The root `.env.example` is a combined reference only. Open http://localhost:5173 — products load from the backend (20 seeded products).

### Demo login (no setup needed)
Use the Login page's **Use demo customer account** or **Use demo admin account** button. Demo customer sessions can browse the store and see a sample order; demo admin opens a sample dashboard with the public catalog. Both are read-only and cannot place orders, submit reviews, see private customer/order data, or change products. Production demo login requires `JWT_SECRET` to be configured.

### Configure an admin account
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` to enable the dedicated admin login in production. The same verified `ADMIN_EMAIL` can use Google sign-in from the Admin tab. Alternatively, a verified Firebase account with the `admin` custom claim is accepted. Never use demo credentials in production.

### Enable Gemini PC recommendations
Create a Gemini API key in Google AI Studio and set `GEMINI_API_KEY` in `backend/.env` (optionally set `GEMINI_MODEL`; the default is `gemini-3.5-flash`). The key stays on the backend; Gemini recommendations are validated against current in-stock catalog products and the entered budget. Without a key, the PC Builder returns a clearly labeled catalog-based preview when a compatible in-budget build exists. Restrict the key to the Gemini API.

### Enable Firebase Auth (your own project)
1. Firebase Console → create project → Authentication → enable Email/Password and Google.
2. Project settings → copy web config into `frontend/.env` as `VITE_FIREBASE_*`.
3. Generate a service-account key and put `FIREBASE_PROJECT_ID / FIREBASE_CLIENT_EMAIL / FIREBASE_PRIVATE_KEY` in the backend environment for customer token verification and admin Google sign-in. Set a strong `JWT_SECRET` too. Never share/commit real keys publicly or put the service-account key in the frontend.
4. Add the local hostname (`localhost`, and `127.0.0.1` if you use it) and deployed hostname to Firebase Console → Authentication → Settings → Authorized domains.

### Enable real MongoDB
Install/start MongoDB locally or use MongoDB Atlas, set `MONGODB_URI` in `backend/.env`, restart backend. First start auto-seeds 20 products. Or run `npm run seed` in backend.

## Deploy the full app on Vercel
The frontend and API are deployed from one Vercel project. In Vercel Project Settings, set **Root Directory** to the repository root (`.`), then redeploy. The root `vercel.json` installs both apps, builds the Vite frontend, routes `/api/*` to the Express function, and sends frontend routes to the SPA.

Set these variables in the Vercel project's Production environment (and Preview if needed):
- `MONGODB_URI` — MongoDB Atlas connection string; required for persistent users, products, and orders.
- `JWT_SECRET` — a long, random secret for backend-issued tokens.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `ADMIN_NAME` — production admin login.
- `GEMINI_API_KEY` — enables Gemini-generated PC and laptop recommendations; without it, compatible catalog-preview recommendations are used.
- `VITE_API_URL=/api` and all `VITE_FIREBASE_*` values — frontend build-time settings.
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` — required for the backend to verify Firebase customer tokens.

In Firebase Console, open **Authentication → Settings → Authorized domains** and add the deployed hostname (for example, `techshop-psi-wine.vercel.app`). Add each preview hostname too if you use Firebase sign-in there. These are Firebase project settings and cannot be changed by this code.

## Project structure
```
backend/src/{config,models,controllers,routes,middleware,utils,data}
frontend/src/{components,pages,context,services,hooks}
```
The root `Media/` directory contains the TechShop logo variants and is exposed as Vite's public asset directory.
# techshop
