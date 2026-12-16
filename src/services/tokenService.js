const crypto = require('crypto');

const TOKEN_CACHE_TTL_MS = 5 * 60 * 1000;
let currentToken;
let tokenExpiresAt = 0;

const getToken = () => {
       const now = Date.now();

       if (!currentToken || now >= tokenExpiresAt) {
              currentToken = crypto.randomBytes(32).toString('hex');
              tokenExpiresAt = now + TOKEN_CACHE_TTL_MS;
       }

       return {
              access_token: currentToken,
              token_type: 'Bearer',
              expires_in: Math.ceil((tokenExpiresAt - now) / 1000),
              scope: 'oob'
       };
};

module.exports = { getToken };
