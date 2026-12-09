const jwt = require('jsonwebtoken');
const axios = require('axios');
const fs = require('fs');

const SECRET_RESPONSE_FIELDS = ['access_token', 'refresh_token', 'id_token', 'client_secret'];

function redactTokenPayload(data) {
  if (!data || typeof data !== 'object') {
    return data;
  }
  const copy = { ...data };
  for (const field of SECRET_RESPONSE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(copy, field)) {
      copy[field] = '[redacted]';
    }
  }
  return copy;
}

/**
 * Generates a JWT client secret for OAuth authentication
 * @param {string} keyContent - The private key content in PEM format
 * @param {string} clientId - Apple Search Ads Client ID
 * @param {string} teamId - Apple Search Ads Team ID
 * @param {string} keyId - Apple Search Ads Key ID
 * @returns {string} JWT token signed with ES256 algorithm
 */
function generateClientSecret(keyContent, clientId, teamId, keyId) {
  const audience = 'https://appleid.apple.com';
  const algorithm = 'ES256';
  
  // Define issue timestamp
  const issuedAt = Math.floor(Date.now() / 1000);
  // Define expiration timestamp (180 days from issue - Apple's maximum)
  const expiration = issuedAt + (86400 * 180);
  
  // Define JWT headers
  const headers = {
    alg: algorithm,
    kid: keyId
  };
  
  // Define JWT payload
  const payload = {
    sub: clientId,
    aud: audience,
    iat: issuedAt,
    exp: expiration,
    iss: teamId
  };
  
  // Generate and return the JWT
  const clientSecret = jwt.sign(payload, keyContent, {
    algorithm: algorithm,
    header: headers
  });
  
  return clientSecret;
}

/**
 * Requests an OAuth access token from Apple using the client secret
 * @param {string} clientSecret - JWT client secret
 * @param {string} clientId - Apple Search Ads Client ID
 * @param {boolean} verbose - Whether to log verbose output
 * @returns {Promise<string>} Access token for API authentication
 */
async function getAccessToken(clientSecret, clientId, verbose = false) {
  try {
    const response = await axios.post(
      'https://appleid.apple.com/auth/oauth2/token',
      new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'searchadsorg'
      }),
      {
        headers: {
          'Host': 'appleid.apple.com',
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );
    
    if (verbose) {
      console.log('OAuth token response:', redactTokenPayload(response.data));
    }
    
    return response.data.access_token;
  } catch (error) {
    if (error.response) {
      throw new Error(`OAuth token request failed: ${JSON.stringify(error.response.data)}`);
    }
    throw error;
  }
}

/**
 * Reads the private key from a file or returns the content directly
 * @param {string|null} keyFilePath - Path to the key file
 * @param {string|null} keyContent - Direct key content
 * @param {string} certificatesDir - Base directory for certificates
 * @returns {string} The key file content
 */
function readKeyFile(keyFilePath, keyContent, certificatesDir) {
  if (keyContent) {
    return keyContent;
  }
  
  if (!keyFilePath) {
    throw new Error('Either keyFilePath or keyContent must be provided');
  }
  
  // Determine the full path
  const fullPath = keyFilePath.startsWith('/') 
    ? keyFilePath 
    : `${certificatesDir}${keyFilePath}`;
  
  try {
    return fs.readFileSync(fullPath, 'utf8');
  } catch (error) {
    throw new Error(`Failed to read key file at ${fullPath}: ${error.message}`);
  }
}

/**
 * AuthManager class to handle token caching and renewal
 */
class AuthManager {
  constructor(config) {
    this.config = config;
    this.accessToken = null;
    this.clientSecret = null;
  }
  
  /**
   * Gets or generates an access token
   * @returns {Promise<string>} Valid access token
   */
  async getAccessToken() {
    // If we already have a token, return it
    if (this.accessToken) {
      return this.accessToken;
    }
    
    // Read the key file
    const keyContent = readKeyFile(
      this.config.keyFile,
      this.config.keyContent,
      this.config.certificatesDir
    );
    
    // Generate client secret if needed
    if (!this.clientSecret) {
      this.clientSecret = generateClientSecret(
        keyContent,
        this.config.clientId,
        this.config.teamId,
        this.config.keyId
      );
      
      if (this.config.verbose) {
        console.log('Generated client secret: [redacted]');
      }
    }
    
    // Get access token
    this.accessToken = await getAccessToken(
      this.clientSecret,
      this.config.clientId,
      this.config.verbose
    );
    
    if (this.config.verbose) {
      console.log('Obtained access token: [redacted]');
    }
    
    return this.accessToken;
  }
  
  /**
   * Clears the cached access token (used for token renewal)
   */
  clearAccessToken() {
    this.accessToken = null;
  }
  
  /**
   * Gets the key content for v3 certificate authentication
   * @returns {string} Key file content
   */
  getKeyContent() {
    return readKeyFile(
      this.config.keyFile,
      this.config.keyContent,
      this.config.certificatesDir
    );
  }
  
  /**
   * Gets the certificate file path for v3 certificate authentication
   * @returns {string} Full path to certificate file
   */
  getCertificatePath() {
    if (!this.config.pemFile) {
      throw new Error('PEM file not configured');
    }
    
    return this.config.pemFile.startsWith('/') 
      ? this.config.pemFile 
      : `${this.config.certificatesDir}${this.config.pemFile}`;
  }
  
  /**
   * Gets the key file path for v3 certificate authentication
   * @returns {string} Full path to key file
   */
  getKeyPath() {
    if (!this.config.keyFile) {
      throw new Error('Key file not configured');
    }
    
    return this.config.keyFile.startsWith('/') 
      ? this.config.keyFile 
      : `${this.config.certificatesDir}${this.config.keyFile}`;
  }
}

module.exports = {
  AuthManager,
  generateClientSecret,
  getAccessToken,
  readKeyFile
};
