// OpenAPI 3 specification served by Swagger UI at /docs (raw JSON at /docs.json).

const errorResponse = (description: string) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
});

const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'string', example: '665f1c2e8b3a4d0012345678' },
};

const jsonBody = (ref: string) => ({
  required: true,
  content: { 'application/json': { schema: { $ref: ref } } },
});

const jsonResponse = (description: string, schema: object) => ({
  description,
  content: { 'application/json': { schema } },
});

export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Products API',
    version: '1.0.0',
    description:
      'REST API for managing products, with JWT authentication (access + rotating refresh tokens) and role-based access control.',
  },
  servers: [{ url: '/' }],
  tags: [
    { name: 'Auth', description: 'Registration, login and session management' },
    { name: 'Products', description: 'Product catalog (writes require the admin role)' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      Error: {
        type: 'object',
        required: ['message'],
        properties: {
          message: { type: 'string', example: 'Validation failed' },
          details: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'price' },
                message: { type: 'string', example: 'Price cannot be negative' },
              },
            },
          },
        },
      },
      User: {
        type: 'object',
        properties: {
          _id: { type: 'string' },
          name: { type: 'string', example: 'Jane Doe' },
          email: { type: 'string', format: 'email', example: 'jane@example.com' },
          role: { type: 'string', enum: ['user', 'admin'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      TokenPair: {
        type: 'object',
        properties: {
          accessToken: { type: 'string' },
          refreshToken: { type: 'string' },
        },
      },
      AuthResponse: {
        allOf: [
          { $ref: '#/components/schemas/TokenPair' },
          { type: 'object', properties: { user: { $ref: '#/components/schemas/User' } } },
        ],
      },
      RegisterInput: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', maxLength: 100, example: 'Jane Doe' },
          email: { type: 'string', format: 'email', example: 'jane@example.com' },
          password: { type: 'string', minLength: 8, maxLength: 72, example: 'a-strong-password' },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'jane@example.com' },
          password: { type: 'string', example: 'a-strong-password' },
        },
      },
      RefreshInput: {
        type: 'object',
        required: ['refreshToken'],
        properties: { refreshToken: { type: 'string' } },
      },
      ProductInput: {
        type: 'object',
        required: ['name', 'price'],
        properties: {
          name: { type: 'string', maxLength: 200, example: 'Mechanical Keyboard' },
          quantity: { type: 'integer', minimum: 0, default: 0, example: 10 },
          price: { type: 'number', minimum: 0, example: 299.99 },
          image: { type: 'string', example: 'https://example.com/image.jpg' },
        },
      },
      Product: {
        allOf: [
          { $ref: '#/components/schemas/ProductInput' },
          {
            type: 'object',
            properties: {
              _id: { type: 'string' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' },
            },
          },
        ],
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Create an account (role is always "user")',
        requestBody: jsonBody('#/components/schemas/RegisterInput'),
        responses: {
          201: jsonResponse('Account created', { $ref: '#/components/schemas/AuthResponse' }),
          400: errorResponse('Validation failed'),
          409: errorResponse('Email already in use'),
          429: errorResponse('Too many attempts'),
        },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in and receive a token pair',
        requestBody: jsonBody('#/components/schemas/LoginInput'),
        responses: {
          200: jsonResponse('Logged in', { $ref: '#/components/schemas/AuthResponse' }),
          400: errorResponse('Missing email or password'),
          401: errorResponse('Invalid email or password'),
          429: errorResponse('Too many attempts'),
        },
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Exchange a refresh token for a new token pair',
        description:
          'The refresh token is rotated: the old one stops working. Reusing an old token revokes the session.',
        requestBody: jsonBody('#/components/schemas/RefreshInput'),
        responses: {
          200: jsonResponse('New token pair', { $ref: '#/components/schemas/TokenPair' }),
          400: errorResponse('Missing refresh token'),
          401: errorResponse('Invalid, expired or revoked refresh token'),
        },
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Revoke the current refresh token',
        security: [{ bearerAuth: [] }],
        responses: {
          204: { description: 'Logged out' },
          401: errorResponse('Authentication required'),
        },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get the authenticated user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: jsonResponse('Current user', {
            type: 'object',
            properties: { user: { $ref: '#/components/schemas/User' } },
          }),
          401: errorResponse('Authentication required'),
        },
      },
    },
    '/api/products': {
      get: {
        tags: ['Products'],
        summary: 'List all products',
        responses: {
          200: jsonResponse('Product list', {
            type: 'array',
            items: { $ref: '#/components/schemas/Product' },
          }),
        },
      },
      post: {
        tags: ['Products'],
        summary: 'Create a product (admin)',
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody('#/components/schemas/ProductInput'),
        responses: {
          201: jsonResponse('Product created', { $ref: '#/components/schemas/Product' }),
          400: errorResponse('Validation failed'),
          401: errorResponse('Authentication required'),
          403: errorResponse('Admin role required'),
        },
      },
    },
    '/api/products/{id}': {
      parameters: [idParam],
      get: {
        tags: ['Products'],
        summary: 'Get a product by ID',
        responses: {
          200: jsonResponse('Product', { $ref: '#/components/schemas/Product' }),
          400: errorResponse('Invalid ID'),
          404: errorResponse('Product not found'),
        },
      },
      put: {
        tags: ['Products'],
        summary: 'Update a product (admin)',
        security: [{ bearerAuth: [] }],
        requestBody: jsonBody('#/components/schemas/ProductInput'),
        responses: {
          200: jsonResponse('Product updated', { $ref: '#/components/schemas/Product' }),
          400: errorResponse('Validation failed or invalid ID'),
          401: errorResponse('Authentication required'),
          403: errorResponse('Admin role required'),
          404: errorResponse('Product not found'),
        },
      },
      delete: {
        tags: ['Products'],
        summary: 'Delete a product (admin)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: jsonResponse('Product deleted', {
            type: 'object',
            properties: { message: { type: 'string', example: 'Product deleted successfully' } },
          }),
          400: errorResponse('Invalid ID'),
          401: errorResponse('Authentication required'),
          403: errorResponse('Admin role required'),
          404: errorResponse('Product not found'),
        },
      },
    },
  },
};
