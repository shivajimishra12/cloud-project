import { Pool } from "pg";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export interface SavedScenario {
  id: string;
  name: string;
  createdAt: string;
  payload: unknown;
}

const LOCAL_FILE = path.join(process.cwd(), ".data", "scenarios.json");

let pool: Pool | null = null;
function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes("localhost")
        ? false
        : { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function ensurePgTable(p: Pool) {
  await p.query(`
    CREATE TABLE IF NOT EXISTS scenarios (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      payload JSONB NOT NULL
    );
  `);
}

async function readLocalScenarios(): Promise<SavedScenario[]> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    return JSON.parse(raw) as SavedScenario[];
  } catch {
    return [];
  }
}

async function writeLocalScenarios(items: SavedScenario[]) {
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(items, null, 2), "utf8");
}

export async function saveScenario(name: string, payload: unknown): Promise<SavedScenario> {
  const id = crypto.randomBytes(4).toString("hex");
  const p = getPool();

  if (p) {
    await ensurePgTable(p);
    const res = await p.query(
      `INSERT INTO scenarios (id, name, payload) VALUES ($1, $2, $3::jsonb)
       RETURNING id, name, created_at AS "createdAt", payload`,
      [id, name, JSON.stringify(payload)]
    );
    return res.rows[0] as SavedScenario;
  }

  const items = await readLocalScenarios();
  const record: SavedScenario = {
    id,
    name,
    createdAt: new Date().toISOString(),
    payload,
  };
  items.unshift(record);
  await writeLocalScenarios(items);
  return record;
}

export async function listScenarios(): Promise<SavedScenario[]> {
  const p = getPool();
  if (p) {
    await ensurePgTable(p);
    const res = await p.query(
      `SELECT id, name, created_at AS "createdAt", payload
       FROM scenarios ORDER BY created_at DESC LIMIT 50`
    );
    return res.rows as SavedScenario[];
  }
  return readLocalScenarios();
}

export async function getScenarioById(id: string): Promise<SavedScenario | null> {
  const p = getPool();
  if (p) {
    await ensurePgTable(p);
    const res = await p.query(
      `SELECT id, name, created_at AS "createdAt", payload
       FROM scenarios WHERE id = $1`,
      [id]
    );
    return (res.rows[0] as SavedScenario | undefined) ?? null;
  }
  const items = await readLocalScenarios();
  return items.find((s) => s.id === id) ?? null;
}
