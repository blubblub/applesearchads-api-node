require('dotenv').config();
const axios = require('axios');
const { AuthManager } = require('./auth');

function headersForLog(headers) {
  const logged = {};
  for (const [name, value] of Object.entries(headers || {})) {
    if (/authorization|cookie|token|secret|api-key|apikey/i.test(name)) {
      logged[name] = '[redacted]';
    } else {
      logged[name] = value;
    }
  }
  return logged;
}

/**
 * SearchAdsAPI client for interacting with Apple Search Ads API
 */
class SearchAdsAPI {
  /**
   * Creates a new SearchAdsAPI instance
   * @param {Object} config - Configuration options
   * @param {string} config.orgId - Organization ID
   * @param {string} config.clientId - Client ID for OAuth
   * @param {string} config.teamId - Team ID for OAuth
   * @param {string} config.keyId - Key ID for OAuth
   * @param {string} config.pemFile - Path to PEM certificate file
   * @param {string} config.keyFile - Path to private key file
   * @param {string} config.pemContent - Direct PEM certificate content (alternative to pemFile)
   * @param {string} config.keyContent - Direct private key content (alternative to keyFile)
   * @param {string} config.certificatesDir - Base directory for certificates
   * @param {string} config.apiVersion - API version (v3, v4, or v5)
   * @param {boolean} config.verbose - Enable verbose logging
   * @param {Object} config.customHeaders - Custom headers to include in all requests
   */
  constructor(config = {}) {
    // Load configuration from environment variables or provided config
    this.orgId = config.orgId || process.env.ORG_ID;
    this.clientId = config.clientId || process.env.CLIENT_ID;
    this.teamId = config.teamId || process.env.TEAM_ID;
    this.keyId = config.keyId || process.env.KEY_ID;
    this.pemFile = config.pemFile || process.env.PEM_FILE;
    this.keyFile = config.keyFile || process.env.KEY_FILE;
    this.pemContent = config.pemContent;
    this.keyContent = config.keyContent;
    this.certificatesDir = config.certificatesDir || process.env.CERTIFICATES_DIR_PATH || './';
    this.apiVersion = config.apiVersion || process.env.API_VERSION || 'v5';
    this.verbose = config.verbose !== undefined ? config.verbose : (process.env.VERBOSE === 'true');
    this.customHeaders = config.customHeaders || {};
    
    // Validate required configuration
    if (!this.orgId) {
      throw new Error('ORG_ID is required');
    }
    
    if (!(this.pemFile || this.pemContent) || !(this.keyFile || this.keyContent)) {
      throw new Error('Certificate and key files (or content) are required');
    }
    
    // Determine API version based on keyId
    if (!this.keyId && this.apiVersion !== 'v3') {
      console.warn('KEY_ID not provided, forcing API version to v3');
      this.apiVersion = 'v3';
    }
    
    // Initialize authentication manager
    this.authManager = new AuthManager({
      clientId: this.clientId,
      teamId: this.teamId,
      keyId: this.keyId,
      pemFile: this.pemFile,
      keyFile: this.keyFile,
      pemContent: this.pemContent,
      keyContent: this.keyContent,
      certificatesDir: this.certificatesDir,
      verbose: this.verbose
    });
    
    // Base URL for API
    this.baseUrl = 'https://api.searchads.apple.com/api';
    
    // Import API modules and bind them to this instance
    this._initializeApiModules();
  }
  
  /**
   * Initialize and bind all API module methods to this instance
   * @private
   */
  _initializeApiModules() {
    // Import all API modules
    const campaigns = require('./api/campaigns');
    const budgetOrders = require('./api/budgetOrders');
    const adgroups = require('./api/adgroups');
    const keywords = require('./api/keywords');
    const negativeKeywords = require('./api/negativeKeywords');
    const creativesets = require('./api/creativesets');
    const productPages = require('./api/productPages');
    const ads = require('./api/ads');
    const reporting = require('./api/reporting');
    const geo = require('./api/geo');
    
    // Bind all methods from each module to this instance
    const modules = [
      campaigns,
      budgetOrders,
      adgroups,
      keywords,
      negativeKeywords,
      creativesets,
      productPages,
      ads,
      reporting,
      geo
    ];
    
    modules.forEach(module => {
      Object.keys(module).forEach(methodName => {
        if (typeof module[methodName] === 'function') {
          this[methodName] = module[methodName].bind(this);
        }
      });
    });
  }
  
  /**
   * Makes an API call to Apple Search Ads
   * @param {string} endpoint - API endpoint path (without version prefix)
   * @param {Object} options - Request options
   * @param {string} options.method - HTTP method (GET, POST, PUT, DELETE)
   * @param {Object} options.data - Request body data
   * @param {Object} options.params - URL query parameters
   * @param {Object} options.headers - Additional headers
   * @param {number} options.limit - Pagination limit
   * @param {number} options.offset - Pagination offset
   * @returns {Promise<Object>} API response data
   */
  async apiCall(endpoint, options = {}) {
    const {
      method = 'GET',
      data = null,
      params = {},
      headers = {},
      limit = null,
      offset = null
    } = options;
    
    // Build full URL
    const path = `${this.apiVersion}/${endpoint}`;
    const url = `${this.baseUrl}/${path}`;
    
    // Build query parameters
    const queryParams = { ...params };
    if (limit !== null) {
      queryParams.limit = limit;
    }
    if (offset !== null) {
      queryParams.offset = offset;
    }
    
    // Try up to 2 times (initial + 1 retry for token expiration)
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        // Build request headers
        const requestHeaders = {
          ...this.customHeaders,
          ...headers
        };
        
        // Configure authentication based on API version
        if (this.apiVersion === 'v3') {
          // v3 uses certificate authentication
          requestHeaders['Authorization'] = `orgId=${this.orgId}`;
        } else {
          // v4 and v5 use OAuth Bearer token
          const accessToken = await this.authManager.getAccessToken();
          requestHeaders['Authorization'] = `Bearer ${accessToken}`;
          requestHeaders['X-AP-Context'] = `orgId=${this.orgId}`;
        }
        
        // Build axios config
        const axiosConfig = {
          method: method.toUpperCase(),
          url,
          headers: requestHeaders,
          params: queryParams
        };
        
        // Add request body if provided
        if (data) {
          axiosConfig.data = data;
        }
        
        // For v3, add certificate files
        if (this.apiVersion === 'v3') {
          axiosConfig.httpsAgent = new (require('https').Agent)({
            cert: require('fs').readFileSync(this.authManager.getCertificatePath()),
            key: require('fs').readFileSync(this.authManager.getKeyPath())
          });
        }
        
        // Log request if verbose
        if (this.verbose) {
          console.log('API Request:', {
            method: axiosConfig.method,
            url: axiosConfig.url,
            params: queryParams,
            data: data,
            headers: headersForLog(requestHeaders)
          });
        }
        
        // Make the request
        const response = await axios(axiosConfig);
        
        // Log response if verbose
        if (this.verbose) {
          console.log('API Response:', {
            status: response.status,
            statusText: response.statusText,
            data: response.data
          });
        }
        
        // Check for errors in response
        if (response.data && response.data.error) {
          throw new Error(JSON.stringify(response.data.error));
        }
        
        return response.data;
        
      } catch (error) {
        // Check if this is a token expiration error
        const isTokenExpired = error.response && (
          error.response.status === 401 ||
          (error.response.data && 
           typeof error.response.data === 'string' && 
           error.response.data.includes('Expired Token'))
        );
        
        // If token expired and this is v4/v5, retry once
        if (isTokenExpired && this.apiVersion !== 'v3' && attempt === 0) {
          if (this.verbose) {
            console.log('Token expired, renewing and retrying...');
          }
          this.authManager.clearAccessToken();
          continue;
        }
        
        // Handle other errors
        if (error.response) {
          const errorMessage = error.response.data ? 
            JSON.stringify(error.response.data) : 
            `HTTP ${error.response.status}: ${error.response.statusText}`;
          throw new Error(`API request failed: ${errorMessage}`);
        }
        
        throw error;
      }
    }
  }
}

module.exports = SearchAdsAPI;
