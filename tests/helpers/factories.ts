import { User, type Role } from '../../src/models/user.model';
import { Product } from '../../src/models/product.model';
import { signAccessToken } from '../../src/utils/tokens';

let counter = 0;

export const createUser = async (overrides: { role?: Role; email?: string } = {}) => {
  counter += 1;
  const password = 'password123';
  const user = await User.create({
    name: `Test User ${counter}`,
    email: `user${counter}@example.com`,
    password,
    ...overrides,
  });
  return { user, password };
};

// Returns a valid access token for a new user with the given role
export const tokenFor = async (role: Role = 'user') => {
  const { user } = await createUser({ role });
  return signAccessToken(user);
};

export const createProduct = (overrides: Record<string, unknown> = {}) =>
  Product.create({ name: 'Mechanical Keyboard', price: 299.99, quantity: 10, ...overrides });
