const express = require('express');
const ticketController = require('../controllers/ticketController');
const commentController = require('../controllers/commentController');
const historyController = require('../controllers/historyController');

const router = express.Router();

router.get('/', ticketController.getTickets);
router.post('/', ticketController.createTicket);
router.get('/:id', ticketController.getTicketById);
router.put('/:id', ticketController.updateTicket);
router.delete('/:id', ticketController.deleteTicket);

router.put('/:id/status', ticketController.updateStatus);
router.put('/:id/assignment', ticketController.updateAssignment);

router.get('/:id/comments', commentController.getComments);
router.post('/:id/comments', commentController.addComment);

router.get('/:id/history', historyController.getHistory);

module.exports = router;
