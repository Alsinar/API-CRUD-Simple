// Operational error with an HTTP status code, handled by the central error handler.
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 500
  ) {
    super(message);
    this.name = 'AppError';
  }
}
