import mysql from "mysql2/promise";


const globalForDb = globalThis;

function getPoolConfig() {
  if (process.env.DATABASE_URL) {
    return { uri: process.env.DATABASE_URL };
  }


  let host = process.env.DB_HOST || "127.0.0.1";
  if (host === "localhost") host = "127.0.0.1";

  const user = process.env.DB_USER || "root";
  const password = process.env.DB_PASSWORD ?? "";
  const database = process.env.DB_NAME || "apotek_digital";
  const port = Number(process.env.DB_PORT || 3306);

  return { host, user, password, database, port };
}

export const pool =
  globalForDb.__mysqlPool ||
  mysql.createPool({
    ...getPoolConfig(),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    decimalNumbers: true,
    namedPlaceholders: true,
  });

if (process.env.NODE_ENV !== "production") globalForDb.__mysqlPool = pool;
export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

export async function withTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    try { await conn.rollback(); } catch {}
    throw err;
  } finally {
    conn.release();
  }
}
