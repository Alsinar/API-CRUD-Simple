// Runs before every test file, before any application module is loaded.
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://placeholder/unused-in-tests';
process.env.JWT_ACCESS_SECRET = 'test-access-secret';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret';
process.env.CORS_ORIGINS = 'http://localhost:5173';
// High limits so normal tests are not throttled; rate-limit.test.ts lowers them
process.env.RATE_LIMIT_MAX ??= '10000';
process.env.AUTH_RATE_LIMIT_MAX ??= '10000';
