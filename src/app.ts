const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const config = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const { apiLimiter } = require('./middlewares/rateLimiters');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

if (config.trustProxy) {
  app.set('trust proxy', 1);
}

// Security headers (also removes X-Powered-By)
app.use(helmet());

// Only the configured origins may call the API from a browser
app.use(cors({ origin: config.corsOrigins.length > 0 ? config.corsOrigins : false }));

// Small body limit to protect against oversized payloads
app.use(express.json({ limit: '10kb' }));

app.get('/', (req, res) => {
  res.send('Products API is running');
});

app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
