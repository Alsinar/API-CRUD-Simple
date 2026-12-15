import request from 'supertest';
import app from '../src/app';
import { User } from '../src/models/user.model';
import { setupTestDb } from './helpers/db';
import { createProduct, createUser, tokenFor } from './helpers/factories';
import { signAccessToken } from '../src/utils/tokens';

setupTestDb();

const UNKNOWN_ID = '507f1f77bcf86cd799439011';
const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

describe('public reads', () => {
  it('lists products without authentication', async () => {
    await createProduct();
    await createProduct({ name: 'Mouse', price: 50 });

    const res = await request(app).get('/api/products');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('gets one product by id', async () => {
    const product = await createProduct();

    const res = await request(app).get(`/api/products/${product.id}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Mechanical Keyboard');
  });

  it('returns 404 for an unknown id', async () => {
    const res = await request(app).get(`/api/products/${UNKNOWN_ID}`);

    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed id', async () => {
    const res = await request(app).get('/api/products/abc');

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid _id: abc');
  });
});

describe('write permissions', () => {
  it.each([
    ['post', '/api/products'],
    ['put', `/api/products/${UNKNOWN_ID}`],
    ['delete', `/api/products/${UNKNOWN_ID}`],
  ] as const)('%s %s returns 401 without a token', async (method, url) => {
    const res = await request(app)[method](url).send({ name: 'X', price: 1 });

    expect(res.status).toBe(401);
  });

  it.each([
    ['post', '/api/products'],
    ['put', `/api/products/${UNKNOWN_ID}`],
    ['delete', `/api/products/${UNKNOWN_ID}`],
  ] as const)('%s %s returns 403 for a regular user', async (method, url) => {
    const token = await tokenFor('user');

    const res = await request(app)[method](url).set(auth(token)).send({ name: 'X', price: 1 });

    expect(res.status).toBe(403);
  });

  it('applies role changes immediately, without a new token', async () => {
    const { user } = await createUser();
    const token = signAccessToken(user);
    await User.updateOne({ _id: user._id }, { role: 'admin' });

    const res = await request(app)
      .post('/api/products')
      .set(auth(token))
      .send({ name: 'X', price: 1 });

    expect(res.status).toBe(201);
  });
});

describe('admin writes', () => {
  let adminToken: string;

  beforeEach(async () => {
    adminToken = await tokenFor('admin');
  });

  it('creates a product', async () => {
    const res = await request(app)
      .post('/api/products')
      .set(auth(adminToken))
      .send({ name: 'Keyboard', price: 299.99, quantity: 10 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ name: 'Keyboard', price: 299.99, quantity: 10 });
  });

  it('defaults quantity to 0', async () => {
    const res = await request(app)
      .post('/api/products')
      .set(auth(adminToken))
      .send({ name: 'Keyboard', price: 10 });

    expect(res.body.quantity).toBe(0);
  });

  it('ignores fields that clients must not set', async () => {
    const res = await request(app)
      .post('/api/products')
      .set(auth(adminToken))
      .send({ name: 'Keyboard', price: 10, _id: UNKNOWN_ID, createdAt: '2000-01-01T00:00:00Z' });

    expect(res.status).toBe(201);
    expect(res.body._id).not.toBe(UNKNOWN_ID);
    expect(res.body.createdAt.startsWith('2000')).toBe(false);
  });

  it.each([
    [{ name: 'No price' }, 'price'],
    [{ price: 10 }, 'name'],
    [{ name: 'Negative', price: -1 }, 'price'],
    [{ name: 'Negative', price: 1, quantity: -1 }, 'quantity'],
  ])('rejects %j with a 400 on %s', async (body, field) => {
    const res = await request(app).post('/api/products').set(auth(adminToken)).send(body);

    expect(res.status).toBe(400);
    expect(res.body.details).toEqual([expect.objectContaining({ field })]);
  });

  it('updates a product', async () => {
    const product = await createProduct();

    const res = await request(app)
      .put(`/api/products/${product.id}`)
      .set(auth(adminToken))
      .send({ price: 199 });

    expect(res.status).toBe(200);
    expect(res.body.price).toBe(199);
    expect(res.body.name).toBe('Mechanical Keyboard');
  });

  it('validates updates', async () => {
    const product = await createProduct();

    const res = await request(app)
      .put(`/api/products/${product.id}`)
      .set(auth(adminToken))
      .send({ price: -5 });

    expect(res.status).toBe(400);
  });

  it('returns 404 when updating an unknown product', async () => {
    const res = await request(app)
      .put(`/api/products/${UNKNOWN_ID}`)
      .set(auth(adminToken))
      .send({ price: 1 });

    expect(res.status).toBe(404);
  });

  it('deletes a product', async () => {
    const product = await createProduct();

    const res = await request(app).delete(`/api/products/${product.id}`).set(auth(adminToken));
    expect(res.status).toBe(200);

    const again = await request(app).delete(`/api/products/${product.id}`).set(auth(adminToken));
    expect(again.status).toBe(404);
  });
});
