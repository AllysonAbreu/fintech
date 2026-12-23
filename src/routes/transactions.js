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
       const { clientIdentifier } = req.body;
       logger.log({ event: '/taxes-utilities', clientIdentifier });

       const forcedError = typeof clientIdentifier === 'string'
              && clientIdentifier.includes('teste-resiliencia-');
       //if (forcedError && shouldReturnRandomError()) {
         //     logger.log({ event: 'error returned by /taxes-utilities' });
           //   return sendError(res, 'Invalid document number');
       //}

       return sendCreated(res);
});

router.post('/dda', (req, res) => {
       const { clientDocument } = req.body;
       logger.log({ event: '/dda', clientDocument });

       if (shouldReturnRandomError()) {
              logger.log({ event: 'random error returned by /dda', clientDocument });
              return sendError(res, 'Blocked client document');
       }

       return sendCreated(res);
});

router.post('/vehicle-info', (req, res) => {
       const { documentNumber } = req.body;
       logger.log({ event: '/vehicle-info', documentNumber });

       if (shouldReturnRandomError()) {
              logger.log({ event: 'random error returned by /vehicle-info', documentNumber });
              return sendError(res, 'Blocked document number');
       }

       return sendCreated(res);
});

router.post('/payment-vehicle', (req, res) => {
      // const { transactionInfo = {} } = req.body;
       //const { clientIdentifier } = transactionInfo || {};
       logger.log({ event: '/payment-vehicle', "Req a rota de débitos veiculares" });

       //const forcedError = typeof clientIdentifier === 'string'
         //     && clientIdentifier.includes('teste-resiliencia-');
       //if (forcedError && shouldReturnRandomError()) {
         //     logger.log({ event: 'error returned by /payment-vehicle' });
           //   return sendError(res, 'Blocked document number');
       //}

       return sendCreated(res);
});

module.exports = router;
