const http = require('http');
const app = require('./app');
const env = require('./src/config/env');
const { testConnection } = require('./src/config/db');

const server = http.createServer(app);

async function start() {
  try {
    await testConnection();
    server.listen(env.PORT, () => {
      console.log(`Server listening on port ${env.PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});

start();

module.exports = server;
