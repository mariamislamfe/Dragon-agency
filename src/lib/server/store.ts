import "server-only";
import { neon } from "@neondatabase/serverless";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * One small table of key → JSON. Postgres (Neon) when DATABASE_URL is set;
 * a file under .data on a developer's machine; nothing at all otherwise, and
 * the site then shows its built-in content.
 */
type Row = { key: string; value: unknown };

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const local = !url && (process.env.NODE_ENV !== "production" || process.env.DRAGON_LOCAL === "1");
export const storeReady = !!url || local;
export const isLocal = local;

const file = path.join(process.cwd(), ".data", "store.json");
let chain: Promise<unknown> = Promise.resolve();
async function readFileStore(): Promise<Record<string, unknown>> {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw e;
  }
}
function changeFile(fn: (d: Record<string, unknown>) => void) {
  const run = chain.then(async () => {
    const d = await readFileStore();
    fn(d);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file + ".tmp", JSON.stringify(d, null, 1));
    await rename(file + ".tmp", file);
  });
  chain = run.catch(() => {});
  return run;
}

let made: Promise<unknown> | undefined;
async function db() {
  const sql = neon(url!);
  made ??= sql`create table if not exists dragon_store (key text primary key, value jsonb not null, updated_at timestamptz not null default now())`.catch((e) => {
    made = undefined;
    throw e;
  });
  await made;
  return sql;
}

export async function list(...prefixes: string[]): Promise<Row[]> {
  if (!storeReady) return [];
  if (local) return Object.entries(await readFileStore()).filter(([k]) => prefixes.some((p) => k.startsWith(p))).map(([key, value]) => ({ key, value }));
  const sql = await db();
  return (await sql`select key, value from dragon_store where key like any(${prefixes.map((p) => `${p}%`)})`) as Row[];
}

export async function get<T>(key: string): Promise<T | undefined> {
  if (!storeReady) return undefined;
  if (local) return (await readFileStore())[key] as T | undefined;
  const sql = await db();
  return (await sql`select value from dragon_store where key = ${key}`)[0]?.value as T | undefined;
}

export async function set(key: string, value: unknown): Promise<void> {
  if (!storeReady) throw new Error("no store");
  if (local) return void (await changeFile((d) => void (d[key] = value)));
  const sql = await db();
  await sql`insert into dragon_store (key, value) values (${key}, ${JSON.stringify(value)}::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now()`;
}

/** Lays fields over what is stored under the key, in one step */
export async function merge(key: string, patch: object): Promise<void> {
  if (!storeReady) throw new Error("no store");
  if (local) return void (await changeFile((d) => void (d[key] = { ...(d[key] as object), ...patch })));
  const sql = await db();
  await sql`insert into dragon_store (key, value) values (${key}, ${JSON.stringify(patch)}::jsonb) on conflict (key) do update set value = dragon_store.value || excluded.value, updated_at = now()`;
}

/** Counts one more try under the key; starts again after the window. Returns the count. */
export async function hit(key: string, windowSec: number): Promise<number> {
  const now = Date.now();
  if (local) {
    let n = 1;
    await changeFile((d) => {
      const r = d[key] as { n: number; until: number } | undefined;
      n = r && r.until > now ? r.n + 1 : 1;
      d[key] = { n, until: r && r.until > now ? r.until : now + windowSec * 1000 };
    });
    return n;
  }
  const sql = await db();
  const fresh = JSON.stringify({ n: 1, until: now + windowSec * 1000 });
  const rows = await sql`insert into dragon_store (key, value) values (${key}, ${fresh}::jsonb) on conflict (key) do update set value = case when (dragon_store.value->>'until')::bigint > ${now} then jsonb_set(dragon_store.value, '{n}', to_jsonb((dragon_store.value->>'n')::int + 1)) else excluded.value end returning (value->>'n')::int as n`;
  return rows[0].n as number;
}

export async function del(key: string): Promise<void> {
  if (local) return void (await changeFile((d) => void delete d[key]));
  const sql = await db();
  await sql`delete from dragon_store where key = ${key}`;
}
