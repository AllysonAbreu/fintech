const express = require('express');
const logger = require('../services/logger');
const tokenService = require('../services/tokenService');

const router = express.Router();

router.post('/token-external', (req, res) => {
       logger.log({ event: 'token-issued' });
       return res.json(tokenService.getToken());
});

module.exports = router;
