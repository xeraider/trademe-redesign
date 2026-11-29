# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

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
