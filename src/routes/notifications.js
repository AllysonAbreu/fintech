const express = require('express');
const logger = require('../services/logger');

const router = express.Router();

router.post('/notification-external', (req, res) => {
       logger.log({ event: 'notification-external' });
       return res.status(201).send();
});

module.exports = router;
