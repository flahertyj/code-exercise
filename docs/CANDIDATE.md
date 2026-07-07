# Candidate guide — Movie API live interview

Welcome. This document explains how to run the project, what we care about, and how we use this session.

## What you will do

You will work **live** with one or more interviewers on this monorepo. We use the same **Movies API** as in our previous take-home: token login, **search + pagination** on the list endpoint, and **per-movie details** loaded when you open a title (not pre-fetched for every row).

The repo is a **starter**: the web app runs end-to-end against the API; a small **BFF** (backend-for-frontend) exposes `GET /health` and a **proxy** for `GET /api/movies/:id` (upstream JSON — your interviewer may ask you to harden it, e.g. with shared Zod types).

## What you will be asked

Your interviewer will share **one** (occasionally two) stakeholder-style
ticket(s) at the start of the session and ask you to make incremental progress
on it. The tickets are written in **stakeholder voice** — reproducible steps
and expected behaviour, **no implementation hints** — so it is completely fair
(and encouraged) to ask clarifying questions before you start coding.

A few things worth knowing up front:

- The tickets are intentionally **not all the same size**. Each one has a
  difficulty and time-budget badge at the top so you can pace yourself.
- Some prompts are **discussion / architecture** tasks (documentation,
  observability, contracts) rather than coding changes; your interviewer may
  reach for those late in the session or for senior / architect lanes.
- Some tickets describe the **same underlying behaviour** from different
  angles (for example, list vs detail). Your interviewer will tell you which
  symptom to focus on — you do not need to "fix everything."
- A short, **junior-friendly warm-up ticket** may be offered if you would like
  to get comfortable in the codebase before tackling something deeper.

For where to look in the code itself, see
[apps/web/src/README.md](../apps/web/src/README.md).

## Prerequisites

- **Node.js** 20.19.0 or newer (use `nvm` or similar if needed)
- A modern browser and stable internet (the Movies API is hosted on AWS)

## Setup

From the **repository root**:

```bash
npm install
cp env.template apps/web/.env
cp env.template apps/bff/.env
```

Edit both `.env` files if your interviewer gives you a different API base URL.

### Run the stack

```bash
npm run dev
```

- **Web app:** [http://localhost:5173](http://localhost:5173) — sign in with any username/password (the API issues a token).
- **BFF health:** [http://localhost:3001/health](http://localhost:3001/health) — should return `{ "ok": true }`.

To run packages separately:

```bash
npm run dev -w @movie-interview/web
npm run dev -w @movie-interview/bff
```

### Tests and lint

```bash
npm run test:run
npm run lint
```

## Environment variables

| Variable | Where | Purpose |
| -------- | ----- | ------- |
| `VITE_MOVIES_API_BASE_URL` | `apps/web/.env` | Base URL for the Movies API (required for the web app). |
| `VITE_BFF_BASE_URL` | `apps/web/.env` | Base URL for the BFF (default `http://localhost:3001`). Used when you wire the web app to `GET /api/movies/:id`. |
| `MOVIES_API_BASE_URL` | `apps/bff/.env` | Same Movies API base URL for server-side calls from the BFF. |
| `PORT` | `apps/bff/.env` | BFF port (default `3001`). |
| `BFF_CORS_ORIGIN` | `apps/bff/.env` | Allowed browser origin (default `http://localhost:5173`). |

## Known API quirks (not in scope to "fix")

- **Token endpoint takes credentials as query parameters.** The Movies API
  exposes `GET /auth/token?username=…&password=…` rather than `POST` with a
  JSON body, so `requestToken` in `apps/web/src/services/api.ts` follows
  the same shape. This is an upstream contract, not the pattern we would
  ship in production — please don't spend interview time refactoring it
  unless the prompt explicitly asks.
- **Token is the API's session.** The token is what authorizes every
  subsequent `GET /movies/...` call; treat it as sensitive (don't paste it
  into chats or screenshots).

## AI tools policy

We **encourage** you to use AI coding assistants (Claude Code, Codex, Cursor, Antigravity, Kiro, etc.) **the same way you would on the job**, with one expectation: **please narrate briefly** what you asked for and **verify** results (run the app, run tests, check the network tab). We are interested in how you collaborate with tools, not in trick questions.

**Do not** paste secrets, tokens, or internal credentials into external tools.

## What success looks like

- **Incremental progress** beats a perfect unfinished design: small commits or clear steps are ideal.
- **Running software matters**: we want to see the app and tests in a good state at the end of the segment.
- **Communication**: ask questions, state tradeoffs, and say when you would defer work to a follow-up.
- **Perfection is not required** — especially under time pressure.

## Accommodations and logistics

- Ask for a **short break** if you need one.
- If you need **extra time** or **specific accommodations**, tell your recruiter or interviewer in advance so we can plan.
- You will typically **share your screen** and drive the editor; interviewers may suggest files or ask clarifying questions.

## Troubleshooting

| Issue | What to try |
| ----- | ----------- |
| Web throws “Missing VITE_MOVIES_API_BASE_URL” | Ensure `apps/web/.env` exists and contains that variable. |
| CORS errors calling the BFF | Confirm `BFF_CORS_ORIGIN` matches your Vite origin (`http://localhost:5173`). |
| Port already in use | Change `PORT` in `apps/bff/.env` and `VITE_BFF_BASE_URL` in `apps/web/.env` accordingly. |

Good luck — we are rooting for you to show how you really work.
