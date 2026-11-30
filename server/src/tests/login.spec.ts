import { describe, test, beforeEach, after } from "node:test";
import assert from "node:assert";
import supertest from "supertest";
import jwt from "jsonwebtoken";
import app from "../app.ts";
import pool from "../db/pool.ts";
import config from "../utils/config.ts";
import password from "../utils/password.ts";

const agent = supertest.agent(app);

beforeEach(async () => {
  await pool.query("TRUNCATE TABLE users;");

  const passwordHash = await password.hash("password123");

  await pool.query(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $3), ($2, $3);`,
    ["alice", "bob", passwordHash]
  );
});

after(async () => {
  await pool.end();
});

void describe("POST /api/login", () => {
  void test("returns a token for the correct username and password", async () => {
    const response = await agent
      .post("/api/login")
      .send({ username: "alice", password: "password123" })
      .expect(200)
      .expect("Content-Type", /application\/json/);

    const body = response.body as { token: string; id: string; username: string };
    assert.strictEqual(body.username, "alice");
    assert.strictEqual(typeof body.token, "string");
    assert.strictEqual("passwordHash" in body, false);

    const payload = jwt.verify(body.token, config.JWT_SECRET ?? "") as jwt.JwtPayload;
    assert.strictEqual(payload.username, "alice");
    assert.strictEqual(payload.id, body.id);
  });

  void test("returns 400 when the username is missing", async () => {
    await agent
      .post("/api/login")
      .send({ password: "password123" })
      .expect(400)
      .expect("Content-Type", /application\/json/);
  });

  void test("returns 400 when the password is missing", async () => {
    await agent
      .post("/api/login")
      .send({ username: "alice" })
      .expect(400)
      .expect("Content-Type", /application\/json/);
  });

  void test("returns 401 when the password is incorrect", async () => {
    const response = await agent
      .post("/api/login")
      .send({ username: "alice", password: "wrongpassword" })
      .expect(401)
      .expect("Content-Type", /application\/json/);

    assert.deepStrictEqual(response.body, { error: { message: "Invalid username or password" } });
  });
});
