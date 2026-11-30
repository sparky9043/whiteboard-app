import pool from "../db/pool.ts";

export interface PublicUser {
  id: string;
  username: string;
  createdAt: Date;
}

const getAllUsers = async () => {
  const result = await pool.query<PublicUser>(
    `SELECT id, username, created_at AS "createdAt"
     FROM users
     ORDER BY created_at;`
  );
  return result.rows;
};

export default { getAllUsers };
