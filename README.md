# Expense Tracker (MERN)

Track income and expenses, filter/search them, and see totals plus a per-category breakdown.

## Problem & workflows
People lose track of where money goes. Workflows: add a transaction → see balance/category totals update → search/filter → edit or delete.

## Stack & structure
```
server/  Express + Mongoose   (routes → controllers → model; central error middleware)
client/  React (Vite)         (api.js wrapper, components/, dev proxy to :5000)
```

## Run
Requires Node 18+ and MongoDB running locally (or an Atlas URI).
```bash
cd server && cp .env.example .env && npm install && npm run dev
cd client && npm install && npm run dev      # http://localhost:5173
```

## API
| Method | Path | Notes |
|---|---|---|
| GET | /api/expenses?q=&type=&category=&from=&to= | list + filters |
| POST | /api/expenses | create |
| PUT | /api/expenses/:id | update (validators run) |
| DELETE | /api/expenses/:id | delete |
| GET | /api/expenses/summary | income, expense, balance, byCategory (aggregation) |

Validation: Mongoose schema rules (required title ≤100, amount > 0, type/category enums). Errors return `400 { message, errors[] }`; bad ids → 400; missing docs → 404; unknown routes → 404; unexpected → 500 (details hidden). The client validates too and shows server messages.

## Testing
`cd server && npm test` — Jest + Supertest against an in-memory MongoDB. Covers create, validation errors, filtering, update validation, 404/400 id handling, delete, and summary aggregation.

## Known limitations
- No authentication; all data is shared (a `user` field + JWT auth is the natural next step).
- No pagination on the list endpoint.
- Single currency (USD formatting); no timezone handling for dates.
- No client-side automated tests (manual testing only).
- `mongodb-memory-server` downloads a MongoDB binary on first test run (needs internet).
