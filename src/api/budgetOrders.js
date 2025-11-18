/**
 * Budget Orders API methods
 */

/**
 * Fetches a specific budget order by ID
 */
async function getBudgetOrder(boId) {
  const response = await this.apiCall(`budgetorders/${boId}`, { method: 'GET' });
  return response.data;
}

/**
 * Fetches all assigned budget orders for an organization
 */
async function getAllBudgetOrders() {
  const response = await this.apiCall('budgetorders', { method: 'GET' });
  return response.data;
}

module.exports = {
  getBudgetOrder,
  getAllBudgetOrders
};
