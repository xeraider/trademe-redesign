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
