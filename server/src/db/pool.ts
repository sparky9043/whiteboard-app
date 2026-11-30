import { Pool } from "pg";
import config from "../utils/config.ts";

const pool = new Pool({
  user: config.DB_USER,
  host: config.DB_HOST,
  database: config.DB_DATABASE,
  password: config.DB_PWD,
  port: config.DB_PORT,
  ssl: { rejectUnauthorized: false },
});

export default pool;