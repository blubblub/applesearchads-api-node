/**
 * Ads API methods
 */

async function createAd(campaignId, adgroupId, name, creativeId, status) {
  const data = { name, creativeId, status };
  
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/ads`,
    { method: 'POST', data }
  );
}

async function findAds(
  campaignId,
  fields = null,
  sortField = 'creativeType',
  sortOrder = 'ASCENDING',
  conditions = [],
  limit = 1000,
  offset = 0
) {
  const data = {
    fields,
    pagination: { offset, limit },
    orderBy: [{ field: sortField, sortOrder: sortOrder }],
    conditions: conditions
  };
  
  return await this.apiCall(`campaigns/${campaignId}/ads/find`, { method: 'POST', data });
}

async function getAd(campaignId, adgroupId, adId) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/ads/${adId}`,
    { method: 'GET' }
  );
}

async function getAllAds(campaignId, adgroupId) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/ads`,
    { method: 'GET' }
  );
}

async function updateAd(campaignId, adgroupId, adId, name, status) {
  const data = { name, status };
  
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/ads/${adId}`,
    { method: 'PUT', data }
  );
}

async function deleteAd(campaignId, adgroupId, adId) {
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/ads/${adId}`,
    { method: 'DELETE' }
  );
}

module.exports = {
  createAd,
  findAds,
  getAd,
  getAllAds,
  updateAd,
  deleteAd
};
