/**
 * Product Pages API methods
 */

async function getProductPages(adamId, name = null, states = null) {
  const params = {};
  if (name !== null) params.name = name;
  if (states !== null) params.states = states;
  
  return await this.apiCall(`apps/${adamId}/product-pages`, { method: 'GET', params });
}

async function getProductPageByIdentifier(adamId, productPageId) {
  return await this.apiCall(`apps/${adamId}/product-pages/${productPageId}`, { method: 'GET' });
}

async function getProductPageLocales(adamId, productPageId, expand, languages, languageCodes, deviceClasses) {
  const params = {
    expand,
    languages,
    languageCodes,
    deviceClasses
  };
  
  return await this.apiCall(
    `apps/${adamId}/product-pages/${productPageId}/locale-details`,
    { method: 'GET', params }
  );
}

async function getSupportedLanguages(countriesOrRegions) {
  const params = { countriesOrRegions };
  return await this.apiCall('countries-or-regions', { method: 'GET', params });
}

async function getAppPreviewDeviceSizes() {
  return await this.apiCall('creativeappmappings/devices', { method: 'GET' });
}

module.exports = {
  getProductPages,
  getProductPageByIdentifier,
  getProductPageLocales,
  getSupportedLanguages,
  getAppPreviewDeviceSizes
};
