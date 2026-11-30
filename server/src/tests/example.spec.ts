import { describe, test, after } from "node:test";
import assert from "node:assert";
import app from "../app.ts";
import supertest from 'supertest';
import pool from "../db/pool.ts";

const api = supertest(app);

void describe('GET Requests', () => {
  void test('Return 200 when reaching main', async () => {
    const response = await api
      .get('/api/users')
      .expect(200);

    console.log(response.body);

    assert.strictEqual(true, true);
  });
});

after(async () => {
  await pool.end();
});
