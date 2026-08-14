# Database ER Diagram

```mermaid
erDiagram
    CUSTOMERS ||--o{ TICKETS : "raises"
    USERS ||--o{ TICKETS : "is assigned"
    CATEGORIES ||--o{ TICKETS : "classifies"
    TICKETS ||--o{ TICKET_COMMENTS : "has"
    TICKETS ||--o{ TICKET_STATUS_HISTORY : "has"
    USERS ||--o{ TICKET_COMMENTS : "writes"
    USERS ||--o{ TICKET_STATUS_HISTORY : "changes"

    CUSTOMERS {
        int id PK
        varchar name
        varchar email UK
        varchar phone
        timestamp created_at
    }

    USERS {
        int id PK
        varchar name
        varchar email UK
        enum role "AGENT, ADMIN"
        timestamp created_at
    }

    CATEGORIES {
        int id PK
        varchar name UK
    }

    TICKETS {
        int id PK
        varchar subject
        text description
        int customer_id FK
        int agent_id FK "nullable"
        int category_id FK
        enum priority "LOW, MEDIUM, HIGH, URGENT"
        enum status "OPEN, IN_PROGRESS, WAITING_FOR_CUSTOMER, RESOLVED, CLOSED"
        datetime due_date
        timestamp created_at
        timestamp updated_at
    }

    TICKET_COMMENTS {
        int id PK
        int ticket_id FK
        int user_id FK "nullable"
        text comment
        timestamp created_at
    }

    TICKET_STATUS_HISTORY {
        int id PK
        int ticket_id FK
        enum old_status "nullable"
        enum new_status
        int changed_by FK "nullable"
        timestamp changed_at
    }
```

## Design notes

- **Normalization**: customer, agent, and category details are stored once in their own tables and referenced by id from `tickets` — no duplicated names/emails on every ticket row.
- **Foreign keys**: `tickets.customer_id → customers.id` (RESTRICT — a customer with tickets can't be deleted), `tickets.agent_id → users.id` (SET NULL — deleting an agent unassigns their tickets rather than blocking), `tickets.category_id → categories.id` (RESTRICT).
- **Nullability**: `agent_id` is nullable (a ticket can be unassigned). `ticket_comments.user_id` and `ticket_status_history.changed_by` are nullable to allow for system-generated entries.
- **Indexes**: `tickets` has single-column indexes on `status`, `priority`, `category_id`, `agent_id`, `created_at`, `due_date`, `subject`, plus a composite `(status, priority, created_at)` index for the common "filter by status+priority, sort by created_at" query pattern used on the ticket list page.
- **Append-only history**: `ticket_status_history` rows are only ever inserted, never updated/deleted, so it functions as a reliable audit trail.
- **Unique constraints**: `customers.email`, `users.email`, and `categories.name` are unique to prevent duplicate records.
