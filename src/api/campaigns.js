/**
 * Campaign API methods
 */

/**
 * Creates a campaign to promote an app
 */
async function createCampaign(appId, countries, name, budget, dailyBudget, currency) {
  const data = {
    orgId: this.orgId,
    name: name,
    budgetAmount: { amount: String(budget), currency: currency },
    dailyBudgetAmount: { amount: String(dailyBudget), currency: currency },
    adamId: appId,
    countriesOrRegions: countries
  };
  
  return await this.apiCall('campaigns', { method: 'POST', data });
}

/**
 * Finds campaigns using search criteria
 */
async function findCampaigns(sortField = 'id', sortOrder = 'ASCENDING', conditions = [], limit = 1000, offset = 0) {
  const data = {
    pagination: { offset, limit },
    orderBy: [{ field: sortField, sortOrder: sortOrder }],
    conditions: conditions
  };
  
  return await this.apiCall('campaigns/find', { method: 'POST', data });
}

/**
 * Returns a campaign by ID
 */
async function getCampaign(campaignId) {
  const response = await this.apiCall(`campaigns/${campaignId}`, { method: 'GET' });
  return response.data;
}

/**
 * Returns all campaigns for an org
 * Use limit=0 to get all campaigns with automatic pagination
 */
async function getCampaigns(limit = 0, offset = 0) {
  const results = [];
  let currentOffset = offset;
  const pageLimit = limit === 0 ? 1000 : limit;
  let retries = 0;
  
  while (true) {
    const response = await this.apiCall('campaigns', { 
      method: 'GET', 
      limit: pageLimit, 
      offset: currentOffset 
    });
    
    if (!response || !response.data) {
      retries++;
      if (retries > 3) break;
      await new Promise(resolve => setTimeout(resolve, 500));
      continue;
    }
    
    results.push(...response.data);
    
    const totalResults = response.pagination?.totalResults || 0;
    const itemsPerPage = response.pagination?.itemsPerPage || 0;
    
    if (limit > 0 && results.length >= limit) break;
    if (results.length >= totalResults) break;
    
    currentOffset += itemsPerPage;
    retries = 0;
  }
  
  return results;
}

/**
 * Updates a campaign by ID
 */
async function updateCampaign(
  campaignId,
  countries = null,
  name = null,
  budget = null,
  dailyBudget = null,
  currency = null,
  status = null,
  adamId = null
) {
  const edit = {};
  
  if (countries) edit.countriesOrRegions = countries;
  if (name) edit.name = name;
  if (budget) edit.budgetAmount = { amount: String(budget), currency };
  if (dailyBudget) edit.dailyBudgetAmount = { amount: String(dailyBudget), currency };
  if (status) edit.status = status;
  if (adamId) edit.adamId = adamId;
  
  const data = { campaign: edit };
  
  return await this.apiCall(`campaigns/${campaignId}`, { method: 'PUT', data });
}

/**
 * Deletes a campaign by ID
 */
async function deleteCampaign(campaignId) {
  return await this.apiCall(`campaigns/${campaignId}`, { method: 'DELETE' });
}

module.exports = {
  createCampaign,
  findCampaigns,
  getCampaign,
  getCampaigns,
  updateCampaign,
  deleteCampaign
};
