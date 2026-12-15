import request from 'supertest';
import type { Express } from 'express';
import { setupTestDb } from './helpers/db';

// Each Jest test file has its own module registry, so these limits only apply here.
process.env.AUTH_RATE_LIMIT_MAX = '3';

let app: Express;

beforeAll(() => {
  // Loaded here (not as a static import) so the env change above happens first
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  app = require('../src/app').default;
});

setupTestDb();

describe('auth rate limiting', () => {
  it('blocks login attempts above the limit with 429', async () => {
    const attempt = () =>
      request(app).post('/api/auth/login').send({ email: 'a@b.co', password: 'wrong-password' });

    for (let i = 0; i < 3; i++) {
      expect((await attempt()).status).toBe(401);
    }

    const blocked = await attempt();
    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toMatch(/too many/i);
    expect(blocked.headers['ratelimit-policy']).toBeDefined();
  });
});
