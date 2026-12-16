const express = require('express');
const logger = require('../services/logger');

const router = express.Router();

router.post('/notification-external', (req, res) => {
       logger.log(`Endpoint notification external: ${JSON.stringify(req.body)}`);
       return res.status(201).send();
});

module.exports = router;
