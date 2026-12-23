import {test, expect} from "vitest";
import request from "supertest";
import {createApp} from "../src/app.js";

test('GET /api/health menjawab ok', async () => {
  const res = await request(createApp()).get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok' });
});

test('rute tidak dikenal menjawab 404 berformat error', async () => {
  const res = await request(createApp()).get('/api/tidak-ada');
  expect(res.status).toBe(404);
  expect(res.body.error.message).toBe('Halaman tidak ditemukan');
});
