import pool from "../db/pool.ts";
import type { NewUserWithPasswordHash, PublicUser } from "../types/users.types.ts";

const getAllUsers = async () => {
  const result = await pool.query<PublicUser>(
    `SELECT id, username, created_at AS "createdAt"
     FROM users
     ORDER BY created_at;`
  );
  return result.rows;
};

const createUser = async (newUser: NewUserWithPasswordHash) => {
  const result = await pool.query<PublicUser>(
    `INSERT INTO users (username, password_hash)
     VALUES ($1, $2)
     RETURNING id, username, created_at AS "createdAt";`,
    [newUser.username, newUser.passwordHash]
  );
  return result.rows[0];
};

export default { getAllUsers, createUser };
