# Trade Me Redesign

A full-stack redesign of Trade Me's Marketplace experience, built around the **Home & Living** category. It's a React single-page app backed by an Express + MongoDB API, with accounts, simulated auctions, watchlists and side-by-side listing comparisons.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?logo=mongodb&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-npm-339933?logo=node.js&logoColor=white)

> This is an educational project built for Mission Ready. It is not affiliated with or endorsed by Trade Me. All bids, purchases and offers are simulated, so no real payments are made.

---

## Table of contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Running tests](#running-tests)
- [API reference](#api-reference)
- [Project structure](#project-structure)
- [Contributing](#contributing)
- [Team](#team)
- [Troubleshooting](#troubleshooting)

---

## Screenshots

| Home | Home & Living |
| --- | --- |
| [![Home page](docs/designs/home/screencapture-trademe-redesign.png)](docs/designs/home/screencapture-trademe-redesign.png) | [![Home & Living page](docs/designs/home-living/screencapture-trademe-redesign-home-and-living.png)](docs/designs/home-living/screencapture-trademe-redesign-home-and-living.png) |
| **Listings** | **Comparisons** |
| [![Listings page](docs/designs/listings/screencapture-trademe-redesign-listings.png)](docs/designs/listings/screencapture-trademe-redesign-listings.png) | [![Comparisons page](docs/designs/comparisons/screencapture-trademe-redesign-comparisons.png)](docs/designs/comparisons/screencapture-trademe-redesign-comparisons.png) |

<sub>Click an image to view it full size.</sub>

---

## Features

- **Home page**: an intro section and the popular auctions.
- **Marketplace and Home & Living**: a category landing page with search, search suggestions and category overlays.
- **Listings**: a browse page, plus a detail page with a photo viewer, a live auction countdown and similar listings.
- **Bidding, Buy Now and Make an Offer**: simulated transactions that use MongoDB transactions to keep things consistent when users act at the same time.
- **Watchlist**: add and remove listings, and see them all on the watchlist page.
- **Compare**: add listings to a compare tray and view them side by side at `/comparisons`.
- **Accounts**: register, log in and log out, with password hashing (`bcryptjs`) and sessions stored in MongoDB (`express-session` + `connect-mongo`).
- **Responsive design**: mobile layouts, including a bottom-sheet login on listing and comparison pages.

---

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, React Router 7, Vite 8, CSS Modules, shared design tokens |
| Backend | Node.js, Express 5, Mongoose 9, express-session, connect-mongo, bcryptjs |
| Database | MongoDB (replica set needed for transactions) |
| Tooling | Oxlint, Husky (pre-commit lint), concurrently, `node:test` |

---

## Getting started

### Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) and npm
- [MongoDB Community Server](https://www.mongodb.com/try/download/community), **running as a replica set** (bidding and purchasing use transactions)
- [MongoDB Compass](https://www.mongodb.com/products/compass) (optional, for browsing data)

### 1. Clone the repository

```bash
git clone https://github.com/xeraider/trademe-redesign.git
cd trademe-redesign
```

If you have already cloned it, update to the latest `main`:

```bash
git switch main
git pull origin main
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file:

```bash
cp .env.example .env        # macOS / Linux
copy .env.example .env      # Windows
```

| Variable | Description | Default |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string (point it at your replica set) | `mongodb://127.0.0.1:27017/trademe` |
| `PORT` | Port for the Express API | `5000` |
| `SESSION_SECRET` | Secret used to sign session cookies. **Required**: use a long random value | none |
| `TEST_USER_PASSWORD` | Password for the seeded test account | `TradeMeDevOnly123!` |

`.env` is gitignored. Never commit it.

### 4. Seed the database

```bash
npm run seed
```

This adds the sample listings and a test account. Running it again resets the sample listings and the test account password.

### 5. Start the app

```bash
npm run dev:all
```

This starts the Vite frontend and the Express API together. Vite proxies `/api/*` requests to the API.

| Service | URL |
| --- | --- |
| Application | http://localhost:5173 |
| API | http://localhost:5000 |
| Health check | http://localhost:5173/api/health |

The health check should return `{ "ok": true, "db": "connected" }`.

Press `Ctrl + C` to stop.

### Test account

| Email | Password |
| --- | --- |
| `test.user@example.com` | `TradeMeDevOnly123!` |

This account is for development only. You can also register a new account in the app.

---

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server (frontend only) |
| `npm run server` | Start the Express API |
| `npm run dev:all` | Start the frontend and the API together |
| `npm run seed` | Seed MongoDB with sample listings and the test account |
| `npm run build` | Build the frontend for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Lint the project with Oxlint (also runs as a pre-commit hook) |

---

## Running tests

Tests use Node's built-in test runner and live in `server/tests/`.

**Unit tests** (no database needed):

```bash
node --test server/tests/*.test.js
```

**Integration tests** (`*.integration.js`, `bid.concurrent.js`) need a MongoDB replica set named `rs0` on port `27018`:

```bash
node --test server/tests/*.integration.js
node --test server/tests/bid.concurrent.js
```

---

## API reference

All endpoints are prefixed with `/api`. 🔒 = requires a logged-in session.

### General

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | API and database status |

### Auth: `/api/auth`

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Log in |
| POST | `/auth/logout` | Log out and clear the session |
| GET | `/auth/me` 🔒 | Current user |

### Listings: `/api/listings`

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/listings` | All listings, newest first |
| GET | `/listings/popular` | Popular auctions |
| GET | `/listings/watchlist` 🔒 | The current user's watchlist |
| GET | `/listings/:id` | A single listing |
| GET | `/listings/:id/similar` | Listings similar to this one |
| POST | `/listings/:id/bids` 🔒 | Place a bid |
| POST | `/listings/:id/buy` 🔒 | Buy Now |
| POST | `/listings/:id/offers` 🔒 | Make an offer |
| PUT | `/listings/:id/watchlist` 🔒 | Add to the watchlist |
| DELETE | `/listings/:id/watchlist` 🔒 | Remove from the watchlist |

### Compare: `/api/compare`

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/compare?ids=a,b,c` | Listings to compare, in the order requested |
| GET | `/compare/similar?ids=a,b,c` | Open listings in the same categories |

### Home & Living: `/api/home-living`

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/home-living/featured` | Featured Home & Living listings |

Each feature router also has a `/ping` endpoint (e.g. `/api/listings/ping`) that returns `{ "ok": true, "feature": "..." }`.

---

## Project structure

```
trademe-redesign/
├── docs/designs/          # Figma design exports and the component CSS reference
├── public/assets/         # Static images and icons
├── server/
│   ├── index.js           # Express app: middleware, sessions, router mounting
│   ├── db.js              # Shared Mongoose connection
│   ├── seed.js            # Database seed script
│   ├── data/              # Seed data
│   ├── middleware/        # requireAuth
│   ├── models/            # Mongoose models (Listing, User, Bid, Offer, Purchase, Watchlist)
│   ├── routes/            # One router per feature (auth, listings, compare, homeLiving)
│   ├── services/          # Business logic (bids, offers, purchases, watchlist, auctions)
│   └── tests/             # Unit and integration tests
├── src/
│   ├── pages/             # Route-level pages
│   ├── components/        # Reusable UI components, grouped by feature
│   ├── contexts/          # React contexts (auth, compare)
│   ├── hooks/             # Custom hooks
│   ├── services/          # Frontend API clients
│   ├── styles/            # CSS Modules and tokens.css
│   ├── App.jsx            # Routes and providers
│   └── main.jsx           # Entry point
├── .env.example
├── vite.config.js
└── package.json
```

---

## Contributing

### Workflow

1. Create a feature branch from `main` (e.g. `feature/MyFeature`).
2. Make your changes. The Husky pre-commit hook runs `npm run lint`.
3. Open a pull request into `main`.

### Backend conventions

- **One file per feature.** Put your routes in your own file under `server/routes/`. If you need helper files, give them your feature's prefix.
- **Only touch `server/index.js` to mount a router.** One `app.use(...)` line per feature, and nothing else.
- **Shared models change only through an agreed PR.** Models used by more than one feature (e.g. `Listing`) need team sign-off before merging. See [`server/models/README.md`](server/models/README.md).

### Design tokens

`src/styles/tokens.css` holds the shared design tokens as CSS variables on `:root`: colours, status colours, radius, spacing, typography and shadows. It's imported once in `src/main.jsx`. The token names match the Figma export ([`docs/designs/trademe-components-v2.css`](docs/designs/trademe-components-v2.css)).

```css
.button {
  color: var(--color-surface);
  background: var(--color-primary);
  border-radius: var(--radius-pill);
  padding: var(--space-12) var(--space-20);
  font-family: var(--font-body);
  font-weight: var(--weight-semibold);
}
```

- **Use tokens instead of hard-coded values** for hex colours, and for sizes and spacing where a token exists.
- **Add new tokens via PR.** Don't define one-off variables in component files.

---

## Team

| Member | Feature | Backend route |
| --- | --- | --- |
| Dan | Home & Living, search, overlays | `/api/home-living` |
| Sanzhar | Listings | `/api/listings` |
| Janitha | Comparisons | `/api/compare` |
| Tim | Homepage & login | `/api/auth` |

---

## Troubleshooting

- **The API won't start**: check that `.env` exists and that `SESSION_SECRET` is set.
- **The database is disconnected**: make sure MongoDB is running and `MONGODB_URI` is correct, then check `/api/health`.
- **Bidding or purchasing fails**: MongoDB must be running as a **replica set** for transactions to work.
- **Missing modules**: run `npm install` again.
- Check the terminal output for frontend or backend errors.
