const STATUSES = ['OPEN', 'IN_PROGRESS', 'WAITING_FOR_CUSTOMER', 'RESOLVED', 'CLOSED'];

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

// SLA (in hours) used to calculate a ticket's due_date from its created_at + priority.
const SLA_HOURS = {
  LOW: 72,
  MEDIUM: 48,
  HIGH: 24,
  URGENT: 8,
};

// Allowed status transitions (directed graph).
// OPEN -> IN_PROGRESS -> WAITING_FOR_CUSTOMER <-> IN_PROGRESS -> RESOLVED -> CLOSED
// A ticket may also be reopened from RESOLVED back to IN_PROGRESS if further work is needed.
const STATUS_TRANSITIONS = {
  OPEN: ['IN_PROGRESS'],
  IN_PROGRESS: ['WAITING_FOR_CUSTOMER', 'RESOLVED'],
  WAITING_FOR_CUSTOMER: ['IN_PROGRESS'],
  RESOLVED: ['CLOSED', 'IN_PROGRESS'],
  CLOSED: [],
};

// Columns that are safe to sort by. Never accept a raw column name from
// the client directly - always map through this whitelist first.
const SORTABLE_FIELDS = {
  createdAt: 't.created_at',
  dueDate: 't.due_date',
  priority: 't.priority',
  updatedAt: 't.updated_at',
  subject: 't.subject',
  status: 't.status',
};

const PRIORITY_ORDER = { LOW: 1, MEDIUM: 2, HIGH: 3, URGENT: 4 };

module.exports = {
  STATUSES,
  PRIORITIES,
  SLA_HOURS,
  STATUS_TRANSITIONS,
  SORTABLE_FIELDS,
  PRIORITY_ORDER,
};
