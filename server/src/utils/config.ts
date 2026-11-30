import dotenv from 'dotenv';

dotenv.config({
  path: process.env.NODE_ENV === 'test'
    ? '.env.test'
    : process.env.NODE_ENV === 'dev'
      ? '.env.dev'
      : '.env',
});

const PORT = Number(process.env.PORT) || 3000;

const DB_PWD = process.env.DB_PWD;

const DB_HOST = process.env.DB_HOST;

const DB_PORT = Number(process.env.DB_PORT) || 5432;

const DB_DATABASE = process.env.DB_DATABASE;

const DB_USER = process.env.DB_USER;

const DB_SSL = process.env.DB_SSL !== 'false';

const JWT_SECRET = process.env.JWT_SECRET;

export default { PORT, DB_PWD, DB_HOST, DB_PORT, DB_DATABASE, DB_USER, DB_SSL, JWT_SECRET };
