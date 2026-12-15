import type { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/AppError';

interface ErrorDetail {
  field: string;
  message: string;
}

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(`Route ${req.method} ${req.originalUrl} not found`, 404));
};

// Central error handler: Express 5 forwards errors thrown in async handlers here automatically.
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let statusCode: number = err.statusCode ?? err.status ?? 500;
  let message: string = err.message;
  let details: ErrorDetail[] | undefined;

  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path}: ${String(err.value)}`;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.code === 11000) {
    statusCode = 409;
    message = `${Object.keys(err.keyValue ?? {}).join(', ') || 'Value'} already in use`;
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Malformed JSON body';
  }

  if (statusCode >= 500) {
    req.log.error({ err }, 'Unhandled error');
    message = 'Internal server error';
  }

  res.status(statusCode).json({ message, ...(details && { details }) });
};
