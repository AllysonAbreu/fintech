const express = require('express');
const logger = require('../services/logger');
const tokenService = require('../services/tokenService');

const router = express.Router();

router.post('/token-external', (req, res) => {
       const { client_id, client_secret, grant_type } = req.body;
       logger.log(`Endpoint token notification external: client_id: ${client_id} grant_type: ${grant_type}`);

       if (!client_id || !client_secret || !grant_type) {
              return res.status(400).json({
                     message: 'client_id, client_secret and grant_type are required'
              });
       }

       if (!process.env.TOKEN_EXTERNAL_URL) {
              logger.log('TOKEN_EXTERNAL_URL is not configured');
              return res.status(503).json({ message: 'Token service is not configured' });
       }

       try {
              return res.json(tokenService.getToken({ client_id, client_secret, grant_type }));
       } catch (error) {
              logger.log(`Token service request failed: ${error.message}`);
              if (error.code === 'TOKEN_SERVICE_INVALID_RESPONSE') {
                     return res.status(502).json({ message: 'Invalid response from token service' });
              }
              return res.status(502).json({ message: 'Unable to retrieve token from token service' });
       }
});

module.exports = router;
