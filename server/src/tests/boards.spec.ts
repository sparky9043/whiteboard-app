import { describe, test, beforeEach, after } from "node:test";
import assert from "node:assert";
import supertest from "supertest";
// import jwt from "jsonwebtoken";
import app from "../app.ts";
import pool from "../db/pool.ts";
// import config from "../utils/config.ts";
import helper from "./helper.ts";

const agent = supertest.agent(app);

beforeEach(async () => {
  await helper.resetDatabase();

  await helper.seedUsers();

  await helper.seedBoards();
});

after(async () => {
  await pool.end();
});

void describe('true is true', () => {
  console.log(agent);
  void test('true is true', () => {
    assert.strictEqual(true, true);
  });
});