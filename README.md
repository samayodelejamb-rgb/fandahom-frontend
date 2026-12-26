# Fandahom Frontend

Real estate marketplace web application for browsing, searching, listing, and mapping properties for sale and rent across Nigeria. Built with React 19, Vite, React Router, Leaflet (`react-leaflet`), and Lucide icons.

## Scripts

```bash
npm run dev       # Start local Vite dev server
npm run build     # Build production assets into dist/
npm run lint      # Run ESLint across src/
npm run preview   # Preview the production dist/ build locally
```

## API & Mock Configuration

Set `VITE_API_URL` in `.env.local` (see `.env.example`):

- `VITE_API_URL=/api` — routes browser requests through `/api/*`:
  - In development, `vite.config.js` proxies `/api/*` to `https://api-test-v1.fandahom.com`.
  - On Netlify, `netlify/edge-functions/api-proxy.js` proxies `/api/*` to the backend and `netlify.toml` serves the SPA fallback (`/* -> /index.html`).
- Empty `VITE_API_URL` — enables the in-browser Mock Service Worker (`src/mocks/msw/`) for offline UI testing.
