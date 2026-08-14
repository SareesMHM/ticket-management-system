const commentService = require('../services/commentService');
const asyncHandler = require('../utils/asyncHandler');
const { validateComment } = require('../validators/ticketValidator');

const getComments = asyncHandler(async (req, res) => {
  const comments = await commentService.listComments(req.params.id);
  res.status(200).json({ success: true, data: comments });
});

const addComment = asyncHandler(async (req, res) => {
  validateComment(req.body);
  const comment = await commentService.addComment(req.params.id, req.body);
  res.status(201).json({ success: true, data: comment, message: 'Comment added successfully' });
});

module.exports = { getComments, addComment };
