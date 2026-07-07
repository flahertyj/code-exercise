# Movie Interview — live coding exercise (monorepo)

This repository is the **shared starter** for a **live, peer** technical interview. It contains:

- **`apps/web`** — React + Vite + TypeScript SPA that authenticates against the public Movies API: **basic list** from `GET /movies`, **full detail** when you open a movie (modal) via `GET /movies/{id}`, plus simple pagination.
- **`apps/bff`** — minimal **Backend-for-Frontend** (Hono + Node). `GET /health` works; `GET /api/movies/:id` **proxies** upstream movie detail.
- **`packages/shared`** — Zod schema + types for a normalized **movie detail** DTO, shared between the BFF and the web app.

## Prerequisites

- **Node.js** 20.19.0 or newer

## Quick start

From the repository root:

```bash
npm install
cp env.template apps/web/.env
cp env.template apps/bff/.env
npm run dev
```

- Web: [http://localhost:5173](http://localhost:5173)
- BFF: [http://localhost:3001/health](http://localhost:3001/health)

Other root scripts:

| Script        | Description                                      |
| ------------- | ------------------------------------------------ |
| `npm run dev` | Run web + BFF together (concurrently)            |
| `npm run build` | Production build (shared → BFF → web)          |
| `npm run test:run` | Unit tests in all workspaces                |
| `npm run lint`   | ESLint in all workspaces                      |

## Documentation

| Document | Audience |
| -------- | -------- |
| [docs/CANDIDATE.md](docs/CANDIDATE.md) | Candidates — setup, expectations, AI policy |

> **Interviewers / calibration:** runbook, rubric, stakeholder-style tickets,
> and reference implementations live in the **separate** `code-exercise-docs`
> repository (not distributed to candidates).

## Workspace layout

```
apps/web/          # Vite React app
apps/bff/          # Hono BFF
packages/shared/   # Zod + shared types
docs/              # Candidate-facing docs (CANDIDATE.md)
```

## Movies API

The UI talks to the same **Movies API** used in previous async exercises: `GET /auth/token`, `GET /movies`, `GET /movies/{id}`, `GET /genres/movies`. Configure the base URL via `VITE_MOVIES_API_BASE_URL` (web) and `MOVIES_API_BASE_URL` (BFF).

## License

Private / internal hiring use unless you explicitly publish otherwise.
