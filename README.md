## UX Team Handover – Running the Application

### Prerequisites

Ensure the following are installed:

- Git
- Node.js and npm
- MongoDB Community Server
- MongoDB Compass (optional, for viewing database records)

MongoDB must be running before starting the application.
A replica set is required for bidding and purchasing functionality.

### 1. Clone or update the repository

If you have not already cloned the repository:

```bash
git clone https://github.com/xeraider/trademe-redesign.git
cd trademe-redesign
```

If you already have the repository:

```bash
git switch main
git pull origin main
```

### 2. Install dependencies

From the project root, run:

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root with the following:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/trademe
SESSION_SECRET=trademe-local-development-secret
PORT=5000
```

If using a MongoDB replica set, update `MONGODB_URI` to
match your replica set configuration.

Do not commit the `.env` file to GitHub.

### 4. Seed the database

Populate the database with sample listings and a test account:

```bash
npm run seed
```

Note: Running this command again may reset existing sample
listing data and the test account password.

### 5. Start the application

```bash
npm run dev:all
```

This starts both the React frontend and Express backend.

| Service | URL |
| --- | --- |
| Application | http://localhost:5173 |
| Backend | http://localhost:5000 |
| Database health check | http://localhost:5173/api/health |

### 6. Test account

A development test account is created during database seeding.

- Email: `test.user@example.com`
- Default password: `TradeMeDevOnly123!`

Alternatively, you can register a new account through the
application.

All bids, purchases and offers are simulated. No real
payments or financial transactions take place.

### 7. Stopping the application

Press `Ctrl + C` in the terminal.

### Troubleshooting

- Ensure MongoDB is running.
- Ensure the `.env` file is correctly configured.
- Ensure dependencies have been installed.
- Check the terminal for frontend or backend errors.
- Visit the database health check URL to confirm connectivity.
- If bidding or purchasing fails, verify that MongoDB is
  running as a replica set.

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Backend

A shared Express 5 + MongoDB (Mongoose) API lives in `server/`. In development, Vite proxies `/api/*` to it, so the frontend can call `fetch('/api/...')` directly.

### Folder layout

```
server/
  index.js          # creates the app, connects the DB, mounts routers (ONLY place routers are mounted)
  db.js             # single shared mongoose connection (reads MONGODB_URI from .env)
  seed.js           # seed script (placeholder)
  models/           # shared Mongoose models: see models/README.md
  routes/
    homeLiving.js   # /api/home-living
    listings.js     # /api/listings
    compare.js      # /api/compare
    auth.js         # /api/auth
```

### Who owns what

| File | Owner | Feature | Mounted at |
| --- | --- | --- | --- |
| `server/routes/homeLiving.js` | Dan | Home & living, search, overlays | `/api/home-living` |
| `server/routes/listings.js` | Sanzhar | Listings | `/api/listings` |
| `server/routes/compare.js` | Janitha | Comparisons | `/api/compare` |
| `server/routes/auth.js` | Tim | Homepage & login | `/api/auth` |

### Running it

1. Install and start MongoDB locally (or use an Atlas connection string).
2. Copy the env file: `cp .env.example .env` (Windows: `copy .env.example .env`). `.env` is gitignored, so never commit it.
3. `npm install`
4. Start everything:
   - `npm run dev:all`: Vite (http://localhost:5173) + API (http://localhost:5000) together
   - `npm run server`: API only, restarts on file changes
   - `npm run seed`: run the seed script

Check that it's working: http://localhost:5173/api/health should return `{ "ok": true, "db": "connected" }`, and each `/api/<feature>/ping` should return `{ "ok": true, "feature": "..." }`.

### Rules

- **One file per feature.** Put your routes in your own file under `server/routes/`. Add helper files with your feature's prefix if you need them.
- **Only touch `server/index.js` to mount a router.** One `app.use(...)` line per feature, and nothing else goes in there.
- **Shared models change only through an agreed PR.** Changes to models used by more than one feature (e.g. `Listing`) need a PR the team has agreed on before merging.
## Design tokens

`src/styles/tokens.css` holds the team's shared design tokens as CSS variables on `:root`: brand and neutral colours, status colours, radius, spacing, typography and shadows. It's imported once in `src/main.jsx`, so every component and CSS module can use the tokens. Inter and Roboto load from Google Fonts in `index.html`.

The token names match the Figma export (`trademe-components-v2.css`), so the design CSS and our code use the same names.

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

### Rules

- **Use tokens instead of hard-coded hex values** (and instead of raw sizes and spacing where a token exists).
- **Add new tokens via PR so everyone stays consistent.** Don't define one-off variables in component files.
