import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { config } from './config/env';
import { logger } from './config/logger';
import { openApiSpec } from './docs/openapi';
import authRoutes from './routes/auth.routes';
import productRoutes from './routes/product.routes';
import { apiLimiter } from './middlewares/rateLimiters';
import { notFound, errorHandler } from './middlewares/errorHandler';

const app = express();

if (config.trustProxy) {
  app.set('trust proxy', 1);
}

// One structured log line per request (also exposes `req.log`)
app.use(pinoHttp({ logger }));

// Security headers (also removes X-Powered-By)
app.use(helmet());

// Only the configured origins may call the API from a browser
app.use(cors({ origin: config.corsOrigins.length > 0 ? config.corsOrigins : false }));

// Small body limit to protect against oversized payloads
app.use(express.json({ limit: '10kb' }));

app.get('/', (_req, res) => {
  res.send('Products API is running');
});

// API documentation
app.get('/docs.json', (_req, res) => {
  res.json(openApiSpec);
});
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.use('/api', apiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
