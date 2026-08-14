# API Documentation

Base URL: `http://localhost:5000/api`

All responses follow a consistent shape:

```json
{ "success": true, "data": ..., "pagination": {...} }
{ "success": false, "message": "Error description" }
```

---

## Tickets

### `GET /api/tickets`
List tickets with server-side pagination, search, filtering, and sorting.

**Query Parameters**

| Param | Type | Description |
|---|---|---|
| `page` | int | Page number (default `1`) |
| `limit` | int | Page size (default `10`, max `100`) |
| `search` | string | Matches ticket `subject` or customer `name` (partial match) |
| `status` | string | One of `OPEN`, `IN_PROGRESS`, `WAITING_FOR_CUSTOMER`, `RESOLVED`, `CLOSED` |
| `priority` | string | One of `LOW`, `MEDIUM`, `HIGH`, `URGENT` |
| `category` | int | Category id |
| `agent` | int \| `"unassigned"` | Agent id, or the literal string `unassigned` |
| `sortBy` | string | One of `createdAt`, `dueDate`, `priority`, `updatedAt`, `subject`, `status` (default `createdAt`) |
| `sortOrder` | string | `asc` or `desc` (default `desc`) |

Multiple filters can be combined, e.g. `?status=OPEN&priority=HIGH&category=1`.

**Example Request**
```
GET /api/tickets?page=1&limit=10&status=OPEN&priority=HIGH&sortBy=createdAt&sortOrder=desc
```

**Response `200`**
```json
{
  "success": true,
  "data": [
    {
      "id": 1001,
      "subject": "Unable to login",
      "description": "...",
      "priority": "HIGH",
      "status": "OPEN",
      "dueDate": "2026-08-12T10:30:00.000Z",
      "createdAt": "2026-08-11T10:30:00.000Z",
      "updatedAt": "2026-08-11T10:30:00.000Z",
      "customerId": 4,
      "customerName": "John Smith",
      "customerEmail": "john.smith@example.com",
      "agentId": 2,
      "agentName": "Ahmed Khan",
      "categoryId": 1,
      "categoryName": "Technical",
      "isOverdue": false
    }
  ],
  "pagination": { "page": 1, "limit": 10, "total": 47, "totalPages": 5 }
}
```

**Error Responses**
- `400` — invalid `status`/`priority`/`category`/`agent` filter value

---

### `GET /api/tickets/:id`
Get full details for a single ticket.

**Path Parameters**: `id` — ticket id

**Response `200`**: single ticket object (same shape as list item above).

**Error Responses**
- `404` — `{ "success": false, "message": "Ticket not found" }`

---

### `POST /api/tickets`
Create a new ticket. Status is always initialized to `OPEN`. `dueDate` is calculated automatically from `priority` (see SLA table below) and cannot be set directly.

**Request Body**
```json
{
  "subject": "Unable to login",
  "description": "Customer cannot log in after password reset.",
  "customerId": 4,
  "categoryId": 1,
  "agentId": 2,
  "priority": "HIGH"
}
```
`agentId` and `priority` are optional (`priority` defaults to `MEDIUM`, ticket is left unassigned if `agentId` is omitted).

**Response `201`**: the created ticket object, wrapped as `{ success: true, data, message }`.

**Error Responses**
- `400` — validation failure (missing subject/description, invalid `customerId`/`categoryId`/`agentId`/`priority`), or referenced customer/category/agent does not exist

---

### `PUT /api/tickets/:id`
Update ticket fields (subject, description, customer, category, agent, priority). Does **not** update `status` — use `PUT /api/tickets/:id/status` for that. If `priority` changes, the due date is recalculated from the ticket's original `created_at`.

**Request Body** (all fields optional, only send what changes)
```json
{ "subject": "Updated subject", "priority": "URGENT" }
```

**Response `200`**: updated ticket object.

**Error Responses**
- `400` — validation failure, or referenced customer/category/agent does not exist
- `404` — ticket not found

---

### `DELETE /api/tickets/:id`
Delete a ticket (cascades to its comments and status history).

**Response `200`**: `{ "success": true, "message": "Ticket deleted successfully" }`

**Error Responses**
- `404` — ticket not found

---

### `PUT /api/tickets/:id/status`
Update a ticket's status. The backend enforces the status-transition rules below and rejects any other transition.

**Request Body**
```json
{ "status": "IN_PROGRESS" }
```

**Response `200`**: updated ticket object.

**Error Responses**
- `400` — `status` missing or not a recognized value
- `404` — ticket not found
- `409` — invalid transition, e.g. `{ "success": false, "message": "Invalid status transition: OPEN -> RESOLVED. Allowed: IN_PROGRESS" }`, or the ticket is already in that status

---

### `PUT /api/tickets/:id/assignment`
Assign, reassign, or unassign a ticket.

**Request Body**
```json
{ "agentId": 5 }
```
Send `{ "agentId": null }` to unassign.

**Response `200`**: updated ticket object.

**Error Responses**
- `400` — `agentId` is not a valid integer or `null`, or the referenced agent does not exist
- `404` — ticket not found

---

## Comments

### `GET /api/tickets/:id/comments`
List all comments on a ticket, in chronological order.

**Response `200`**
```json
{
  "success": true,
  "data": [
    { "id": 1, "ticketId": 1001, "userId": 2, "userName": "Ahmed Khan", "comment": "Looking into this now.", "createdAt": "2026-08-11T11:00:00.000Z" }
  ]
}
```

**Error Responses**
- `404` — ticket not found

---

### `POST /api/tickets/:id/comments`
Add a comment to a ticket.

**Request Body**
```json
{ "comment": "Escalated to the technical team.", "userId": 2 }
```
`userId` is optional.

**Response `201`**: the created comment object.

**Error Responses**
- `400` — comment text missing/empty, or longer than 2000 characters
- `404` — ticket not found

---

## Status History

### `GET /api/tickets/:id/history`
Get the full status-change history of a ticket, in chronological order. (Additional endpoint, needed by the ticket details page.)

**Response `200`**
```json
{
  "success": true,
  "data": [
    { "id": 1, "ticketId": 1001, "oldStatus": null, "newStatus": "OPEN", "changedById": null, "changedByName": null, "changedAt": "2026-08-10T10:00:00.000Z" },
    { "id": 2, "ticketId": 1001, "oldStatus": "OPEN", "newStatus": "IN_PROGRESS", "changedById": 2, "changedByName": "Ahmed Khan", "changedAt": "2026-08-10T11:30:00.000Z" }
  ]
}
```

**Error Responses**
- `404` — ticket not found

---

## Dashboard

### `GET /api/dashboard`
Aggregated statistics for the dashboard page. All figures are computed by SQL aggregation (`COUNT`, `GROUP BY`) — never hardcoded or computed in React.

**Response `200`**
```json
{
  "success": true,
  "data": {
    "totalTickets": 70,
    "open": 21,
    "inProgress": 18,
    "waitingForCustomer": 10,
    "resolved": 11,
    "closed": 10,
    "overdue": 6,
    "ticketsByPriority": [
      { "priority": "LOW", "count": 25 },
      { "priority": "MEDIUM", "count": 27 },
      { "priority": "HIGH", "count": 12 },
      { "priority": "URGENT", "count": 6 }
    ],
    "ticketsByCategory": [
      { "category": "Technical", "count": 20 },
      { "category": "Billing", "count": 18 },
      { "category": "Account", "count": 16 },
      { "category": "General", "count": 16 }
    ]
  }
}
```
`overdue` counts tickets where `due_date < NOW()` and status is not `RESOLVED` or `CLOSED`.

---

## Lookup / Reference Data

These support dropdowns in the React forms/filters. Not part of the minimum required API list, but implemented so the frontend never hardcodes customer/agent/category options.

### `GET /api/customers`
Returns all customers: `[{ id, name, email, phone }]`

### `GET /api/agents`
Returns all support agents: `[{ id, name, email, role }]`

### `GET /api/categories`
Returns all categories: `[{ id, name }]`

---

## Status Transition Rules

Implemented in `backend/src/utils/constants.js` (`STATUS_TRANSITIONS`) and enforced in `ticketService.updateStatus`.

| From | Allowed next status(es) |
|---|---|
| `OPEN` | `IN_PROGRESS` |
| `IN_PROGRESS` | `WAITING_FOR_CUSTOMER`, `RESOLVED` |
| `WAITING_FOR_CUSTOMER` | `IN_PROGRESS` |
| `RESOLVED` | `CLOSED`, `IN_PROGRESS` (reopen) |
| `CLOSED` | *(none — terminal state)* |

Any other transition (e.g. `OPEN → RESOLVED`, `CLOSED → OPEN`) is rejected with `409 Conflict`.

## SLA / Due Date Rules

| Priority | SLA |
|---|---|
| `LOW` | 72 hours |
| `MEDIUM` | 48 hours |
| `HIGH` | 24 hours |
| `URGENT` | 8 hours |

`due_date = created_at + SLA(priority)`, calculated by the backend at creation time. If a ticket's priority is changed via `PUT /api/tickets/:id`, the due date is recalculated from the ticket's original `created_at`.

## HTTP Status Codes Used

| Code | Meaning |
|---|---|
| `200` | Successful GET/PUT/DELETE |
| `201` | Resource created (POST) |
| `400` | Invalid request (validation failure) |
| `404` | Resource not found |
| `409` | Conflict (invalid status transition, duplicate status) |
| `500` | Internal server error |
