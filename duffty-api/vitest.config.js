import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'node',
    env: { NODE_ENV: 'test', MONGODB_URI: process.env.MONGODB_URI_TEST || 'mongodb://127.0.0.1:27017/duffty_test', JWT_SECRET: 'test-secret' },
    fileParallelism: false,
    testTimeout: 20000,
  },
});
