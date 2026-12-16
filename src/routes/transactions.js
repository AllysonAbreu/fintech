const express = require('express');
const logger = require('../services/logger');

const router = express.Router();
const RESPONSE_HEADERS = {
       'Content-Encoding': 'identity',
       'Cache-Control': 'no-store'
};

const shouldReturnRandomError = () => Math.random() < 0.5;

const sendError = (res, message) => res
       .status(400)
       .set(Object.assign({ 'Content-Type': 'application/json' }, RESPONSE_HEADERS))
       .json({ statusCode: 400, message });

const sendCreated = (res) => res
       .status(201)
       .set(RESPONSE_HEADERS)
       .end();

router.post('/taxes-utilities', (req, res) => {
       const { status, clientIdentifier } = req.body;
       logger.log(req.body);
       logger.log(`Endpoint: /taxes-utilities | status: ${status} | clientIdentifier: ${clientIdentifier}`);

       const forcedError = typeof clientIdentifier === 'string'
              && clientIdentifier.includes('teste-resiliencia-');
       if (forcedError || shouldReturnRandomError()) {
              logger.log(`Error returned by /taxes-utilities | status: ${status}`);
              return sendError(res, 'Invalid document number');
       }

       return sendCreated(res);
});

router.post('/dda', (req, res) => {
       const { clientDocument } = req.body;
       logger.log(req.body);
       logger.log(`Endpoint: /dda | clientDocument: ${clientDocument}`);

       if (shouldReturnRandomError()) {
              logger.log(`Random error returned by /dda | clientDocument: ${clientDocument}`);
              return sendError(res, 'Blocked client document');
       }

       return sendCreated(res);
});

router.post('/vehicle-info', (req, res) => {
       const { documentNumber } = req.body;
       logger.log(req.body);
       logger.log(`Endpoint: /vehicle-info | documentNumber: ${documentNumber}`);

       if (shouldReturnRandomError()) {
              logger.log(`Random error returned by /vehicle-info | documentNumber: ${documentNumber}`);
              return sendError(res, 'Blocked document number');
       }

       return sendCreated(res);
});

router.post('/payment-vehicle', (req, res) => {
       const { paymentStatus, transactionInfo = {} } = req.body;
       const { clientIdentifier } = transactionInfo || {};
       logger.log(req.body);
       logger.log(`Endpoint: /payment-vehicle | status: ${paymentStatus}`);

       const forcedError = typeof clientIdentifier === 'string'
              && clientIdentifier.includes('teste-resiliencia-');
       if (forcedError || shouldReturnRandomError()) {
              logger.log(`Error returned by /payment-vehicle | status: ${paymentStatus}`);
              return sendError(res, 'Blocked document number');
       }

       return sendCreated(res);
});

module.exports = router;
