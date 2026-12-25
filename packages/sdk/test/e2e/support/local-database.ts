import { readdir, readFile } from "node:fs/promises";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";

type D1Database = Awaited<ReturnType<Miniflare["getD1Database"]>>;

export interface LocalDatabase {
  database: D1Database;
  reset: () => Promise<void>;
  dispose: () => Promise<void>;
}

const migrationsUrl = new URL("../../../src/data/migrations/", import.meta.url);

export async function openLocalDatabase(): Promise<LocalDatabase> {
  const miniflare = new Miniflare(
    convertV4MiniflareOptions({ modules: true, script: "export default {};", d1Databases: { DB: "stories" } }),
  );
  const [database, migrations] = await Promise.all([miniflare.getD1Database("DB"), readMigrations()]);

  return {
    database,
    reset: async () => {
      await dropTables(database);
      await database.batch(migrations.map((statement) => database.prepare(statement)));
    },
    dispose: () => miniflare.dispose(),
  };
}

async function readMigrations(): Promise<string[]> {
  const names = (await readdir(migrationsUrl)).filter((name) => name.endsWith(".sql")).sort();
  const files = await Promise.all(names.map((name) => readFile(new URL(name, migrationsUrl), "utf8")));
  return files.flatMap((file) => file.split(/;\s*$/m)).filter((statement) => statement.trim() !== "");
}

async function dropTables(database: D1Database): Promise<void> {
  const { results } = await database
    .prepare(
      "SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT GLOB 'sqlite_*' AND name NOT GLOB '_cf_*'",
    )
    .all<{ name: string }>();
  if (results.length === 0) return;
  await database.batch(results.map(({ name }) => database.prepare(`DROP TABLE "${name}"`)));
}
