/**
 * Creative Sets API methods
 * DEPRECATED: Most methods are deprecated since API v4
 */

/**
 * DEPRECATED: Fetches assets used with Creative Sets
 */
async function getCreativesetsAssets(adamId, countriesOrRegions, assetsGenIds = []) {
  const data = {
    countryOrRegions: countriesOrRegions,
    assetsGenIds: assetsGenIds
  };
  
  return await this.apiCall(`creativeappassets/${adamId}`, { method: 'POST', data });
}

/**
 * DEPRECATED: Creates a creative set
 */
async function createCreativeset(campaignId, adgroupId, adamId, name, languageCode, assetsGenIds) {
  const data = {
    creativeSet: {
      adamId: adamId,
      name: name,
      languageCode: languageCode,
      assetsGenIds: assetsGenIds
    }
  };
  
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/adgroupcreativesets/creativesets`,
    { method: 'POST', data }
  );
}

/**
 * DEPRECATED: Updates the status of a CreativeSet
 */
async function updateAdgroupCreativeset(campaignId, adgroupId, creativesetId, status) {
  const data = {};
  if (status !== null) {
    data.status = status;
  }
  
  return await this.apiCall(
    `campaigns/${campaignId}/adgroup/${adgroupId}/adgroupcreativeset/${creativesetId}`,
    { method: 'PUT', data }
  );
}

/**
 * DEPRECATED: Creates a Creative Set assignment to an ad group
 */
async function assignCreativesetToAdgroup(campaignId, adgroupId, creativesetId) {
  console.warn("This method is deprecated since v4");
  const data = { creativeSetId: creativesetId };
  
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/adgroupcreativesets`,
    { method: 'POST', data }
  );
}

/**
 * DEPRECATED: Fetches all Creative Sets assigned to ad groups
 */
async function findAdgroupCreativesets(
  campaignId,
  conditions = [],
  sortField = 'id',
  sortOrder = 'ASCENDING',
  limit = 1000,
  offset = 0
) {
  console.warn("This method is deprecated since v4");
  const data = {
    selector: {
      conditions: conditions,
      pagination: { offset, limit },
      orderBy: [{ field: sortField, sortOrder: sortOrder }]
    }
  };
  
  return await this.apiCall(
    `campaigns/${campaignId}/adgroupcreativesets/find`,
    { method: 'POST', data }
  );
}

/**
 * DEPRECATED: Fetches all Creative Sets assigned to an organization
 */
async function findCreativesets(conditions = [], limit = 1000, offset = 0) {
  console.warn("This method is deprecated since v4");
  const data = {
    selector: {
      pagination: { offset, limit },
      conditions: conditions
    }
  };
  
  return await this.apiCall('creativesets/find', { method: 'POST', data });
}

/**
 * DEPRECATED: Fetches asset details of a Creative Set
 */
async function getCreativeset(creativesetId, includeDeletedCreativeSetAssets = false) {
  const params = {
    includeDeletedCreativeSetAssets: includeDeletedCreativeSetAssets
  };
  
  return await this.apiCall(`creativesets/${creativesetId}`, { method: 'GET', params });
}

/**
 * DEPRECATED: Updates a Creative Set name
 */
async function updateAdgroupCreativesetName(creativesetId, name) {
  console.warn("This method is deprecated since v4");
  const data = { name: name };
  
  return await this.apiCall(`creativesets/${creativesetId}`, { method: 'PUT', data });
}

/**
 * DEPRECATED: Delete Creative Sets from a specified ad group
 */
async function deleteCreativesets(campaignId, adgroupId, ids) {
  console.warn("This method is deprecated since v4");
  const idArray = Array.isArray(ids) ? ids : [ids];
  
  return await this.apiCall(
    `campaigns/${campaignId}/adgroups/${adgroupId}/adgroupcreativesets/delete/bulk`,
    { method: 'POST', data: idArray }
  );
}

module.exports = {
  getCreativesetsAssets,
  createCreativeset,
  updateAdgroupCreativeset,
  assignCreativesetToAdgroup,
  findAdgroupCreativesets,
  findCreativesets,
  getCreativeset,
  updateAdgroupCreativesetName,
  deleteCreativesets
};
