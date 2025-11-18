/**
 * Geo Search API methods
 */

async function geoSearch(word, entity = 'Country', countryCode = 'GB', limit = 100, offset = 0) {
  const params = {
    query: word,
    countrycode: countryCode,
    entity: entity,
    offset,
    limit
  };
  
  return await this.apiCall('search/geo', { method: 'GET', params });
}

async function getAdminAreas(countryCode) {
  const response = await this.apiCall('search/geo', {
    method: 'GET',
    params: { entity: 'AdminArea', countrycode: countryCode }
  });
  
  return response.data;
}

async function getLocalities(countryCode) {
  const response = await this.apiCall('search/geo', {
    method: 'GET',
    params: { entity: 'Locality', countrycode: countryCode }
  });
  
  return response.data;
}

async function getGeoLocationsList(geoId, entity, limit = 1000, offset = 0) {
  const data = { id: geoId, entity };
  
  const response = await this.apiCall('search/geo', {
    method: 'POST',
    data,
    params: { limit, offset }
  });
  
  return response.data;
}

module.exports = {
  geoSearch,
  getAdminAreas,
  getLocalities,
  getGeoLocationsList
};
