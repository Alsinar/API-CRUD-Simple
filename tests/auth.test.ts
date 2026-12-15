import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import { User } from '../src/models/user.model';
import { signAccessToken } from '../src/utils/tokens';
import { setupTestDb } from './helpers/db';
import { createUser } from './helpers/factories';

setupTestDb();

const login = (email: string, password: string) =>
  request(app).post('/api/auth/login').send({ email, password });

describe('POST /api/auth/register', () => {
  const validBody = { name: 'Jane', email: 'JANE@Example.com', password: 'password123' };

  it('creates a regular user and returns tokens', async () => {
    const res = await request(app).post('/api/auth/register').send(validBody);

    expect(res.status).toBe(201);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.refreshToken).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Jane', email: 'jane@example.com', role: 'user' });
  });

  it('never exposes the password or refresh token hash', async () => {
    const res = await request(app).post('/api/auth/register').send(validBody);

    expect(res.body.user).not.toHaveProperty('password');
    expect(res.body.user).not.toHaveProperty('refreshTokenHash');
  });

  it('ignores a role sent by the client', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validBody, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });

  it('stores the password and refresh token hashed', async () => {
    const res = await request(app).post('/api/auth/register').send(validBody);
    const raw = await mongoose.connection.db!.collection('users').findOne({});

    expect(raw!.password).toMatch(/^\$2[aby]\$/);
    expect(raw!.password).not.toBe(validBody.password);
    expect(raw!.refreshTokenHash).toEqual(expect.any(String));
    expect(raw!.refreshTokenHash).not.toBe(res.body.refreshToken);
  });

  it('returns 409 when the email is already registered', async () => {
    await createUser({ email: 'jane@example.com' });

    const res = await request(app).post('/api/auth/register').send(validBody);

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('email already in use');
  });

  it('returns 400 with details for invalid input', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'not-an-email', password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(res.body.details.map((d: { field: string }) => d.field).sort()).toEqual([
      'email',
      'password',
    ]);
  });
});

describe('POST /api/auth/login', () => {
  it('returns tokens for valid credentials', async () => {
    const { user, password } = await createUser();

    const res = await login(user.email, password);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(user.email);
    expect(res.body.accessToken).toEqual(expect.any(String));
  });

  it('accepts the email in any case', async () => {
    const { user, password } = await createUser();

    const res = await login(user.email.toUpperCase(), password);

    expect(res.status).toBe(200);
  });

  it('returns the same 401 for a wrong password and an unknown email', async () => {
    const { user } = await createUser();

    const wrongPassword = await login(user.email, 'wrong-password');
    const unknownEmail = await login('nobody@example.com', 'whatever123');

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });

  it('returns 400 when fields are missing', async () => {
    const res = await request(app).post('/api/auth/login').send({});

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/refresh', () => {
  const refresh = (refreshToken?: string) =>
    request(app).post('/api/auth/refresh').send({ refreshToken });

  it('returns a new token pair and rotates the refresh token', async () => {
    const { user, password } = await createUser();
    const { refreshToken } = (await login(user.email, password)).body;

    const res = await refresh(refreshToken);

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.refreshToken).not.toBe(refreshToken);
  });

  it('revokes the session when an old refresh token is reused', async () => {
    const { user, password } = await createUser();
    const { refreshToken: first } = (await login(user.email, password)).body;
    const { refreshToken: second } = (await refresh(first)).body;

    const reuse = await refresh(first);
    expect(reuse.status).toBe(401);

    // The legitimate latest token was revoked too
    const afterReuse = await refresh(second);
    expect(afterReuse.status).toBe(401);
  });

  it('rejects an access token used as a refresh token', async () => {
    const { user, password } = await createUser();
    const { accessToken } = (await login(user.email, password)).body;

    const res = await refresh(accessToken);

    expect(res.status).toBe(401);
  });

  it('rejects a malformed token', async () => {
    const res = await refresh('not-a-jwt');

    expect(res.status).toBe(401);
  });

  it('returns 400 when the token is missing', async () => {
    const res = await refresh();

    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me', () => {
  it('returns the authenticated user', async () => {
    const { user } = await createUser();

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${signAccessToken(user)}`);

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(user.email);
  });

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
  });

  it('rejects a refresh token used as an access token', async () => {
    const { user, password } = await createUser();
    const { refreshToken } = (await login(user.email, password)).body;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${refreshToken}`);

    expect(res.status).toBe(401);
  });

  it('returns 401 when the user was deleted', async () => {
    const { user } = await createUser();
    const token = signAccessToken(user);
    await User.deleteOne({ _id: user._id });

    const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('revokes the refresh token', async () => {
    const { user, password } = await createUser();
    const { accessToken, refreshToken } = (await login(user.email, password)).body;

    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(204);

    const refreshRes = await request(app).post('/api/auth/refresh').send({ refreshToken });
    expect(refreshRes.status).toBe(401);
  });
});
