import "dotenv/config";
import { Pool } from "pg";

let pool: Pool | null = null; // Singleton

export default function getPostgresPool(): Pool {
  if (!pool) {
    pool = new Pool({
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER || "admin",
      password: process.env.DB_PASSWORD || "1234",
      database: process.env.DB_NAME || "syntax_db",
      max: 10,
    });
  }
  return pool;
}

export { getPostgresPool };
