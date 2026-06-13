import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

export const sql = neon(process.env.DATABASE_URL);

/** Run once at startup (called from API routes) to ensure the table exists. */
export async function ensureSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS surveys (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL DEFAULT 'New Survey',
      json        JSONB NOT NULL DEFAULT '{}',
      published   BOOLEAN NOT NULL DEFAULT FALSE,
      created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}
