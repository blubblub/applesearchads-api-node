/**
 * Apple Search Ads API - Node.js Wrapper
 * 
 * A comprehensive Node.js client for the Apple Search Ads API
 * supporting campaigns, ad groups, keywords, reporting, and more.
 * 
 * @module applesearchads-api-node
 * @example
 * const SearchAdsAPI = require('applesearchads-api-node');
 * 
 * const api = new SearchAdsAPI();
 * 
 * // Get all campaigns
 * const campaigns = await api.getCampaigns();
 * 
 * // Get campaign reports
 * const report = await api.getCampaignsReportByDate('2024-01-01', '2024-01-31');
 */

const SearchAdsAPI = require('./src/client');

module.exports = SearchAdsAPI;
module.exports.default = SearchAdsAPI;
module.exports.SearchAdsAPI = SearchAdsAPI;
