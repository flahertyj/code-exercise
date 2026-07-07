# `apps/web/src` — quick map

A small React + Vite + TypeScript SPA. Routes are declared in `App.tsx` and rendered into `index.css` / `App.css`.

```
src/
├── App.tsx                       # Route table: /login, /browse (protected)
├── main.tsx                      # createRoot + AuthProvider
├── pages/
│   ├── LoginPage.tsx             # Requests a token via the Movies API
│   └── MovieSearchPage.tsx       # Orchestrates search + list + modal
├── components/
│   ├── MovieList.tsx             # Grid wrapper, empty / loading / error states
│   ├── MovieCard.tsx             # Single result card (opens the modal)
│   └── MovieDetailsModal.tsx     # Loads full detail when a movie is opened
├── hooks/
│   └── useMovieSearch.ts         # List + pagination + search query fetching
├── context/
│   ├── AuthContext.tsx           # token / login / logout
│   └── authStorage.ts            # localStorage read/write helpers
├── services/
│   └── api.ts                    # Movies API client (token, list, detail)
└── utils/
    └── format.ts                 # Display helpers (runtime, date, rating, list)
```

## Where to look first

- **List or pagination behaviour** → `hooks/useMovieSearch.ts` (called by `pages/MovieSearchPage.tsx`).
- **Opening a movie / modal behaviour** → `components/MovieDetailsModal.tsx`.
- **API calls / response shape / errors** → `services/api.ts`.
- **Auth flow / token storage** → `context/AuthContext.tsx` + `context/authStorage.ts`.

Tests live next to the files they cover (`*.test.ts(x)`). Component tests cover basic render/close paths; race-regression tests for list and modal ordering stay **skipped** in `MovieSearchPage.test.tsx` on the starter — your interviewer may ask you to un-skip them when working on async ordering fixes.
