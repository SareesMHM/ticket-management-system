const AppError = require('../utils/AppError');
const { PRIORITIES, STATUSES } = require('../utils/constants');

function validateCreateTicket(body) {
  const errors = [];
  const { subject, description, customerId, categoryId, priority, agentId } = body;

  if (!subject || !String(subject).trim()) errors.push('Subject is required');
  if (subject && String(subject).length > 200) errors.push('Subject must be 200 characters or fewer');

  if (!description || !String(description).trim()) errors.push('Description is required');

  if (!customerId || !Number.isInteger(Number(customerId))) errors.push('A valid customerId is required');

  if (!categoryId || !Number.isInteger(Number(categoryId))) errors.push('A valid categoryId is required');

  if (priority && !PRIORITIES.includes(priority)) {
    errors.push(`Priority must be one of: ${PRIORITIES.join(', ')}`);
  }

  if (agentId !== undefined && agentId !== null && !Number.isInteger(Number(agentId))) {
    errors.push('agentId must be a valid integer id');
  }

  if (errors.length) {
    throw new AppError(errors.join('; '), 400);
  }
}

function validateUpdateTicket(body) {
  const errors = [];
  const { subject, description, customerId, categoryId, priority, agentId } = body;

  if (subject !== undefined && !String(subject).trim()) errors.push('Subject cannot be empty');
  if (subject && String(subject).length > 200) errors.push('Subject must be 200 characters or fewer');

  if (description !== undefined && !String(description).trim()) errors.push('Description cannot be empty');

  if (customerId !== undefined && !Number.isInteger(Number(customerId))) {
    errors.push('customerId must be a valid integer id');
  }

  if (categoryId !== undefined && !Number.isInteger(Number(categoryId))) {
    errors.push('categoryId must be a valid integer id');
  }

  if (priority !== undefined && !PRIORITIES.includes(priority)) {
    errors.push(`Priority must be one of: ${PRIORITIES.join(', ')}`);
  }

  if (agentId !== undefined && agentId !== null && !Number.isInteger(Number(agentId))) {
    errors.push('agentId must be a valid integer id');
  }

  if (errors.length) {
    throw new AppError(errors.join('; '), 400);
  }
}

function validateStatusUpdate(body) {
  const { status } = body;
  if (!status || !STATUSES.includes(status)) {
    throw new AppError(`status is required and must be one of: ${STATUSES.join(', ')}`, 400);
  }
}

function validateAssignment(body) {
  const { agentId } = body;
  if (agentId !== null && agentId !== undefined && !Number.isInteger(Number(agentId))) {
    throw new AppError('agentId must be a valid integer id, or null to unassign', 400);
  }
}

function validateComment(body) {
  const { comment } = body;
  if (!comment || !String(comment).trim()) {
    throw new AppError('Comment text is required', 400);
  }
  if (String(comment).length > 2000) {
    throw new AppError('Comment must be 2000 characters or fewer', 400);
  }
}

module.exports = {
  validateCreateTicket,
  validateUpdateTicket,
  validateStatusUpdate,
  validateAssignment,
  validateComment,
};
