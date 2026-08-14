# Customer Support Ticket Management System

A full-stack ticket management system for support teams: create, assign, track, and resolve
customer support tickets, with server-side pagination/search/filtering/sorting, SLA-based due
dates, a status-transition workflow, comments, status history, and a dashboard.

## 1. Project Overview

Support agents can:
- Create, view, edit, and delete tickets
- Assign / reassign / unassign tickets to agents
- Move tickets through a controlled status workflow (`OPEN → IN_PROGRESS → ...`)
- Add comments to a ticket and see a full status-change history
- Browse a paginated, searchable, filterable, sortable ticket list
- View a dashboard of ticket counts by status, priority, and category, plus overdue tickets

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite), React Router, plain CSS |
| Backend | Node.js, Express.js |
| Database | MySQL |
| Other | Git, dotenv (environment variables) |

**Backend architecture**: layered — `routes → controllers → services → repositories`, with
dedicated `middleware/` (error handling) and `validators/` (input validation) layers. No SQL or
business logic lives inside route handlers.

## 3. Prerequisites

- Node.js 18+ and npm
- MySQL 8.x (or compatible) running locally or accessible remotely

## 4. Project Structure

```
project/
├── frontend/            React application (Vite)
├── backend/              Node.js / Express application
├── database/
│   ├── schema.sql        Table definitions, keys, indexes
│   └── seed.sql           Sample data for pagination/search/filter/sort/dashboard demo
├── docs/
│   ├── architecture-diagram.md   System architecture (Mermaid)
│   ├── database-er-diagram.md    ER diagram (Mermaid)
│   └── api-documentation.md      Full REST API reference
├── README.md
└── .gitignore
```

## 5. Database Setup

1. Create the schema and tables:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   This drops and recreates a `ticket_system` database, so run it fresh.

2. Load sample data (70 tickets, ~30 customers, 5 agents, comments, and status history):
   ```bash
   mysql -u root -p < database/seed.sql
   ```

## 6. Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and fill in your MySQL credentials:

```
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ticket_system

CORS_ORIGIN=http://localhost:5173
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:

```
VITE_API_BASE_URL=http://localhost:5000/api
```

## 7. How to Run the Backend

```bash
cd backend
npm install
npm run dev      # nodemon, auto-restarts on changes
# or: npm start
```

The API starts on `http://localhost:5000` (see `PORT` in `.env`). Health check:
`GET http://localhost:5000/api/health`.

## 8. How to Run the Frontend

```bash
cd frontend
npm install
npm run dev
```

The app starts on `http://localhost:5173` and expects the backend to be running at the URL
configured in `VITE_API_BASE_URL`.

## 9. API Reference

Full endpoint-by-endpoint documentation (query params, request/response bodies, error codes) is
in [`docs/api-documentation.md`](docs/api-documentation.md).

Quick summary:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tickets` | List tickets (pagination, search, filter, sort) |
| GET | `/api/tickets/:id` | Get a ticket |
| POST | `/api/tickets` | Create a ticket |
| PUT | `/api/tickets/:id` | Update a ticket |
| DELETE | `/api/tickets/:id` | Delete a ticket |
| PUT | `/api/tickets/:id/status` | Update ticket status (validated transitions) |
| PUT | `/api/tickets/:id/assignment` | Assign / reassign / unassign a ticket |
| GET | `/api/tickets/:id/comments` | List comments |
| POST | `/api/tickets/:id/comments` | Add a comment |
| GET | `/api/tickets/:id/history` | Status change history |
| GET | `/api/dashboard` | Dashboard statistics |
| GET | `/api/customers`, `/api/agents`, `/api/categories` | Lookup data for dropdowns |

## 10. Key Design Decisions

- **Server-side everything**: pagination (`LIMIT`/`OFFSET`), search (`LIKE` on subject/customer
  name), filtering, and sorting are all done in SQL — the frontend never fetches the whole ticket
  table and slices it client-side.
- **Sort-field whitelist**: `sortBy` is mapped through a fixed object (`SORTABLE_FIELDS`) to an
  actual column name; a raw column name from the client is never interpolated into SQL.
- **Parameterized queries everywhere**: all queries use `?` placeholders via `mysql2`, so user
  input can never be interpreted as SQL.
- **Status transitions as a graph**: `STATUS_TRANSITIONS` in `backend/src/utils/constants.js`
  defines the only legal moves; `ticketService.updateStatus` rejects anything else with `409`.
  Mirrored (for UX only, not security) on the frontend so the status dropdown only ever offers
  valid next states.
- **SLA due dates calculated server-side**: `due_date = created_at + SLA(priority)`; recalculated
  if priority changes. The frontend only *displays* overdue state, it never computes due dates.
- **Layered backend**: controllers never touch SQL; repositories never contain business rules.
  This keeps status-transition/SLA logic testable and reusable independent of HTTP.
- **URL-driven list state**: the ticket list's page/search/filters/sort live in the URL query
  string (via `useSearchParams`), so a filtered/sorted view is bookmarkable and browser
  back/forward works naturally.

## 11. Assumptions

- Authentication/authorization was not implemented (explicitly optional per the assignment) — all
  API endpoints are open. `userId`/`agentId`/`changedBy` fields that would normally come from a
  logged-in session are instead accepted directly in the request body where relevant (e.g. adding
  a comment).
- "Categories" are seeded as a fixed set (Technical, Billing, Account, General) but are stored as
  a normal table, so more can be added via SQL without a code change.
- A ticket must always have an existing customer and category (`RESTRICT` on delete); an agent can
  be null (unassigned) and deleting an agent unassigns their tickets rather than blocking.

## 12. Known Limitations

- No authentication — in a production system, `changedBy`/comment `userId` would come from the
  authenticated session, not the request body.
- No automated tests, as explicitly out of scope for the assignment timeframe.
- Concurrent edits use last-write-wins (no optimistic locking / version column) — see the "final
  technical discussion" notes below for how this could be addressed.
- Dashboard queries run as separate `COUNT`/`GROUP BY` statements rather than a single combined
  query; fine at this data volume, but would be worth revisiting at large scale (see below).

## 13. Notes for Technical Discussion

- **Optimizing for 1M+ records**: add covering indexes for the most common filter+sort
  combinations, consider cursor-based pagination instead of `OFFSET` (which gets slow at high
  offsets), and cache dashboard aggregates (e.g. refreshed periodically) rather than computing
  them live on every request.
- **Concurrent updates**: could add a `version` (optimistic lock) column to `tickets` and require
  the client to send back the version it last read, rejecting the update with `409` if it's stale.
