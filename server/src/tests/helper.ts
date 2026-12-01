import pool from "../db/pool.ts";
import password from "../utils/password.ts";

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

export default { resetDatabase, seedUsers };
