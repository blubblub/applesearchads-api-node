/**
 * Ad Groups API methods
 */

/**
 * Creates an ad group as part of a campaign
 */
async function createAdgroup(
  campaignId,
  name,
  currency,
  cpcBid,
  startTime,
  endTime = null,
  cpaGoal = null,
  automatedKeywordsOptIn = false,
  age = null,
  gender = null,
  deviceClass = null,
  dayPart = null,
  adminArea = null,
  locality = null,
  appDownloaders = null
) {
  const dimensions = {};
  
  if (gender !== null || deviceClass !== null || dayPart !== null || 
      adminArea !== null || locality !== null || appDownloaders !== null) {
    if (age) dimensions.age = { included: age };
    if (gender) dimensions.gender = { included: gender };
    if (deviceClass) dimensions.deviceClass = { included: deviceClass };
    if (dayPart) dimensions.daypart = { userTime: { included: dayPart } };
    if (adminArea) dimensions.adminArea = { included: adminArea };
    if (locality) dimensions.locality = { included: locality };
    if (appDownloaders) dimensions.appDownloaders = appDownloaders;
  }
  
  const data = {
    campaignId: campaignId,
    name: name,
    automatedKeywordsOptIn: automatedKeywordsOptIn,
    defaultCpcBid: { amount: String(cpcBid), currency: currency },
    targetingDimensions: dimensions,
    orgId: this.orgId
  };
  
  if (cpaGoal !== null) {
    data.cpaGoal = { amount: String(cpaGoal), currency: currency };
  }
  
  if (startTime !== null) {
    data.startTime = startTime instanceof Date ? 
      startTime.toISOString() : 
      startTime;
  }
  
  if (endTime !== null) {
    data.endTime = endTime instanceof Date ? 
      endTime.toISOString() : 
      endTime;
  }
  
  return await this.apiCall(`campaigns/${campaignId}/adgroups`, { method: 'POST', data });
}

/**
 * Finds ad groups within a campaign
 */
async function findAdgroups(
  campaignId,
  conditions = [],
  fields = [],
  sortField = 'id',
  sortOrder = 'ASCENDING',
  limit = 1000,
  offset = 0
) {
  const data = {
    fields: fields,
    pagination: { offset, limit },
    orderBy: [{ field: sortField, sortOrder: sortOrder }],
    conditions: conditions
  };
  
  return await this.apiCall(`campaigns/${campaignId}/adgroups/find`, { method: 'POST', data });
}

/**
 * Returns all ad groups for a specified campaign
 */
async function getAdgroups(campaignId, limit = 0, offset = 0) {
  const results = [];
  let currentOffset = offset;
  const pageLimit = limit === 0 ? 1000 : limit;
  
  while (true) {
    const response = await this.apiCall(`campaigns/${campaignId}/adgroups`, {
      method: 'GET',
      limit: pageLimit,
      offset: currentOffset
    });
    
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
 * Returns a specific ad group
 */
async function getAdgroup(campaignId, adgroupId) {
  return await this.apiCall(`campaigns/${campaignId}/adgroups/${adgroupId}`, { method: 'GET' });
}

/**
 * Updates an ad group
 */
async function updateAdgroup(
  campaignId,
  adgroupId,
  name = null,
  cpaGoal = null,
  currency = null,
  cpcBid = null,
  startTime = null,
  endTime = null,
  automatedKeywordsOptIn = false,
  age = null,
  gender = null,
  deviceClass = null,
  dayPart = null,
  adminArea = null,
  locality = null,
  appDownloaders = null
) {
  const dimensions = {};
  
  if (gender !== null || deviceClass !== null || dayPart !== null || 
      adminArea !== null || locality !== null || appDownloaders !== null) {
    if (age) dimensions.age = { included: age };
    if (gender) dimensions.gender = { included: gender };
    if (deviceClass) dimensions.deviceClass = { included: deviceClass };
    if (dayPart) dimensions.daypart = { userTime: { included: dayPart } };
    if (adminArea) dimensions.adminArea = { included: adminArea };
    if (locality) dimensions.locality = { included: locality };
    if (appDownloaders) dimensions.appDownloaders = appDownloaders;
  }
  
  const data = {
    automatedKeywordsOptIn: automatedKeywordsOptIn
  };
  
  if (name !== null) data.name = name;
  if (Object.keys(dimensions).length > 0) data.targetingDimensions = dimensions;
  if (cpaGoal !== null) data.cpaGoal = { amount: String(cpaGoal), currency: currency };
  if (cpcBid !== null) data.defaultCpcBid = { amount: String(cpcBid), currency: currency };
  if (startTime !== null) {
    data.startTime = startTime instanceof Date ? 
      startTime.toISOString() : 
      startTime;
  }
  if (endTime !== null) {
    data.endTime = endTime instanceof Date ? 
      endTime.toISOString() : 
      endTime;
  }
  
  const response = await this.apiCall(`campaigns/${campaignId}/adgroups/${adgroupId}`, {
    method: 'PUT',
    data
  });
  
  if (response.error !== null) {
    console.error(response.error);
    console.error('Make sure to provide all targeting dimensions');
  }
  
  return response;
}

/**
 * Deletes an ad group
 */
async function deleteAdgroup(campaignId, adgroupId) {
  return await this.apiCall(`campaigns/${campaignId}/adgroups/${adgroupId}`, { method: 'DELETE' });
}

module.exports = {
  createAdgroup,
  findAdgroups,
  getAdgroups,
  getAdgroup,
  updateAdgroup,
  deleteAdgroup
};
