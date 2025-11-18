/**
 * Targeting Keywords API methods
 */

/**
 * Creates targeting keywords to use in ad groups
 * @param {Array} keywords - Array of keyword objects with text, matchType, bidAmount
 */
async function addTargetingKeywords(campaignId, adgroupId, keywords) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/targetingkeywords/bulk`,
    { method: 'POST', data: keywords }
  );
}

/**
 * Fetches keywords used in ad groups
 */
async function findTargetingKeywords(
  campaignId,
  adgroupId,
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
    `campaigns/${campaignId}/adgroups/targetingkeywords/find`,
    { method: 'POST', data }
  );
}

/**
 * Fetches a specific targeting keyword
 */
async function getTargetingKeyword(campaignId, adgroupId, keywordId) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroup/${adgroupId}/targetingkeywords/${keywordId}`,
    { method: 'GET' }
  );
}

/**
 * Fetches all targeting keywords used in ad groups
 */
async function getTargetingKeywords(campaignId, adgroupId, limit = 0, offset = 0) {
  const results = [];
  let currentOffset = offset;
  const pageLimit = limit === 0 ? 1000 : limit;
  
  while (true) {
    const response = await this.apiCall(
      `campaigns/${campaignId}/adgroups/${adgroupId}/targetingkeywords/`,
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

/**
 * Updates targeting keywords used in ad groups
 * @param {Array} keywords - Array of keyword objects with id, status, bidAmount
 */
async function updateTargetingKeywords(campaignId, adgroupId, keywords) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/targetingkeywords/bulk`,
    { method: 'PUT', data: keywords }
  );
}

/**
 * Deletes a targeting keyword in an ad group
 */
async function deleteTargetingKeyword(campaignId, adgroupId, keywordId) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/targetingkeywords/${keywordId}`,
    { method: 'DELETE' }
  );
}

/**
 * Deletes targeting keywords from ad groups (bulk)
 */
async function deleteTargetingKeywords(campaignId, adgroupId) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/targetingkeywords/delete/bulk`,
    { method: 'POST' }
  );
}

module.exports = {
  addTargetingKeywords,
  findTargetingKeywords,
  getTargetingKeyword,
  getTargetingKeywords,
  updateTargetingKeywords,
  deleteTargetingKeyword,
  deleteTargetingKeywords
};
