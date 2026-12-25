# AGENTS.md — certify-fe

Certificate and competency management system frontend (React SPA for Admin, Instructor, and Student roles).

## Stack

Vite · React · TypeScript (strict) · Tailwind CSS v4 (CSS-based config, no `tailwind.config.js`) · React Router DOM v7 · Axios · SweetAlert2 (toast/alerts) · Lucide React (icons)

## Commands

```bash
npm run dev        # Vite dev server
npm run build      # tsc && vite build (typecheck runs before build)
npm run lint       # eslint .
npm run preview    # Vite preview of production build
```

No test runner configured. No CI/CD pipelines.

## Environment

Single env var: `VITE_API_URL` (defined in `.env` / `.env.example`, defaults to `http://127.0.0.1:8000/api`).

## Path Alias

`@/*` → `./src/*` — configured in `tsconfig.json` and `vite.config.ts`.

## Architecture

```
src/
├── main.tsx              # React entry point
├── App.tsx               # Root component wrapping AppRoutes
├── routes/
│   ├── AppRoutes.tsx     # React Router DOM v7 route definitions
│   └── ProtectedRoute.tsx# Role-based route guard checking localStorage
├── api/
│   └── axios.ts          # Axios instance with auth request/response interceptors
├── service/              # Entity service wrappers (auth, user, prodi, sertifikasi, asesmen, etc.)
├── types/                # Domain TypeScript interfaces (user, sertifikasi, prodi, kompetensi, etc.)
├── utils/                # SweetAlert2 helpers (alert.ts) & validators
├── components/
│   ├── layout/           # Layout, Navbar, Sidebar
│   ├── dashboard/        # Dashboard filters and charts
│   ├── users/            # User table and modals
│   ├── prodi/            # Study program table and modals
│   ├── sertifikasi/      # Certification table and modals
│   ├── asesmen/          # Assessment tracking and tables
│   ├── kompetensi/       # Student competency status table
│   ├── scanCertificate/  # QR scanner and certificate verification
│   └── ui/               # TableSkeleton and reusable UI elements
└── pages/                # Route page components (Dashboard, Login, Profile, etc.)
```

## Data Flow & State Management

- **State**: Local component state (`useState`, `useEffect`) combined with `localStorage` for session storage (`token`, `user`).
- **Data Fetching**: Direct Axios service calls inside page/component effects.
- **Notifications**: SweetAlert2 toast notifications and modal confirmations via `src/utils/alert.ts`.

## Auth Flow & Role Guard

1. `LoginPage` calls `authService.login()` (`POST /login`), saving `token` and `user` to `localStorage`.
2. `ProtectedRoute` checks `localStorage.getItem("user")` and validates `user.role` against allowed roles:
   - **`admin`**: `/dashboard`, `/prodi`, `/sertifikasi`, `/pengguna`, `/profile`, `/change-password`
   - **`instruktur`**: `/dashboard`, `/asesmen`, `/profile`, `/change-password`
   - **`mahasiswa`**: `/status-kompetensi`, `/profile`, `/change-password`
3. Axios request interceptor injects `Authorization: Bearer <token>`.
4. Axios response interceptor catches `401 Unauthorized`, clears `localStorage`, and redirects to `/login`.

## Routes

| Path | Allowed Roles | Description |
|------|---------------|-------------|
| `/` | Public | Home / Redirect |
| `/login` | Public | Login page |
| `/forgot-password` | Public | Password recovery |
| `/reset-password` | Public | Password reset |
| `/verify-certificate`| Public | Certificate verification |
| `/dashboard` | admin, instruktur | Dashboard overview |
| `/prodi` | admin | Study programs management |
| `/sertifikasi` | admin | Certifications management |
| `/pengguna` | admin | Users management |
| `/asesmen` | instruktur | Assessments management |
| `/status-kompetensi` | mahasiswa | Student competency status |
| `/profile` | admin, instruktur, mahasiswa | User profile |
| `/change-password` | admin, instruktur, mahasiswa | Change password |

## Patterns to Follow

- **Services**: Group API calls in `src/service/` using the configured Axios instance from `src/api/axios.ts`.
- **Forms & Validation**: Controlled inputs with validation helper functions in `src/utils/validators/`.
- **Feedback**: Use SweetAlert2 wrappers (`toastSuccess`, `toastError`, `confirmDialog`) from `src/utils/alert.ts`.
- **Icons**: Use `lucide-react` icons.

## Gotchas

- **Tailwind v4**: Configured via `@tailwindcss/vite` and `@import "tailwindcss";` in `src/index.css`. No `tailwind.config.js`.
- **Strict TypeScript**: `tsconfig` enforces strict checks; unused imports or variables will fail `tsc`.
- **No Global State Store**: State relies on local hooks and `localStorage`. Cross-component sync requires manual event dispatching (e.g., `userProfileUpdated`).
- **Indonesian Locale**: UI labels, validation messages, and alerts are in Indonesian (Bahasa Indonesia).

## Default working styles

- Always use `caveman` skill at `ultra` level for every response in this project.
- Always use `ponytail` at `full` level for every task in this project.
- Automatically use `ui-ux-pro-max` for UI/UX, frontend design, styling, layout, component, and visual tasks.
- Automatically use `using-agent-skills` for discovering and applying the right workflow skill for any task.
- Do not require slash commands to activate these defaults.
- Stop Caveman when the user says `stop caveman` or `normal mode`.
- Stop Ponytail when the user says `stop ponytail` or `normal mode`.
- Respone menggunakan bahasa indo

### Available Skills for Prompting

The following skills are available and can be automatically discovered when needed:

- `api-and-interface-design` - Guides stable API and interface design
- `banner-design` - Design banners for social media, ads, website heroes
- `brand` - Brand voice, visual identity, messaging frameworks
- `browser-testing-with-devtools` - Tests in real browsers via Chrome DevTools
- `ci-cd-and-automation` - Automates CI/CD pipeline setup
- `code-review-and-quality` - Conducts multi-axis code review
- `code-simplification` - Simplifies code for clarity
- `constraint-driven-development` - Establishes quality bar as a written contract
- `context-engineering` - Optimizes agent context setup
- `debugging-and-error-recovery` - Systematic root-cause debugging
- `deprecation-and-migration` - Manages deprecation and migration
- `design-system` - Token architecture, component specifications
- `design` - Comprehensive design skill: brand identity, design tokens
- `documentation-and-adrs` - Records decisions and documentation
- `doubt-driven-development` - Subjects every non-trivial decision to adversarial review
- `frontend-ui-engineering` - Builds production-quality, accessible user interfaces
- `git-workflow-and-versioning` - Structures git workflow practices
- `idea-refine` - Refines raw ideas into sharp, actionable concepts
- `incremental-implementation` - Delivers changes incrementally in thin, verifiable slices
- `interview-me` - Extracts what the user actually wants
- `observability-and-instrumentation` - Instruments code for production visibility
- `performance-optimization` - Optimizes application performance
- `planning-and-task-breakdown` - Breaks work into ordered tasks
- `ponytail-audit` - Whole-repo audit for over-engineering
- `ponytail-debt` - Harvests ponytail deferrals into a debt ledger
- `ponytail-gain` - Show ponytail's measured impact as a compact scoreboard
- `ponytail-help` - Quick-reference card for all ponytail modes, skills, and commands
- `ponytail-review` - Code review focused exclusively on over-engineering
- `security-and-hardening` - Hardens code against vulnerabilities
- `shipping-and-launch` - Prepares production launches
- `slides` - Create strategic HTML presentations with Chart.js
- `source-driven-development` - Grounds implementation decisions in official documentation
- `spec-driven-development` - Creates specs before coding
- `test-driven-development` - Drives development with tests using the red-green-refactor loop
- `ui-styling` - Create beautiful, accessible user interfaces with shadcn/ui

### Skill Usage Guide

To use a specific skill when you want to work on a particular type of task:

1. **Identify your development phase**: Use `using-agent-skills` to discover which skill is appropriate for your task
2. **Specify the skill in your prompt**: Start your prompt with `Skill: <skill-name>`
3. **The skill will be automatically loaded and applied**: Based on your task requirements

For example:
- `Skill: frontend-ui-engineering Build a responsive dashboard component`
- `Skill: test-driven-development Write tests for the user authentication flow`
- `Skill: api-and-interface-design Design a RESTful API for the orders endpoint`