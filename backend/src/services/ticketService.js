const ticketRepository = require('../repositories/ticketRepository');
const historyRepository = require('../repositories/historyRepository');
const lookupRepository = require('../repositories/lookupRepository');
const AppError = require('../utils/AppError');
const { SLA_HOURS, STATUS_TRANSITIONS } = require('../utils/constants');

function calculateDueDate(createdAt, priority) {
  const hours = SLA_HOURS[priority] || SLA_HOURS.MEDIUM;
  const due = new Date(createdAt.getTime() + hours * 60 * 60 * 1000);
  return due;
}

async function assertCustomerExists(customerId) {
  const customer = await lookupRepository.findCustomerById(customerId);
  if (!customer) throw new AppError(`Customer with id ${customerId} does not exist`, 400);
}

async function assertCategoryExists(categoryId) {
  const category = await lookupRepository.findCategoryById(categoryId);
  if (!category) throw new AppError(`Category with id ${categoryId} does not exist`, 400);
}

async function assertAgentExists(agentId) {
  if (agentId === undefined || agentId === null) return;
  const agent = await lookupRepository.findAgentById(agentId);
  if (!agent) throw new AppError(`Agent with id ${agentId} does not exist`, 400);
}

async function listTickets(queryParams) {
  const { where, params } = ticketRepository.buildFilters(queryParams);
  const [rows, total] = await Promise.all([
    ticketRepository.findAll({ where, params, ...queryParams }),
    ticketRepository.count({ where, params }),
  ]);

  const now = new Date();
  const data = rows.map((t) => ({
    ...t,
    isOverdue: !['RESOLVED', 'CLOSED'].includes(t.status) && new Date(t.dueDate) < now,
  }));

  return {
    data,
    pagination: {
      page: queryParams.page,
      limit: queryParams.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / queryParams.limit)),
    },
  };
}

async function getTicketById(id) {
  const ticket = await ticketRepository.findById(id);
  if (!ticket) throw new AppError('Ticket not found', 404);
  const now = new Date();
  ticket.isOverdue = !['RESOLVED', 'CLOSED'].includes(ticket.status) && new Date(ticket.dueDate) < now;
  return ticket;
}

async function createTicket(payload) {
  const { subject, description, customerId, categoryId, agentId, priority } = payload;

  await assertCustomerExists(customerId);
  await assertCategoryExists(categoryId);
  await assertAgentExists(agentId);

  const createdAt = new Date();
  const dueDate = calculateDueDate(createdAt, priority || 'MEDIUM');

  const id = await ticketRepository.create({
    subject: subject.trim(),
    description: description.trim(),
    customerId,
    categoryId,
    agentId: agentId || null,
    priority: priority || 'MEDIUM',
    dueDate,
  });

  // Initial history entry
  await historyRepository.create({ ticketId: id, oldStatus: null, newStatus: 'OPEN', changedBy: null });

  return getTicketById(id);
}

async function updateTicket(id, payload) {
  const existing = await ticketRepository.findById(id);
  if (!existing) throw new AppError('Ticket not found', 404);

  if (payload.customerId !== undefined) await assertCustomerExists(payload.customerId);
  if (payload.categoryId !== undefined) await assertCategoryExists(payload.categoryId);
  if (payload.agentId !== undefined) await assertAgentExists(payload.agentId);

  const fields = { ...payload };

  // If priority changes, recalculate the due date from the ORIGINAL created_at
  if (payload.priority && payload.priority !== existing.priority) {
    fields.dueDate = calculateDueDate(new Date(existing.createdAt), payload.priority);
  }

  await ticketRepository.update(id, fields);
  return getTicketById(id);
}

async function deleteTicket(id) {
  const exists = await ticketRepository.exists(id);
  if (!exists) throw new AppError('Ticket not found', 404);
  await ticketRepository.remove(id);
}

async function updateStatus(id, newStatus, changedBy) {
  const existing = await ticketRepository.findById(id);
  if (!existing) throw new AppError('Ticket not found', 404);

  const currentStatus = existing.status;
  if (currentStatus === newStatus) {
    throw new AppError(`Ticket is already in status ${newStatus}`, 409);
  }

  const allowedNext = STATUS_TRANSITIONS[currentStatus] || [];
  if (!allowedNext.includes(newStatus)) {
    throw new AppError(
      `Invalid status transition: ${currentStatus} -> ${newStatus}. Allowed: ${
        allowedNext.length ? allowedNext.join(', ') : 'none (terminal status)'
      }`,
      409
    );
  }

  await ticketRepository.updateStatus(id, newStatus);
  await historyRepository.create({
    ticketId: id,
    oldStatus: currentStatus,
    newStatus,
    changedBy: changedBy || null,
  });

  return getTicketById(id);
}

async function updateAssignment(id, agentId) {
  const exists = await ticketRepository.exists(id);
  if (!exists) throw new AppError('Ticket not found', 404);

  await assertAgentExists(agentId);
  await ticketRepository.updateAssignment(id, agentId || null);
  return getTicketById(id);
}

module.exports = {
  listTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
  updateStatus,
  updateAssignment,
  calculateDueDate,
};
