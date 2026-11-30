import { describe, test } from "node:test";
import assert from "node:assert";
import app from "../app.ts";
import supertest from 'supertest';
// import logger from "../utils/logger.ts";

const api = supertest(app);

void describe('GET Requests', () => {
  void test('Return 200 when reaching main', async () => {
    const response = await api
      .get('/')
      .expect(200);

    assert.strictEqual('ok', response.text);
  });
});