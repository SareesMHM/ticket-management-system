const lookupRepository = require('../repositories/lookupRepository');
const asyncHandler = require('../utils/asyncHandler');

// These support the React forms/filters (customer picker, agent picker,
// category picker). Not in the minimum required list but needed so the
// frontend isn't hardcoding dropdown values.

const getCustomers = asyncHandler(async (req, res) => {
  const customers = await lookupRepository.findAllCustomers();
  res.status(200).json({ success: true, data: customers });
});

const getAgents = asyncHandler(async (req, res) => {
  const agents = await lookupRepository.findAllAgents();
  res.status(200).json({ success: true, data: agents });
});

const getCategories = asyncHandler(async (req, res) => {
  const categories = await lookupRepository.findAllCategories();
  res.status(200).json({ success: true, data: categories });
});

module.exports = { getCustomers, getAgents, getCategories };
