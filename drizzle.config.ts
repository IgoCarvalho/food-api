/// <reference types="node" />

import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "drizzle-kit";

function getLocalD1Path() {
  try {
    const basePath = path.resolve(".wrangler/state/v3/d1");

    const files = fs.readdirSync(basePath, { recursive: true }) as string[];
    const sqliteFile = files.find((f) => f.endsWith(".sqlite"));

    if (!sqliteFile) {
      return null;
    }
    return path.join(basePath, sqliteFile);
  } catch (e) {
    return null;
  }
}

const localDbPath = getLocalD1Path();

export default defineConfig({
  out: "./src/shared/database/migrations",
  schema: "./src/shared/database/schema/*",
  dialect: "sqlite",
  casing: "snake_case",
  dbCredentials: localDbPath ? { url: localDbPath } : undefined,
});
