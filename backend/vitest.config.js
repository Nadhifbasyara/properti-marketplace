import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      DATABASE_URL: 'postgresql://properti:properti@localhost:5432/properti_test',        // sama seperti di .env, tapi nama database-nya properti_test
      JWT_SECRET: 'rahasia-khusus-tes',
    },
    fileParallelism: false,       // file tes dijalankan satu per satu
    globalSetup: './tests/globalSetup.js',
    setupFiles: ['./tests/setup.js'],
  },
});