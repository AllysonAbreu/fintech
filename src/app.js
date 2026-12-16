const express = require('express');
const logsRouter = require('./routes/logs');
const notificationsRouter = require('./routes/notifications');
const tokenRouter = require('./routes/token');
const transactionsRouter = require('./routes/transactions');
const logger = require('./services/logger');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(tokenRouter);
app.use(notificationsRouter);
app.use(transactionsRouter);
app.use(logsRouter);

logger.log('Start..');

module.exports = app;
