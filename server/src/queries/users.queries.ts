import pool from "../db/pool.ts";
import type { NewUserWithPasswordHash, PublicUser, UserWithPasswordHash } from "../types/users.types.ts";

const getAllUsers = async () => {
  const result = await pool.query<PublicUser>(
    `SELECT id, username, created_at AS "createdAt"
     FROM users
     ORDER BY created_at;`
  );
  return result.rows;
};

const getUserById = async (id: string): Promise<PublicUser | undefined> => {
  const result = await pool.query<PublicUser>(
    `SELECT id, username, created_at AS "createdAt"
     FROM users
     WHERE id = $1;`,
    [id]
  );
  return result.rows[0];
};

const getUserWithPasswordHashByUsername = async (
  username: string
): Promise<UserWithPasswordHash | undefined> => {
  const result = await pool.query<UserWithPasswordHash>(
    `SELECT id, username, created_at AS "createdAt", password_hash AS "passwordHash"
     FROM users
     WHERE username = $1;`,
    [username]
  );
  return result.rows[0];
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

export default { getAllUsers, getUserById, getUserWithPasswordHashByUsername, createUser };
