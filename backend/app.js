const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const { sanitizeInputs } = require('./src/middleware/sanitize');
const routes = require('./src/routes');
const errorHandler = require('./src/middleware/errorHandler');
const { globalLimiter } = require('./src/middleware/rateLimiter');
const env = require('./src/config/env');

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Middlewares
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(cookieParser());
app.use(morgan('dev'));
app.use(globalLimiter);
app.use(sanitizeInputs);

// Health endpoint for container readiness and smoke tests
app.get('/health', (req, res) => {
  return res.json({ success: true, status: 'ok', uptime: process.uptime() });
});

// API routes
app.use('/api', routes);

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: 'Not Found' });
});

// error handler
app.use(errorHandler);

module.exports = app;
