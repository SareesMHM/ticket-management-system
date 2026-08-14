# System Architecture

```mermaid
flowchart TB
    subgraph Client["Browser"]
        UI["React Frontend (Vite)\nDashboard / Tickets / Ticket Details\nCreate / Edit Ticket forms"]
    end

    subgraph Server["Node.js / Express API"]
        Routes["Routes"]
        Controllers["Controllers\n(request/response only)"]
        Services["Services\n(business logic: SLA calc,\nstatus transition rules)"]
        Repositories["Repositories\n(SQL queries, joins,\nparameterized statements)"]
        Middleware["Middleware\n(error handler, validators)"]
    end

    subgraph DB["MySQL Database"]
        Tables["tickets, customers, users,\nticket_comments,\nticket_status_history,\ncategories"]
    end

    UI -- "REST API (JSON over HTTPS)" --> Routes
    Routes --> Controllers
    Controllers --> Middleware
    Controllers --> Services
    Services --> Repositories
    Repositories -- "SQL (mysql2, parameterized)" --> Tables
```

## Layer responsibilities

- **Frontend (React + Vite)** — screens for Dashboard, Ticket list, Ticket details, Create/Edit ticket. Talks to the backend only through the REST API defined in `docs/api-documentation.md`. Holds pagination/search/filter state in the URL (query params) so lists are shareable/bookmarkable.
- **Routes** — map HTTP method + path to a controller function. No logic here.
- **Controllers** — parse/validate request input, call the relevant service, shape the HTTP response (`{ success, data, message }`). No SQL, no business rules.
- **Services** — business logic: SLA due-date calculation, status-transition validation, orchestrating multiple repository calls (e.g. creating a ticket also writes its first status-history row).
- **Repositories** — the only layer that talks to MySQL. All queries are parameterized (`?` placeholders via `mysql2`) — no string-concatenated SQL, no way for user input to become SQL.
- **Middleware** — centralized error handling (`AppError` → consistent JSON error responses) and a 404 handler.
- **MySQL** — normalized relational schema with foreign keys, indexes on frequently filtered/sorted columns, and a status-history table that is append-only (never updated, only inserted into).
