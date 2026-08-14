const AppError = require('../utils/AppError');
const { STATUSES, PRIORITIES, SORTABLE_FIELDS } = require('../utils/constants');

/**
 * Parses and validates the query string for GET /api/tickets.
 * Never trusts raw client input for SQL - sortBy is mapped through
 * a whitelist, page/limit are clamped to sane numeric ranges, and
 * status/priority are checked against the fixed enum lists.
 */
function parseTicketListQuery(query) {
  let { page, limit, search, status, priority, category, agent, sortBy, sortOrder } = query;

  page = parseInt(page, 10);
  if (!Number.isInteger(page) || page < 1) page = 1;

  limit = parseInt(limit, 10);
  if (!Number.isInteger(limit) || limit < 1) limit = 10;
  if (limit > 100) limit = 100; // guard against huge result sets

  if (status !== undefined && status !== '' && !STATUSES.includes(status)) {
    throw new AppError(`Invalid status filter. Must be one of: ${STATUSES.join(', ')}`, 400);
  }

  if (priority !== undefined && priority !== '' && !PRIORITIES.includes(priority)) {
    throw new AppError(`Invalid priority filter. Must be one of: ${PRIORITIES.join(', ')}`, 400);
  }

  if (category !== undefined && category !== '' && !/^\d+$/.test(String(category))) {
    throw new AppError('Invalid category filter. Must be a numeric category id.', 400);
  }

  if (agent !== undefined && agent !== '' && agent !== 'unassigned' && !/^\d+$/.test(String(agent))) {
    throw new AppError('Invalid agent filter. Must be a numeric agent id or "unassigned".', 400);
  }

  sortBy = sortBy && SORTABLE_FIELDS[sortBy] ? sortBy : 'createdAt';

  sortOrder = String(sortOrder || 'desc').toLowerCase();
  if (!['asc', 'desc'].includes(sortOrder)) sortOrder = 'desc';

  return {
    page,
    limit,
    offset: (page - 1) * limit,
    search: search ? String(search).trim() : '',
    status: status || '',
    priority: priority || '',
    categoryId: category || '',
    agentId: agent || '',
    sortByColumn: SORTABLE_FIELDS[sortBy],
    sortOrder: sortOrder.toUpperCase(),
  };
}

module.exports = { parseTicketListQuery };
