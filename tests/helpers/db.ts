import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Starts an isolated in-memory MongoDB for the current test file and cleans it between tests.
export const setupTestDb = () => {
  let mongod: MongoMemoryServer;

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    // Make sure unique indexes exist before tests rely on them
    await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  });

  afterEach(async () => {
    const collections = await mongoose.connection.db!.collections();
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod?.stop();
  });
};
