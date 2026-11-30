import pool from "../db/pool.ts";
import password from "../utils/password.ts";

const resetTable = async () => {
  await pool.query("TRUNCATE TABLE users;");
};

const addTwoUsersToTable = async () => {
  const passwordHash = await password.hash("password123");

  await pool.query(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $3), ($2, $3);`,
    ["alice", "bob", passwordHash]
  );
};

export default { resetTable, addTwoUsersToTable };
