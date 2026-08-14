const ticketService = require('../services/ticketService');
const asyncHandler = require('../utils/asyncHandler');
const { parseTicketListQuery } = require('../validators/queryValidator');
const {
  validateCreateTicket,
  validateUpdateTicket,
  validateStatusUpdate,
  validateAssignment,
} = require('../validators/ticketValidator');

const getTickets = asyncHandler(async (req, res) => {
  const queryParams = parseTicketListQuery(req.query);
  const result = await ticketService.listTickets(queryParams);
  res.status(200).json({ success: true, data: result.data, pagination: result.pagination });
});

const getTicketById = asyncHandler(async (req, res) => {
  const ticket = await ticketService.getTicketById(req.params.id);
  res.status(200).json({ success: true, data: ticket });
});

const createTicket = asyncHandler(async (req, res) => {
  validateCreateTicket(req.body);
  const ticket = await ticketService.createTicket(req.body);
  res.status(201).json({ success: true, data: ticket, message: 'Ticket created successfully' });
});

const updateTicket = asyncHandler(async (req, res) => {
  validateUpdateTicket(req.body);
  const ticket = await ticketService.updateTicket(req.params.id, req.body);
  res.status(200).json({ success: true, data: ticket, message: 'Ticket updated successfully' });
});

const deleteTicket = asyncHandler(async (req, res) => {
  await ticketService.deleteTicket(req.params.id);
  res.status(200).json({ success: true, message: 'Ticket deleted successfully' });
});

const updateStatus = asyncHandler(async (req, res) => {
  validateStatusUpdate(req.body);
  const { status, changedBy } = req.body;
  const ticket = await ticketService.updateStatus(req.params.id, status, changedBy);
  res.status(200).json({ success: true, data: ticket, message: 'Status updated successfully' });
});

const updateAssignment = asyncHandler(async (req, res) => {
  validateAssignment(req.body);
  const ticket = await ticketService.updateAssignment(req.params.id, req.body.agentId);
  res.status(200).json({ success: true, data: ticket, message: 'Assignment updated successfully' });
});

module.exports = {
  getTickets,
  getTicketById,
  createTicket,
  updateTicket,
  deleteTicket,
  updateStatus,
  updateAssignment,
};
