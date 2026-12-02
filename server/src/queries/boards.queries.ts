import pool from "../db/pool.ts";
import type { Board } from "../types/boards.types.ts";

const getBoardsByOwnerId = async (ownerId: string) => {
  const result = await pool.query<Board>(
    `SELECT id, title, owner_id AS "ownerId", created_at AS "createdAt"
     FROM boards
     WHERE owner_id = $1
     ORDER BY created_at, id;`,
    [ownerId]
  );
  return result.rows;
};

const getBoardById = async (id: string): Promise<Board | undefined> => {
  const result = await pool.query<Board>(
    `SELECT id, title, owner_id AS "ownerId", created_at AS "createdAt"
     FROM boards
     WHERE id = $1;`,
    [id]
  );
  return result.rows[0];
};

export default { getBoardsByOwnerId, getBoardById };
