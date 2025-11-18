/**
 * Negative Keywords API methods
 */

// Campaign-level Negative Keywords

async function addCampaignNegativeKeywords(campaignId, keywords) {
  return await this.apiCall(
    `campaigns/${campaignId}/negativekeywords/bulk`,
    { method: 'POST', data: keywords }
  );
}

async function findCampaignNegativeKeywords(
  campaignId,
  sortField = 'id',
  sortOrder = 'ASCENDING',
  conditions = [],
  limit = 1000,
  offset = 0
) {
  const data = {
    pagination: { offset, limit },
    orderBy: [{ field: sortField, sortOrder: sortOrder }],
    conditions: conditions
  };
  
  return await this.apiCall(
    `campaigns/${campaignId}/negativekeywords/find`,
    { method: 'POST', data }
  );
}

async function getCampaignNegativeKeyword(campaignId, keywordId) {
  return await this.apiCall(
    `campaigns/${campaignId}/negativekeywords/${keywordId}`,
    { method: 'GET' }
  );
}

async function getCampaignNegativeKeywords(campaignId, limit = 0, offset = 0) {
  const results = [];
  let currentOffset = offset;
  const pageLimit = limit === 0 ? 1000 : limit;
  
  while (true) {
    const response = await this.apiCall(
      `campaigns/${campaignId}/negativekeywords`,
      { method: 'GET', limit: pageLimit, offset: currentOffset }
    );
    
    if (!response || !response.data) break;
    
    results.push(...response.data);
    
    const totalResults = response.pagination?.totalResults || 0;
    const itemsPerPage = response.pagination?.itemsPerPage || 0;
    
    if (limit > 0 && results.length >= limit) break;
    if (results.length >= totalResults) break;
    
    currentOffset += itemsPerPage;
  }
  
  return results;
}

async function updateCampaignNegativeKeywords(campaignId, keywords) {
  return await this.apiCall(
    `campaigns/${campaignId}/negativekeywords/bulk`,
    { method: 'PUT', data: keywords }
  );
}

async function deleteCampaignNegativeKeywords(campaignId, keywordIds) {
  return await this.apiCall(
    `campaigns/${campaignId}/negativekeywords/delete/bulk`,
    { method: 'POST', data: keywordIds }
  );
}

// Ad Group-level Negative Keywords

async function addAdgroupNegativeKeywords(campaignId, adgroupId, keywords) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/negativekeywords/bulk`,
    { method: 'POST', data: keywords }
  );
}

async function findAdgroupNegativeKeywords(
  campaignId,
  sortField = 'id',
  sortOrder = 'ASCENDING',
  conditions = [],
  limit = 1000,
  offset = 0
) {
  const data = {
    pagination: { offset, limit },
    orderBy: [{ field: sortField, sortOrder: sortOrder }],
    conditions: conditions
  };
  
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/negativekeywords/find`,
    { method: 'POST', data }
  );
}

async function getAdgroupNegativeKeyword(campaignId, adgroupId, keywordId) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/negativekeywords/${keywordId}`,
    { method: 'GET' }
  );
}

async function getAdgroupNegativeKeywords(campaignId, adgroupId) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/negativekeywords`,
    { method: 'GET' }
  );
}

async function updateAdgroupNegativeKeywords(campaignId, adgroupId, keywords) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/negativekeywords/bulk`,
    { method: 'PUT', data: keywords }
  );
}

async function deleteAdgroupNegativeKeywords(campaignId, adgroupId, keywordIds) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/negativekeywords/delete/bulk`,
    { method: 'POST', data: keywordIds }
  );
}

module.exports = {
  // Campaign-level
  addCampaignNegativeKeywords,
  findCampaignNegativeKeywords,
  getCampaignNegativeKeyword,
  getCampaignNegativeKeywords,
  updateCampaignNegativeKeywords,
  deleteCampaignNegativeKeywords,
  // Ad group-level
  addAdgroupNegativeKeywords,
  findAdgroupNegativeKeywords,
  getAdgroupNegativeKeyword,
  getAdgroupNegativeKeywords,
  updateAdgroupNegativeKeywords,
  deleteAdgroupNegativeKeywords
};
