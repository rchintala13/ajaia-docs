import "dotenv/config";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

async function main() {
  await sql`CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL
  )`;

  await sql`CREATE TABLE IF NOT EXISTS documents (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL DEFAULT 'Untitled document',
    content_html TEXT NOT NULL DEFAULT '',
    owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`;

  await sql`CREATE TABLE IF NOT EXISTS document_shares (
    document_id INTEGER NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (document_id, user_id)
  )`;

  await sql`INSERT INTO users (email, name) VALUES
    ('alice@ajaia.test', 'Alice'),
    ('bob@ajaia.test', 'Bob'),
    ('carol@ajaia.test', 'Carol')
    ON CONFLICT (email) DO NOTHING`;

  const users = await sql`SELECT id, email, name FROM users ORDER BY id`;
  console.log("Database ready. Users:", users);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});