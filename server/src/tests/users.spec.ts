import { describe, test, beforeEach, after } from "node:test";
import assert from "node:assert";
import { randomUUID } from "node:crypto";
import supertest from "supertest";
import app from "../app.ts";
import pool from "../db/pool.ts";
import type { PublicUser } from "../types/users.types.ts";
import password from "../utils/password.ts";

const api = supertest(app);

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

void describe("GET /api/users", () => {
  void test("returns both users as JSON, without password hashes", async () => {
    const response = await api
      .get("/api/users")
      .expect(200)
      .expect("Content-Type", /application\/json/);

    const users = response.body as Record<string, unknown>[];
    assert.strictEqual(users.length, 2);

    const usernames = users.map((user) => user.username).sort();
    assert.deepStrictEqual(usernames, ["alice", "bob"]);

    for (const user of users) {
      assert.strictEqual("passwordHash" in user, false);
      assert.strictEqual("password_hash" in user, false);
    }
  });
});

void describe("POST /api/users", () => {
  void test("creates a user and saves it to the database", async () => {
    const response = await api
      .post("/api/users")
      .send({ username: "test", password: "password123" })
      .expect(201)
      .expect("Content-Type", /application\/json/);

    const createdUser = response.body as PublicUser;
    assert.strictEqual(createdUser.username, "test");
    assert.strictEqual("password" in createdUser, false);
    assert.strictEqual("passwordHash" in createdUser, false);

    const countResult = await pool.query<{ count: string }>(
      "SELECT COUNT(*) AS count FROM users;"
    );
    assert.strictEqual(Number(countResult.rows[0].count), 3);

    const savedResult = await pool.query<{ username: string; password_hash: string }>(
      "SELECT username, password_hash FROM users WHERE id = $1;",
      [createdUser.id]
    );
    const savedUser = savedResult.rows[0];
    assert.strictEqual(savedUser.username, "test");
    assert.notStrictEqual(savedUser.password_hash, "password123");
    assert.strictEqual(await password.compare("password123", savedUser.password_hash), true);
  });
});

void describe("GET /api/users/:id", () => {
  void test("returns the user with that id", async () => {
    const aliceResult = await pool.query<{ id: string }>(
      "SELECT id FROM users WHERE username = $1;",
      ["alice"]
    );
    const aliceId = aliceResult.rows[0].id;

    const response = await api
      .get(`/api/users/${aliceId}`)
      .expect(200)
      .expect("Content-Type", /application\/json/);

    const user = response.body as PublicUser;
    assert.strictEqual(user.id, aliceId);
    assert.strictEqual(user.username, "alice");
  });

  void test("returns 400 when the id is not a UUID", async () => {
    const response = await api
      .get("/api/users/not-a-uuid")
      .expect(400)
      .expect("Content-Type", /application\/json/);

    assert.deepStrictEqual(response.body, { error: { message: "Invalid user id" } });
  });

  void test("returns 404 when no user has that id", async () => {
    const response = await api
      .get(`/api/users/${randomUUID()}`)
      .expect(404)
      .expect("Content-Type", /application\/json/);

    assert.deepStrictEqual(response.body, { error: { message: "User not found" } });
  });
});
