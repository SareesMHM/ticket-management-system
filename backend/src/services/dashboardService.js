const dashboardRepository = require('../repositories/dashboardRepository');
const { STATUSES } = require('../utils/constants');

async function getDashboardStats() {
  const [total, overdue, statusRows, priorityRows, categoryRows] = await Promise.all([
    dashboardRepository.getTotalCount(),
    dashboardRepository.getOverdueCount(),
    dashboardRepository.getStatusCounts(),
    dashboardRepository.getCountsByPriority(),
    dashboardRepository.getCountsByCategory(),
  ]);

  // Ensure every status is represented even when its count is 0
  const statusCounts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  statusRows.forEach((r) => {
    statusCounts[r.status] = r.count;
  });

  return {
    totalTickets: total,
    open: statusCounts.OPEN,
    inProgress: statusCounts.IN_PROGRESS,
    waitingForCustomer: statusCounts.WAITING_FOR_CUSTOMER,
    resolved: statusCounts.RESOLVED,
    closed: statusCounts.CLOSED,
    overdue,
    ticketsByPriority: priorityRows.map((r) => ({ priority: r.priority, count: r.count })),
    ticketsByCategory: categoryRows.map((r) => ({ category: r.category, count: r.count })),
  };
}

module.exports = { getDashboardStats };
