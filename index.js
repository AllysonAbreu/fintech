const express = require('express');
const logsRouter = require('./src/routes/logs');
const notificationsRouter = require('./src/routes/notifications');
const tokenRouter = require('./src/routes/token');
const transactionsRouter = require('./src/routes/transactions');
const logger = require('./src/services/logger');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(tokenRouter);
app.use(notificationsRouter);
app.use(transactionsRouter);
app.use(logsRouter);

app.get('/', (req, res) => res.redirect('/visualizaLogs'));

logger.log('Start..');

if (!process.env.VERCEL) {
       app.listen(port, () => {
              logger.log(`Listening on port ${port}`);
       });
}

module.exports = app;
