const app = require('./src/app');

const port = process.env.PORT || 3000;

if (!process.env.VERCEL) {
       app.listen(port, () => {
              require('./src/services/logger').log(`Listening on port ${port}`);
       });
}

module.exports = app;
