import { type AnyD1Database, drizzle } from "drizzle-orm/d1";
import { schema, schemaRelations } from "./schema";

export function buildDb(d1: AnyD1Database) {
  return drizzle(d1, {
    schema: { ...schema, ...schemaRelations },
    casing: "snake_case",
  });
}

export type AppDb = ReturnType<typeof buildDb>;
