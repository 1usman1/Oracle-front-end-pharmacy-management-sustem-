import oracledb from 'oracledb';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const envPath = fileURLToPath(new URL('./.env', import.meta.url));
dotenv.config({ path: envPath });

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

export async function connectDB() {
  const { DB_USER, DB_PASSWORD, DB_CONNECT_STRING } = process.env;
  if (!DB_USER || !DB_PASSWORD || !DB_CONNECT_STRING) {
    throw new Error('Database configuration is incomplete. Check server/.env.');
  }
  return oracledb.getConnection({ user: DB_USER, password: DB_PASSWORD, connectString: DB_CONNECT_STRING });
}

export async function withConnection(work) {
  let connection;
  try {
    connection = await connectDB();
    return await work(connection);
  } finally {
    if (connection) await connection.close();
  }
}

export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
