# certify - fe

Certificate and competency management system frontend — a React SPA for Admin, Instructor, and Student roles.

Backend API: [certify-be](https://github.com/mhmdarfiansyahp/certify-be)

## Stack

Vite · React · TypeScript (strict) · Tailwind CSS v4 · React Router DOM v7 · Axios · SweetAlert2 · Lucide / React Icons

## Getting Started

```bash
npm install
cp .env.example .env   # set VITE_API_URL to your backend
npm run dev             # http://localhost:5173
```

### Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://127.0.0.1:8000/api` | Base URL the Axios client sends requests to |
| `VITE_BASE_URL` | — | Reserved, currently unused |

## Scripts

```bash
npm run dev        # Vite dev server
npm run build      # tsc -b && vite build (typecheck before bundling)
npm run lint       # eslint .
npm run preview    # preview the production build locally
```

No test runner or CI pipeline is configured.

## Project Structure

```
src/
├── main.tsx               # React entry point
├── App.tsx                # Root component wrapping AppRoutes
├── routes/
│   ├── AppRoutes.tsx      # Route definitions
│   └── ProtectedRoute.tsx # Role-based route guard (reads localStorage)
├── api/axios.ts           # Axios instance: auth header injection, 401 handling
├── service/               # One file per entity: auth, user, prodi, sertifikasi, asesmen...
├── types/                 # Domain TypeScript interfaces
├── utils/                 # SweetAlert2 helpers (alert.ts) and validators/
├── components/            # UI grouped by feature (users, prodi, sertifikasi, asesmen, kompetensi, scanCertificate, layout, ui)
└── pages/                 # Route-level page components
```

Path alias: `@/*` → `./src/*` (see `tsconfig.json`, `vite.config.ts`).

## Auth & Roles

1. `LoginPage` calls `POST /login`, storing `token` and `user` in `localStorage`.
2. `ProtectedRoute` reads `localStorage.user.role` and allows/redirects per route:
   - **admin** — `/dashboard`, `/prodi`, `/sertifikasi`, `/pengguna`, `/profile`, `/change-password`
   - **instruktur** — `/dashboard`, `/asesmen`, `/profile`, `/change-password`
   - **mahasiswa** — `/status-kompetensi`, `/profile`, `/change-password`
3. The Axios request interceptor attaches `Authorization: Bearer <token>`.
4. The response interceptor clears `localStorage` and redirects to `/login` on `401`.

## Deployment

```bash
npm run build     # outputs static assets to dist/
npm run preview   # sanity-check the build locally
```

`dist/` is a static bundle — serve it with any static host or web server, and point `VITE_API_URL` (set at build time) at the production API.

## Notes

- Tailwind v4 is configured via `@tailwindcss/vite` and `@import "tailwindcss";` in `src/index.css`; there is no `tailwind.config.js`.
- No global state store — state lives in local hooks and `localStorage`; cross-component sync uses manual events (e.g. `userProfileUpdated`).

See `AGENTS.md` for conventions agents (and contributors) should follow when working in this codebase.
