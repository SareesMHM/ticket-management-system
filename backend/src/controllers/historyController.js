const historyRepository = require('../repositories/historyRepository');
const ticketRepository = require('../repositories/ticketRepository');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// Not in the minimum required API list, but the ticket details page needs
// to render status history, so it's exposed as its own endpoint here.
const getHistory = asyncHandler(async (req, res) => {
  const exists = await ticketRepository.exists(req.params.id);
  if (!exists) throw new AppError('Ticket not found', 404);

  const history = await historyRepository.findByTicketId(req.params.id);
  res.status(200).json({ success: true, data: history });
});

module.exports = { getHistory };
