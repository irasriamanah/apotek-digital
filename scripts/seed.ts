import "dotenv/config";
import bcrypt from "bcrypt";
import mysql from "mysql2/promise";

type ConnConfig = {
  host: string;
  user: string;
  password: string;
  database: string;
  port?: number;
};

function getConnConfig(): ConnConfig {
  return {
    host: process.env.DB_HOST || "127.0.0.1",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "apotek_db",
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
  };
}

async function main() {
  const conn = await mysql.createConnection(getConnConfig());

  const name = process.env.SEED_ADMIN_NAME || "Admin";
  const email = process.env.SEED_ADMIN_EMAIL || "admin@apotek.local";
  const password = process.env.SEED_ADMIN_PASSWORD || "admin123";
  const role = process.env.SEED_ADMIN_ROLE || "admin";

  const hashed = await bcrypt.hash(password, 10);

  // upsert admin user
  await conn.execute(
    `INSERT INTO users (name, email, password, role)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE name=VALUES(name), password=VALUES(password), role=VALUES(role)`,
    [name, email, hashed, role]
  );

  await conn.end();
  // eslint-disable-next-line no-console
  console.log("Seed selesai. Admin:", email);
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});
