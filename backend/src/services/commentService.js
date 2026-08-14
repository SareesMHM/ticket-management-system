const commentRepository = require('../repositories/commentRepository');
const ticketRepository = require('../repositories/ticketRepository');
const AppError = require('../utils/AppError');

async function listComments(ticketId) {
  const exists = await ticketRepository.exists(ticketId);
  if (!exists) throw new AppError('Ticket not found', 404);
  return commentRepository.findByTicketId(ticketId);
}

async function addComment(ticketId, { userId, comment }) {
  const exists = await ticketRepository.exists(ticketId);
  if (!exists) throw new AppError('Ticket not found', 404);

  const id = await commentRepository.create({ ticketId, userId, comment: comment.trim() });
  return commentRepository.findById(id);
}

module.exports = { listComments, addComment };
