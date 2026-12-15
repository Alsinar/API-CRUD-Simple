import request from 'supertest';
import app from '../src/app';

// These tests do not touch the database
describe('app', () => {
  it('responds on the root route', async () => {
    const res = await request(app).get('/');

    expect(res.status).toBe(200);
  });

  it('sets security headers and hides X-Powered-By', async () => {
    const res = await request(app).get('/');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('allows configured CORS origins only', async () => {
    const allowed = await request(app).get('/').set('Origin', 'http://localhost:5173');
    const blocked = await request(app).get('/').set('Origin', 'http://evil.example');

    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Route GET /does-not-exist not found');
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{bad json');

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Malformed JSON body');
  });

  it('returns 413 for oversized bodies', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'a'.repeat(20_000), password: 'x' });

    expect(res.status).toBe(413);
  });

  it('serves the OpenAPI spec and Swagger UI', async () => {
    const spec = await request(app).get('/docs.json');
    const ui = await request(app).get('/docs/');

    expect(spec.status).toBe(200);
    expect(spec.body.openapi).toMatch(/^3\./);
    expect(Object.keys(spec.body.paths)).toEqual(
      expect.arrayContaining(['/api/auth/login', '/api/products', '/api/products/{id}'])
    );
    expect(ui.status).toBe(200);
    expect(ui.text).toContain('swagger-ui');
  });
});
