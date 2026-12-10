# Expense Splitter

Create a group, add expenses, and see exactly who owes whom.

**Live demo:** https://expense-splitter-tahd.onrender.com
*(Free hosting: the first load after a period of inactivity can take about a minute.)*

## Features

- Create a group and share it with a short 6-character code, no sign-up needed
- Add members and record expenses with any payer and any subset of members sharing the cost
- Edit or delete an expense, and balances update automatically
- Net balance per person plus a settle-up plan ("Priya pays Ravi ₹150")
- Exact money handling: amounts are stored as integer paise, and leftover paise are distributed so shares always add up to the total

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Python, FastAPI, SQLAlchemy, Pydantic |
| Database | PostgreSQL (Supabase) |
| Frontend | React (Vite) |
| Testing | pytest |
| Hosting | Render (one service serves both the API and the built React app) |

## How it works

**Data model:** `groups → members → expenses → splits`. Each expense stores who paid. Each split row stores one member's share of one expense. Balances are calculated from these rows on every request, so edits and deletes can never leave stale totals.

**Equal splitting:** `equal_split` divides the amount with `divmod` and gives one extra paise to the first members until the remainder is used up. For example, ₹100.00 among 3 people becomes 33.34, 33.33 and 33.33, which adds up exactly to 100.00.

**Settle-up:** a greedy algorithm with two heaps. It repeatedly matches the person owed the most with the person who owes the most. This produces at most n−1 payments for n people. It is not guaranteed to be the absolute minimum, since that problem is NP-hard.

**Transactions:** an expense and all its splits are saved, replaced, or deleted in a single commit, so a failure never leaves a half-saved expense.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/groups` | Create a group |
| GET | `/api/groups/{code}` | Get a group with its members |
| POST | `/api/groups/{code}/members` | Add a member |
| GET | `/api/groups/{code}/expenses` | List expenses |
| POST | `/api/groups/{code}/expenses` | Add an expense |
| PUT | `/api/groups/{code}/expenses/{id}` | Edit an expense |
| DELETE | `/api/groups/{code}/expenses/{id}` | Delete an expense |
| GET | `/api/groups/{code}/balances` | Net balances and settle-up payments |

Interactive docs are available at `/docs` when the server is running.

## Run locally

1. Clone the repo and create a virtual environment:
   ```bash
   python -m venv .venv
   source .venv/Scripts/activate   # Windows Git Bash
   pip install -r requirements.txt
   ```
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to a PostgreSQL connection string.
3. Start the backend:
   ```bash
   uvicorn app.main:app --reload
   ```
4. In a second terminal, start the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open http://localhost:5173. Vite proxies `/api` requests to the backend.

To test the single-server production setup, run `npm run build` inside `frontend`, then open http://127.0.0.1:8000.

## Tests

```bash
pytest
```

Covers the split logic (including rounding and the rule that shares always sum to the total) and the settle-up algorithm (balances end at zero, at most n−1 payments).

## Limitations and next steps

- Anyone with a group code can edit that group. There are no user accounts.
- Only equal splits are supported (unequal splits and percentages are a natural next step).
- Schema changes would need a migration tool such as Alembic.
- API-level tests are still to be added.