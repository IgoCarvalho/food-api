import type { D1Database } from "@cloudflare/workers-types";
import { Container, type SpecMap } from "@inferdi/inferdi";
import { type AppDb, buildDb } from "./shared/database/client";

interface Env {
  DB: D1Database;
}

export type SharedModules = SpecMap<{ db: AppDb }>;

export function buildRootContainer(env: Env) {
  return new Container().registerFactory("db", () => buildDb(env.DB));
}

export type RootContainer = ReturnType<typeof buildRootContainer>;
