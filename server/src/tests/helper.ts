import pool from "../db/pool.ts";
import password from "../utils/password.ts";
import type { Board } from "../types/boards.types.ts";

const resetDatabase = async () => {
  await pool.query("TRUNCATE TABLE users CASCADE;");
};

const seedUsers = async () => {
  const passwordHash = await password.hash("password123");

  await pool.query(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $3), ($2, $3);`,
    ["alice", "bob", passwordHash]
  );
};

const seedBoards = async (): Promise<Board[]> => {
  const { rows: users } = await pool.query<{ id: string; username: string }>(
    "SELECT id, username FROM users WHERE username IN ($1, $2);",
    ["alice", "bob"]
  );

  const aliceId = users.find((user) => user.username === "alice")?.id;
  const bobId = users.find((user) => user.username === "bob")?.id;

  if (!aliceId || !bobId) {
    throw new Error("seedBoards: run seedUsers first (alice and bob must exist)");
  }

  const { rows: boards } = await pool.query<Board>(
    `INSERT INTO boards (title, owner_id)
     VALUES ($1, $6), ($2, $6), ($3, $7), ($4, $7), ($5, $7)
     RETURNING id, title, owner_id AS "ownerId", created_at AS "createdAt";`,
    [
      "Alice's math board",
      "Alice's science board",
      "Bob's history board",
      "Bob's art board",
      "Bob's music board",
      aliceId,
      bobId,
    ]
  );

  return boards;
};

export default { resetDatabase, seedUsers, seedBoards }; 