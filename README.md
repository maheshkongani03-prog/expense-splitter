# Expense Splitter

Split group expenses and see exactly who owes whom.

**Live demo:** https://expense-splitter-tahd.onrender.com
(Free hosting: the first load after inactivity can take about a minute.)

## Features
- Create a group and share a short code
- Add members and Edit expenses, split among any subset of members
- Exact money math: stored as integer paise, leftover paise distributed fairly
- Net balances and a settle-up plan (greedy algorithm using a heap, at most n-1 payments)

## Tech stack
FastAPI, SQLAlchemy, PostgreSQL (Supabase), React (Vite), pytest

## Run locally
1. `python -m venv .venv` and activate it
2. `pip install -r requirements.txt`
3. Copy `.env.example` to `.env` and set `DATABASE_URL`
4. `uvicorn app.main:app --reload`
5. In a second terminal: `cd frontend && npm install && npm run dev`, then open http://localhost:5173

## Tests
`pytest`