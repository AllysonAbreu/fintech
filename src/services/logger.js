const dateFormat = require('dateformat');

const MAX_LOGS = 1000;
const logs = [];

const log = (message) => {
       logs.push({
              timestamp: dateFormat(new Date(), 'dd/mm/yyyy HH:MM:ss'),
              message: typeof message === 'string' ? message : JSON.stringify(message)
       });

       if (logs.length > MAX_LOGS) {
              logs.shift();
       }
};

const getLogs = () => logs.slice();

module.exports = { log, getLogs };
