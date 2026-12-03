import { describe, test, beforeEach, after } from "node:test";
import assert from "node:assert";
import supertest from "supertest";
import jwt from "jsonwebtoken";
import app from "../app.ts";
import pool from "../db/pool.ts";
import config from "../utils/config.ts";
import helper from "./helper.ts";
import { randomUUID } from "node:crypto";
import type { Board } from "../types/boards.types.ts";

const agent = supertest.agent(app);

// Logs in through the real endpoint and returns the token
const loginAs = async (username: string) => {
  const response = await agent
    .post("/api/login")
    .send({ username, password: "password123" })
    .expect(200);

  return (response.body as { token: string }).token;
};

// Looks up a seeded board's id by its title
const boardIdByTitle = async (title: string) => {
  const { rows: [board] } = await pool.query<{ id: string }>(
    "SELECT id FROM boards WHERE title = $1;",
    [title]
  );
  return board.id;
};

beforeEach(async () => {
  await helper.resetDatabase();

  await helper.seedUsers();

  await helper.seedBoards();
});

after(async () => {
  await pool.end();
});

void describe("GET /api/boards", () => {
  void test("returns only alice's boards for alice", async () => {
    const token = await loginAs("alice");

    const response = await agent
      .get("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .expect(200)
      .expect("Content-Type", /application\/json/);

    const boards = response.body as Board[];

    // Sort before comparing: seedBoards inserts every board in one statement, so they all
    // share the same created_at and the order of tied rows is not guaranteed.
    // This test checks *which* boards alice gets, not their order.
    assert.deepStrictEqual(
      boards.map((board) => board.title).sort(),
      ["Alice's math board", "Alice's science board"]
    );
  });

  void test("returns bob's three boards for bob, all owned by bob", async () => {
    const token = await loginAs("bob");

    const response = await agent
      .get("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    const boards = response.body as Board[];
    const { rows: [bob] } = await pool.query<{ id: string }>(
      "SELECT id FROM users WHERE username = $1;",
      ["bob"]
    );

    assert.strictEqual(boards.length, 3);
    assert.ok(boards.every((board) => board.ownerId === bob.id));
  });

  void test("returns 401 without a token", async () => {
    const response = await agent
      .get("/api/boards")
      .expect(401);

    assert.deepStrictEqual(response.body, { error: { message: "Token missing" } });
  });

  void test("returns 401 with a tampered token", async () => {
    const token = await loginAs("alice");
    const tampered = token.slice(0, -2) + (token.endsWith("aa") ? "bb" : "aa");

    const response = await agent
      .get("/api/boards")
      .set("Authorization", `Bearer ${tampered}`)
      .expect(401);

    assert.deepStrictEqual(response.body, { error: { message: "Invalid or expired token" } });
  });

  void test("returns 401 with an expired token", async () => {
    const { rows: [alice] } = await pool.query<{ id: string }>(
      "SELECT id FROM users WHERE username = $1;",
      ["alice"]
    );
    const expired = jwt.sign(
      { id: alice.id, username: "alice" },
      config.JWT_SECRET as string,
      { expiresIn: -10 }
    );

    const response = await agent
      .get("/api/boards")
      .set("Authorization", `Bearer ${expired}`)
      .expect(401);

    assert.deepStrictEqual(response.body, { error: { message: "Invalid or expired token" } });
  });

  void test("returns 401 with a token signed by a different secret", async () => {
    const { rows: [alice] } = await pool.query<{ id: string }>(
      "SELECT id FROM users WHERE username = $1;",
      ["alice"]
    );
    const forged = jwt.sign({ id: alice.id, username: "alice" }, "not-the-real-secret");

    await agent
      .get("/api/boards")
      .set("Authorization", `Bearer ${forged}`)
      .expect(401);
  });
});

void describe("GET /api/boards/:id", () => {
  void test("returns the board to its owner", async () => {
    const token = await loginAs("alice");
    const id = await boardIdByTitle("Alice's math board");

    const response = await agent
      .get(`/api/boards/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200)
      .expect("Content-Type", /application\/json/);

    const board = response.body as Board;
    const { rows: [alice] } = await pool.query<{ id: string }>(
      "SELECT id FROM users WHERE username = $1;",
      ["alice"]
    );

    assert.strictEqual(board.id, id);
    assert.strictEqual(board.title, "Alice's math board");
    assert.strictEqual(board.ownerId, alice.id);
  });

  void test("returns the board to another logged-in user (shared link)", async () => {
    const token = await loginAs("bob");
    const id = await boardIdByTitle("Alice's math board");

    const response = await agent
      .get(`/api/boards/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    assert.strictEqual((response.body as Board).title, "Alice's math board");
  });

  void test("returns 401 without a token", async () => {
    const id = await boardIdByTitle("Alice's math board");

    await agent
      .get(`/api/boards/${id}`)
      .expect(401);
  });

  void test("returns 400 for an id that is not a UUID", async () => {
    const token = await loginAs("alice");

    const response = await agent
      .get("/api/boards/not-a-uuid")
      .set("Authorization", `Bearer ${token}`)
      .expect(400);

    assert.deepStrictEqual(response.body, { error: { message: "Invalid board id" } });
  });

  void test("returns 404 for a UUID that matches no board", async () => {
    const token = await loginAs("alice");

    const response = await agent
      .get(`/api/boards/${randomUUID()}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(404);

    assert.deepStrictEqual(response.body, { error: { message: "Board not found" } });
  });
});

void describe("POST /api/boards", () => {
  const getUserId = async (username: string) => {
    const { rows: [user] } = await pool.query<{ id: string }>(
      "SELECT id FROM users WHERE username = $1;",
      [username]
    );
    return user.id;
  };

  void test("creates a board owned by the logged-in user and saves it", async () => {
    const token = await loginAs("alice");

    const response = await agent
      .post("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Alice's history board" })
      .expect(201)
      .expect("Content-Type", /application\/json/);

    const board = response.body as Board;
    assert.strictEqual(board.title, "Alice's history board");
    assert.strictEqual(board.ownerId, await getUserId("alice"));
    assert.ok(board.id);

    const { rows } = await pool.query<{ title: string; owner_id: string }>(
      "SELECT title, owner_id FROM boards WHERE id = $1;",
      [board.id]
    );
    assert.deepStrictEqual(rows, [{ title: "Alice's history board", owner_id: await getUserId("alice") }]);
  });

  void test("the new board shows up in the user's board list", async () => {
    const token = await loginAs("alice");

    await agent
      .post("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Brand new board" })
      .expect(201);

    const response = await agent
      .get("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    const titles = (response.body as Board[]).map((board) => board.title).sort();
    assert.deepStrictEqual(titles, ["Alice's math board", "Alice's science board", "Brand new board"]);
  });

  void test('uses "Untitled board" when no title is sent', async () => {
    const token = await loginAs("bob");

    const response = await agent
      .post("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .send({})
      .expect(201);

    assert.strictEqual((response.body as Board).title, "Untitled board");
  });

  void test("trims spaces around the title", async () => {
    const token = await loginAs("bob");

    const response = await agent
      .post("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "   Bob's science board   " })
      .expect(201);

    assert.strictEqual((response.body as Board).title, "Bob's science board");
  });

  void test("ignores an ownerId in the body: the owner always comes from the token", async () => {
    const token = await loginAs("alice");

    const response = await agent
      .post("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "Sneaky board", ownerId: await getUserId("bob") })
      .expect(201);

    assert.strictEqual((response.body as Board).ownerId, await getUserId("alice"));
  });

  void test("returns 401 without a token and creates nothing", async () => {
    const response = await agent
      .post("/api/boards")
      .send({ title: "No token board" })
      .expect(401);

    assert.deepStrictEqual(response.body, { error: { message: "Token missing" } });
    const { rows } = await pool.query("SELECT id FROM boards WHERE title = $1;", ["No token board"]);
    assert.strictEqual(rows.length, 0);
  });

  void test("returns 400 for a title that is only spaces", async () => {
    const token = await loginAs("alice");

    await agent
      .post("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "   " })
      .expect(400);
  });

  void test("returns 400 for a title longer than 100 characters", async () => {
    const token = await loginAs("alice");

    await agent
      .post("/api/boards")
      .set("Authorization", `Bearer ${token}`)
      .send({ title: "a".repeat(101) })
      .expect(400);
  });
});
