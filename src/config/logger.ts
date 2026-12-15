import pino from 'pino';
import { config } from './env';

// Structured JSON logs in production; human-readable output in development.
export const logger = pino({
  level: config.logLevel,
  redact: ['req.headers.authorization', 'req.headers.cookie'],
  ...(!config.isProduction &&
    !config.isTest && {
      transport: { target: 'pino-pretty', options: { colorize: true } },
    }),
});
