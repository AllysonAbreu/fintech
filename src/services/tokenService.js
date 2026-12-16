const crypto = require('crypto');
const request = require('sync-request');

const TOKEN_CACHE_TTL_MS = 5 * 60 * 1000;
const tokenCache = new Map();

const getToken = ({ client_id, client_secret, grant_type }) => {
       const cacheKey = crypto.createHash('sha256')
              .update(JSON.stringify([client_id, client_secret]))
              .digest('hex');
       const now = Date.now();

       for (const [key, entry] of tokenCache) {
              if (entry.expiresAt <= now) {
                     tokenCache.delete(key);
              }
       }

       const cachedToken = tokenCache.get(cacheKey);
       if (cachedToken && cachedToken.expiresAt > now) {
              return cachedToken.response;
       }

       const upstreamResponse = request('POST', process.env.TOKEN_EXTERNAL_URL, {
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              form: { client_id, client_secret, grant_type }
       });

       if (upstreamResponse.statusCode < 200 || upstreamResponse.statusCode >= 300) {
              const error = new Error(`Token service returned status ${upstreamResponse.statusCode}`);
              error.code = 'TOKEN_SERVICE_STATUS';
              throw error;
       }

       const tokenResponse = JSON.parse(upstreamResponse.getBody('utf8'));
       if (!tokenResponse.access_token) {
              const error = new Error('Token service response did not contain an access_token');
              error.code = 'TOKEN_SERVICE_INVALID_RESPONSE';
              throw error;
       }

       const upstreamTtl = Number(tokenResponse.expires_in) * 1000;
       const cacheTtl = upstreamTtl > 0
              ? Math.min(TOKEN_CACHE_TTL_MS, upstreamTtl)
              : TOKEN_CACHE_TTL_MS;

       tokenCache.set(cacheKey, {
              response: tokenResponse,
              expiresAt: Date.now() + cacheTtl
       });

       return tokenResponse;
};

module.exports = { getToken };
